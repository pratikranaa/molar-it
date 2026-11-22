import {APP, icon} from './components.mjs';
import {productGraphic} from './product-graphics.mjs';

export function entryNote() {
  return `<p class="entry-note">Free during the beta · Up to 25 hosted runs a day · No card</p>`;
}

export function firstStep(platform=false) {
  return `<section class="section first-step" id="start"><div class="wrap first-step-grid"><div><h2>Try it on a public page.</h2><p>Enter a web address and what should be on the page. Molar opens it in a browser and tells you if it is there.</p><a class="button button-outline" href="/verify" data-track="trial-hero">Check a public page ${icon('arrow')}</a><span class="first-step-note">No signup · Read-only · Public pages</span></div><div class="first-step-path"><ol><li><span>${icon('globe')}</span><div><h3>Enter a web address</h3><p>A page you own or may check.</p></div></li><li><span>${icon('cursor')}</span><div><h3>Say what should be there</h3><p>For example, a heading.</p></div></li><li><span>${icon('trace')}</span><div><h3>See the result</h3><p>Pass or fail, with a screenshot of the page.</p></div></li></ol><div class="first-step-next"><strong>Ready for your own app?</strong><p>We’ll help you set up a test account, connected services and your first checks.</p><div><a href="${APP}">Create a free workspace ${icon('arrow')}</a><a href="/contact">Talk to us ${icon('arrow')}</a></div></div></div></div></section>`;
}

export function platformFoundation() {
  return `<section class="section platform-foundation"><div class="wrap"><div class="section-heading"><h2>Get the file, the data,<br>and the run status.</h2><p>Use the returned file or data in your next tool. If the task stops, inspect the recorded steps to see where.</p></div><div class="foundation-output"><div class="foundation-browser">${productGraphic('platform')}<p>You supply the task and authorized access. Molar reads the page before acting.</p></div><div class="foundation-connector" aria-hidden="true">${icon('arrow')}</div><dl><div><dt>${icon('check')} Status</dt><dd>Completed, failed, or blocked.</dd></div><div><dt>${icon('file')} Output</dt><dd>The requested data or file, when captured.</dd></div><div><dt>${icon('trace')} Browser record</dt><dd>The steps and available screenshots from the run.</dd></div></dl></div><div class="foundation-links"><a href="/platform/browser-agents">How browser agents work ${icon('arrow')}</a><a href="/platform/live-view">Follow a run ${icon('arrow')}</a><a href="/platform/developer-tools">Connect your tools ${icon('arrow')}</a></div></div></section>`;
}
