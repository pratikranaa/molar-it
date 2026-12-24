// The address a visitor typed in the check box is added to the sign-up link as the first-screen destination.
//   node --test scripts/carry-site.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../marketing/site.js', import.meta.url), 'utf8');
const body = source.slice(source.indexOf('// SITE-CARRY-BEGIN'), source.indexOf('// SITE-CARRY-END'));
const exported = vm.runInNewContext(`${body}; ({signupHrefWithSite, carriedSite})`, { URL, window: {}, location: { href: 'https://molar.it/' } });
const { signupHrefWithSite, carriedSite } = exported;
const SIGNUP = 'https://app.molar.it/signup';

test('a typed address rides on the sign-up link as the first-screen destination', () => {
  assert.equal(signupHrefWithSite(SIGNUP, 'https://shop.example.com/'), `${SIGNUP}?next=${encodeURIComponent('/onboarding?site=https%3A%2F%2Fshop.example.com')}`);
  assert.equal(signupHrefWithSite(SIGNUP, 'shop.example.com'), `${SIGNUP}?next=${encodeURIComponent('/onboarding?site=https%3A%2F%2Fshop.example.com')}`);
});

test('nothing is added when there is no address, a bad one, or the link is not sign-up', () => {
  for (const stored of [null, '', 'not a site', 'localhost', 'x'.repeat(400)]) {
    assert.equal(signupHrefWithSite(SIGNUP, stored), SIGNUP, String(stored));
  }
  assert.equal(signupHrefWithSite('https://app.molar.it/login', 'shop.example.com'), 'https://app.molar.it/login');
  assert.equal(signupHrefWithSite('https://example.org/signup', 'shop.example.com'), 'https://example.org/signup');
  const already = `${SIGNUP}?next=%2Finvite%2Fabc`;
  assert.equal(signupHrefWithSite(already, 'shop.example.com'), already);
});

test('only scheme, host, port and path are carried: no token, no password', () => {
  assert.equal(carriedSite('https://user:pw@shop.example.com:8443/pricing?token=abc#frag'), 'https://shop.example.com:8443/pricing');
  assert.equal(carriedSite('https://shop.example.com/?token=abc'), 'https://shop.example.com');
  const link = signupHrefWithSite(SIGNUP, 'https://u:p@shop.example.com/a?secret=1#x');
  assert.ok(!/secret|u%3Ap|%40/.test(link), link);
});

test('the check box stores only the carried form, never the raw text', () => {
  const verify = readFileSync(new URL('../verify.js', import.meta.url), 'utf8');
  const line = verify.split('\n').find(l => l.includes('sessionStorage.setItem("molar-site"'));
  assert.ok(line && line.includes('molarCarriedSite(e.target.value)') && !line.includes('setItem("molar-site", e.target.value)'), line);
});
