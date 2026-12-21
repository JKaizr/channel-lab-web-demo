/* Lidé / People: filter people by project (session cl-lide).
   One grid of everyone; each person carries data-co="cl neurona …". "Channel Lab" (data-f="") shows everyone.
   ?team=<key> opens the page filtered (the client demo's keys aireen-ai, molecula-app, genome-x, channel-lab work too). */
(()=>{
const D=document,bar=D.querySelector('.pe-fs');if(!bar)return;
const btns=[...bar.querySelectorAll('.pe-f')],items=[...D.querySelectorAll('.pe-grid [data-co]')];
const ALIAS={'aireen-ai':'aireen','molecula-app':'molecula','genome-x':'genomex','channel-lab':'','cl':''};
const keys=btns.map(b=>b.dataset.f);
const live=D.createElement('span');live.setAttribute('aria-live','polite');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';bar.after(live);
function apply(k,user){
  let n=0;
  items.forEach(el=>{const on=!k||el.dataset.co.split(' ').includes(k);el.hidden=!on;if(on){n++;if(user)el.classList.add('in')}});
  btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===k)));
  live.textContent=(D.documentElement.lang==='cs'?'Zobrazeno lidí: ':'People shown: ')+n;
  if(user){const u=new URL(location.href);k?u.searchParams.set('team',k):u.searchParams.delete('team');u.hash='';history.replaceState(null,'',u.pathname+u.search)}
}
btns.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.f,true)));
let q=new URLSearchParams(location.search).get('team');if(q!==null&&q in ALIAS)q=ALIAS[q];
if(q&&keys.includes(q)){apply(q,false);if(!location.hash){const t=D.getElementById('team');requestAnimationFrame(()=>scrollTo({top:t.getBoundingClientRect().top+scrollY-72}))}}
})();
