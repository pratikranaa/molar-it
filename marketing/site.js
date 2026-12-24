(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const nav = $('#main-nav');
  const toggle = $('.mobile-toggle');
  const groups = $$('.nav-group');
  const authLinks = $$('[data-site-auth-link]');
  const dashboardLinks = $$('[data-site-dashboard]');
  const appOrigin = 'https://app.molar.it';
  let authCheckedAt = 0;
  let authRequest;
  let authController;
  let authRequestGeneration = 0;
  let authTrailingTimer;
  const setSignedOut = () => {
    authLinks.forEach(link => {
      link.href = `${appOrigin}/login`;
      link.querySelector('[data-site-auth-label]').textContent = 'Sign in';
      link.removeAttribute('aria-label');
      link.removeAttribute('title');
    });
    dashboardLinks.forEach(link => {
      link.href = `${appOrigin}/signup`;
      link.querySelector('[data-site-dashboard-label]').textContent = 'Get started';
      link.setAttribute('data-track', 'signup-nav');
    });
  };
  const setSignedIn = name => {
    authLinks.forEach(link => {
      link.href = `${appOrigin}/`;
      link.querySelector('[data-site-auth-label]').textContent = name;
      link.title = name;
      link.setAttribute('aria-label', `Open dashboard for ${name}`);
    });
    dashboardLinks.forEach(link => {
      link.href = `${appOrigin}/`;
      link.querySelector('[data-site-dashboard-label]').textContent = 'Dashboard';
      link.setAttribute('data-track', 'dashboard-nav');
    });
  };
  const refreshSiteSession = force => {
    const now = Date.now();
    if (!force && now - authCheckedAt < 5000) {
      clearTimeout(authTrailingTimer);
      authTrailingTimer = setTimeout(() => refreshSiteSession(true), 5000 - (now - authCheckedAt));
      return authRequest;
    }
    clearTimeout(authTrailingTimer);
    authCheckedAt = now;
    authController?.abort();
    const controller = new AbortController();
    authController = controller;
    const generation = ++authRequestGeneration;
    const timeout = setTimeout(() => controller.abort(), 4000);
    authRequest = fetch(`${appOrigin}/api/v1/site-session`, { credentials: 'include', cache: 'no-store', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(session => {
        if (generation !== authRequestGeneration) return;
        const name = session?.authenticated === true && typeof session.displayName === 'string' && session.displayName.trim()
          ? session.displayName.trim()
          : null;
        if (name) setSignedIn(name); else setSignedOut();
      })
      .catch(() => { if (generation === authRequestGeneration) setSignedOut(); })
      .finally(() => { clearTimeout(timeout); if (authController === controller) authController = null; if (generation === authRequestGeneration) authRequest = null; });
    return authRequest;
  };
  refreshSiteSession(true);
  window.addEventListener('focus', () => refreshSiteSession(false));
  window.addEventListener('pageshow', event => { if (event.persisted) refreshSiteSession(true); });
  let hoverTimer;
  const cancelHover = () => clearTimeout(hoverTimer);
  const closeGroups = except => {
    cancelHover();
    groups.forEach(group => { if (group !== except) group.open = false; });
  };
  const mobileQuery = matchMedia('(max-width: 900px)');
  const setMobileOpen = open => {
    nav?.classList.toggle('is-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    $('path',toggle)?.setAttribute('d',open?'m6 6 12 12M18 6 6 18':'M4 6h16M4 12h16M4 18h16');
    if (!open) closeGroups();
  };
  // Clean-room hover-intent implementation; no third-party code copied.
  // Context: https://www.nngroup.com/articles/timing-exposing-content/
  // A short initial dwell avoids fly-by opens. Once browsing, switch in the same
  // frame; independent open/close timers previously left a visible blank gap.
  groups.forEach(group => {
    group.addEventListener('toggle', () => { if (group.open) closeGroups(group); });
    $('summary', group).addEventListener('click', cancelHover);
    group.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || mobileQuery.matches) return;
      cancelHover();
      if (group.open) return;
      const open = () => { closeGroups(group); group.open = true; };
      if (groups.some(item => item.open)) open();
      else hoverTimer = setTimeout(open, 100);
    });
    group.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse' || mobileQuery.matches) return;
      cancelHover();
      hoverTimer = setTimeout(() => {
        if (!group.contains(document.activeElement)) group.open = false;
      }, 180);
    });
  });
  toggle?.addEventListener('click', () => setMobileOpen(!nav.classList.contains('is-open')));
  mobileQuery.addEventListener('change', () => setMobileOpen(false));
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) { closeGroups();setMobileOpen(false); }
    if (event.target.closest('.main-nav a')) { closeGroups();setMobileOpen(false); }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    cancelHover();
    const open = groups.find(group => group.open);
    if (open) { open.open = false; $('summary', open).focus(); }
    else if (nav?.classList.contains('is-open')) { setMobileOpen(false);toggle.focus(); }
  });
  nav?.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget) && event.relatedTarget!==toggle) {closeGroups();setMobileOpen(false);}
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const selectTab = (tabs, index, activate) => {
    tabs.forEach((tab,i) => { tab.setAttribute('aria-selected',String(i===index)); tab.tabIndex=i===index?0:-1; });
    activate(index);
  };
  const wireTabs = (tabs, activate) => tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => selectTab(tabs,index,activate));
    tab.addEventListener('keydown', event => {
      const direction = event.key==='ArrowRight'||event.key==='ArrowDown'?1:event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:0;
      const next = event.key==='Home'?0:event.key==='End'?tabs.length-1:direction?(index+direction+tabs.length)%tabs.length:null;
      if(next===null) return;
      event.preventDefault(); selectTab(tabs,next,activate); tabs[next].focus();
    });
  });
  $$('[data-showcase]').forEach(root => {
    const tabs=$$('[data-showcase-tab]',root);
    wireTabs(tabs,index => { $$('[role=tabpanel]',root).forEach((panel,i) => panel.hidden=i!==index); });
  });
  const scenes=$$('[data-motion-scene]');
  const sceneObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>entry.target.classList.toggle('is-in-view',entry.isIntersecting&&!document.hidden&&!reducedMotion.matches));
  },{threshold:.18});
  scenes.forEach(scene=>sceneObserver.observe(scene));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)scenes.forEach(scene=>scene.classList.remove('is-in-view'));
    else scenes.forEach(scene=>{sceneObserver.unobserve(scene);sceneObserver.observe(scene)});
  });
  $$('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
    const root=button.closest('.code-window');
    const text=$('code',root).textContent;
    const status=$('.copy-status',root);
    try{await navigator.clipboard.writeText(text);if(button.closest('.quick-command'))window.MolarAnalytics?.track('cta_click',{cta:'setup-command-copied'});$('span',button).textContent='Copied';status.textContent=button.closest('.article-code')?'Example copied to clipboard.':'Command copied to clipboard.';setTimeout(()=>$('span',button).textContent='Copy',2000)}
    catch{status.textContent='Copy is unavailable in this browser. Select the command and copy it manually.';status.classList.remove('sr-only')}
  }));
  $('#contact-form')?.addEventListener('submit',event=>{
    event.preventDefault();const form=event.currentTarget;
    if(!form.reportValidity()) return;
    const values=new FormData(form);
    const subject=`Molar — ${values.get('interest')}`;
    const body=`Hi Molar,\n\n${values.get('message')}\n\n${values.get('name')}\n${values.get('email')}`;
    const href=`mailto:pratik@molar.it?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const link=document.createElement('a');link.href=href;link.click();
    $('.form-status',form).textContent='Your email draft is ready. Send it from your mail app, or email pratik@molar.it directly.';
  });
  // Retain the actual captured poster until playback starts, including on a slow connection.
  $$('[data-recording]').forEach(root=>{
    const video=$('video',root), button=$('[data-recording-start]',root), label=$('[data-recording-label]',root);
    button.hidden=false;video.controls=false;
    video.addEventListener('playing',()=>{button.hidden=true;video.controls=true;video.tabIndex=0;video.focus({preventScroll:true})});
    button.addEventListener('click',async()=>{
      button.disabled=true;button.setAttribute('aria-busy','true');label.textContent='Loading recording…';
      try{if(video.error)video.load();await video.play()}
      catch{label.textContent='Try playback again';button.setAttribute('aria-label','Try playback again')}
      finally{button.disabled=false;button.removeAttribute('aria-busy')}
    });
  });
  const search=$('[data-blog-search]');
  const filterButtons=$$('[data-blog-filter]');
  let category='all';
  function filterBlog(){
    const query=search?.value.trim().toLowerCase()||'';let count=0;
    $$('[data-blog-entry]').forEach(entry=>{const show=(category==='all'||entry.dataset.category===category)&&entry.textContent.toLowerCase().includes(query);entry.hidden=!show;if(show)count++});
    const empty=$('[data-blog-empty]');if(empty)empty.hidden=count!==0;
    const status=$('[data-blog-count]');if(status)status.textContent=`${count} ${count===1?'article':'articles'}`;
  }
  search?.addEventListener('input',filterBlog);
  filterButtons.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.blogFilter;filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));filterBlog()}));
})();

// Code blocks that scroll sideways fade at the edge that still has content, so a long command never looks cut off.
(()=>{
  const blocks=[...document.querySelectorAll('.code-window pre')];
  if(!blocks.length)return;
  const mark=pre=>{
    const more=pre.scrollWidth>pre.clientWidth+1&&pre.scrollLeft+pre.clientWidth<pre.scrollWidth-1;
    const back=pre.scrollLeft>1;
    pre.dataset.scroll=[more&&'more',back&&'back'].filter(Boolean).join(' ');
  };
  blocks.forEach(pre=>{mark(pre);pre.addEventListener('scroll',()=>mark(pre),{passive:true})});
  addEventListener('resize',()=>blocks.forEach(mark));
  if('ResizeObserver' in window)blocks.forEach(pre=>new ResizeObserver(()=>mark(pre)).observe(pre));
})();

// The site address a visitor typed in the check box goes with them to sign-up and fills the first screen there.
// verify.js stores it (this tab only, never sent anywhere by itself); the dashboard re-checks it and only fills a box.
// SITE-CARRY-BEGIN
// Only scheme, host, port and path are ever carried: a pasted link can hold a token (query, fragment) or user:password@.
const carriedSite=stored=>{
  try{
    if(typeof stored!=='string'||!stored||stored.length>300||/\s/.test(stored))return null;
    const site=new URL(/^https?:\/\//i.test(stored)?stored:`https://${stored}`);
    if(!/^https?:$/.test(site.protocol)||!site.hostname.includes('.'))return null;
    return site.origin+(site.pathname==='/'?'':site.pathname);
  }catch{return null}
};
window.molarCarriedSite=carriedSite;
const signupHrefWithSite=(href,stored)=>{
  try{
    const link=new URL(href,location.href);
    if(link.origin!=='https://app.molar.it'||link.pathname!=='/signup'||link.searchParams.has('next'))return href;
    const site=carriedSite(stored);
    if(!site)return href;
    link.searchParams.set('next',`/onboarding?site=${encodeURIComponent(site)}`);
    return link.toString();
  }catch{return href}
};
// SITE-CARRY-END
document.addEventListener('click',event=>{
  const link=event.target instanceof Element?event.target.closest('a[href]'):null;
  if(!link)return;
  let stored=null;
  try{stored=sessionStorage.getItem('molar-site')}catch{}
  const next=signupHrefWithSite(link.getAttribute('href'),stored);
  if(next!==link.getAttribute('href'))link.setAttribute('href',next);
},true);
