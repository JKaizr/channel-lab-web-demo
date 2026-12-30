// mega panels and mobile sub-pages
// Mouse: a panel opens after a short pause on its item (no flicker when the pointer only passes over the bar),
// switches at once between items while a panel is open, and stays open over the gap and while the pointer
// travels into the panel. A click on an item goes to its page.
// Touch or pen without hover: the first tap opens the panel, the second one goes to the page.
// Keyboard: Enter goes to the page, arrow down opens the panel.
// After a click the pointer still rests on the same item of the next page, so that item stays quiet until the
// pointer leaves it; otherwise the panel would cover the page that has just opened.
// Closing: pointer leaves the bar and panel, a plain link or the logo is hovered, Escape, or a click outside.
(function(){
  var nav=document.getElementById('nav');if(!nav||!nav.classList.contains('nav3'))return;
  var dim=document.querySelector('.mg-dim');
  var open=null,how=null,t,sw,ptr='',quiet=null;
  try{quiet=sessionStorage.getItem('mgq');sessionStorage.removeItem('mgq')}catch(e){}
  document.addEventListener('pointerover',function(e){
    if(quiet&&!(e.target.closest&&e.target.closest('[data-mg="'+quiet+'"]')))quiet=null;
  });
  document.addEventListener('pointerdown',function(e){ptr=e.pointerType},true);
  document.addEventListener('keydown',function(){ptr=''},true);
  function later(fn,ms){clearTimeout(t);t=setTimeout(fn,ms)}
  function set(k,by){
    if(k===open){if(k)how=by||how;return}
    if(open&&k){nav.classList.add('mg-sw');clearTimeout(sw);sw=setTimeout(function(){nav.classList.remove('mg-sw')},400)}
    nav.querySelectorAll('[data-mg]').forEach(function(b){b.setAttribute('aria-expanded',b.dataset.mg===k)});
    nav.querySelectorAll('.mg').forEach(function(m){m.classList.toggle('open',m.id==='mg-'+k)});
    nav.classList.toggle('mg-on',!!k);if(dim)dim.classList.toggle('on',!!k);
    open=k;how=k?by:null;
  }
  nav.querySelectorAll('[data-mg]').forEach(function(b){
    var k=b.dataset.mg;
    b.setAttribute('aria-controls','mg-'+k);
    b.addEventListener('pointerenter',function(e){
      if(e.pointerType==='touch'||quiet===k)return;
      later(function(){set(k,'hover')},open?60:140);
    });
    b.addEventListener('mouseleave',function(){if(!open)clearTimeout(t)});
    b.addEventListener('click',function(e){
      clearTimeout(t);
      if(!b.href){if(open===k&&how!=='hover')set(null);else set(k,'click');return} // older pages with a button
      if((ptr==='touch'||ptr==='pen')&&open!==k){e.preventDefault();set(k,'click');return}
      if(ptr==='mouse'&&!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)){quiet=k;try{sessionStorage.setItem('mgq',k)}catch(x){}}
    });
    b.addEventListener('keydown',function(e){
      if(e.key!=='ArrowDown')return;e.preventDefault();set(k,'key');
      var f=document.querySelector('#mg-'+k+' a'),n=0;
      // the panel can take focus only once it is painted visible, on a slow computer a few frames later
      (function go(){if(!f||open!==k)return;f.focus();if(document.activeElement!==f&&n++<30)requestAnimationFrame(go)})();
    });
  });
  nav.querySelectorAll('a.it:not([data-mg]),.logo').forEach(function(a){a.addEventListener('mouseenter',function(){if(open)later(function(){set(null)},200)})});
  nav.addEventListener('mouseenter',function(){if(open)clearTimeout(t)});
  nav.addEventListener('mouseleave',function(){if(open)later(function(){set(null)},300)});
  nav.addEventListener('focusout',function(e){if(open&&how!=='hover'&&!nav.contains(e.relatedTarget))set(null)});
  if(dim)dim.addEventListener('click',function(){set(null)});
  addEventListener('pageshow',function(e){if(e.persisted){clearTimeout(t);set(null)}});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape'||!open)return;
    var b=nav.querySelector('[data-mg="'+open+'"]');set(null);if(b)b.focus();
  });
  document.addEventListener('click',function(e){if(open&&!e.target.closest('#nav'))set(null)});
  document.querySelectorAll('.mmenu .mm-top button').forEach(function(b){
    b.addEventListener('click',function(){var s=b.closest('.mm-row').querySelector('.mm-sub');var o=s.classList.toggle('open');b.setAttribute('aria-expanded',o);s.style.height=(o?s.scrollHeight:0)+'px'});
  });

  // Is there a dark surface under the bar? Dark surfaces are found by their background color, so a new section
  // needs no class. The observer watches only the strip of the screen that the bar covers.
  var io,under=new Set(),dark=[];
  function watch(){
    if(io)io.disconnect();under.clear();
    var n=nav.getBoundingClientRect();
    io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        var r=e.boundingClientRect;
        if(e.isIntersecting&&r.width>=240&&r.height>=80)under.add(e.target);else under.delete(e.target);
      });
      nav.classList.toggle('on-dark',under.size>0);
    },{rootMargin:[-n.top,n.right-innerWidth,n.bottom-innerHeight,-n.left].map(function(v){return Math.round(v)+'px'}).join(' ')});
    dark.forEach(function(el){io.observe(el)});
  }
  function find(){
    dark=[].filter.call(document.querySelectorAll('main,main *,section,section *,header,header *,footer'),function(el){
      if(nav.contains(el)||el.closest('.mmenu'))return false;
      if(el.classList.contains('dark-sec'))return true; // the goals section is see-through over a dark fixed layer
      if(el.querySelector(':scope>img,:scope>picture'))return false; // the photo hides the dark color under it
      var c=(getComputedStyle(el).backgroundColor.match(/[\d.]+/g)||[]).map(Number);
      return c.length>2&&(c.length<4||c[3]>.6)&&.3*c[0]+.59*c[1]+.11*c[2]<60;
    });
    watch();
  }
  if('IntersectionObserver' in window){
    find();
    var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(watch,150)});
  }
})();
