---
title: Monitor your sign-up and checkout in production
slug: monitor-signup-and-checkout-in-production
description: Run a browser test against your live site on a schedule, without junk data or card charges. Covers a GitHub Actions version, a Molar version and an alert rule.
date: 2026-12-11
category: Engineering
answer: Run the same browser test against production on a schedule, with a dedicated test account, and alert after two failures in a row. Walk the real path up to the payment step in production, and prove payment and webhooks separately in test mode, so a monitor never charges a card.
---

## Decide what to monitor

Monitor the paths where a silent failure costs you customers. For most products that is three:

1. **Sign-up.** A new visitor reaches the signed-in state.
2. **Log-in.** A returning test account reaches its dashboard.
3. **Checkout, up to the payment step.** The visitor picks a plan, the checkout page loads with the right price and the payment form is present.

Stop before the payment is submitted. Stripe's [testing documentation](https://docs.stripe.com/testing) says test cards do not work in live mode, and testing live mode with real card details is not allowed. So a production monitor cannot complete a payment safely. It can prove the customer reaches a working checkout page, which catches a failed session creation, a bad redirect, a blocked payment script and a missing form. The payment itself and the webhook that follows are proved in test mode, in the checks you run on every pull request. The related guide [Test Stripe checkout without calling Stripe](/blog/test-stripe-checkout-without-calling-stripe) covers that half.

For a short check right after each deploy, instead of a schedule, see [What to check after every deploy](/blog/post-deploy-smoke-test-four-checks).

## Make your own traffic recognisable

A monitor creates real rows in your production database. Before you schedule anything:

- Use a dedicated account for log-in, such as `monitor+login@yourdomain.com`, and a sign-up address pattern you can delete in bulk.
- Mark the traffic. Send a header such as `X-Synthetic-Source: monitor`, and add an `is_synthetic` flag to the user record so analytics and billing exports can exclude it.
- Delete what the monitor creates on a schedule. A nightly job that removes synthetic users older than seven days is enough.
- Never give a monitor the credentials of a real customer.

## Option 1: a Playwright test on a GitHub Actions schedule

This needs no extra service. The test below checks that a visitor reaches the checkout page and exits non-zero on failure. Set `use.baseURL` in `playwright.config.ts` from `process.env.BASE_URL`. A sign-up test follows the same pattern with a unique email per run.

```ts
// tests/prod-checkout.spec.ts
import { test, expect } from '@playwright/test';

test('a visitor can reach checkout', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'X-Synthetic-Source': 'monitor' });
  await page.goto('/pricing');
  await page.getByRole('link', { name: 'Start Pro' }).click();
  await expect(page).toHaveURL(/checkout/);
  await expect(page.getByRole('heading', { name: 'Pro plan' })).toBeVisible();
  await expect(page.getByLabel('Card number')).toBeVisible();
});
```

```yaml
# .github/workflows/prod-monitor.yml
name: prod-monitor
on:
  schedule:
    - cron: '0 * * * *'      # hourly
  workflow_dispatch:
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npx playwright install --with-deps chromium
      - run: npx playwright test tests/prod-checkout.spec.ts --retries=1
        env: { BASE_URL: 'https://app.example.com' }
      - if: failure()
        run: curl -X POST -H 'content-type: application/json' -d '{"text":"prod-monitor failed"}' "$SLACK_WEBHOOK"
        env: { SLACK_WEBHOOK: '${{ secrets.SLACK_WEBHOOK }}' }
```

[GitHub's documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) lists limits you should know. The shortest interval for a scheduled workflow is five minutes, runs can start late when GitHub is busy, schedules run only from the default branch, and in a public repository a schedule is disabled after 60 days without repository activity. That is fine for an hourly check you watch, and weak for something you rely on to wake someone up.

## Option 2: a scheduled check in Molar Guard

Guard promotes a passing run into a monitor that runs on a cron schedule, opens an incident when it fails and sends an alert.

```bash
molar guard preflight checkout --target-url https://app.example.com
molar guard promote <run-id> --target-url https://app.example.com --cron "0 * * * *"
```

`preflight` checks that the saved test cannot charge a real card or change real billing records, and Guard blocks a schedule until that check has been recorded. As of December 2026, Guard accepts schedules from once a minute to once an hour, defaults to hourly, and runs from one hosted region. Guard runs do not count towards the 25 hosted runs a day. Alerts go to Slack, PagerDuty, Microsoft Teams, Opsgenie, or a webhook, and the default policy opens an incident after two consecutive failures and closes it after two consecutive successes. The [production monitoring reference](https://docs.molar.it/docs/guard/production-monitoring) has the details, and [Molar Guard vs Checkly](/vs/checkly) compares it with an established monitoring product.

## Set the alert rule before you set the schedule

- **Two failures in a row, not one.** A single failure is often a slow page or a blip. Two consecutive failures at an hourly cadence mean about an hour of confirmed breakage.
- **Page for sign-up and checkout; ticket for the rest.**
- **Say who owns it.** An alert with no owner is a message to a channel nobody reads.
- **Keep the failure evidence.** A screenshot and a recording turn "checkout failed" into "the Pro button returned a 500".

## Frequently asked questions

### How often should a production check run?

Hourly is a reasonable start for sign-up and checkout. Run it more often only if an hour of unnoticed breakage costs more than the extra load and the false alarms of a tighter cadence.

### Can a monitor complete a purchase?

Not safely. Test cards do not work in live mode, and real card details are not allowed for testing. Monitor the path up to the payment step in production, and prove payment in test mode.

### Will monitoring pollute my analytics?

It can, unless you mark the traffic. Send a synthetic header, flag the test users, and exclude them in your analytics and billing exports.

### What is the difference between a monitor and a pull request check?

A pull request check runs against a preview and can use test services, so it can complete payments. A monitor runs against production and must stay read-only or use test accounts. The same test file can serve both if it avoids the payment step in production.
