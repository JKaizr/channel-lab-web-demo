/* Vision page: the expert quote dialog (session cl-vize).
   - the question heading comes in word by word, the same way as every other heading ([data-split] in site.css),
   - the DNA pattern on the left fades in after 0.8 s, like the one next to the founder's letter,
   - "More questions" is built from the same list as the grid: every question except the one being read,
     starting with the next one, so a new answer in build_vision shows up here without any extra work. */
(()=>{
  const d=document,dlg=d.getElementById('qdlg');if(!dlg)return;
  const head=d.getElementById('qxHead'),box=d.getElementById('qdIn'),list=d.getElementById('qdList'),items=[...list.children];
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let opener=null;
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  function split(h){
    const t=h.textContent.trim().replace(/\s+/g,' ');
    h.setAttribute('data-split','');
    h.innerHTML='<span class="qx-sr">'+esc(t)+'</span>'+t.split(' ').map((w,i)=>'<span class="w" aria-hidden="true"><span style="--i:'+i+'">'+esc(w)+'</span></span>').join(' ');
    if(RM)h.classList.add('in');else requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add('in')));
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
    const h=head.querySelector('.qx-h');split(h);h.tabIndex=-1;h.focus({preventScroll:true});
  }
  d.querySelectorAll('.qcard').forEach(b=>b.addEventListener('click',()=>open(b.dataset.q,b)));
  list.addEventListener('click',e=>{const b=e.target.closest('button');if(b)open(b.dataset.q)});
  d.getElementById('qdX').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{opener&&opener.focus()});
})();
