import {readFileSync} from 'node:fs';
import {esc,icon,cloneNote} from './components.mjs';
import {cloneCatalog} from './clone-catalog.mjs';

const brands=JSON.parse(readFileSync(new URL('../assets/brands/source-manifest.json',import.meta.url))).assets;
const mark=(id,cls='')=>brands[id]?`<img class="${cls}" src="/assets/brands/${esc(brands[id].file)}" width="40" height="40" alt="" loading="lazy" decoding="async">`:icon('globe');
export const setupCommand='npm install -g @molar/cli';
export const agentPrompt=`Set up Molar for this project using https://docs.molar.it/docs/getting-started/for-agents and https://docs.molar.it/docs/getting-started/install.

Run npx molar-agent init --json from the project root. Inspect existing configuration before editing it. Follow the documented CLI installation and authentication steps; ask me for any credentials or access you need and never put secrets in source files.

Once configured, check that this app loads at its local development URL. Use the documented execution mode that can reach that URL. Read the actual result and captured steps, report any failure or setup blocker, and suggest the next check. Do not claim a check passed without a completed result.`;

export function quickCommand(){return `<div class="quick-command"><span class="quick-command-label">Install the CLI</span><div class="code-window"><code>${setupCommand}</code><button type="button" class="copy-button" data-copy aria-label="Copy install command">${icon('copy')}<span>Copy</span></button><span class="copy-status sr-only" role="status"></span></div><p>Needs Node.js 18+. Then run <code>molar login</code>. <a href="https://docs.molar.it/docs/getting-started/install" data-track="setup-docs">Setup guide ${icon('arrow')}</a></p></div>`}

export function agentHandoff(){return `<details class="agent-handoff"><summary>${icon('code')}<span>Let your coding agent set it up</span>${icon('chevron')}</summary><div class="agent-handoff-content"><p>Paste this into Claude Code, Codex, or Cursor from your project.</p><button type="button" class="button button-outline" data-copy-agent>${icon('copy')}<span>Copy agent prompt</span></button><p class="agent-copy-status" role="status"></p><details class="agent-prompt-preview"><summary>Read the prompt</summary><pre data-agent-prompt>${esc(agentPrompt)}</pre></details><div class="agent-setup-links"><a class="text-link" href="https://mcp.molar.it">Connect through MCP ${icon('arrow')}</a><a class="text-link" href="https://docs.molar.it/docs/getting-started/for-agents" data-track="agent-docs">Agent setup docs ${icon('arrow')}</a></div></div></details>`}

// Membership / credits confirmed by the founder in this task, 2026-09-06.
export function startupPrograms({quiet=false}={}){return `<section class="startup-programs${quiet?' startup-programs-quiet':''}" aria-labelledby="startup-programs-title"><div class="wrap"><div class="startup-programs-intro"><h2 id="startup-programs-title">${quiet?'Startup programs':'Supported by startup programs'}</h2>${quiet?'<p>Molar is a member of these programs, which provide cloud credits and resources. They don’t invest in Molar or endorse it.</p>':''}</div><ul>${[
 ['google-startups','Google for Startups Cloud Program','https://cloud.google.com/startup'],
 ['microsoft-startups','Microsoft for Startups','https://www.microsoft.com/en-us/startups'],
 ['aws-activate','AWS Activate','https://aws.amazon.com/startups/credits/'],
 ['razorpay-rize','Razorpay Rize','https://razorpay.com/rize/'],
].map(([id,name,href])=>`<li><a href="${href}">${mark(id)}<span>${name}</span></a></li>`).join('')}</ul></div></section>`}

export function catalogPreview(){const picks=cloneCatalog.map(row=>row.id);return `<section class="catalog-preview"><div class="wrap catalog-preview-layout"><div><h2>Your app uses other services.<br>Test it without the real ones.</h2><a class="text-link" href="/products/clones#clone-catalog" data-track="clone-catalog">See all 5 services ${icon('arrow')}</a>${cloneNote()}</div><ul>${picks.map(id=>{const item=cloneCatalog.find(row=>row.id===id);return `<li><a href="https://docs.molar.it/docs/clones/vendors/${id}">${mark(id).replace(' loading="lazy"','')}<span>${esc(item.name)}</span></a></li>`}).join('')}</ul></div></section>`}

export function fullCloneCatalog(){return `<section class="section clone-catalog-section" id="product-capabilities"><div class="wrap" id="clone-catalog" data-clone-catalog><div class="catalog-heading"><h2>Find the services<br>your app depends on.</h2><p>The five mock services, with the supported operations and setup for each.</p></div><div class="catalog-coverage"><div><h3>5 services</h3><p>Create and inspect records. Use supported clock, callback, snapshot, and reset controls to repeat your test.</p></div></div><ul class="catalog-list">${cloneCatalog.map(({id,name,tier,description})=>`<li data-catalog-entry data-tier="${tier}"><a href="https://docs.molar.it/docs/clones/vendors/${id}"><div class="catalog-brand">${mark(id)}</div><div class="catalog-entry-copy"><div><h3>${esc(name)}</h3></div><p>${esc(description)}</p><span class="catalog-entry-link">View coverage & setup ${icon('arrow')}</span></div></a></li>`).join('')}</ul>${cloneNote()}<div class="catalog-foot"><p>Each service covers specific API paths. Review its documentation before adding it to your test.</p><a class="text-link" href="/contact" data-track="clone-request">Need a different service? ${icon('arrow')}</a></div></div></section>`}
