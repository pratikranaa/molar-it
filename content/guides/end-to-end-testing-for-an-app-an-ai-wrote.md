---
title: End-to-end testing for an app an AI wrote: five flows to cover first
slug: end-to-end-testing-for-an-app-an-ai-wrote
description: Which five flows to test first in an app built with Claude Code, Cursor or Lovable, each as one sentence plus code, including a two-account isolation test.
date: 2026-12-11
category: Agents
answer: Start with five browser checks: sign-up, log-in, the one action your app exists for, payment, and a second account that must not see the first account's data. Write each as one sentence a browser can verify, run them against a deployed build after every meaningful change, and assert the record behind the screen as well as the page.
---

## Why generated apps need this first

An AI-built app can work on the first demo and break later without anyone noticing. A change to one screen alters a route another screen relied on, and nobody opens the log-in page again until a user reports it. Unit tests do not catch that. A browser that tries the flow does.

Guides from [Supabase](https://supabase.com/blog/testing-for-vibe-coders-from-zero-to-production-confidence) and others for people building with AI converge on the same short list: the flows where a failure costs the most come first. Five checks cover most of that risk.

## The five checks

| # | Claim in one sentence | What it protects |
| --- | --- | --- |
| 1 | A new visitor can sign up with an email and reach the dashboard. | Your acquisition path |
| 2 | An existing user can log in and sees their own data. | Everything behind the login |
| 3 | A signed-in user can do the core action and sees the result afterwards. | The reason the app exists |
| 4 | A user can pay with a test card and gets access. | Revenue |
| 5 | A second user cannot see or open the first user's records. | Your customers' data |

### Run checks 1 to 4 as plain-English claims

If your agent or you already have the Molar CLI, each of the first four is one command against a deployed build:

```bash
molar verify "A new visitor can sign up with an email and reach the dashboard" --url https://staging.example.com --json
molar verify "The demo user can log in and the dashboard lists their project" --url https://staging.example.com --profile demo --json
molar verify "After adding a task, the task list shows it and reloading the page still shows it" --url https://staging.example.com --profile demo --json
molar run "pay with the test card and reach the confirmation page" --url https://staging.example.com --clone stripe --json
```

The third claim says what happens after a reload on purpose. A page can show a task that was never saved. Use `--profile` for a saved login so no password appears in a command. [Let your coding agent verify its own UI changes](/blog/let-your-coding-agent-verify-its-own-ui-changes) shows how to have the agent run these itself.

### Write check 5 as code

Data isolation is an authorization property, and a browser claim about it is weaker than a test that asks for the data directly. Two accounts, two browser contexts and an assertion that the second cannot read the first's record:

```ts
import { test, expect } from '@playwright/test';

test('a second user cannot open the first user\'s project', async ({ browser }) => {
  const alice = await browser.newContext({ storageState: 'auth/alice.json' });
  const bob = await browser.newContext({ storageState: 'auth/bob.json' });

  const page = await alice.newPage();
  await page.goto('/projects/new');
  await page.getByLabel('Name').fill('Alice private project');
  await page.getByRole('button', { name: 'Create' }).click();
  const url = page.url();                       // e.g. /projects/123
  const id = url.split('/').pop();

  const response = await bob.request.get(`/api/projects/${id}`);   // your API route
  expect([403, 404]).toContain(response.status());

  const bobPage = await bob.newPage();
  await bobPage.goto(url);
  await expect(bobPage.getByText('Alice private project')).toHaveCount(0);
});
```

Create the two auth files once with a setup script that logs each user in and calls `context.storageState({ path })`. Use test accounts only.

## Assert the record, not just the page

Some failures leave the page looking right. A form shows "Saved" while the request failed, and a sign-up screen welcomes a user who was never written to the database. For each of the first four checks, add one assertion about the state behind the screen. In Playwright, the `request` fixture calls your API with the same session:

```ts
test('the saved task is really saved', async ({ page, request }) => {
  await page.goto('/tasks');
  await page.getByLabel('New task').fill('Buy milk');
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText('Buy milk')).toBeVisible();

  const tasks = await (await request.get('/api/tasks')).json();
  expect(tasks.map((t: { title: string }) => t.title)).toContain('Buy milk');
});
```

## Run them on a rhythm

- **After every meaningful change**, locally, against the dev server.
- **On every pull request**, against the preview deployment. [Run Playwright tests in GitHub Actions](/blog/github-actions-playwright-ci) has a working workflow.
- **Hourly against production**, read-only. [Monitor your sign-up and checkout in production](/blog/monitor-signup-and-checkout-in-production) explains how to do that without creating junk data.
- **Right after each deploy**, a short smoke check. [What to check after every deploy](/blog/post-deploy-smoke-test-four-checks) gives four checks to copy.

Two flows these five checks do not cover have their own guides: [booking, with double bookings and time zones](/blog/test-booking-flow-double-bookings-and-time-zones), and [password reset, with expired and reused links](/blog/test-password-reset-flow-expired-and-reused-links).

When a check fails, change the app or admit the claim was wrong. Do not loosen the claim until the run is green.

## Frequently asked questions

### Which flow should I test first?

Sign-up and log-in, because everything else sits behind them. Then the single action your app exists for, then payment.

### Do I need to know how to write tests?

Not for the first four. A one-sentence claim and a browser agent are enough to start. The data isolation check is easier to write as a few lines of Playwright than as a claim.

### How many tests are enough?

Enough that a break in any of the five flows turns something red within an hour. Five solid checks beat fifty that nobody reads.

### Can the AI that wrote the app also write the tests?

It can draft them, and it should not be the only judge of whether they pass. Run them in a browser, keep them in version control, and review the assertions yourself.
