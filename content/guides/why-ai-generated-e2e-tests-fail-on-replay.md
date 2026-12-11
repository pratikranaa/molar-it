---
title: Why AI-generated end-to-end tests fail on replay, and how to fix them
slug: why-ai-generated-e2e-tests-fail-on-replay
description: A browser agent passes a flow while it watches the page, then the exported test fails. The causes we found in exported Playwright tests, with the waits and checks that fix each one.
date: 2026-12-11
category: Engineering
answer: An AI agent passes a flow because it looks at the page after every step, while an exported test acts on a timer of its own. Replays fail where the agent waited for something the script does not, such as a page that renders after the URL changes or a save that finishes after the next click, and the fix is to wait for the signal that proves the new state.
---

## The agent sees; the script does not

A browser agent takes one action, looks at the page, then decides the next action. It never clicks into a page that has not rendered, because it is reading the page. An exported Playwright test has no eyes. It runs the same actions in the same order, and every gap the agent closed by looking has to be closed in code.

These are the gaps we found in exported tests on Molar's own replay checks, in the order they turned up. They apply to any generated test, and to hand-written ones.

## 1. The URL changes before the page does

In a single-page app, clicking a link changes the address bar immediately and renders the new view a moment later. A test that waits for the URL then clicks "Add to cart" clicks the button of the page it is leaving.

We hit this on Toolshop, a public Angular demo store. After a product link click, the URL changed at once, but the product rendered later. The next click added the product being left, so the intended product never reached the cart.

A heading check does not help here, because the old page may show the same heading: the product being left listed "Bolt Cutters" as a related item. The browser tab title was a reliable signal. It stays the old page's title until the route has rendered.

```ts
await page.getByRole('link', { name: 'Bolt Cutters' }).click();
await expect(page).toHaveURL(/\/product\//);
await expect(page).toHaveTitle(/Bolt Cutters/);   // the new route has rendered
await page.getByRole('button', { name: 'Add to cart' }).click();
```

Wait for the part of the title that changed. If the changed part contains digits such as a count, an id or a price, do not wait on it, because it differs between runs.

## 2. A save lands after the next click

Some actions save in the background. "Add to cart" on the same store sent its request about 380 milliseconds after the click. The agent clicked the cart link 350 milliseconds after that, so the request left while the page was already navigating away, and the product was never saved. The recorder had attributed the request to the link click rather than the click that sent it, so the export did not wait for it.

Wait for the response to the action that sent it:

```ts
const saved = page.waitForResponse(
  r => r.url().includes('/carts/') && r.request().method() === 'POST',
);
await page.getByRole('button', { name: 'Add to cart' }).click();
await saved;
await page.getByRole('link', { name: 'Cart' }).click();
```

Register the wait before the click, as above, or you can miss a fast response. Do not wait for analytics and bot-check beacons such as page-view pings. They are not part of the save.

## 3. A repair that passes by doing less

Self-healing is useful, and it has a failure mode: a repair can make a test pass by deleting the step that fails. We saw a healed test lose a "Remove" click and still pass, because the cart it checked was a different one. That is a false pass, which is worse than a failing test.

Two rules prevent it. A repair must keep every assertion the original had, in order, and it must not have fewer actions than the original. Molar's export healer enforces both and refuses a candidate that violates them. When you review a proposed repair from any tool, run `git diff` on the test and count the actions before and after. [Review automated test repairs without weakening assertions](/blog/self-healing-test-automation) has a longer checklist.

## 4. Fixed sleeps stand in for waits

`page.waitForTimeout(2000)` makes a test pass when the page takes under two seconds and fail when it takes longer. Playwright already [waits for an element to be actionable](https://playwright.dev/docs/actionability) before it clicks, and web-first assertions retry until the condition holds or the timeout ends. Replace each sleep with an assertion on the thing you were waiting for.

## Reproduce a replay failure before you fix it

Retries hide the bug you are trying to find. Run the test repeatedly with retries off:

```bash
npx playwright test checkout.spec.ts --repeat-each=10 --retries=0 --trace=retain-on-failure
npx playwright show-trace test-results/<failed-run>/trace.zip
```

Open the trace of a failing run and look at the step before the failure. If the page in the screenshot is not the page the action expected, you have case 1. If the action succeeded but the state is missing afterwards, look at the network tab for a request that left late, which is case 2.

After the title wait and the save wait were added to Molar's exporter, the cart journey replayed cleanly with no repair. That is one flow on one site, a check on the fix, not a benchmark. The tests that matter are the ones for your own app, so run your exported tests repeatedly before you rely on them. The related guide [Flaky tests: causes and fixes](/blog/flaky-tests-causes-and-fixes) covers causes that are not specific to generated tests.

## Frequently asked questions

### Why does my AI-generated test pass once and fail in CI?

The agent that recorded it adapted to the page as it rendered. The exported script does not. The usual differences are a missing wait after a single-page navigation, a request that completes after the next click, and a state your local run created that CI does not have.

### Should I add retries?

Use one retry to avoid noise from a rare network blip, and never as a substitute for a wait. Retries make a racing test look healthy.

### Is waiting for the page title reliable?

For single-page apps that update `document.title` on each route, yes, and it works where a heading does not because titles are unique per view. If your app never changes its title, wait for a heading, a landmark or a network response that only the new view produces.

### Can a self-healing tool fix these?

It can repair a locator that no longer matches. It cannot know that your save is asynchronous. Fix the wait in the test, and use healing for the changes that really are drift.
