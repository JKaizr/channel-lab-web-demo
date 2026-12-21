// Contact page: copy the address, local time in Prague, and the topic index in the card follows the scroll.
(() => {
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const v = b.dataset.copy;
    try { await navigator.clipboard.writeText(v); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = v; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    const was = b.textContent;
    b.textContent = b.dataset.done; b.classList.add('done');
    setTimeout(() => { b.textContent = was; b.classList.remove('done'); }, 1800);
  }));

  const box = document.querySelector('[data-prague]');
  const out = box && box.querySelector('[data-prague-time]');
  if (out) {
    const f = new Intl.DateTimeFormat(document.documentElement.lang === 'cs' ? 'cs-CZ' : 'en-GB',
      { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Prague' });
    const tick = () => { out.textContent = f.format(new Date()); };
    tick(); box.hidden = false; setInterval(tick, 15000);
  }

  // the topic closest to the upper third of the screen is the current one
  const links = [...document.querySelectorAll('[data-ix]')];
  const topics = links.map(a => document.getElementById(a.dataset.ix)).filter(Boolean);
  if (topics.length) {
    const mark = () => {
      const line = innerHeight * 0.35;
      let cur = topics[0];
      topics.forEach(t => { if (t.getBoundingClientRect().top <= line) cur = t; });
      links.forEach(a => a.setAttribute('aria-current', a.dataset.ix === cur.id));
    };
    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; mark(); }); }, { passive: true });
    addEventListener('resize', mark);
    mark();
  }
})();
