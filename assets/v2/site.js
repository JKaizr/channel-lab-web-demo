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
  /* irregular field (after the client POC): every cell has its own brightness from a slow-moving noise,
     so letters cluster and thin out; only some columns rain, with different speeds and trail lengths;
     random cells flare up and fade; words appear now and then; the cursor lights the letters around it. */
  o=Object.assign({cell:22,words:[],zone:[.6,.95],spot:150,fps:24,ink:'220,235,228',base:.1},o);if(LITE){o.fps=14;o.cell=Math.max(o.cell,25)}
  const ctx=cv.getContext('2d');let W=0,Hh=0,cols=0,rows=0,grid=[],seed=null,sdF=null,nb=null,glow=null,drops=[],sparks=[],word=null,last=0,k=1,tm=Math.random()*100,dpr=1,np=0;
  const INK=o.ink,SPOT=o.spotCol||'94,207,168';
  const hash=(x,y)=>{const h=Math.sin(x*127.1+y*311.7)*43758.5453;return h-Math.floor(h)};
  const noise=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
    const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
  const newDrop=()=>({c:Math.random()*cols|0,y:-Math.random()*rows*.6,v:.05+Math.random()*.32,len:3+(Math.random()*15|0)});
  /* performance: every letter is drawn once into a small sprite per colour and then copied with drawImage
     (fillText per cell was the most expensive part of the site on slower machines); the noise field is
     refreshed every third paint; no allocations per frame */
  let sprites=new Map(),bA=null;const bcv=D.createElement('canvas'),bctx=bcv.getContext('2d');
  function sprite(ch,col){const key=col+ch;let s=sprites.get(key);if(s)return s;
    const n=Math.ceil(o.cell*dpr);s=D.createElement('canvas');s.width=s.height=n;const g=s.getContext('2d');
    g.font='500 '+(Math.round(o.cell*.55)*dpr)+'px "Inter",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgb('+col+')';g.fillText(ch,n/2,n/2);
    sprites.set(key,s);return s}
  function size(r){const d=Math.min(devicePixelRatio||1,1.5);r=r||cv.getBoundingClientRect();if(Math.abs(r.width-W)<2&&Math.abs(r.height-Hh)<140&&W)return;W=r.width;Hh=r.height;if(!W||!Hh)return;dpr=d;cv.width=bcv.width=W*d;cv.height=bcv.height=Hh*d;ctx.setTransform(d,0,0,d,0,0);bctx.setTransform(d,0,0,d,0,0);
    cols=Math.ceil(W/o.cell);rows=Math.ceil(Hh/o.cell);const N=cols*rows;grid=Array.from({length:N},()=>'ACGT'[Math.random()*4|0]);
    seed=new Float32Array(N);sdF=new Float32Array(N);for(let i=0;i<N;i++){const q=Math.random();seed[i]=q;sdF[i]=q<.16?0:o.base*(1.9+q*.8)}
    nb=new Float32Array(N);glow=new Float32Array(N);bA=new Float32Array(N);np=0;sprites=new Map();
    drops=Array.from({length:Math.max(3,Math.round(cols*.28))},()=>{const q=newDrop();q.y=Math.random()*rows;return q});sparks=[];word=null}
  function newWord(){if(!o.words.length)return null;const w=o.words[Math.random()*o.words.length|0];const c0=Math.floor(cols*o.zone[0]),c1=Math.max(c0+1,Math.floor(cols*o.zone[1])-w.length);return{w,c:c0+(Math.random()*(c1-c0)|0),r:2+(Math.random()*Math.max(1,rows-4)|0),life:0}}
  function paint(r){
    const px=ptr.x-r.left,py=ptr.y-r.top,cell=o.cell,h=cell/2,SP=o.spot;
    ctx.clearRect(0,0,W,Hh);if(k<.02)return;
    if(!RM)tm+=.004;
    if(!word||word.life>130)word=newWord();if(word)word.life++;
    // patchy base: noise clusters. It drifts very slowly, so it lives in an offscreen layer where each paint
    // redraws every third column (without the cells under the cursor and the word); the layer is copied whole
    {const ph=np++%3;
      for(let c=ph;c<cols;c+=3){const x=c*cell+h,dx=x-px;bctx.clearRect(c*cell,0,cell,Hh);for(let rr=0;rr<rows;rr++){const id=rr*cols+c,y=rr*cell+h;
        const n=Math.pow(noise(c*.13+tm,rr*.13-tm*.6),1.6);nb[id]=n;let b=sdF[id]*n*k;
        if(b<.03||(Math.abs(dx)<SP+cell&&Math.abs(y-py)<SP+cell)||(word&&rr===word.r&&c>=word.c&&c<word.c+word.w.length)){bA[id]=0;continue}
        bA[id]=b;bctx.globalAlpha=b>1?1:b;bctx.drawImage(sprite(grid[id],INK),x-h,y-h,cell,cell)}}
      bctx.globalAlpha=1}
    ctx.drawImage(bcv,0,0,W,Hh);
    // rain: a few columns at a time, each drop with its own speed and trail
    glow.fill(0);
    for(const dr of drops){if(!RM)dr.y+=dr.v;if(dr.y-dr.len>rows){Object.assign(dr,newDrop())}
      for(let i=0;i<dr.len;i++){const rr=Math.floor(dr.y)-i;if(rr<0||rr>=rows)continue;const g=Math.pow(1-i/dr.len,1.8)*.7;const id=rr*cols+dr.c;if(g>glow[id])glow[id]=g}}
    // sparks: random cells that flare up and fade
    if(!RM&&Math.random()<cols*rows/4000)sparks.push({id:Math.random()*cols*rows|0,t:0,d:20+Math.random()*50});
    sparks=sparks.filter(sp=>{sp.t++;const q=Math.sin(Math.PI*sp.t/sp.d);if(q*.8>glow[sp.id])glow[sp.id]=q*.8;return sp.t<sp.d});
    const wr=word?word.r:-1,wc0=word?word.c:0,wc1=word?word.c+word.w.length:0,wq=word?Math.min(1,word.life/20)*Math.min(1,(130-word.life)/20):0;
    for(let c=0;c<cols;c++){
      if(Math.random()<.015)grid[(Math.random()*rows|0)*cols+c]='ACGT'[Math.random()*4|0];
      const x=c*cell+h,dx=x-px,nearX=dx<SP&&dx>-SP;
      for(let rr=0;rr<rows;rr++){const id=rr*cols+c,y=rr*cell+h;
        let a=sdF[id]*nb[id],act=false;const gl=glow[id];
        if(gl>0){act=true;if(o.base+gl*.62>a)a=o.base+gl*.62}
        a*=k;let col=INK,ch=grid[id];
        if(gl>.55&&seed[id]>.7)col=SPOT;
        if(nearX){const dy=y-py;if(dy<SP&&dy>-SP){const dd=Math.sqrt(dx*dx+dy*dy);
          if(dd<SP){act=true;const s=(1-dd/SP)*(1-dd/SP);a=Math.max(a,(.2+.8*s)*k);col=SPOT;if(Math.random()<.06*s){ch='ACGT'[Math.random()*4|0];grid[id]=ch}}}}
        if(rr===wr&&c>=wc0&&c<wc1){act=true;ch=word.w[c-wc0];col=SPOT;a=Math.max(a,(.15+.85*wq)*Math.max(k,.5))}
        // quiet cells are already in the base layer; active ones are drawn on top so the sum matches the old brightness
        if(!act||a<.03)continue;const b=bA[id];if(a>1)a=1;if(a<=b)continue;ctx.globalAlpha=(a-b)/(1-b);ctx.drawImage(sprite(ch,col),x-h,y-h,cell,cell)}}
    ctx.globalAlpha=1;
  }
  addEventListener('resize',()=>size());D.fonts&&D.fonts.ready.then(()=>{W=0;size()});size();
  return{tick(t,intensity){if(intensity!==undefined)k=intensity;if(t-last<1000/o.fps)return;if(LITE&&performance.now()<scrollingUntil)return;last=t;const r=cv.getBoundingClientRect();size(r);if(W)paint(r)},clear(){if(W)ctx.clearRect(0,0,W,Hh)}};
}
/* canvases declared in markup: <canvas class="dna" data-dna='{"words":[...],"k":.8}'> */
const fields=[...D.querySelectorAll('canvas[data-dna]')].map(cv=>{
  let o={};try{o=JSON.parse(cv.dataset.dna||'{}')}catch(e){}
  const f={field:DNAField(cv,o),k:o.k||.8,vis:false};
  new IntersectionObserver(([e])=>{f.vis=e.isIntersecting},{rootMargin:'10% 0px'}).observe(cv);return f;
});

