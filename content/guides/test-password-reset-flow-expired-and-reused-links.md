---
title: Test a password reset flow: expired and reused links
slug: test-password-reset-flow-expired-and-reused-links
description: Four Playwright tests for password reset: the emailed link works once, expires after 15 minutes, and unknown addresses get the same answer as known ones.
date: 2026-12-24
category: Engineering
graphic: none
answer: A password reset test needs four checks beyond the happy path. The emailed link sets a new password and the old password stops working. The same link fails when used a second time. The link fails after its lifetime, which you can test by moving the app's clock instead of waiting. An unknown address gets the same answer as a known one.
---

## What a reset test should prove

Most guides to testing password reset stop when the new password works. That is the easy half. The [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) lists what the rest of the flow must do: return a consistent message for existing and non-existing accounts, make reset tokens usable only once, and expire them after an appropriate period. Each of those is a test.

Guides on testing email in Playwright, such as [MailSlurp's](https://www.mailslurp.com/blog/playwright-email-testing/), say a good test should also check that expired or reused links fail cleanly. They show how to read the email. They do not show how to test the expiry without waiting. This guide does.

## What we ran

We wrote a small reset flow: a forgot-password page, a mailbox the test can read, a reset page and a sign-in page. Reset links last 15 minutes. We ran four Playwright tests against the correct version and against two versions with one bug each. The full code is at the end of this guide.

| Test | Correct | Links never marked used | Links never expire |
|---|---|---|---|
| Emailed link sets a new password, old one stops working | Passed | Passed | Passed |
| A link works once | Passed | Failed | Passed |
| A link stops working after 15 minutes | Passed | Passed | Failed |
| Unknown address gets the same answer and no email | Passed | Passed | Passed |

Each bug was caught by one test and missed by the happy-path test. The demo is ours, so the table shows that the tests can tell the versions apart, not how common these bugs are.

## Read the email without a real inbox

Every test goes in one file, `reset.spec.ts`, in the order shown. It starts with the imports and a reset before each test:

```ts file=reset.spec.ts
import { test, expect, type Page, type APIRequestContext } from '@playwright/test';

test.beforeEach(async ({ request }) => { await request.get('/__reset'); });
```

The test needs the link from the email. In a test environment, have your app write outgoing mail to a place the test can read: a local mail catcher such as Mailpit, a test inbox service, or, as in our demo, an endpoint that lists sent messages. This helper requests a link and pulls it out of the message:

```ts file=reset.spec.ts
async function requestLink(page: Page, request: APIRequestContext, email: string) {
  await page.goto('/forgot');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('status')).toContainText('we sent a reset link');
  const outbox = await (await request.get('/__outbox')).json();
  const mail = outbox.filter((m: { to: string }) => m.to === email).at(-1);
  return mail?.body.match(/https?:\/\/\S+\/reset\?token=\w+/)?.[0] as string | undefined;
}
```

Two more helpers set the new password and sign in:

```ts file=reset.spec.ts
async function chooseNewPassword(page: Page, link: string, password: string) {
  await page.goto(link);
  await page.getByLabel('New password').fill(password);
  await page.getByRole('button', { name: 'Save password' }).click();
}

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}
```

For an app that sends real email, see [how to test email verification, invitations and notifications](/blog/email-workflow-testing-otp).

## Test 1: the link works, and the old password stops

```ts file=reset.spec.ts
test('the emailed link sets a new password, and the old one stops working', async ({ page, request }) => {
  const link = await requestLink(page, request, 'ada@example.com');
  expect(link, 'a reset link in the email').toBeTruthy();
  await chooseNewPassword(page, link!, 'new-pass-2');
  await expect(page.getByRole('status')).toHaveText('Password changed. You can sign in now.');
  await signIn(page, 'ada@example.com', 'new-pass-2');
  await expect(page.getByRole('status')).toHaveText('Signed in');
  await signIn(page, 'ada@example.com', 'old-pass-1');
  await expect(page.getByRole('status')).toHaveText('Wrong email or password');
});
```

The last two lines matter. A reset that sets the new password but leaves the old one valid has not reset anything.

## Test 2: a link works once

```ts file=reset.spec.ts
test('a link works once', async ({ page, request }) => {
  const link = (await requestLink(page, request, 'ada@example.com'))!;
  await chooseNewPassword(page, link, 'new-pass-2');
  await expect(page.getByRole('status')).toHaveText('Password changed. You can sign in now.');
  await chooseNewPassword(page, link, 'attacker-pass-3');
  await expect(page.getByRole('status')).toContainText('expired or was already used');
  await signIn(page, 'ada@example.com', 'attacker-pass-3');
  await expect(page.getByRole('status')).toHaveText('Wrong email or password');
});
```

The second attempt uses a different password so the test can also check that the second attempt changed nothing.

## Test 3: a link expires, without waiting 15 minutes

Do not sleep for 15 minutes. Give the app a way to move its clock in test environments. In our demo it is an endpoint that adds minutes to the app's own time. A real app might read time from one function you can replace in tests, or you can run the whole stack against a fake clock.

```ts file=reset.spec.ts
test('a link stops working after 15 minutes', async ({ page, request }) => {
  const link = (await requestLink(page, request, 'ada@example.com'))!;
  await request.get('/__advance?minutes=16'); // move the app's clock, no waiting
  await chooseNewPassword(page, link, 'late-pass-4');
  await expect(page.getByRole('status')).toContainText('expired or was already used');
});
```

Playwright's own [clock API](https://playwright.dev/docs/clock) controls time in the browser, not on your server. Reset expiry is checked on the server, so the clock that matters is the server's.

## Test 4: unknown addresses learn nothing

```ts file=reset.spec.ts
test('an address with no account gets the same answer and no email', async ({ page, request }) => {
  await page.goto('/forgot');
  await page.getByLabel('Email').fill('nobody@example.com');
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('status')).toHaveText('If that address has an account, we sent a reset link.');
  expect(await (await request.get('/__outbox')).json()).toHaveLength(0);
});
```

If the page says "no account with that address", anyone can use your reset form to find out who has an account. The test checks that the answer is the same and that no email went out.

## What this does not cover

This covers the browser path. It does not check that tokens are long and random, that response times for known and unknown addresses match, or that a new request cancels the older link. That last one is a policy choice, so decide it first and then write the test. Treat the table above as a check on the tests, not on your own app.

## Keep it running

Run these on every pull request. Reset breaks after changes to sessions, mail settings or the database, which are not changes to the reset page. You can describe the flow to [Molar](/verify) in plain English, have it run in a real browser, and keep the result as a Playwright test. See the [authentication testing page](/solutions/authentication-testing) for what Molar covers today.

## The demo code

Save the code blocks marked `reset.spec.ts` above, in order, as one file. Save the two blocks below as `app.mjs` and `playwright.config.ts`. Install `@playwright/test` and run `MODE=fixed npx playwright test`. Use `MODE=reuse` or `MODE=noexpiry` to see the two bugs. We ran it with Playwright 1.60 and Node 26.

```js file=app.mjs
// Small password-reset app used to show the tests. MODE=reuse keeps links valid after use; MODE=noexpiry never expires them.
import http from 'node:http';
import { randomBytes } from 'node:crypto';
const MODE = process.env.MODE || 'fixed';
const PORT = Number(process.env.PORT || 4302);
const TTL_MINUTES = 15;
let users, tokens, outbox, skewMs;
const reset = () => { users = { 'ada@example.com': 'old-pass-1' }; tokens = []; outbox = []; skewMs = 0; };
reset();
const now = () => Date.now() + skewMs;
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
const readJson = async req => { let raw = ''; for await (const c of req) raw += c; return raw ? JSON.parse(raw) : {}; };

const shell = body => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Account</title></head><body>${body}</body></html>`;
const forgotPage = shell(`<h1>Forgot your password?</h1><label>Email <input id="email" type="email"></label><button id="go">Send reset link</button><p id="status" role="status"></p>
<script>go.onclick=async()=>{const r=await fetch('/api/forgot',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email.value})});document.getElementById('status').textContent=(await r.json()).message}</script>`);
const resetPage = shell(`<h1>Choose a new password</h1><label>New password <input id="pw" type="password"></label><button id="go">Save password</button><p id="status" role="status"></p>
<script>go.onclick=async()=>{const token=new URLSearchParams(location.search).get('token');const r=await fetch('/api/reset',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token,password:pw.value})});document.getElementById('status').textContent=(await r.json()).message}</script>`);
const loginPage = shell(`<h1>Sign in</h1><label>Email <input id="email" type="email"></label><label>Password <input id="pw" type="password"></label><button id="go">Sign in</button><p id="status" role="status"></p>
<script>go.onclick=async()=>{const r=await fetch('/api/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:email.value,password:pw.value})});document.getElementById('status').textContent=(await r.json()).message}</script>`);

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/forgot') return send(res, 200, forgotPage, 'text/html');
  if (url.pathname === '/reset') return send(res, 200, resetPage, 'text/html');
  if (url.pathname === '/login') return send(res, 200, loginPage, 'text/html');
  if (url.pathname === '/__reset') { reset(); return send(res, 200, { ok: true }); }
  if (url.pathname === '/__outbox') return send(res, 200, outbox);
  if (url.pathname === '/__advance') { skewMs += Number(url.searchParams.get('minutes')) * 60000; return send(res, 200, { ok: true }); }
  if (url.pathname === '/api/forgot') {
    const { email } = await readJson(req);
    if (users[email]) {
      const token = randomBytes(16).toString('hex');
      tokens.push({ token, email, createdAt: now(), used: false });
      outbox.push({ to: email, subject: 'Reset your password', body: `Open http://localhost:${PORT}/reset?token=${token} to choose a new password.` });
    }
    return send(res, 200, { message: 'If that address has an account, we sent a reset link.' }); // same answer either way
  }
  if (url.pathname === '/api/reset') {
    const { token, password } = await readJson(req);
    const t = tokens.find(x => x.token === token);
    const expired = t && MODE !== 'noexpiry' && now() - t.createdAt > TTL_MINUTES * 60000;
    const used = t && MODE !== 'reuse' && t.used;
    if (!t || expired || used) return send(res, 400, { message: 'This link has expired or was already used. Ask for a new one.' });
    users[t.email] = password; t.used = true;
    return send(res, 200, { message: 'Password changed. You can sign in now.' });
  }
  if (url.pathname === '/api/login') {
    const { email, password } = await readJson(req);
    return users[email] === password ? send(res, 200, { message: 'Signed in' }) : send(res, 401, { message: 'Wrong email or password' });
  }
  send(res, 404, 'not found', 'text/plain');
}).listen(PORT);
```

```ts file=playwright.config.ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4302' },
  webServer: { command: 'node app.mjs', url: 'http://localhost:4302/login', reuseExistingServer: false, env: { MODE: process.env.MODE || 'fixed', PORT: '4302' } },
});
```
