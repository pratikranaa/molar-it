// The example is deterministic; it never submits a real payment or starts a hosted run.
export function sceneFrame(mode, step, delayed=false) {
 const phase=Math.max(0,Math.min(3,step));
 if(mode==='platform') return [
  {first:'Looking for September',second:'Waiting for invoice',result:'Molar opens the billing page.',description:'Find the document that matches your request.',agent:'Open billing',action:'Find September invoice',outcome:'working',evidence:['Not checked yet','Not checked yet','Not checked yet']},
  {first:'September found',second:'Ready to download',result:'September’s invoice is selected.',description:'Molar checks the month and opens the matching document.',agent:'Read invoice',action:'Download invoice',outcome:'working',evidence:['September invoice found','PDF link found','Download pending']},
  {first:'September found',second:'Invoice downloaded',result:'Your invoice is ready.',description:'The browser task returns a file you can use.',agent:'Check file',action:'Check downloaded file',outcome:'passed',evidence:['September invoice found','PDF downloaded','File available']},
  {first:'September found',second:'Invoice downloaded',result:'The invoice and browser steps are ready.',description:'See the browser steps and the downloaded document together.',agent:'Task complete',action:'Run it again',outcome:'passed',evidence:['September invoice found','PDF downloaded','File verified']}
 ][phase];
 const paid=phase>0, callback=phase>1, complete=phase>2, failed=callback&&delayed;
 const access=complete?(delayed?'fail':'ok'):callback?'active':'idle';
 return {
  screen:['billing','checkout','return','billing'][phase],
  url:['northstar.test/billing','pay.payments.test/c/northstar-pro','northstar.test/billing/success','northstar.test/billing'][phase],
  tab:phase===1?'Checkout':'Northstar',
  nodes:{customer:paid?'ok':'active',payment:paid?'ok':'idle',webhook:callback?(delayed?'fail':'ok'):paid?'active':'idle',access},
  states:{
   customer:paid?'Clicked Upgrade to Pro':'Opens checkout',
   payment:paid?'Paid $24':'Ready to pay',
   webhook:callback?(delayed?'Came too late':'Your app was told'):paid?'Waiting to be told':'Waiting for payment',
   access:complete?(delayed?'Still on Free':'Upgraded to Pro'):callback?'Checking the plan':'Not checked yet'
  },
  first:paid?'Paid $24':'Ready to pay',
  second:callback?(delayed?'Came too late':'Your app was told'):'Waiting for payment',
  result:complete?(delayed?'Paid, but still on Free.':'Paid and upgraded.'):callback?(delayed?'The webhook is late.':'Your app was told.'):paid?'Paid.':'Molar acts as your customer.',
  description:complete?(delayed?'Broken step: the webhook came late.':'Every step worked.'):callback?(delayed?'Your app hasn’t heard about the payment yet.':'Now Molar checks the customer’s plan.'):paid?'Now Molar waits for your app to hear about it.':'It upgrades a test account and checks the result.',
  agent:'',
  action:complete?'Start over':callback?'Open billing':paid?'Back to Northstar':'Upgrade to Pro',
  outcome:failed?'failed':complete?'passed':'working',
  plan:callback&&!delayed?'Pro':'Free',
  access:callback&&!delayed?'Full access':'Basic access',
  evidence:[paid?'Paid':'Not checked yet',callback?(delayed?'Late: app not updated':'Your app was told'):'Not checked yet',callback?(delayed?'Still on Free':'Upgraded to Pro'):'Not checked yet']
 };
}