/* closing section: its soft light animates only while it is on screen */
D.querySelectorAll('.close').forEach(c=>new IntersectionObserver(([e])=>c.classList.toggle('flu-on',e.isIntersecting)).observe(c));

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

/* ---------- smooth scrolling to anchors (the way Lenis / GSAP ScrollTo do it) ----------
   Eased (in-out quart), duration grows with distance, lands below the fixed menu, stops as soon as the
   visitor scrolls, touches or presses a key, updates the address and moves focus for keyboard users.
   prefers-reduced-motion jumps straight there. Links that other code handles (#v-...) are left alone. */
(()=>{
  const DOC=document.documentElement, RMQ=matchMedia('(prefers-reduced-motion: reduce)');
  DOC.style.scrollBehavior='auto';
  const ease=t=>t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2;
  const STOPS=['wheel','touchstart','keydown','mousedown'];
  let raf=0,off=()=>{};
  const navGap=()=>{const n=document.getElementById('nav');return n?n.getBoundingClientRect().bottom+16:0};
  const yOf=el=>{if(el===document.body)return 0;const sm=parseFloat(getComputedStyle(el).scrollMarginTop)||0;
    return Math.max(0,Math.min(el.getBoundingClientRect().top+scrollY-Math.max(sm,navGap()),DOC.scrollHeight-innerHeight))};
  function smoothTo(y,done){
    cancelAnimationFrame(raf);off();
    const y0=scrollY,dy=y-y0;
    if(RMQ.matches||Math.abs(dy)<2){scrollTo(0,y);done&&done();return}
    const dur=Math.min(1500,Math.max(600,320+Math.sqrt(Math.abs(dy))*14)),t0=performance.now();
    const stop=()=>{cancelAnimationFrame(raf);off()};
    off=()=>{STOPS.forEach(ev=>removeEventListener(ev,stop));off=()=>{}};
    STOPS.forEach(ev=>addEventListener(ev,stop,{passive:true}));
    const step=now=>{const t=Math.min(1,(now-t0)/dur);scrollTo(0,y0+dy*ease(t));if(t<1)raf=requestAnimationFrame(step);else{off();done&&done()}};
    raf=requestAnimationFrame(step);
  }
  if(window.CL)CL.smoothTo=smoothTo;
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest('a[href*="#"]');if(!a||a.classList.contains('skip-link')||a.target==='_blank')return;
    const url=new URL(a.getAttribute('href'),location.href);
    if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;
    const id=decodeURIComponent(url.hash.slice(1));if(/^v-/.test(id))return;
    const el=document.getElementById(id);if(!el)return;
    e.preventDefault();
    if(location.hash!==url.hash)history.pushState(null,'',url.hash);
    smoothTo(yOf(el),()=>{if(el===document.body)return;
      if(!el.hasAttribute('tabindex')&&!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName))el.setAttribute('tabindex','-1');
      el.focus({preventScroll:true})});
  });
})();
