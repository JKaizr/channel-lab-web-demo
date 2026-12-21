/* Lidé / People: filter people by company (session cl-lide).
   Each person carries data-co="cl neurona …"; ?team=<key> opens the page filtered
   (the client demo's keys aireen-ai, molecula-app, genome-x, channel-lab work too). */
(()=>{
const D=document,bar=D.querySelector('.pe-fs');if(!bar)return;
const btns=[...bar.querySelectorAll('.pe-f')],items=[...D.querySelectorAll('.pe-tiers [data-co]')],tiers=[...D.querySelectorAll('.pe-tiers .tier')];
const ALIAS={'aireen-ai':'aireen','molecula-app':'molecula','genome-x':'genomex','channel-lab':'cl'};
const keys=btns.map(b=>b.dataset.f);
const live=D.createElement('span');live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';bar.after(live);
function apply(k,user){
  let n=0;
  items.forEach(el=>{const on=!k||el.dataset.co.split(' ').includes(k);el.hidden=!on;if(on){n++;if(user)el.classList.add('in')}});
  tiers.forEach(t=>{t.hidden=!t.querySelector('[data-co]:not([hidden])')});
  let first=true;tiers.forEach(t=>{t.classList.toggle('pe-first',first&&!t.hidden);if(!t.hidden)first=false});
  btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===k)));
  live.textContent=(D.documentElement.lang==='cs'?'Zobrazeno lidí: ':'People shown: ')+n;
  if(user){
    const u=new URL(location.href);k?u.searchParams.set('team',k):u.searchParams.delete('team');u.hash='';
    history.replaceState(null,'',u.pathname+u.search);
  }
}
btns.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.f,true)));
/* a menu link to #leadership or #advisors must not land on a hidden section */
function unhide(){const t=location.hash&&D.getElementById(location.hash.slice(1));if(t&&t.closest('[hidden]'))apply('',false)}
addEventListener('hashchange',unhide);
D.addEventListener('click',e=>{const a=e.target.closest('a[href*="#"]');if(!a)return;const id=a.getAttribute('href').split('#')[1];const t=id&&D.getElementById(id);if(t&&t.closest('[hidden]'))apply('',false)},true);
let q=new URLSearchParams(location.search).get('team');q=ALIAS[q]||q;
if(q&&keys.includes(q)){apply(q,false);if(!location.hash){const bt=D.querySelector('.pe-team');requestAnimationFrame(()=>scrollTo({top:bt.getBoundingClientRect().top+scrollY-72}))}}
})();
