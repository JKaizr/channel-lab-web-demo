/* Channel Lab v2: shared behaviour for the homepage and all subpages.
   Nav and mobile menu, split and decoded headings, reveals,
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

/* ---------- nav: mobile menu ---------- */
const menuBtn=D.getElementById('menuBtn'), mmenu=D.getElementById('mmenu');
if(menuBtn&&mmenu){
  /* the sheet unrolls from the top and the rows rise one after another; closing runs the other way, faster */
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let mT,mOpen=false;
  [...mmenu.querySelectorAll('nav .mm-row,.mm-foot')].forEach((r,i)=>r.style.setProperty('--i',i));
  const behind=D.querySelectorAll('body>main,body>footer');
  const setMenu=o=>{if(o===mOpen)return;mOpen=o;clearTimeout(mT);behind.forEach(e=>{e.inert=o});if(o)mmenu.scrollTop=0;menuBtn.setAttribute('aria-expanded',o);D.body.style.overflow=o?'hidden':'';
    if(o){mmenu.hidden=false;mmenu.offsetWidth;mmenu.classList.add('on')}
    else{mmenu.classList.remove('on');mT=setTimeout(()=>{if(!mOpen)mmenu.hidden=true},still?0:560)}};
  menuBtn.addEventListener('click',()=>setMenu(!mOpen));
  mmenu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  /* the sheet sits before the bar in the page, so Tab from the button goes to its first row */
  menuBtn.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&mOpen){e.preventDefault();mmenu.querySelector('a').focus()}});
  /* a tablet turned on its side gets the desktop bar, which has no close button */
  matchMedia('(min-width:1025px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&mOpen){setMenu(false);menuBtn.focus()}});
}