if(typeof document!=='undefined') document.querySelectorAll('[data-app-scene]').forEach(root=>{
 const $=s=>root.querySelector(s), mode=root.dataset.appScene;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let step=mode==='qa'&&motion.matches?3:0, delayed=mode==='qa', userPaused=motion.matches, visible=false, playing=false, timer;
 const canPlay=()=>visible&&!document.hidden&&!userPaused;
 const render=(announce=false)=>{
  const frame=sceneFrame(mode,step,delayed);
  root.dataset.frame=String(step);root.dataset.outcome=frame.outcome;root.dataset.delayed=String(delayed);
  root.querySelectorAll('[data-scene-phase]').forEach((el,i)=>{if(i===step)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');el.classList.toggle('is-complete',i<step)});
  for(const [key,selector] of Object.entries({first:'[data-scene-first]',second:'[data-scene-second]',result:'[data-scene-result]',description:'[data-scene-description]',agent:'[data-scene-agent]',plan:'[data-scene-plan]',access:'[data-scene-access]'})) if($(selector))$(selector).textContent=frame[key];
  $('[data-scene-advance]').innerHTML=frame.action+' <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  ['first','second','outcome'].forEach((name,i)=>{const el=$('[data-evidence-'+name+']');if(el)el.textContent=frame.evidence[i]});
  if(mode==='platform')$('[data-invoice-status]').textContent=step>1?'Downloaded':step?'Selected':'Available';
  if(frame.screen){
   root.dataset.screen=frame.screen;
   root.querySelectorAll('[data-screen]').forEach(el=>el.setAttribute('aria-hidden',String(el.dataset.screen!==frame.screen)));
   $('[data-scene-url]').textContent=frame.url;$('[data-scene-tab]').textContent=frame.tab;
   for(const [key,state] of Object.entries(frame.nodes)){
    root.querySelector(`[data-chain-node="${key}"]`).dataset.state=state;
    $(`[data-chain-state="${key}"]`).textContent=frame.states[key];
   }
   // Restart the cursor's approach to this screen's button.
   const cursor=$('.chain-cursor');cursor.classList.remove('is-moving');void cursor.offsetWidth;cursor.classList.add('is-moving');
  }
  $('[data-result-icon]').innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(frame.outcome==='passed'?'<path d="m5 12 4 4L19 6"/>':frame.outcome==='failed'?'<path d="M12 5v9m0 4v1"/>':'<path d="m5 3 14 10-7 1-4 7Z"/>')+'</svg>';
  if(announce)$('[data-scene-announcement]').textContent=frame.result+' '+frame.description;
 };
 const player=()=>{
  root.classList.toggle('is-playing',playing);
  $('[data-scene-play]').setAttribute('aria-label',playing?'Pause example':'Play example');
  $('[data-scene-play]').querySelector('span').textContent=playing?'Pause':'Play';
  $('[data-scene-play] svg').innerHTML=playing?'<path d="M8 5v14m8-14v14"/>':'<path d="m8 4 12 8-12 8Z"/>';
 };
 const stop=()=>{clearTimeout(timer);playing=false;player()};
 // Autoplay shows both outcomes: after a run ends, the QA example flips the webhook condition and plays again,
 // so a visitor who never clicks still sees the gap being caught and the passing run.
 const flip=()=>{delayed=!delayed;const c=$('[data-scene-condition]');if(!c)return;c.setAttribute('aria-pressed',String(delayed));if(c.classList.contains('chain-switch'))c.setAttribute('aria-label',delayed?'Webhook late. Switch to on time':'Webhook on time. Switch to late')};
 const schedule=()=>{clearTimeout(timer);if(!canPlay())return;playing=true;player();timer=setTimeout(()=>{if(step===3&&mode==='qa')flip();step=(step+1)%4;render();schedule()},step===3?6200:3000)};
 $('[data-scene-play]').addEventListener('click',()=>{userPaused=playing;if(userPaused)stop();else schedule()});
 $('[data-scene-replay]').addEventListener('click',()=>{step=0;render(true);userPaused=motion.matches;if(userPaused)stop();else schedule()});
 $('[data-scene-condition]')?.addEventListener('click',event=>{
  delayed=!delayed;event.currentTarget.setAttribute('aria-pressed',String(delayed));
  if(event.currentTarget.classList.contains('chain-switch'))event.currentTarget.setAttribute('aria-label',delayed?'Webhook late. Switch to on time':'Webhook on time. Switch to late');
  step=3;userPaused=true;stop();render(true);
 });
 $('[data-scene-advance]').addEventListener('click',()=>{step=(step+1)%4;userPaused=true;stop();render(true)});
 $('.scene-evidence')?.addEventListener('toggle',event=>{if(event.currentTarget.open){userPaused=true;stop()}});
 // Observe visibility without scroll polling. Clean-room use of the platform API:
 // https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(canPlay())schedule();else stop()},{threshold:.15}).observe(root);
 document.addEventListener('visibilitychange',()=>{if(canPlay())schedule();else stop()});
 motion.addEventListener('change',()=>{if(motion.matches){userPaused=true;stop()}});
 render();player();
});
