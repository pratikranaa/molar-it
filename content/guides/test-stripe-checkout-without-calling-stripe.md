---
title: Test Stripe checkout without calling Stripe
slug: test-stripe-checkout-without-calling-stripe
description: Four ways to test Stripe code without a live charge, what each proves, and runnable tests for signed webhooks, duplicate events and a late-confirming payment.
date: 2026-12-11
category: Integrations
answer: You can test Stripe code four ways without a live charge: signed payloads you generate yourself, Stripe CLI triggers, the stateless stripe-mock server, and a stateful clone that remembers what was created and sends webhooks. Pick by what you need to prove; handler logic needs signed payloads, and a full browser checkout needs state.
---

## What each option proves

| Option | Runs where | Remembers what you created | Best for |
| --- | --- | --- | --- |
| Signed payloads you build | Your test process | n/a | Webhook handler logic: signatures, duplicates, ordering |
| [`stripe listen` and `stripe trigger`](https://docs.stripe.com/webhooks) | Stripe test account, forwarded to localhost | Yes, in your Stripe test data | Seeing a real event reach your local endpoint |
| [stripe-mock](https://github.com/stripe/stripe-mock) | Local process | No. It validates requests, then discards them | SDK calls and request shapes |
| A stateful clone | Local or hosted | Yes, and it sends webhooks | A browser checkout that must create, confirm and fulfil an order |

stripe-mock's own README says it is stateless: data you POST is checked and then discarded, so later reads never show it. It supports only the latest API version and cannot return specific errors. That makes it useful for checking you call the SDK correctly, and the wrong tool for a flow where step two depends on step one.

## Step 1: test your webhook handler with signed payloads

Stripe signs every webhook. Your handler must verify the `Stripe-Signature` header against the raw request body, so a test has to sign its payload the same way. The Node SDK can do that for you:

```ts
// ./app and accessGrantsFor() are your own.
import { test, expect } from '@playwright/test';
import Stripe from 'stripe';
import request from 'supertest';
import { app } from './app';

const stripe = new Stripe('sk_test_unused');
const secret = 'whsec_test_secret';          // the secret your handler is configured with

function signed(event: object) {
  const payload = JSON.stringify(event);
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return request(app)
    .post('/webhooks/stripe')
    .set('content-type', 'application/json')
    .set('stripe-signature', header)
    .send(payload);                           // send the exact string that was signed
}

const paid = {
  id: 'evt_test_1', object: 'event', type: 'checkout.session.completed',
  data: { object: { id: 'cs_test_1', client_reference_id: 'user_42', payment_status: 'paid' } },
};

test('rejects a bad signature', async () => {
  await request(app).post('/webhooks/stripe').set('stripe-signature', 't=1,v1=bad').send('{}').expect(400);
});

test('grants access once, even if the event arrives twice', async () => {
  await signed(paid).expect(200);
  await signed(paid).expect(200);
  expect(await accessGrantsFor('user_42')).toBe(1);
});
```

Your webhook route must receive the raw body. In Express, mount `express.raw({ type: 'application/json' })` on that route before any JSON parser. Stripe's documentation warns that any change to the raw body makes verification fail.

Stripe says webhook endpoints can receive the same event more than once, and recommends logging the event IDs you have processed. It also says delivery order is not guaranteed. Two more tests are worth writing: send `invoice.paid` before `customer.subscription.created`, and send an event whose ID you have already stored.

## Step 2: see a real event reach localhost

When you want to see Stripe's actual payload, forward events from your test account:

```bash
stripe listen --forward-to localhost:4242/webhook
stripe trigger payment_intent.succeeded
```

`stripe listen` prints a signing secret for that session. It differs from the secret in your dashboard, so set it in your environment for the run. This step needs a Stripe login and network access, which is why it suits a manual check more than a test suite.

## Step 3: test the browser flow against a stateful clone

Handler tests do not show what a customer sees. The failure that costs money is a checkout page that says "Paid" while the webhook is late and the account is still locked. To test that you need a payment service that creates a customer, confirms a payment, and sends the signed event afterwards.

Molar's Stripe clone does this. It implements customers, payment methods, payment intents, subscriptions, invoices, checkout sessions, refunds and disputes with Stripe-shaped errors, HMAC-signed webhooks, idempotency keys and a virtual billing clock. In a hosted run, point the task at it with `--clone`:

```bash
molar run "pay with the test card and reach the confirmation page" \
  --url https://staging.example.com --clone stripe --json
```

The clone also has fault scenarios for the awkward cases: `stripe_card_declined`, and `stripe_webhook_late`, where the signed event arrives a couple of seconds after the redirect. A saved test records the clone in its frontmatter, so Guard replays it against the same service. The related guide [Payment succeeded. Why is the account still locked?](/blog/testing-delayed-payment-webhooks-and-account-access) walks through that late-webhook plan in detail.

## What a clone does not prove

- **Your Stripe configuration.** Products, prices, tax settings and your live webhook endpoint exist only in your Stripe account. Run one checkout in Stripe test mode before launch.
- **Full parity with Stripe.** The clone covers a vertical slice of the API, and unimplemented paths return `501`. Molar publishes the Stripe behaviours it compares against test mode, and each one is currently marked as awaiting a paired run. Treat clone results as a strong check of your own logic, not as a statement about Stripe.
- **Live mode.** [Stripe's testing documentation](https://docs.stripe.com/testing) says test cards do not work in live mode, and that testing live mode with real card details is not allowed. Never run a checkout test against a live key.

The local clone SDK is private at the moment; email pratik@molar.it for it. Hosted clones work from the CLI, the dashboard and the MCP server. See the [Stripe clone reference](https://docs.molar.it/docs/clones/vendors/stripe) for coverage and limits.

## Frequently asked questions

### Is stripe-mock enough to test checkout?

It is enough to check that your code sends well-formed requests. It does not remember a customer or a payment intent between calls, so a flow with several dependent steps needs a stateful service or Stripe test mode.

### How do I test that a webhook fires twice without side effects?

Build one signed event, post it twice, and assert that the order, email or access grant happened once. Key the check on the event ID, as Stripe recommends.

### Can I test a failed payment?

Yes. Stripe documents test card numbers that decline; use them in test mode. The Molar clone also has a card-declined fault scenario, which returns a 402 with the error shape your UI must handle.

### Do clones cost anything?

Molar is free during the beta, with up to 25 hosted runs a day per organization. See [pricing](/pricing).
