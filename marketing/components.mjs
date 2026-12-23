import {featureVisual} from './illustrations.mjs';
import {productGraphic} from './product-graphics.mjs';
import {featuredGuides,guidePreview} from './guide-previews.mjs';
export const APP = 'https://app.molar.it/signup';
export const DOCS = 'https://docs.molar.it';
export const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const icon = (name, cls='') => {
  const paths = {
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>', chevron:'<path d="m7 10 5 5 5-5"/>', check:'<path d="m5 12 4 4L19 6"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16"/>',
    layers:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 17l10 5 10-5"/>',
    shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6ZM8 11l3 3 5-5"/>',
    trace:'<path d="M3 12h4l3-8 4 16 3-8h4"/>', code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-16-2 20"/>',
    mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h3"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    cursor:'<path d="m5 3 14 10-7 1-3 7Z"/>', bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8Z"/>',
    branch:'<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><path d="M6 7v10m0-6h6a6 6 0 0 0 6-4"/>',
    file:'<path d="M14 2H5v20h14V7Zm0 0v6h5M8 12h8m-8 4h8"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>', terminal:'<path d="m4 6 6 6-6 6m10 0h6"/>',
    replay:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>', download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    play:'<path d="m8 4 12 8-12 8Z"/>', pause:'<path d="M8 5v14m8-14v14"/>', x:'<path d="m6 6 12 12M6 18 18 6"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>', users:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M17 4a3 3 0 0 1 0 6m1 4c3 0 4 2 4 5v2"/>',
  };
  return `<svg class="icon ${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.globe}</svg>`;
};
export const logo = `<span>Molar<span class="brand-dot">.</span></span>`;
const menus = [
  ['Platform',[
    ['/platform','Platform overview','Automate work across the web.','globe'],
    ['/platform/browser-agents','Browser agents','Complete tasks across websites.','cursor'],
    ['/platform/live-view','Live view & recordings','Watch a run and replay its steps.','trace'],
    ['/platform/swarm','Multi-user tests','Test one flow across several accounts.','users'],
    ['/platform/developer-tools','Developer tools','Run checks from the CLI or an MCP client.','code'],
    ['/platform/launch-browser','Launch a browser','A stealth browser for your agents and scripts.','globe'],
    ['/platform/saved-tests','Saved tests','Playwright tests in your repo, run on every push.','branch'],
    ['/platform/coverage','Coverage','See which pages your tests reach.','map'],
  ]],
  ['Products',[
    ['/products/cartographer','Cartographer','Explore your app and record each step.','map'],
    ['/products/clones','Clones','Test Stripe, email, SMS and sign-in without the real services.','layers'],
    ['/products/clones#clone-catalog','Clone catalog','Find a service and check its API coverage.','search'],
    ['/products/guard','Guard','Run your checks on pull requests and on a schedule.','shield'],
    ['/products/trace','Trace','See the step, request and screenshot behind a failure.','trace'],
    ['/products/mender','Mender','Review a suggested fix for a failed check.','bolt']
  ]],
  ['Solutions',[
    ['/solutions/coding-agents','Coding agents','Let your agent test its changes.','code'],
    ['/solutions/checkout-testing','Checkout & payments','From a payment to a confirmed order.','card'],
    ['/solutions/authentication-testing','Sign-in & onboarding','Accounts, email codes, and access.','lock'],
    ['/solutions/team-workflows','Team workflows','Invites, roles, and permissions.','users'],
    ['/solutions/preview-deployments','Preview deployments','Check the change before you merge.','branch'],
    ['/solutions/scheduled-checks','Scheduled checks','Run tests against the live site on a schedule.','replay'],
    ['/solutions/workflow-automation','Browser automation','Forms, portals, files, and repeat work.','cursor'],
    ['/solutions/web-data-extraction','Web data extraction','Turn page content into usable data.','file'],
    ['/solutions/integration-testing','Integration-heavy apps','Payments, auth, messaging, webhooks.','layers'],
    ['/solutions/startups','Startups & small teams','Keep shipping with repeatable QA.','bolt']
  ]],
  ['Resources',[
    ['/ask','Ask Molar','Find an answer with sources.','search'],
    [DOCS,'Documentation','Get from setup to your first run.','file'],
    ['https://mcp.molar.it','MCP setup','Connect Claude Code, Codex, Cursor, and more.','code'],
    ['/blog','Guides & field notes','Practical lessons in software QA.','file'],
    ['/resources','Developer resources','CLI, API, MCP, and Playwright.','terminal'],
    ['/benchmarks','Benchmarks','Public scores, judges and caveats.','trace'],
    ['/vs','Comparisons','How Molar differs from tools you know.','file'],
    ['/company','Company','Why we are building Molar.','users'],
    ['/changelog','Changelog','See what is new in Molar.','branch'],
    ['/contact','Talk to the team','Find the right setup for your app.','mail']
  ]]
];
const menuLink = ([href,title,desc,i],active,graphic=false) => `<a href="${href}"${href===active?' aria-current="page"':''}${graphic?' class="nav-product"':''}>${graphic?productGraphic(href.split('/').pop(),{compact:true}):`<span class="nav-icon">${icon(i)}</span>`}<span class="nav-link-copy"><strong>${title}${(title==='Mender'||title==='Multi-user tests')?'<small class="preview-label">Preview</small>':''}</strong><span>${desc}</span></span>${icon('arrow','nav-arrow')}</a>`;
function menuBody(label,items,active){
  if(label==='Products')return `<div class="dropdown-links product-menu-links" aria-label="Products">${items.filter(item=>item[1]!=='Clone catalog').map(item=>menuLink(item,active,true)).join('')}</div><div class="dropdown-bottom"><a href="/products/clones#clone-catalog">${icon('layers')} Explore the clone catalog <span class="menu-link-note">Payments, email, sign-in and more</span>${icon('arrow')}</a><a href="/#products">How the products work together ${icon('arrow')}</a></div>`;
  if(label==='Platform')return `<a class="menu-platform-feature" href="/platform">${productGraphic('platform',{compact:true})}<strong>Give a browser the task.</strong><span>Bring back the file, the data and a record of what happened.</span><span class="text-link">Explore the platform ${icon('arrow')}</span></a><div class="dropdown-links" aria-label="Platform">${items.map(item=>menuLink(item,active)).join('')}</div><div class="dropdown-bottom"><span>From one browser task to your coding workflow.</span><a href="https://mcp.molar.it">Connect through MCP ${icon('arrow')}</a></div>`;
  if(label==='Resources')return `<div class="menu-guides">${featuredGuides.slice(0,2).map(guide=>guidePreview(guide,{compact:true})).join('')}</div><div class="dropdown-links" aria-label="Resources">${items.map(item=>menuLink(item,active)).join('')}</div><div class="dropdown-bottom"><a href="/docs">Start with the quickstart ${icon('arrow')}</a><a href="/examples/agent-checkout-run">See a real agent run ${icon('arrow')}</a></div>`;
  const groups=[['Build and release',items.filter((_,i)=>[0,4,8].includes(i))],['Test customer actions',items.filter((_,i)=>[1,2,3,7].includes(i))],['Automate browser work',items.filter((_,i)=>[5,6].includes(i))]];
  return `<div class="solution-menu-groups">${groups.map(([title,links])=>`<div><p class="menu-group-title">${title}</p><div class="dropdown-links">${links.map(item=>menuLink(item,active)).join('')}</div></div>`).join('')}</div><div class="dropdown-bottom"><a href="/solutions">Find the setup for your task ${icon('arrow')}</a><a href="/contact">Talk to us ${icon('arrow')}</a></div>`;
}
export function header(active='') {
  return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><div class="header-inner"><a class="brand" href="/" aria-label="Molar home">${logo}</a><button class="mobile-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="main-nav">${icon('menu')}</button><nav id="main-nav" class="main-nav" aria-label="Main navigation">${menus.map(([label,items])=>{
    return `<details class="nav-group nav-${label.toLowerCase()}"><summary aria-controls="menu-${label.toLowerCase()}">${label}${icon('chevron')}</summary><div id="menu-${label.toLowerCase()}" class="nav-dropdown"><div class="dropdown-inner">${menuBody(label,items,active)}</div></div></details>`;
  }).join('')}<a class="nav-plain-link" href="/pricing"${active==='/pricing'?' aria-current="page"':''}>Pricing</a><div class="mobile-auth"><a data-site-auth-link href="https://app.molar.it/login"><span data-site-auth-label>Sign in</span></a><a class="button button-primary" data-site-dashboard href="${APP}"><span data-site-dashboard-label>Get started</span> ${icon('arrow')}</a></div></nav><div class="header-actions"><a class="sign-in" data-site-auth-link href="https://app.molar.it/login"><span data-site-auth-label>Sign in</span></a><a class="button button-small button-primary" data-track="signup-nav" data-site-dashboard href="${APP}"><span data-site-dashboard-label>Get started</span> ${icon('arrow')}</a></div></div></header><div class="nav-scrim" aria-hidden="true"></div>`;
}
// Disclaimers asked for by the payment provider (2026-12-23).
export const INDEPENDENCE_LINE='Molar is independent and not affiliated with or endorsed by the companies whose products we mention. Names and logos belong to their owners.';
export const cloneNote=()=>'<p class="independence-note">Molar’s mock services are our own copies for testing. They aren’t made or approved by Stripe, Twilio or the other companies.</p>';
export const resultNote=()=>'<p class="independence-note">A passing check means these steps worked in this run, not that the site has no bugs.</p>';
export const compareNote=(name,when)=>`<p class="independence-note">Molar is independent and isn’t affiliated with or endorsed by ${name}. This comparison was written in ${when} from ${name}’s public pages, and they may have changed since.</p>`;
export function footer(){return `<footer class="site-footer"><div class="wrap footer-grid"><div class="footer-brand"><a class="brand" href="/" aria-label="Molar home">${logo}</a><p>Catch broken flows<br>before your customers do.</p><a class="text-link" href="/contact">Talk to us ${icon('arrow')}</a></div>${menus.map(([title,items])=>`<div class="footer-column"><h2>${title}</h2>${items.map(([href,t])=>`<a href="${href}">${t}</a>`).join('')}</div>`).join('')}</div><div class="wrap footer-bottom"><span>© ${new Date().getFullYear()} Molar Labs</span><div class="footer-meta"><span>Browser testing and automation.</span><p>${INDEPENDENCE_LINE}</p></div><div class="footer-legal"><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/security">Security</a><a href="/subprocessors">Subprocessors</a><a href="/dpa">DPA</a><a href="https://status.molar.it">Status</a><a href="/pricing">Pricing</a></div></div><div class="footer-wordmark" aria-hidden="true"><div class="fw-track">${Array.from({length:4},(_,i)=>`<span class="${i%2?'is-outline':''}">Molar<b>.</b></span>`).join('')}</div><div class="fw-track">${Array.from({length:4},(_,i)=>`<span class="${i%2?'is-outline':''}">Molar<b>.</b></span>`).join('')}</div></div></footer>`}
// Links to the guides that go deeper on a page's topic, with text that says what each covers.
export function guidesStrip(guides){return guides?.length?`<section class="section"><div class="wrap"><div class="section-heading"><h2>Guides</h2><a class="text-link" href="/blog">All guides ${icon('arrow')}</a></div><div class="resource-links">${guides.map(([href,t,d])=>`<a href="${href}"><h3>${esc(t)}</h3><p>${esc(d)}</p>${icon('arrow')}</a>`).join('')}</div></div></section>`:'';}
// Label of the signup button. Pages about running tasks rather than testing use their own wording; add a path here to change it.
export const SIGNUP_LABEL='Test your site';
export const SIGNUP_LABEL_BY_PATH={'/platform':'Try it on your site','/platform/browser-agents':'Try it on your site','/platform/launch-browser':'Try it on your site','/solutions/web-data-extraction':'Try it on your site','/solutions/workflow-automation':'Try it on your site'};
export const signupLabel=path=>SIGNUP_LABEL_BY_PATH[path]||SIGNUP_LABEL;
export function cta(title='See what your next check finds.',description='Create a free workspace and describe the first flow to test.',{href=APP,label=SIGNUP_LABEL,signup=SIGNUP_LABEL}={}){const second=href===APP?['/contact','Talk to us']:[href,href==='/verify'?'Check a public page':href.startsWith('mailto:')?'Email us':'Talk to us'];return `<section class="closing"><div class="wrap closing-inner"><h2>${title}</h2><div><p>${description}</p><div class="actions"><a class="button button-primary" href="${APP}" data-track="signup-footer">${href===APP?label:signup} ${icon('arrow')}</a><a class="button button-outline" href="${second[0]}" data-track="${second[0]==='/verify'?'trial-footer':'contact-footer'}">${second[1]} ${icon('arrow')}</a></div><p class="closing-note">Free during the beta. No card.</p></div></div></section>`}
export function faq(items,{intro='Have a specific workflow in mind?',href='/contact',label='Talk to us'}={}){return `<section class="section faq-section"><div class="wrap faq-layout"><div><h2>Frequently asked questions</h2><p>${intro}<br><a class="text-link" href="${href}">${label} ${icon('arrow')}</a></p></div><div class="faq-list">${items.map(({q,a})=>`<details class="faq"><summary>${esc(q)}<span class="faq-plus" aria-hidden="true"></span></summary><p>${esc(a).replace(/`([^`]+)`/g,'<code>$1</code>')}</p></details>`).join('')}</div></div></section>`}
export const faqsQA = [
  {q:'What does Molar test?',a:'Flows in a real browser: signing in, forms, checkout. Start with a simple page check. Add Clones when you need to test payments, email or uploads.'},
  {q:'How are Clones different from mocks?',a:'A mock returns a canned reply. A clone remembers what your test did, so you can move its clock forward and check a renewal. Each clone covers a documented set of behavior.'},
  {q:'Can I keep using Playwright?',a:'Yes. Run Molar next to your Playwright tests. Exported Playwright tests are in beta, so review each one first.'},
  {q:'Can my coding agent use Molar?',a:'Yes, through the CLI or MCP. It reads the status, screenshots and trace, then tries again.'}
];
export function codeBlock(code,label='Terminal'){return `<div class="code-window"><div class="code-top"><span>${icon('terminal')}${label}</span><button class="copy-button" data-copy aria-label="Copy command">${icon('copy')}<span>Copy</span></button></div><pre><code>${esc(code)}</code></pre><span class="copy-status sr-only" role="status"></span></div>`}
// Route map shared by the home walkthrough and the Resources hero: origin, two branches, destination.
// Connectors are 44px SVG forks between grid columns so they always meet the cards (see motion.css .process-map).
const routeNode = (cls, symbol, title, detail) => `<div class="process-node ${cls}">${icon(symbol)}<strong>${title}</strong><span>${detail}</span></div>`;
const routeFork = inbound => `<svg class="process-fork" viewBox="0 0 44 184" width="44" height="184" fill="none" aria-hidden="true">${inbound
  ? '<path d="M22 92V142H44M0 92H22"/><path class="process-route" pathLength="1" d="M0 92H22V42H44"/><path class="process-arrow" d="M38 37l6 5-6 5M38 137l6 5-6 5"/>'
  : '<path d="M0 142H22V92"/><path class="process-route" pathLength="1" d="M0 42H22V92H44"/><path class="process-arrow" d="M38 87l6 5-6 5"/>'}</svg>`;
export const routeMap = (labels = {}) => `<div class="process-map">${routeNode('process-origin','globe',labels.origin?.[0]||'Your app',labels.origin?.[1]||'Start with a URL')}${routeFork(true)}<div class="process-mid">${routeNode('process-signup','users',labels.signup?.[0]||'Sign up',labels.signup?.[1]||'Verify the email')}${routeNode('process-payment','card',labels.payment?.[0]||'Buy a plan',labels.payment?.[1]||'Confirm payment')}</div>${routeFork(false)}${routeNode('process-destination','check',labels.destination?.[0]||'Open workspace',labels.destination?.[1]||'Check access')}</div>`;

export function visual(kind='explore'){
 if(kind==='explore')return `<figure class="application-map" data-motion-scene aria-label="Application flow map"><figcaption><strong>Your app, mapped out.</strong><span>Example</span></figcaption>${routeMap({origin:['Your app','Start here'],signup:['Create an account','Email verified'],payment:['Buy a plan','Payment received'],destination:['Workspace ready','Access checked']})}<div class="application-map-foot"><span>Follow signup, payment, and account access in this example.</span><a href="/products/cartographer">Explore the app map ${icon('arrow')}</a></div></figure>`;
 return featureVisual(({clones:'checkout',guard:'preview',trace:'live',agent:'automation'})[kind]||kind)
}
