---
title: Stripe test cards: success, decline and 3D Secure
slug: stripe-test-cards
description: The Stripe test card numbers you use most, what each one simulates, and what your app should show and record afterwards. Linked to Stripe's full list.
date: 2026-12-14
category: Integrations
cta_title: Test a declined card on your own checkout.
cta_body: Describe the test in a sentence, such as paying with 4000 0000 0000 9995 and checking the order is not marked paid. Molar runs it in a real browser and returns pass or fail with a recording.
cta_href: https://app.molar.it/signup
cta_label: Start free
answer: In Stripe test mode, 4242 4242 4242 4242 with any future expiry date and any three-digit CVC is a successful Visa payment. 4000 0000 0000 0002 is a generic decline, 4000 0000 0000 9995 is declined for insufficient funds, and 4000 0027 6000 3184 asks for 3D Secure on every payment. In server code, use the matching PaymentMethod such as `pm_card_visa` instead of a card number.
---

## Which card numbers make a Stripe test payment succeed?

These work with your test API keys. Use test keys in every API call while you test, and never test in live mode with real card details: Stripe's services agreement forbids it.

| Brand | Card number | CVC | Expiry | PaymentMethod for server code |
| --- | --- | --- | --- | --- |
| Visa | 4242 4242 4242 4242 | Any 3 digits | Any future date | `pm_card_visa` |
| Visa (debit) | 4000 0566 5566 5556 | Any 3 digits | Any future date | `pm_card_visa_debit` |
| Mastercard | 5555 5555 5555 4444 | Any 3 digits | Any future date | `pm_card_mastercard` |
| American Express | 3782 822463 10005 | Any 4 digits | Any future date | `pm_card_amex` |

Stripe suggests a date such as 12/34. Any value works for the name and the other form fields. If you leave the CVC out, Stripe skips the CVC check, so type one when the test is about CVC behaviour.

