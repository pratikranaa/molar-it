import {coverArt,coverTint} from './cover-art.mjs';

export const featuredGuides = [
  {path:'/blog/test-stripe-without-real-cards',title:'Test Stripe without charging a real card.',description:'Check the charge, the webhook and the customer’s access together.',kind:'clones',label:'Payments'},
  {path:'/blog/required-status-checks-merge-gate',title:'Make the right checks required before merge.',description:'Block a release when a test fails.',kind:'guard',label:'Release checks'},
  {path:'/blog/ai-agents-future-software-testing',title:'Let coding agents test their changes.',description:'Your agent runs the app in a browser and reads the result.',kind:'platform',label:'Coding agents'},
];

export const guidePreview = (guide,{compact=false}={}) => `<a class="guide-preview${compact?' guide-preview-compact':''}" href="${guide.path}"><div class="guide-art cover-${coverTint(guide.path.split('/').pop())}">${coverArt(guide.path.split('/').pop(),guide.kind)}</div><div class="guide-preview-copy"><strong>${guide.title}</strong>${compact?'':`<p>${guide.description}</p>`}<span>Read guide <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></span></div></a>`;

export function guideShelf(){return `<section class="section guide-shelf"><div class="wrap"><div class="section-heading"><h2>Guides for payments,<br>sign-in and release checks.</h2><div><a class="text-link" href="/blog">Browse all guides <span aria-hidden="true">→</span></a></div></div><div class="guide-shelf-grid">${featuredGuides.map(guide=>guidePreview(guide)).join('')}</div></div></section>`;}
