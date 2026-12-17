/* Channel Lab v2: shared behaviour for the homepage and all subpages.
   Nav and mobile menu, scroll progress, split and decoded headings, reveals,
   statements that light up word by word, the DNA pattern, filters and the
   page-to-page fade. Exposes window.CL for page scripts. */
(() => {
'use strict';
const D=document, H=D.documentElement;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LITE=matchMedia('(max-width:1024px),(hover:none),(pointer:coarse)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
H.classList.toggle('lite',LITE);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
D.querySelectorAll('a[href="#"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault()));

/* ---------- nav: mobile menu, scroll progress ---------- */
const nav=D.getElementById('nav'), menuBtn=D.getElementById('menuBtn'), mmenu=D.getElementById('mmenu');
if(menuBtn&&mmenu){
  const setMenu=o=>{menuBtn.setAttribute('aria-expanded',o);mmenu.hidden=!o;D.body.style.overflow=o?'hidden':''};
  menuBtn.addEventListener('click',()=>setMenu(mmenu.hidden));
  mmenu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!mmenu.hidden){setMenu(false);menuBtn.focus()}});
}
let spQ=false,lastSp='';
const sp=()=>{spQ=false;const m=H.scrollHeight-innerHeight;const v=(m>0?scrollY/m*100:0).toFixed(1)+'%';if(v!==lastSp&&nav){lastSp=v;nav.style.setProperty('--sp',v)}};
addEventListener('scroll',()=>{if(!spQ){spQ=true;requestAnimationFrame(sp)}},{passive:true});sp();

/* ---------- split headings into words ---------- */
D.querySelectorAll('[data-split]').forEach(el=>{
  const txt=el.textContent.trim().replace(/\s+/g,' ');
  el.setAttribute('aria-label',txt);
  el.innerHTML=txt.split(' ').map((w,i)=>'<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+w.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</span></span>').join(' ');
});

/* ---------- decode: characters resolve from random DNA bases ---------- */
function prepDecode(el){if(el._dc)return el._dc;const out=[];const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=D.createDocumentFragment();for(const ch of c.textContent){if(/\s/.test(ch))f.appendChild(D.createTextNode(ch));else{const sp=D.createElement('span');sp.className='dc';sp.textContent=ch;f.appendChild(sp);out.push(sp)}}c.replaceWith(f)}else if(c.nodeType===1)walk(c)})};walk(el);return el._dc=out}
function decode(el,dur){const sp=prepDecode(el);if(RM)return;const t0=performance.now(),n=sp.length;
  sp.forEach((s,i)=>{s._end=t0+(i/n)*dur*.55+Math.random()*dur*.45;s.classList.add('scr');s.dataset.r='ACGT'[Math.random()*4|0]});
  let lastSwap=0;const tick=t=>{let left=0;const swap=t-lastSwap>55;if(swap)lastSwap=t;sp.forEach(s=>{if(!s.classList.contains('scr'))return;if(t>=s._end)s.classList.remove('scr');else{left++;if(swap)s.dataset.r='ACGT'[Math.random()*4|0]}});if(left)requestAnimationFrame(tick)};requestAnimationFrame(tick)}
/* headings marked data-decode-now resolve on load (subpage heroes) */
D.querySelectorAll('[data-decode]').forEach(prepDecode);

/* ---------- reveals ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');io.unobserve(e.target);if(e.target.hasAttribute('data-decode'))decode(e.target,900);e.target.querySelectorAll('[data-decode]').forEach(c=>decode(c,900))}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
D.querySelectorAll('.rv,[data-split],[data-in]').forEach(el=>{
  const sib=[...el.parentElement.children].filter(c=>c.classList.contains('rv'));
  if(el.classList.contains('rv'))el.style.transitionDelay=(Math.max(0,sib.indexOf(el))%4)*80+'ms';
  RM?el.classList.add('in'):io.observe(el);
});

/* ---------- statements light up word by word as you scroll ---------- */
const lits=[...D.querySelectorAll('[data-lit]')].map(el=>{
  const parts=[];el.childNodes.forEach(n=>{
    if(n.nodeType===3)n.textContent.split(/(\s+)/).forEach(w=>parts.push(/^\s+$/.test(w)?w:w?'<span class="qw">'+w+'</span>':''));
    else parts.push('<span class="qw">'+n.outerHTML+'</span>');
  });
  el.setAttribute('aria-label',el.textContent.trim());el.innerHTML=parts.join('');
  const ws=[...el.querySelectorAll('.qw')];ws.forEach(q=>q.setAttribute('aria-hidden','true'));
  const o={el,ws,vis:false,n:-1};new IntersectionObserver(es=>{o.vis=es[0].isIntersecting},{rootMargin:'20% 0px'}).observe(el);return o;
});
function qFrame(){
  const vh=innerHeight;
  lits.forEach(o=>{if(!o.vis)return;const r=o.el.getBoundingClientRect();
    const p=RM?1:clamp((vh*.88-r.top)/(r.height+vh*.4),0,1),n=Math.round(p*o.ws.length*1.05);
    if(n!==o.n){o.n=n;o.ws.forEach((w,i)=>w.classList.toggle('on',i<n))}});
}