/* ---------- split headings into words ---------- */
D.querySelectorAll('[data-split]').forEach(el=>{
  /* words inside <em> keep the CID headline accent (1-2 words); punctuation right after an <em> stays on its word */
  const ws=[];let glue=false;
  el.childNodes.forEach(n=>{const ac=n.nodeType===1&&n.tagName==='EM';(n.textContent||'').split(/([ \t\n\r]+)/).forEach(t=>{if(!t)return;if(/^[ \t\n\r]+$/.test(t)){glue=false;return}
    if(glue&&ws.length)ws[ws.length-1].push([t,ac]);else ws.push([[t,ac]]);glue=true})});
  const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  el.setAttribute('aria-label',ws.map(w=>w.map(x=>x[0]).join('')).join(' '));
  el.innerHTML=ws.map((w,i)=>'<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+w.map(([t,ac])=>ac?'<em>'+esc(t)+'</em>':esc(t)).join('')+'</span></span>').join(' ');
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

/* ---------- statements light up word by word as you scroll; a paragraph marked data-lit-with in the same section head
   brightens together with its heading (through --lit, so without JS it is simply visible) ---------- */
const lits=[...D.querySelectorAll('[data-lit]')].map(el=>{
  const parts=[];el.childNodes.forEach(n=>{
    if(n.nodeType===3)n.textContent.split(/([ \t\n\r]+)/).forEach((w,i)=>{
      /* punctuation right after a highlighted word stays on it */
      if(!i&&/^[.,!?:;]$/.test(w)&&parts.length){parts.push(parts.pop().replace(/<\/span>$/,w+'</span>'));return}
      parts.push(/^[ \t\n\r]+$/.test(w)?w:w?'<span class="qw">'+w+'</span>':'')});
    else parts.push('<span class="qw">'+n.outerHTML+'</span>');
  });
  /* headings and quotes can carry a label; a plain paragraph gets the sentence as hidden text */
  const full=el.textContent.trim(),plain=el.tagName==='P';if(!plain)el.setAttribute('aria-label',full);
  el.innerHTML=parts.join('');if(plain){const s=D.createElement('span');s.className='sr';s.textContent=full;el.prepend(s)}
  const ws=[...el.querySelectorAll('.qw')];ws.forEach(q=>q.setAttribute('aria-hidden','true'));
  const head=el.closest('.sec-head'),mate=head&&head.querySelector('[data-lit-with]');
  const o={el,ws,mate,vis:false,n:-1,m:-1};new IntersectionObserver(es=>{o.vis=es[es.length-1].isIntersecting},{rootMargin:'20% 0px'}).observe(mate?head:el);return o;
});
function qFrame(){
  const vh=innerHeight;
  lits.forEach(o=>{if(!o.vis)return;const r=o.el.getBoundingClientRect();
    /* a heading with its paragraph finishes sooner, before the content under them comes into view */
    const p=RM?1:clamp(o.mate?(vh*.9-r.top)/(vh*.18):(vh*.88-r.top)/(r.height+vh*.4),0,1),n=Math.round(p*o.ws.length*1.05);
    if(n!==o.n){o.n=n;o.ws.forEach((w,i)=>w.classList.toggle('on',i<n))}
    if(o.mate){const m=Math.round((.18+.82*Math.min(1,p*1.05))*100)/100;if(m!==o.m){o.m=m;o.mate.style.setProperty('--lit',m)}}});
}

/* ---------- DNA pattern: falling bases, words surface, letters light up around the cursor ---------- */
const ptr={x:-9999,y:-9999};addEventListener('pointermove',e=>{ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});
function DNAField(cv,o){
  /* DNA pattern after Patrik's POC (channel-lab-poc.vercel.app/membrane, component DnaMatrix), the same on every page:
     a full grid of A C G T, 45 columns across a screen at least 1200 px wide, rows at 0.61 of a column; brightness waves
     run down each column at their own speed and phase and every letter keeps a faint base glow; words are typed letter
     by letter in mint inside o.zone (share of the columns), in the part of the field that is on screen; the field fades
     out towards the bottom (o.fade); the cursor lights the letters around it (o.spot); o.quiet dims it behind a heading; o.focus() can return a ring
     {x,y,r,a} inside which the letters light up mint while the rest dims, as in the POC's cards-to-DNA transition.
     Performance: letters are pre-drawn sprites in 8 brightness steps copied with drawImage, max 30 fps (o.liteFps on touch
     devices, 15 by default), static with prefers-reduced-motion. */
  o=Object.assign({words:[],zone:[.6,.95],spot:150,fps:30,ink:'220,235,228',fade:true,rain:.5,type:.15,still:false,liteFps:15,floor:null,lo:null,halo:0,dimBy:.35,area:null},o);
  /* o.still: no brightness waves, every letter keeps an even glow (HP 'Life.' stage, after the logo manual's key visual); o.floor and o.lo set that glow; o.halo lights a rim just outside the focus ring; o.dimBy how much the rest dims; o.area {x,y,soft} keeps the letters inside a rounded box around the focus ring (half-sizes in ring radii, dy shifts it down), fading out over its outer share 'soft' */if(LITE)o.fps=o.liteFps;
  const ctx=cv.getContext('2d'),STEPS=8;
  const rgb=s=>String(s).split(',').map(Number),inkS=String(o.ink).replace(/\s/g,''),ink=rgb(inkS);
  const dark=.3*ink[0]+.59*ink[1]+.11*ink[2]>128,custom=!/^(220,235,228|17,19,18)$/.test(inkS);
  const LO=o.lo||(custom?ink:dark?[80,80,80]:[16,16,17]),HI=custom&&o.spotCol?rgb(o.spotCol):dark?[79,216,199]:[36,163,148];
  const A0=o.floor!=null?o.floor:dark?.5:.22,A1=dark?.5:.78,HIs='rgb('+HI.join(',')+')';
  const words=(o.words||[]).map(w=>String(w).trim().toUpperCase()).filter(Boolean);
  const hash=e=>{const t=43758.5453*Math.sin(127.1*e+311.7);return t-Math.floor(t)};
  let W=0,Hh=0,dpr=1,cw=0,rh=0,cols=0,rows=0,chs=null,fd=null,ph=null,sp=null,sprites=[],k=1,last=0,Z=Math.random()*20,Y=0,next=.4,live=[],seed=(Math.random()*4294967296)>>>0;
  const rnd=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296;
  const font=px=>'400 '+px+'px ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  function makeSprites(){sprites=[];const n=Math.ceil(cw*dpr),m=Math.ceil(rh*dpr),fp=Math.max(8,Math.round(cw*.34*dpr));
    for(let s=0;s<STEPS;s++){const q=s/(STEPS-1),col='rgb('+[0,1,2].map(i=>LO[i]+(HI[i]-LO[i])*q|0).join(',')+')',row=[];
      for(let l=0;l<4;l++){const c=D.createElement('canvas');c.width=n;c.height=m;const g=c.getContext('2d');g.font=font(fp);g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText('ACGT'[l],n/2,m/2);row.push(c)}
      sprites.push(row)}}
  function size(r){if(Math.abs(r.width-W)<2&&Math.abs(r.height-Hh)<140&&W)return;W=r.width;Hh=r.height;if(!W||!Hh)return;
    dpr=Math.min(devicePixelRatio||1,1.5);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);
    cw=Math.max(innerWidth,1200)/45;rh=cw*.608;cols=Math.ceil(W/cw)+1;rows=Math.ceil(Hh/rh)+1;const N=cols*rows;
    chs=new Uint8Array(N);fd=new Float32Array(N);ph=new Float32Array(cols);sp=new Float32Array(cols);
    for(let c=0;c<cols;c++){ph[c]=6.283*hash(c+1);sp[c]=.35+1.1*hash(3.7*c)}
    const hd=o.quiet&&(cv.closest('section')||cv.parentElement).querySelector(o.quiet),hr=hd&&hd.getBoundingClientRect();
    const hx=hr?hr.left-r.left+hr.width/2:0,hy=hr?hr.top-r.top+hr.height/2:0,ax=hr?hr.width/2+cw*2:1,ay=hr?hr.height/2+rh*2:1;
    for(let rr=0;rr<rows;rr++)for(let c=0;c<cols;c++){const id=rr*cols+c,x=(c+.5)*cw,y=(rr+.5)*rh;chs[id]=rnd()*4|0;
      let f=o.fade?1-.75*clamp((y/Hh-.55)/.45,0,1):1;if(hr){const d=Math.hypot((x-hx)/ax,(y-hy)/ay);f*=1-.65*clamp(1.6-d*1.2,0,1)}fd[id]=f}
    makeSprites();live=[]}
  function spawn(r){if(!words.length||live.length>=3)return;
    const c0=Math.max(1,Math.floor(cols*o.zone[0])),c1=Math.min(cols-1,Math.floor(cols*o.zone[1]));
    const r0=Math.max(1,Math.ceil((96-r.top)/rh)),r1=Math.min(rows-2,Math.floor((innerHeight-48-r.top)/rh),Math.floor(rows*.85));if(r1<r0)return;
    const busy=new Set();live.forEach(w=>w.ids.forEach(i=>busy.add(i)));
    for(let t=0;t<24;t++){const w=words[rnd()*words.length|0];if(w.length>c1-c0)continue;
      const rr=r0+(rnd()*(r1-r0+1)|0),c=c0+(rnd()*(c1-c0-w.length+1)|0),ids=Array.from(w,(_,i)=>rr*cols+c+i);
      if(ids.some(id=>[-cols-1,-cols,-cols+1,-1,0,1,cols-1,cols,cols+1].some(d=>busy.has(id+d))))continue;
      live.push({ids,w,born:Y,life:RM?1e9:3+.09*w.length});return}}
  function paint(r){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);if(k<.02)return;ctx.setTransform(dpr,0,0,dpr,0,0);
    live=live.filter(w=>Y<w.born+w.life+.05*w.w.length+.6);if(Y>=next){spawn(r);next=Y+.7+1.4*rnd()}
    const on=new Map();for(const w of live)w.ids.forEach((id,i)=>{const a=clamp((Y-w.born-.09*i)/.25,0,1)*(1-clamp((Y-w.born-w.life-.05*i)/.5,0,1));if(a>0)on.set(id,a)});
    const px=ptr.x-r.left,py=ptr.y-r.top,SP=o.spot,hw=cw/2,hh=rh/2,base=.1*.5;
    const fc=o.focus&&o.focus(),fA=fc&&fc.r>2?fc.a:0,fR=fA?fc.r:1,fx=fA?fc.x:0,fy=fA?fc.y:0,dim=1-o.dimBy*fA;
    const ar=o.area&&fc&&fc.r>2?o.area:null,ax0=ar?fc.r*ar.x:0,ay0=ar?fc.r*ar.y:0,asf=ar?ar.soft:1,ox=ar?fc.x:0,oy=ar?fc.y+fc.r*(ar.dy||0):0;
    for(let c=0;c<cols;c++){const x=(c+.5)*cw,dx=x-px,qx=ar?(x-ox)/ax0:0;if(qx>=1||qx<=-1)continue;const qx4=qx*qx*qx*qx;const nearX=SP>0&&dx<SP&&dx>-SP,a2=Z*sp[c]*2+ph[c],b2=.7*Z+2*ph[c];
      for(let rr=0;rr<rows;rr++){const id=rr*cols+c;let f=fd[id];if(f<.01)continue;const y=(rr+.5)*rh;
        if(ar){const qy=(y-oy)/ay0;if(qy>=1||qy<=-1)continue;const u=Math.sqrt(Math.sqrt(qx4+qy*qy*qy*qy));if(u>=1)continue;if(u>1-asf){const m=(1-u)/asf;f*=m*m*(3-2*m)}}
        let s=o.still?0:Math.sin(a2-.5*rr);s=s>0?s*s*s*s*s*s*s*s*s:0;const tw=base+base*Math.sin(b2+rr);if(tw>s)s=tw;
        if(nearX){const dy=y-py;if(dy<SP&&dy>-SP){const d=Math.sqrt(dx*dx+dy*dy);if(d<SP){const q=(1-d/SP);if(q*q>s)s=q*q}}}
        let g=1;if(fA){const ux=(x-fx)/fR,uy=(y-fy)/fR,dd=ux*ux+uy*uy;if(dd<1){const q=fA*(1-dd*.3)*(.7+.3*Math.sin(1.4*Z+ph[c]));if(q>s)s=q}else if(o.halo&&dd<1.6){const q=fA*o.halo*(1-(Math.sqrt(dd)-1)/.265);if(q>s)s=q}else g=dim}
        let a=(A0+s*A1)*f*k*g;if(on.has(id))a*=.15;if(a<.01)continue;ctx.globalAlpha=a>1?1:a;
        ctx.drawImage(sprites[Math.round(s*(STEPS-1))][chs[id]],x-hw,y-hh,cw,rh)}}
    if(on.size){ctx.font=font(Math.max(8,Math.round(cw*.34)));ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=HIs;
      if(dark){ctx.shadowColor='rgba('+HI.join(',')+',.55)';ctx.shadowBlur=8}
      for(const w of live)w.ids.forEach((id,i)=>{const a=clamp((Y-w.born-.09*i)/.25,0,1)*(1-clamp((Y-w.born-w.life-.05*i)/.5,0,1));if(a<=0)return;
        ctx.globalAlpha=a*Math.max(k,.5)*fd[id]**.5;ctx.fillText(w.w[i],(id%cols+.5)*cw,(Math.floor(id/cols)+.5)*rh)});
      ctx.shadowBlur=0}
    ctx.globalAlpha=1}
  /* on a phone the browser bar slides away while scrolling and fires resize too: only a new width rebuilds the field */
  let iw=innerWidth;addEventListener('resize',()=>{if(LITE&&innerWidth===iw)return;iw=innerWidth;W=0});D.fonts&&D.fonts.ready.then(()=>{W=0});
  return{tick(t,intensity){if(intensity!==undefined)k=intensity;if(last&&t-last<1000/o.fps-2)return;
      const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(!RM){Z+=dt*o.rain;Y+=dt*o.type}else if(!live.length)Y=1;
      const r=cv.getBoundingClientRect();size(r);if(W)paint(r)},
    /* prepares the canvas and the letters ahead, so the first frame has nothing to wait for */
    warm(){size(cv.getBoundingClientRect())},
    clear(){if(W){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height)}}};
}
/* canvases declared in markup: <canvas class="dna" data-dna='{"words":[...],"k":.8}'> */
const fields=[...D.querySelectorAll('canvas[data-dna]')].map(cv=>{
  let o={};try{o=JSON.parse(cv.dataset.dna||'{}')}catch(e){}
  const f={field:DNAField(cv,o),k:o.k||.8,vis:false};
  new IntersectionObserver(([e])=>{f.vis=e.isIntersecting},{rootMargin:'25% 0px'}).observe(cv);return f;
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

/* ---------- hero entrance: heading and lede rise word by word ----------
   Words get a decelerating stagger (first gaps long, last short) over 250 ms + 16 ms per word, at most 600 ms;
   the lede starts when the heading has unfolded, buttons follow (site.css .pgx, --pu). */
(()=>{const D=document,hero=D.querySelector('main>section:first-of-type');if(!hero)return;
  const h1=hero.querySelector('h1');if(!h1){hero.classList.add('pgx');return}
  const wrapWords=el=>{if(el.hasAttribute('data-split'))return[...el.querySelectorAll('.w>span')];const out=[];
    const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){if(!c.textContent.trim())return;const f=D.createDocumentFragment();
      c.textContent.split(/([ \t\n\r]+)/).forEach(t=>{if(!t)return;if(/^[ \t\n\r]+$/.test(t)){f.appendChild(D.createTextNode(t));return}const s=D.createElement('span');s.className='pw';s.textContent=t;f.appendChild(s);out.push(s)});c.replaceWith(f)}
      else if(c.nodeType===1&&!/^(SVG|IMG|BR)$/i.test(c.tagName))walk(c)})};walk(el);return out};
  const stagger=(ws,t0)=>{const n=ws.length,T=Math.min(600,250+16*n);ws.forEach((w,i)=>{w.classList.add('pw');w.style.setProperty('--pd',Math.round(t0+(n>1?T*(1-Math.pow(1-i/(n-1),1.7)):0))+'ms')});return t0+(n>1?T:0)};
  if(!h1.hasAttribute('aria-label'))h1.setAttribute('aria-label',h1.textContent.trim().replace(/\s+/g,' '));
  let t=stagger(wrapWords(h1),0);
  const nx=h1.nextElementSibling,lede=hero.querySelector('.lede')||(nx&&/^(P|H2)$/.test(nx.tagName)?nx:null);
  if(lede)t=stagger(wrapWords(lede),t);
  hero.style.setProperty('--pu',Math.round(t+100)+'ms');
  hero.classList.add('pgx');
})();

/* ---------- page exit + prefetch ----------
   A click to another page of the site fades the content out (site.css .pg-out) while the browser is already
   loading the next page: nothing is delayed. Back/forward from the cache removes the fade. In Chromium the next
   page is prefetched when a link is hovered (speculation rules), so it usually arrives before the fade ends. */
(()=>{const R=document.documentElement;
  addEventListener('click',e=>{if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))return;
    if(u.pathname===location.pathname&&u.search===location.search)return;
    if(/\.(zip|pdf|jpe?g|png|webp|svg|mp4|webm)$/i.test(u.pathname))return;
    R.classList.add('pg-out')});
  addEventListener('pageshow',e=>{if(e.persisted)R.classList.remove('pg-out')});
  if(HTMLScriptElement.supports&&HTMLScriptElement.supports('speculationrules')){
    const s=document.createElement('script');s.type='speculationrules';
    s.textContent=JSON.stringify({prefetch:[{where:{and:[{href_matches:'/*'},{not:{href_matches:'/*.(zip|pdf|jpg|png|webp|mp4)'}},{not:{selector_matches:'[download],[target=_blank]'}}]},eagerness:'moderate'}]});
    document.head.appendChild(s)}
})();
