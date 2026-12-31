/* Questions for the experts (Vision, Ventures): the dialog with the answer.
   - the question heading comes in word by word, the same way as the page headings (.pgx .pw in site.css),
   - the DNA pattern on the left fades in after 0.8 s, like the one next to the founder's letter,
   - "More questions" is built from the same list as the grid: every question except the one being read,
     starting with the next one, so a new answer in expert_qa shows up here without any extra work. */
(()=>{
  const d=document,dlg=d.getElementById('qdlg');if(!dlg)return;
  const head=d.getElementById('qxHead'),box=d.getElementById('qdIn'),list=d.getElementById('qdList'),items=[...list.children];
  let opener=null;
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  function split(h){
    const t=h.textContent.trim().replace(/[ \n\t]+/g,' ');
    h.setAttribute('data-split','');
    h.innerHTML='<span class="qx-sr">'+esc(t)+'</span>'+t.split(' ').map((w,i)=>'<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+esc(w)+'</span></span>').join(' ');
    h.classList.add('in');
    /* word-by-word entrance, the same as page headings (site.css .pgx .pw, timing from site.js "hero entrance"):
       decelerating stagger over 250 ms + 16 ms per word, at most 600 ms; restarted on every open and every switch */
    const ws=[...h.querySelectorAll('.w>span')],n=ws.length,T=Math.min(600,250+16*n);
    ws.forEach((w,i)=>{w.classList.add('pw');w.style.setProperty('--pd',Math.round(n>1?T*(1-Math.pow(1-i/(n-1),1.7)):0)+'ms')});
    head.classList.remove('pgx');void head.offsetWidth;head.classList.add('pgx');
  }
  function open(k,from){
    const t=d.getElementById('qa-'+k);if(!t)return;k=String(k);
    const f=t.content.cloneNode(true);
    head.replaceChildren(f.querySelector('.qx-hd'));box.replaceChildren(f.querySelector('.qx-body'));
    const i=items.findIndex(li=>li.dataset.q===k);
    items.forEach(li=>li.hidden=li.dataset.q===k);
    list.append(...items.slice(i+1),...items.slice(0,i+1));
    if(from)opener=from;
    if(!dlg.open){dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}
    dlg.scrollTop=0;
    const h=head.querySelector('.qx-h');split(h);h.tabIndex=-1;h.id='qx-t';dlg.setAttribute('aria-labelledby','qx-t');h.focus({preventScroll:true});
  }
  d.querySelectorAll('.qcard').forEach(b=>b.addEventListener('click',()=>open(b.dataset.q,b)));
  list.addEventListener('click',e=>{const b=e.target.closest('button');if(b)open(b.dataset.q)});
  d.getElementById('qdX').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{opener&&opener.focus()});
})();
