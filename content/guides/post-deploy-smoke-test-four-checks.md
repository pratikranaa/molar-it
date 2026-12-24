---
title: What to check after every deploy: a four-test smoke check
slug: post-deploy-smoke-test-four-checks
description: Four Playwright checks to run after each deploy: the page loads, navigation works, the health endpoint answers, and no file fails to load. With a real run.
date: 2026-12-24
category: Engineering
graphic: none
answer: After a deploy, check four things in a real browser: the home page loads with its heading, a main navigation link leads to a working page, a health resource returns what your app promises, and the page loads every file it asks for without console errors. In our demo, a bad release passed the first two checks and failed the last two.
---

## Why four checks and not forty

A smoke test answers one question: did this deploy break anything a visitor would notice at once? The sources that describe post-deploy checks agree on the shape: [keep the list short](https://circleci.com/blog/smoke-tests-in-cicd-pipelines), cover the pages and journeys that matter most, and [run it automatically](https://newrelic.com/blog/apm/smoke-testing-with-synthetic-monitors), not from a checklist someone has to remember. This guide gives a four-test version you can copy.

## The four checks

1. **The home page loads and shows its heading.** The status is below 400 and a level one heading is visible.
2. **A main navigation link leads to a working page.** Click a visible link and check the response and the new page's heading.
3. **A health resource answers with what the app promises.** A health endpoint, or for a static site, a file such as the sitemap.
4. **The page loads every file it asks for, with no errors.** Collect failed requests, responses with status 400 or higher, and console errors while the page loads.

```ts file=smoke.spec.ts
import { test, expect } from '@playwright/test';

// Set per site. The defaults match the small demo app.
const NAV_HREF = process.env.NAV_HREF ?? '/pricing';
const RESOURCE = process.env.RESOURCE ?? '/api/health';
const RESOURCE_MUST_CONTAIN = process.env.RESOURCE_MUST_CONTAIN ?? '"status":"ok"';

test('the home page loads and shows its heading', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status(), 'home page status').toBeLessThan(400);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the main navigation leads somewhere that works', async ({ page }) => {
  await page.goto('/');
  const link = page.locator(`a[href="${NAV_HREF}"]:visible`).first();
  const [response] = await Promise.all([
    page.waitForResponse(r => r.request().isNavigationRequest() && new URL(r.url()).pathname.replace(/\/$/, '') === NAV_HREF),
    link.click(),
  ]);
  expect(response.status(), `status of ${NAV_HREF}`).toBeLessThan(400);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the health resource answers with what the app promises', async ({ request }) => {
  const response = await request.get(RESOURCE);
  expect(response.status(), `status of ${RESOURCE}`).toBe(200);
  expect(await response.text()).toContain(RESOURCE_MUST_CONTAIN);
});

test('the page loads every file it asks for and logs no errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', m => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });
  page.on('pageerror', e => problems.push(`script error: ${e.message}`));
  page.on('requestfailed', r => problems.push(`request failed: ${r.url()}`));
  page.on('response', r => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(problems, 'problems while loading').toEqual([]);
});
```

The first two checks can pass on a broken release. A missing script still returns a page with a heading. That is why checks 3 and 4 exist.

## What a bad release looks like

We wrote a small site with a good version and a bad one. The bad version returns 404 for its main script and 500 for its health endpoint. Same tests, same command:

| Check | Good release | Bad release |
|---|---|---|
| Home page loads and shows its heading | Passed | Passed |
| Navigation leads to a working page | Passed | Passed |
| Health resource answers | Passed | Failed: status 500 instead of 200 |
| No failed files or console errors | Passed | Failed: 404 for `/app.js`, a console error, a failed request |

The failure message names the file, so you know where to look before you open anything.

## A run against a real site

We pointed the same four tests at molar.it, our own marketing site, with `/blog` as the navigation link and the sitemap as the health resource. We ran the suite ten times, a few seconds apart.

- All four checks passed in all ten runs.
- A run took between 2.6 and 4.7 seconds, with a median of 3.4 seconds, on one laptop.

The first version of our navigation check failed on molar.it in each of the first four runs, with a 30 second timeout. It clicked the first link matching `a[href="/blog"]`, and the first match was a link inside a drop-down menu that was closed, so Playwright waited for a link it could not click. Adding `:visible` fixed it. A smoke test that fails for a reason like that teaches nothing, so run any new check several times against a version you know is good before you trust it.

## Where to run it

- **In the pipeline, right after the deploy**, with `BASE_URL` set to the new environment. Fail the pipeline, or start your rollback, when it fails.
- **On a schedule against production.** Deploys are not the only way a site breaks: a certificate, a third-party script or a DNS change can do it with no deploy. If you describe the same checks to Molar and save them as a test, [Molar can run that test on a schedule you choose](/solutions/scheduled-checks), such as every hour, and show the run with its steps and screenshots when it fails.
- **Not for deep coverage.** If a check needs a login, a purchase or test data, it belongs in your end-to-end suite. See [how to monitor sign-up and checkout in production](/blog/monitor-signup-and-checkout-in-production).

## The demo code

Save the test above as `smoke.spec.ts`, then save the two blocks below as `app.mjs` and `playwright.config.ts`. Run `npx playwright test` for the good release and `MODE=bad npx playwright test` for the bad one. To test a real site, set `BASE_URL`, `NAV_HREF`, `RESOURCE` and `RESOURCE_MUST_CONTAIN`. We ran it with Playwright 1.60 and Node 26. Only test sites you own or have permission to test.

```js file=app.mjs
// Small site used to show the smoke test. MODE=bad is a release with a missing script and a failing health endpoint.
import http from 'node:http';
const MODE = process.env.MODE || 'good';
const PORT = Number(process.env.PORT || 4303);
const send = (res, code, body, type) => { res.writeHead(code, { 'content-type': type }); res.end(body); };
http.createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p === '/') return send(res, 200, `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Shop</title></head><body><h1>Shop</h1><nav><a href="/pricing">Pricing</a></nav><p id="ready">Loading</p><script src="/app.js"></script></body></html>`, 'text/html');
  if (p === '/pricing') return send(res, 200, '<!doctype html><title>Pricing</title><h1>Pricing</h1>', 'text/html');
  if (p === '/app.js') return MODE === 'bad' ? send(res, 404, 'missing', 'text/plain') : send(res, 200, "document.getElementById('ready').textContent='Ready'", 'text/javascript');
  if (p === '/api/health') return MODE === 'bad' ? send(res, 500, '{"status":"error"}', 'application/json') : send(res, 200, '{"status":"ok"}', 'application/json');
  send(res, 404, 'not found', 'text/plain');
}).listen(PORT);
```

```ts file=playwright.config.ts
import { defineConfig } from '@playwright/test';
const external = process.env.BASE_URL;
export default defineConfig({
  testDir: '.',
  workers: 1,
  reporter: 'list',
  use: { baseURL: external ?? 'http://localhost:4303' },
  webServer: external ? undefined : { command: 'node app.mjs', url: 'http://localhost:4303', reuseExistingServer: false, env: { MODE: process.env.MODE || 'good', PORT: '4303' } },
});
```
