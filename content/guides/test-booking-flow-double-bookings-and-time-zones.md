---
title: Test a booking flow: double bookings and time zones
slug: test-booking-flow-double-bookings-and-time-zones
description: Two Playwright tests for a booking form: two visitors racing for the last slot, and a slot shown at the right local time on both sides of a clock change.
date: 2026-12-24
category: Engineering
graphic: none
answer: Test two things that pass in a demo and fail in production. First, have two visitors book the last slot at the same moment, and check that exactly one booking is saved. Second, check the slot's local time for visitors in different time zones on both sides of a daylight saving change. Playwright covers both with separate browser contexts and the timezoneId option.
---

## The two failures to test first

A booking form that works when you click through it once can still fail in two ways that customers notice.

1. **Two people get the same slot.** Both see the slot as open, both press Book, and the app saves both. Developers report this in real products: a [post on Square's developer forum](https://developer.squareup.com/forums/t/sandbox-bookings-api-accepts-concurrent-overlapping-buyer-level-bookings/28394.md) describes two concurrent booking requests that were both accepted for overlapping times, and a [thread on Microsoft's community forum](https://techcommunity.microsoft.com/t5/microsoft-bookings/not-blocking-timeslots/m-p/3707576) reports that events in an outside calendar did not block slots.
2. **The time is wrong for someone.** A slot stored as a fixed offset from UTC is correct for part of the year and an hour off for the rest. The error appears on the day the clocks change, which is a day nobody clicks through by hand.

The tests below need no special tools. They use Playwright's [time zone and locale emulation](https://playwright.dev/docs/emulation), which sets the browser's time zone for one context, so one test can act as visitors in New York, London and India.

## What we ran

We wrote a small booking page with two slots a day (9:00 AM and 10:00 AM, New York time) and ran the same three tests against two versions of its server. One version has the two bugs above. The other has them fixed. The full code for both is at the end of this guide.

| Test | Fixed version | Buggy version |
|---|---|---|
| New York visitor sees 9:00 AM on 7 and 8 March 2026 | Passed | Failed on 8 March |
| Visitor in India sees 7:30 PM, then 6:30 PM | Passed | Failed |
| Two visitors race for the last slot, repeated 20 times | 20 of 20 passed | 20 of 20 failed |

These numbers describe our demo, not any real product. They show that the tests can tell the two versions apart, which is what you need from a test before you rely on it.

## Set up the test file

Every test below goes in one file, `booking.spec.ts`, in the order shown. It starts with the imports, a reset before each test, and a helper that opens a browser context with a chosen time zone.

```ts file=booking.spec.ts
import { test, expect, type Browser } from '@playwright/test';

test.beforeEach(async ({ request }) => { await request.get('/__reset'); });

const visitor = (browser: Browser, timezoneId: string) => browser.newContext({ timezoneId, locale: 'en-US', baseURL: 'http://localhost:4301' });
```

## Test 1: the time stays right across a clock change

In 2026 the United States changed its clocks on 8 March. A 9:00 AM New York slot is 14:00 UTC on 7 March and 13:00 UTC on 8 March. A visitor in India should see 7:30 PM, then 6:30 PM.

```ts file=booking.spec.ts
test('a New York visitor sees 9:00 AM before and after the clocks change', async ({ browser }) => {
  const context = await visitor(browser, 'America/New_York');
  const page = await context.newPage();
  await page.goto('/');
  for (const date of ['2026-03-07', '2026-03-08']) {
    await page.getByLabel('Date').selectOption(date);
    await expect(page.getByRole('button', { name: 'Book 9:00 AM' }), date).toBeVisible();
  }
  await context.close();
});

test('a visitor in India sees the same slot at the right local time on both days', async ({ browser }) => {
  const context = await visitor(browser, 'Asia/Kolkata');
  const page = await context.newPage();
  await page.goto('/');
  await page.getByLabel('Date').selectOption('2026-03-07');
  await expect(page.getByRole('button', { name: 'Book 7:30 PM' })).toBeVisible(); // 14:00 UTC
  await page.getByLabel('Date').selectOption('2026-03-08');
  await expect(page.getByRole('button', { name: 'Book 6:30 PM' })).toBeVisible(); // 13:00 UTC
  await context.close();
});
```

Pick dates on both sides of a change, and a visitor whose time zone does not change on the same day. India has no daylight saving time, so any shift in what that visitor sees comes from the app.

## Test 2: two visitors, one slot

Open two separate browser contexts, so the visitors share no cookies or session. Fill both forms, then click both buttons in the same `Promise.all`.

```ts file=booking.spec.ts
test('two visitors race for the last slot and only one gets it', async ({ browser, request }) => {
  const [a, b] = await Promise.all([visitor(browser, 'America/New_York'), visitor(browser, 'Europe/London')]);
  const [pa, pb] = await Promise.all([a.newPage(), b.newPage()]);
  for (const [page, name] of [[pa, 'Ada'], [pb, 'Grace']] as const) {
    await page.goto('/');
    await page.getByLabel('Date').selectOption('2026-03-09');
    await page.getByLabel('Your name').fill(name);
    await expect(page.getByRole('listitem').nth(1).getByRole('button')).toBeEnabled();
  }
  // The two visitors see the same slot at different local times, so pick it by position, not by label.
  await Promise.all([pa.getByRole('listitem').nth(1).getByRole('button').click(), pb.getByRole('listitem').nth(1).getByRole('button').click()]);
  await expect(pa.getByRole('status')).not.toHaveText('');
  await expect(pb.getByRole('status')).not.toHaveText('');
  const texts = [await pa.getByRole('status').textContent(), await pb.getByRole('status').textContent()];
  expect(texts.filter(t => t?.startsWith('Booked')).length, texts.join(' | ')).toBe(1);
  const saved = await (await request.get('/api/bookings')).json();
  expect(saved, 'one saved booking for the slot').toHaveLength(1);
  await a.close(); await b.close();
});
```

Two details matter here:

- **Check what was saved, not only what was shown.** The last assertion reads the saved bookings from the server. A screen can say "That time was just taken" to one visitor while the database holds two rows.
- **Expect exactly one winner.** The test does not care which visitor wins. It cares that one does.

The buggy server checks whether the slot is free, waits for the database, then writes. Both requests pass the check before either writes. The fixed server checks and writes with nothing in between. In a real app, put a unique constraint on the slot in your database and treat its error as "taken".

## What this does not prove

A browser race is a signal, not a proof. Two clicks in the same instant do not always overlap on a real server, so a passing run is weaker evidence than a failing one. Our buggy demo made the gap 50 milliseconds wide on purpose. Back this test with one that sends many booking requests for one slot straight to your API, and keep the browser test for the part only a browser can show: what each visitor sees.

## Keep it running

Run these tests on every pull request. For a live booking page, run the booking path with a test business or a test calendar, and stop before any real appointment is created. A deployed app can break time handling without a code change, for example after a library or server time zone update, so a scheduled run catches what a pull request check cannot.

You can also describe this flow in plain English and have [Molar run it in a real browser](/verify), then keep it as a Playwright test. A test saved in Molar can [run on a schedule you choose](/solutions/scheduled-checks), such as every hour. The code in this guide is not imported into Molar.

## The demo code

Save the code blocks marked `booking.spec.ts` above, in order, as one file. Save the two blocks below as `app.mjs` and `playwright.config.ts`. Install `@playwright/test`, and run `MODE=fixed npx playwright test` or `MODE=buggy npx playwright test`. We ran it with Playwright 1.60 and Node 26.

```js file=app.mjs
// Small booking app used to show the tests. MODE=buggy has two bugs: a fixed UTC offset and a check-then-write race.
import http from 'node:http';
const MODE = process.env.MODE || 'fixed';
const PORT = Number(process.env.PORT || 4301);
const ZONE = 'America/New_York';
const HOURS = [9, 10];
let bookings = [];

// The instant when it is `hour`:00 in New York on `date` (YYYY-MM-DD).
function startUtc(date, hour) {
  const [y, m, d] = date.split('-').map(Number);
  if (MODE === 'buggy') return new Date(Date.UTC(y, m - 1, d, hour + 5)).toISOString(); // always UTC-5
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hour: 'numeric', hourCycle: 'h23' });
  for (const offset of [4, 5]) {
    const guess = new Date(Date.UTC(y, m - 1, d, hour + offset));
    if (Number(fmt.format(guess)) === hour) return guess.toISOString();
  }
  throw new Error('no such local time');
}
const slotsFor = date => HOURS.map(h => { const s = startUtc(date, h); return { id: s, startUtc: s, taken: bookings.some(b => b.slot === s) }; });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type }); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Book a visit</title></head><body>
<h1>Book a visit</h1>
<label>Date <select id="date"><option>2026-03-07</option><option>2026-03-08</option><option>2026-03-09</option></select></label>
<label>Your name <input id="name"></label>
<ul id="slots"></ul><p id="status" role="status"></p>
<script>
const fmt = iso => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
async function load(){
  const r = await fetch('/api/slots?date=' + document.getElementById('date').value); const slots = await r.json();
  document.getElementById('slots').innerHTML = '';
  for (const s of slots) { const li = document.createElement('li'); const b = document.createElement('button');
    b.textContent = 'Book ' + fmt(s.startUtc); b.disabled = s.taken; b.onclick = () => book(s); li.append(b); document.getElementById('slots').append(li); }
}
async function book(s){
  const r = await fetch('/api/book', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slot: s.id, name: document.getElementById('name').value }) });
  document.getElementById('status').textContent = r.ok ? 'Booked ' + fmt(s.startUtc) : 'That time was just taken';
  load();
}
document.getElementById('date').onchange = load; load();
</script></body></html>`;

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/') return send(res, 200, page, 'text/html');
  if (url.pathname === '/api/slots') return send(res, 200, slotsFor(url.searchParams.get('date')));
  if (url.pathname === '/api/bookings') return send(res, 200, bookings);
  if (url.pathname === '/__reset') { bookings = []; return send(res, 200, { ok: true }); }
  if (url.pathname === '/api/book' && req.method === 'POST') {
    let raw = ''; for await (const c of req) raw += c; const { slot, name } = JSON.parse(raw);
    if (MODE === 'buggy') {
      const taken = bookings.some(b => b.slot === slot);
      await sleep(50); // the database round trip between the check and the write
      if (taken) return send(res, 409, { error: 'taken' });
      bookings.push({ slot, name }); return send(res, 201, { ok: true });
    }
    if (bookings.some(b => b.slot === slot)) return send(res, 409, { error: 'taken' }); // check and write with no await between
    bookings.push({ slot, name }); return send(res, 201, { ok: true });
  }
  send(res, 404, 'not found', 'text/plain');
}).listen(PORT);
```

```ts file=playwright.config.ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4301' },
  webServer: { command: 'node app.mjs', url: 'http://localhost:4301', reuseExistingServer: false, env: { MODE: process.env.MODE || 'fixed', PORT: '4301' } },
});
```