These numbers are copied from [Stripe's testing page](https://docs.stripe.com/testing), which is the source of truth and lists many more brands and countries. Check it before you rely on a number in a long-lived test.

## Which cards simulate a declined payment?

Each of these fails the payment with a specific error. Your app should show the customer a message they can act on and must not grant what they were paying for.

| What it simulates | Card number | PaymentMethod | Error code | Decline code |
| --- | --- | --- | --- | --- |
| Generic decline | 4000 0000 0000 0002 | `pm_card_visa_chargeDeclined` | `card_declined` | `generic_decline` |
| Insufficient funds | 4000 0000 0000 9995 | `pm_card_visa_chargeDeclinedInsufficientFunds` | `card_declined` | `insufficient_funds` |
| Lost card | 4000 0000 0000 9987 | `pm_card_visa_chargeDeclinedLostCard` | `card_declined` | `lost_card` |
| Stolen card | 4000 0000 0000 9979 | `pm_card_visa_chargeDeclinedStolenCard` | `card_declined` | `stolen_card` |
| Expired card | 4000 0000 0000 0069 | `pm_card_chargeDeclinedExpiredCard` | `expired_card` | none |
| Incorrect CVC | 4000 0000 0000 0127 | `pm_card_chargeDeclinedIncorrectCvc` | `incorrect_cvc` | none |
| Processing error | 4000 0000 0000 0119 | `pm_card_chargeDeclinedProcessingError` | `processing_error` | none |
| Incorrect number | 4242 4242 4242 4241 | none | `incorrect_number` | none |

You don't need a special card for bad form input. An expiry month of 13 gives `invalid_expiry_month`, a year of 1970 or earlier gives `invalid_expiry_year`, and a two-digit CVC such as 99 gives `invalid_cvc`.

Stripe won't let you attach a card that simulates an issuer decline to a Customer. To test a saved card that fails later, for a renewal for example, use 4000 0000 0000 0341 (`pm_card_chargeCustomerFail`): attaching it succeeds and charging it fails.

## What should your app do after each decline?

The card number tells Stripe what to return. The test is whether your app handles it. For every decline card, check all three of these:

1. **The customer sees a message they can act on.** "Your card has insufficient funds" or "Try another card", not a stack trace or a spinner that never stops. For `lost_card` and `stolen_card`, Stripe recommends showing the generic decline message rather than the reason.
2. **Nothing was granted.** No order marked paid, no plan upgraded, no access email sent. Check the database row or the account page, not the success page, because a page can say "Thanks" while the webhook never arrived.
3. **The customer can retry.** Entering 4242 4242 4242 4242 on the same checkout should succeed without a page reload or a duplicate order.

Insufficient funds and the generic decline are the two most worth automating: they are the declines real customers hit, and they exercise the retry path. An expired card and an incorrect CVC mostly test form messages.

## Which cards trigger 3D Secure?

Only these cards start authentication. Stripe's other test cards skip 3D Secure.

| What it simulates | Card number | PaymentMethod |
| --- | --- | --- |
| Authentication on every payment | 4000 0027 6000 3184 | `pm_card_authenticationRequired` |
| Authentication unless the card was set up for later payments | 4000 0025 0000 3155 | `pm_card_authenticationRequiredOnSetup` |
| Already set up: later off-session payments succeed | 4000 0038 0000 0446 | `pm_card_authenticationRequiredSetupForOffSession` |
| Authentication, then declined for insufficient funds | 4000 0082 6000 3178 | `pm_card_authenticationRequiredChargeDeclinedInsufficientFunds` |

In test mode Stripe shows a test authentication page with buttons to complete or fail the challenge. Test both buttons. After a failed challenge your app should behave as it does for a decline. After a passed challenge the payment should finish without the customer entering the card again.

The last card catches a common bug: the app treats a completed challenge as a successful payment. Authentication succeeds, the payment is still declined, and the customer must not get access.

Payments you create from the Stripe Dashboard don't redirect for 3D Secure, so test authentication through your own checkout.

## Should server code use card numbers or pm_card tokens?

Use the PaymentMethod tokens. Stripe's testing page says not to put card numbers in API calls or server code even in test mode, because the same code may not be PCI compliant once it goes live. A test that charges a declined card from Node looks like this:

```ts
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!); // a test key: sk_test_...

try {
  await stripe.paymentIntents.create({
    amount: 2000,
    currency: 'usd',
    allowed_payment_method_types: ['card'],
    payment_method: 'pm_card_visa_chargeDeclinedInsufficientFunds',
    confirm: true,
  });
  throw new Error('expected a decline');
} catch (err) {
  if (!(err instanceof Stripe.errors.StripeCardError)) throw err;
  console.log(err.code, err.decline_code); // card_declined insufficient_funds
}
```

Card numbers belong in browser tests, where a person would type them into Stripe's own card field.

## Why does a test card fail when it worked yesterday?

Stripe keeps state per test card, so a card used in one test can change what happens in the next. Stripe's testing page tells you to use a different test card for each independent end-to-end scenario. If your suite runs in parallel, give each scenario its own card, or the order the tests happen to run in changes the result.

The other common causes:

- **A live key with a test card.** Check that both the publishable and the secret key start with `pk_test_` and `sk_test_`.
- **A card that tests something else.** 4000 0000 0000 0341 attaches and then fails, so it looks like a bug in your saved-card flow.
- **Radar rules on the test account.** Stripe has cards that set a risk level, and a custom rule can block a card you expected to succeed.

## Can you test card declines without a Stripe account?

Yes. Molar's [Stripe clone](/products/clones) is a stateful stand-in for the Stripe API that runs without a Stripe account and can be reset between tests. It declines the generic decline, insufficient funds, lost card and stolen card numbers above with a `card_declined` error and a `payment_intent.payment_failed` webhook, and puts the 3D Secure cards 4000 0027 6000 3184 and 4000 0025 0000 3155 into `requires_action`. Other numbers succeed. Use it when tests should not depend on Stripe's test-mode state or network, and keep a few runs against real Stripe test mode before a release.

For the whole checkout rather than one payment, see [how to test Stripe checkout before going live](/blog/test-stripe-without-real-cards) and [testing Stripe code without calling Stripe](/blog/test-stripe-checkout-without-calling-stripe).

## Frequently asked questions

### What is the Stripe test card number?

4242 4242 4242 4242 is a successful Visa payment in test mode. Use any future expiry date, any three-digit CVC and any name.

### Which Stripe test card declines?

4000 0000 0000 0002 is a generic decline. 4000 0000 0000 9995 is declined for insufficient funds, 4000 0000 0000 9987 for a lost card and 4000 0000 0000 9979 for a stolen card.

### Which Stripe test card needs 3D Secure?

4000 0027 6000 3184 asks for authentication on every payment. 4000 0025 0000 3155 asks unless the card was set up for later payments.

### Do Stripe test cards work in live mode?

They are meant for test mode with test API keys. Don't test in live mode: Stripe's agreement forbids testing there with real card details.

### What CVC and expiry date should I use with Stripe test cards?

Any future date, such as 12/34, and any three digits. American Express takes any four digits.
