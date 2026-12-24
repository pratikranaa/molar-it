import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {articles as originalArticles,legal,comparisons} from '../marketing/editorial.mjs';
import {published} from '../content/published.mjs';
const articles=[...published,...originalArticles].sort((a,b)=>b.date.localeCompare(a.date));
import {document} from '../marketing/document.mjs';
import {esc,icon,cta,visual,compareNote} from '../marketing/components.mjs';
import {articleDocument,guideCard} from '../marketing/article-page.mjs';
import {askWorkspace} from '../marketing/ask-workspace.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const save=(path,html)=>{const file=resolve(root,path==='/'?'index.html':path.endsWith('.html')?path.slice(1):path.slice(1)+'.html');mkdirSync(dirname(file),{recursive:true});writeFileSync(file,html)};
const slug=s=>String(s).replace(/<[^>]+>/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');

const prepared=body=>{
  const used={};
  let html=String(body).replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi,(_,text)=>{
    const base=slug(text)||'section';
    used[base]=(used[base]||0)+1;
    return '<h2 id="'+base+(used[base]>1?'-'+used[base]:'')+'">'+text+'</h2>';
  });
  return html.replace(/<table(?![^>]*class="table-scroll")[^>]*>[\s\S]*?<\/table>/gi,t=>'<div class="table-scroll">'+t+'</div>');
};
const legalLinks=[['/privacy','Privacy Policy'],['/terms','Terms of Service'],['/dpa','Data Processing Addendum'],['/subprocessors','Subprocessors'],['/security','Security']];
const toc=(body,legalPage=false)=>{const hs=[...String(body).matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)];return hs.length?'<aside class="reading-sidebar"><strong>On this page</strong><nav aria-label="On this page">'+hs.map(x=>'<a href="#'+x[1]+'">'+x[2].replace(/<[^>]+>/g,'')+'</a>').join('')+'</nav>'+(legalPage?'<strong>Legal</strong><nav aria-label="Legal pages">'+legalLinks.map(([href,label])=>'<a href="'+href+'">'+label+'</a>').join('')+'</nav>':'<a class="text-link" href="/blog">All guides '+icon('arrow')+'</a>')+'</aside>':''};
const description=item=>item.path==='/blog/ai-agents-future-software-testing'?'A practical guide to letting coding agents test their own changes in a browser, with deterministic checks where judgment matters.':item.description;
// Search titles for the comparison pages; the visible heading keeps the short authored title.
const seoTitles={'/blog/e2e-testing-best-practices':'End-to-End Testing Habits for Reliable Tests | Molar','/blog/email-workflow-testing-otp':'Test Email Verification, Invitations & Notifications | Molar','/blog/required-status-checks-merge-gate':'GitHub Required Status Checks: Setup and Flakiness | Molar','/blog/self-healing-test-automation':'Review Self-Healing Test Repairs Safely | Molar','/blog/visual-regression-testing-guide':'Visual Regression Testing: Review Changes Safely | Molar','/blog/plain-english-test-to-playwright-spec':'Plain-English Test to Playwright Spec You Own | Molar','/vs/cypress':'Cypress Alternative: AI Browser Tests vs Cypress | Molar','/vs/mabl':'mabl Alternative: AI Tests Kept as Playwright Code | Molar','/vs/wiremock':'Molar Clones vs WireMock: Stateful Clones vs Mocks | Molar','/blog/claude-code-browser-testing':'Claude Code Browser Testing: Four Ways Compared | Molar','/blog/let-your-coding-agent-verify-its-own-ui-changes':'Let Claude Code or Cursor Check Its Own UI Changes | Molar','/blog/ai-playwright-test-generation':'AI Playwright Test Generation: Task to Reviewed Test | Molar','/blog/end-to-end-testing-for-an-app-an-ai-wrote':'Test an AI-Written App: Five Flows to Cover First | Molar','/blog/why-ai-generated-e2e-tests-fail-on-replay':'Why AI E2E Tests Fail on Replay, and How to Fix Them | Molar','/vs/playwright-trace':'Molar Trace vs Playwright Trace Viewer Compared | Molar','/vs/playwright':'Playwright Alternative? Keep It and Add an AI Agent | Molar','/vs/checkly':'Checkly Alternative: Release Checks and Monitoring | Molar','/vs/qa-wolf':'QA Wolf Alternative: Self-Serve AI QA vs Managed QA | Molar',};
// Who each comparison is about and the month its text was written (first commit of the page in git). Update the month when the facts are re-checked.
const comparedWith={'/vs/qa-wolf':['QA Wolf','November 2026'],'/vs/mabl':['mabl','November 2026'],'/vs/simulithic':['Simulithic','November 2026'],'/vs/checkly':['Checkly','September 2026'],'/vs/cypress':['Cypress','September 2026'],'/vs/playwright':['Playwright','September 2026'],'/vs/wiremock':['WireMock','September 2026'],'/vs/playwright-trace':['Playwright Trace Viewer','September 2026']};
const page=(item,type,legalPage=false)=>{
  let body=prepared(item.body);
  const article=type==='Article';
  if(!article)body=body.replace(/<h1[^>]*>[\s\S]*?<\/h1>/i,'');
  body=body.replace(/\bundefined\b/g,'unset value');
  const compared=comparedWith[item.path];
  if(compared)body+=compareNote(compared[0],compared[1]);
  const crumb=legalPage?'Legal':article?'Guides':'Comparisons';
  const next=article?cta('Try a check on a public page.','Enter a public URL, ask Molar to confirm a visible heading or text, and inspect the captured browser result.',{href:'/verify',label:'Check a public page'}):legalPage?'':cta();
  return document({title:seoTitles[item.path]||item.title+' | Molar',description:description(item),path:item.path,type:type,datePublished:article?item.date:undefined,author:article?(item.author?{type:'Organization',name:item.author}:undefined):undefined,section:item.category,breadcrumbs:article?[{name:'Molar',item:'/'},{name:'Guides',item:'/blog'},{name:item.title,item:item.path}]:legalPage?undefined:[{name:'Molar',item:'/'},{name:'Comparisons',item:'/vs'},{name:item.title,item:item.path}],body:'<main id="main"><section class="article-hero reading-hero"><div class="wrap"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="'+(article?'/blog':'/')+'">'+(article?crumb:'Molar')+'</a>'+(article?'':icon('chevron')+(legalPage?'<span>'+crumb+'</span>':'<a href="/vs">'+crumb+'</a>'))+''+icon('chevron')+'<span>'+esc(item.title)+'</span></nav><h1>'+esc(item.title)+'</h1><p class="article-description">'+inline(description(item))+'</p>'+(article?'<div class="article-meta"><time datetime="'+item.date+'">'+item.date+'</time><span>'+esc(item.readTime)+'</span>'+(item.author?'<span>'+esc(item.author)+'</span>':'')+'</div>':'')+'</div></section><section class="article-layout wrap">'+toc(body,legalPage)+'<article class="article-body">'+body+'</article></section>'+next+'</main>'});
};
const card=x=>guideCard({...x,description:description(x)});
const featured=articles.find(x=>x.path==='/blog/test-stripe-without-real-cards')||articles[0];
const questionSection='<section id="blog-question" class="blog-question-section"><div class="wrap blog-question-layout"><div class="blog-question-intro"><h2>What are you trying to test?</h2><p>Ask a specific question about your test. Get an answer with the guides and documentation behind it.</p><a class="text-link" href="/ask">Open Ask Molar '+icon('arrow')+'</a></div>'+askWorkspace({compact:true})+'</div></section>';
const index='<main id="main" class="blog-page"><section class="reading-hero blog-hero"><div class="wrap"><div class="blog-heading"><div><h1>Guides for testing<br><span>real user flows.</span></h1></div><p>Engineering guidance for browser QA, payment and email integrations, release checks, and coding-agent workflows.</p></div><a class="text-link blog-library-jump" href="#guide-library">Browse all guides '+icon('arrow')+'</a><div class="blog-feature"><div><h2>'+esc(featured.title)+'</h2><p>'+inline(description(featured))+'</p><a class="text-link" href="'+featured.path+'">Read the guide '+icon('arrow')+'</a></div>'+visual('clones')+'</div></div></section>'+questionSection+'<section id="guide-library" class="section"><div class="wrap"><p class="blog-discovery-links"><a class="text-link" href="/ask">Ask a testing question</a> · <a class="text-link" href="/feed.xml">Subscribe via RSS</a></p><div class="blog-controls"><div class="blog-filters" role="group" aria-label="Filter guides"><button type="button" data-blog-filter="all" aria-pressed="true">All</button><button type="button" data-blog-filter="Integrations" aria-pressed="false">Integrations</button><button type="button" data-blog-filter="Engineering" aria-pressed="false">Engineering</button><button type="button" data-blog-filter="Agents" aria-pressed="false">Agents</button></div><label class="blog-search">'+icon('search')+'<input type="search" data-blog-search maxlength="400" placeholder="Search guides" aria-label="Search guides"></label></div><div class="blog-grid">'+articles.map(card).join('')+'</div><p class="blog-count" data-blog-count role="status" aria-live="polite">'+articles.length+' guides</p><div class="blog-empty" data-blog-empty hidden><h2>No guides found</h2><p>Try another search, or get an answer from the Molar source library.</p><button class="button button-primary" type="button" data-use-blog-query>Get an answer to this question '+icon('arrow')+'</button></div></div></section>'+cta('Try a check on a public page.','Enter a public URL and ask Molar to confirm a heading or text. Inspect the result and captured screenshot.',{href:'/verify',label:'Check a public page'})+'</main>';
save('/blog',document({title:'Molar Guides — Browser QA, Integrations & Agents',description:'Practical engineering guides on browser QA, third-party integrations, release confidence, and agent workflows.',path:'/blog',body:index,styles:['ask.css','editorial.css'],scripts:['ask.js']}));
save('/blog/index.html',document({title:'Molar Guides — Browser QA, Integrations & Agents',description:'Practical engineering guides on browser QA, third-party integrations, release confidence, and agent workflows.',path:'/blog',body:index,styles:['ask.css','editorial.css'],scripts:['ask.js']}));
for(const item of articles)save(item.path,articleDocument({...item,description:description(item)},articles));
for(const item of legal)save(item.path,page(item,'WebPage',true));
for(const item of comparisons)save(item.path,page(item,'WebPage'));
// One page that links every comparison, so each is two clicks from the home page.
const vsOrder=x=>{const i=['/vs/qa-wolf','/vs/mabl','/vs/cypress','/vs/playwright','/vs/checkly','/vs/wiremock','/vs/playwright-trace'].indexOf(x.path);return i<0?99:i;};
const comparisonCard=x=>'<a class="blog-entry" href="'+x.path+'"><div class="entry-meta"><span>Comparison</span></div><h2>'+esc(x.title)+'</h2><p>'+esc(description(x))+'</p><span class="read-link">Read comparison '+icon('arrow')+'</span></a>';
const vsIndex='<main id="main" class="blog-page"><section class="reading-hero blog-hero"><div class="wrap"><div class="blog-heading"><div><h1>Molar compared</h1></div><p>How Molar differs from the testing and mocking tools teams already use, and when each one fits.</p></div></div></section><section class="section"><div class="wrap"><div class="blog-grid">'+[...comparisons].sort((a,b)=>vsOrder(a)-vsOrder(b)).map(comparisonCard).join('')+'</div></div></section></main>';
const vsDoc=document({title:'Molar Compared: QA Wolf, mabl, Cypress, Checkly and More',description:'Side-by-side comparisons of Molar with QA Wolf, mabl, Cypress, Playwright, Checkly and WireMock: what each tool does and when to use which.',path:'/vs',breadcrumbs:[{name:'Molar',item:'/'},{name:'Comparisons',item:'/vs'}],body:vsIndex,styles:['editorial.css']});
save('/vs',vsDoc);
save('/vs/index.html',vsDoc);
console.log('Built /blog, '+articles.length+' articles, '+legal.length+' legal pages, and '+comparisons.length+' comparisons.');