/* ---------- DNA pattern: falling bases, words surface, letters light up around the cursor ---------- */
const ptr={x:-9999,y:-9999};addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
let scrollingUntil=0;addEventListener('scroll',()=>{scrollingUntil=performance.now()+140},{passive:true});
function DNAField(cv,o){
  o=Object.assign({cell:22,words:[],zone:[.6,.95],spot:150,fps:24,ink:'220,235,228',base:.1},o);if(LITE){o.fps=14;o.cell=Math.max(o.cell,25)}
  const ctx=cv.getContext('2d');let W=0,Hh=0,cols=0,rows=0,grid=[],drops=[],word=null,last=0,k=1;
  const B=[o.base,.6],INK=o.ink,SPOT=o.spotCol||'94,207,168';
  function size(){const d=Math.min(devicePixelRatio||1,LITE?1.5:2),r=cv.getBoundingClientRect();if(Math.abs(r.width-W)<2&&Math.abs(r.height-Hh)<140&&W)return;W=r.width;Hh=r.height;if(!W||!Hh)return;cv.width=W*d;cv.height=Hh*d;ctx.setTransform(d,0,0,d,0,0);
    cols=Math.ceil(W/o.cell);rows=Math.ceil(Hh/o.cell);grid=Array.from({length:cols*rows},()=>'ACGT'[Math.random()*4|0]);drops=Array.from({length:cols},()=>({y:Math.random()*-rows,v:.06+Math.random()*.16}));word=null}
  function newWord(){if(!o.words.length)return null;const w=o.words[Math.random()*o.words.length|0];const c0=Math.floor(cols*o.zone[0]),c1=Math.max(c0+1,Math.floor(cols*o.zone[1])-w.length);return{w,c:c0+(Math.random()*(c1-c0)|0),r:2+(Math.random()*Math.max(1,rows-4)|0),life:0}}
  function paint(){
    const r=cv.getBoundingClientRect(),px=ptr.x-r.left,py=ptr.y-r.top;
    ctx.clearRect(0,0,W,Hh);if(k<.02)return;
    ctx.font='500 '+Math.round(o.cell*.55)+'px "Inter",monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    if(!word||word.life>130)word=newWord();if(word)word.life++;
    for(let c=0;c<cols;c++){const dr=drops[c];if(!RM)dr.y+=dr.v;if(dr.y>rows+14){dr.y=Math.random()*-24;dr.v=.06+Math.random()*.16}
      if(Math.random()<.02)grid[(Math.random()*rows|0)*cols+c]='ACGT'[Math.random()*4|0];
      const x=c*o.cell+o.cell/2,dx=x-px;
      for(let rr=0;rr<rows;rr++){const y=rr*o.cell+o.cell/2,dist=dr.y-rr;let a=B[0];if(dist>=0&&dist<12)a=B[0]+B[1]*Math.pow(1-dist/12,2);a*=k;
        let col=INK,ch=grid[rr*cols+c];
        const dd=Math.abs(dx)<o.spot&&Math.abs(y-py)<o.spot?Math.hypot(dx,y-py):1e9;
        if(dd<o.spot){const s=Math.pow(1-dd/o.spot,2);a=Math.max(a,(.2+.8*s)*k);col=SPOT;if(Math.random()<.06*s){ch='ACGT'[Math.random()*4|0];grid[rr*cols+c]=ch}}
        if(word&&rr===word.r&&c>=word.c&&c<word.c+word.w.length){const q=Math.min(1,word.life/20)*Math.min(1,(130-word.life)/20);ch=word.w[c-word.c];col=SPOT;a=Math.max(a,(.15+.85*q)*Math.max(k,.5))}
        if(a<.01)continue;ctx.fillStyle='rgba('+col+','+a.toFixed(3)+')';ctx.fillText(ch,x,y)}}
  }
  addEventListener('resize',size);D.fonts&&D.fonts.ready.then(()=>{W=0;size()});size();
  return{tick(t,intensity){if(intensity!==undefined)k=intensity;if(t-last<1000/o.fps)return;if(LITE&&performance.now()<scrollingUntil)return;last=t;size();if(W)paint()},clear(){if(W)ctx.clearRect(0,0,W,Hh)}};
}
/* canvases declared in markup: <canvas class="dna" data-dna='{"words":[...],"k":.8}'> */
const fields=[...D.querySelectorAll('canvas[data-dna]')].map(cv=>{
  let o={};try{o=JSON.parse(cv.dataset.dna||'{}')}catch(e){}
  const f={field:DNAField(cv,o),k:o.k||.8,vis:false};
  new IntersectionObserver(([e])=>{f.vis=e.isIntersecting},{rootMargin:'10% 0px'}).observe(cv);return f;
});

/* ---------- filters: <div data-filter="name"> buttons with data-f, items with data-tags ---------- */
D.querySelectorAll('[data-filter]').forEach(bar=>{
  const scope=D.getElementById(bar.dataset.filter);if(!scope)return;
  const items=[...scope.querySelectorAll('[data-tags]')], btns=[...bar.querySelectorAll('button[data-f]')];
  const count=D.querySelector('[data-count="'+bar.dataset.filter+'"]');
  btns.forEach(b=>b.addEventListener('click',()=>{
    const f=b.dataset.f;btns.forEach(x=>x.setAttribute('aria-pressed',x===b));
    let n=0;items.forEach(it=>{const on=f==='all'||it.dataset.tags.split(' ').includes(f);it.hidden=!on;if(on)n++});
    if(count)count.textContent=n;
  }));
});

/* ---------- one loop for statements and DNA fields ---------- */
if(lits.length||fields.length){
  const loop=t=>{requestAnimationFrame(loop);qFrame();fields.forEach(f=>{if(f.vis)f.field.tick(t,f.k)})};
  requestAnimationFrame(loop);
}

window.CL={RM,LITE,FINE,clamp,ss,decode,DNAField};
})();
