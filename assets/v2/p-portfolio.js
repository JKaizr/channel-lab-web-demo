/* Portfolio (Ventures) page: smooth open and close of the .acc questions (session cl-portfolio).
   Native <details> opens instantly; this animates the height of the whole item and fades the answer.
   Works for any .acc on the page. With prefers-reduced-motion the native behaviour stays. */
(function () {
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var EASE = 'cubic-bezier(.45,0,.2,1)';
  var OPEN_MS = 560, CLOSE_MS = 460;
  document.querySelectorAll('.acc details').forEach(function (d) {
    var s = d.querySelector('summary'), body = d.querySelector('.ans>div');
    if (!s) return;
    var anim = null, fade = null;
    s.addEventListener('click', function (e) {
      if (RM.matches || !d.animate) return;
      e.preventDefault();
      var opening = !d.open || d.classList.contains('acc-closing');
      var cs = getComputedStyle(d);
      var closedH = s.offsetHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      var start = d.getBoundingClientRect().height;   // current height, also mid-animation
      if (anim) anim.cancel();
      if (fade) fade.cancel();
      if (opening) d.open = true;
      d.classList.toggle('acc-closing', !opening);
      var end = opening ? d.getBoundingClientRect().height : closedH;
      d.style.overflow = 'hidden';
      anim = d.animate([{ height: start + 'px' }, { height: end + 'px' }],
        { duration: opening ? OPEN_MS : CLOSE_MS, easing: EASE, fill: 'forwards' });
      if (body) {
        fade = opening
          ? body.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
              { duration: OPEN_MS, delay: 80, easing: EASE, fill: 'backwards' })
          : body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_MS * 0.6, easing: EASE, fill: 'forwards' });
      }
      anim.onfinish = function () {
        if (!opening) d.open = false;
        d.classList.remove('acc-closing');
        d.style.overflow = '';
        anim.cancel(); anim = null;
        if (fade) { fade.cancel(); fade = null; }
      };
    });
  });
})();
