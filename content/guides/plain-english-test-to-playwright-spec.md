---
title: From a plain-English test to a Playwright spec you own
slug: plain-english-test-to-playwright-spec
description: Describe a flow in one sentence, let a browser agent run it, export the Playwright spec, and review it like any other test in your repo. Runnable steps and a review checklist.
date: 2026-12-11
category: Engineering
answer: Write the flow as one plain-English sentence, let a browser agent run it, and keep the Playwright spec it exports. The spec is an ordinary `.spec.ts` file that runs in your own CI without Molar, and Molar replays it in a clean browser before you get it.
---

## Step 1: write the instruction

An instruction names a user, a starting state and an outcome you can see.

```bash
molar test "Sign up with a new email, add the first product to the cart and reach checkout" \
  --url https://staging.example.com --json
```

The result has the same shape as `molar verify`: `ok`, `status`, `answer`, `checks`, `final_url` and a `run_url` that opens the recording. By default the agent gets 100 steps and three minutes. If it cannot finish, `outcome.label` says whose problem it is: `failed` means the app did not do what you asked, while `blocked`, `incomplete` and `error` mean the run did not reach a verdict about your app.

## Step 2: export the spec from a passing run

In the dashboard, open a completed run and choose **Export**. Molar turns the run into a Playwright test, replays it in a clean browser, and repairs and replays it again if the first replay fails. You download a zip when it is ready.

```bash
unzip ~/Downloads/export.zip -d molar-export
cd molar-export
npm install
npx playwright install chromium
BASE_URL=https://staging.example.com npx playwright test
```

The zip holds `tests/*.spec.ts`, a `playwright.config.ts` that uses stock Chromium and reads `BASE_URL`, a `package.json` with `@playwright/test`, and any page objects the tests import. Passwords the test types come from `MOLAR_SECRET_*` environment variables and are never written into the file. In CLI builds with export support, `--export <dir>` on a hosted run writes the same package; only a spec that replayed successfully is written.

## Step 3: review it like code you wrote

A generated test is a draft. Open it and check five things.

1. **Locators.** Prefer `getByRole`, `getByLabel` and `getByText` over CSS paths. Playwright's [best practices](https://playwright.dev/docs/best-practices) recommend user-facing locators because they survive markup changes.
2. **Assertions.** The last lines should check an outcome a user cares about, such as a total, a heading or a confirmation number. A test that ends on a click proves nothing.
3. **Waits.** There should be no `waitForTimeout`. Playwright [waits for elements to be actionable](https://playwright.dev/docs/actionability) before it acts, and web-first assertions such as `expect(locator).toBeVisible()` retry until they pass.
4. **Data.** The test should start from a state it creates itself. If it signs up with a fixed email, change it to a unique address per run.
5. **Environment.** Absolute URLs belong in `BASE_URL`, not in the file.

Then run it more than once with retries off, so a race shows up before CI finds it:

```bash
npx playwright test --repeat-each=5 --retries=0
```

## Step 4: keep the instruction next to the spec

The sentence you wrote is the part a person can maintain. The spec is what actually runs. Keep both: the instruction in `.molar.md` form says what the test is for, and the generated spec is the executable. When the app changes and the spec fails, you can read the instruction, decide whether the intent still holds, and regenerate or repair. Newer CLI builds can write the instruction file, the spec and a manifest with the hash of each when you pass `--saved-test` with an instruction-only `.molar.md` file.

## How this differs from recording or from an agent in your editor

Codegen records what you do by hand. Playwright's Test Agents draft and repair tests inside your editor. A hosted agent explores on its own and exports. The [comparison of Playwright codegen and AI test agents](/blog/playwright-codegen-vs-ai-test-agents) sets them side by side, and [Molar vs Playwright](/vs/playwright) covers how the two work together.

## Frequently asked questions

### Do I need Molar to run the exported test?

No. The export is plain Playwright with stock Chromium. It runs wherever `npx playwright test` runs and needs no Molar service at runtime.

### What happens if the replay fails?

Molar repairs the test and replays it again. If it still does not pass, you do not get a spec for that run. A repair must keep every action and assertion the original had, so a passing replay cannot come from a test that quietly does less.

### Where do passwords go?

The exported test reads them from environment variables named `MOLAR_SECRET_*` at run time. Set them in your CI secret store.

### Can I edit the generated spec?

Yes. It is your file. If you edit a test that you later regenerate, review the diff before you merge it.
