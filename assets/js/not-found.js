/* Error page 404: a field of the letters A C G T, the pattern used across the site. On load the whole field shows,
   then every letter outside the number fades and only 404 stays. Slow waves of brightness run through it, a few letters
   change now and then, the cursor lights the letters around it. Static with prefers-reduced-motion. */
(()=>{
'use strict';
const box=document.querySelector('.nf-num'),cv=box&&box.querySelector('canvas');if(!cv)return;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,TOUCH=matchMedia('(hover:none),(pointer:coarse)').matches;
const INK='#101011',MINT='#24A091',FPS=TOUCH?20:30,ctx=cv.getContext('2d');
let W=0,H=0,dpr=1,cell=0,row=0,cols=0,rows=0,on,chr,seed,sprites=[],t0=0,last=0,vis=true,run=false;
const ptr={x:-9999,y:-9999};
const sprite=(l,col)=>{const c=document.createElement('canvas'),n=Math.ceil(cell*1.5*dpr);c.width=c.height=n;const g=c.getContext('2d');
  g.font='600 '+cell*1.28*dpr+'px ui-monospace,"SF Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(l,n/2,n/2);return c};
function build(){
  const r=box.getBoundingClientRect();if(!r.width)return false;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  cols=W<480?58:W<900?80:104;cell=W/cols;row=cell*1.16;rows=Math.floor(H/row);
  /* the number drawn small, one cell = 6 x 7 px; a cell belongs to it when more than half is covered */
  const q=6,v=7,m=document.createElement('canvas');m.width=cols*q;m.height=rows*v;const g=m.getContext('2d',{willReadFrequently:true}),f=m.width/1.76;
  g.font='600 '+f+'px Lufga,Inter,sans-serif';g.fillText('404',-.022*f,(m.height+.69*f)/2);
  const d=g.getImageData(0,0,m.width,m.height).data,N=cols*rows;on=new Uint8Array(N);chr=new Uint8Array(N);seed=new Float32Array(N);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let s=0;for(let j=0;j<v;j++)for(let i=0;i<q;i++)s+=d[((y*v+j)*m.width+x*q+i)*4+3];
    const k=y*cols+x;on[k]=s/(q*v*255)>.5?1:0;chr[k]=Math.random()*4|0;seed[k]=Math.random()}
  sprites=[INK,MINT].map(c=>[...'ACGT'].map(l=>sprite(l,c)));return true;
}
function paint(t){
  const s=RM?99:(t-t0)/1000,sz=cell*1.5,R=Math.max(90,W*.11);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  if(!RM)for(let i=0;i<4;i++)chr[Math.random()*chr.length|0]=Math.random()*4|0;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const k=y*cols+x,px=(x+.5)*cell,py=(y+.5)*row+(H-rows*row)/2;let a;
    if(on[k]){const w=Math.sin(s*.8-y*.16+x*.05+Math.sin(x*1.7)*.9);a=Math.min(1,.2+s*.9)*(.84+.16*w)}
    else{a=.2*(1-Math.min(1,Math.max(0,(s-.25-seed[k]*.9)/.5)));if(a<=0)continue}
    let c=0;if(on[k]){const d=Math.hypot(px-ptr.x,py-ptr.y);if(d<R*(.7+.3*seed[k])){c=1;a=1}}
    ctx.globalAlpha=a;ctx.drawImage(sprites[c][chr[k]],px-sz/2,py-sz/2,sz,sz)}
}
function loop(t){if(!vis||RM){run=false;return}requestAnimationFrame(loop);if(t-last<1000/FPS-2)return;last=t;paint(t)}
const go=()=>{if(!run&&!RM){run=true;requestAnimationFrame(loop)}};
function start(){if(!build())return;t0=performance.now();paint(t0);box.classList.add('on');
  new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;if(vis)go()}).observe(cv);
  if(!TOUCH)addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();ptr.x=e.clientX-r.left;ptr.y=e.clientY-r.top},{passive:true});
  addEventListener('resize',()=>{if(Math.abs(box.clientWidth-W)>1&&build())paint(performance.now())})}
/* the number is measured in the headline typeface, so wait for it, but not for long */
const font=document.fonts?document.fonts.load('600 100px Lufga','404').catch(()=>{}):Promise.resolve();
Promise.race([font,new Promise(r=>setTimeout(r,1500))]).then(start);
})();
