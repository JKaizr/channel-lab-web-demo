/* Úvod Orbit: ploché fotky obíhají po šikmé elipse uprostřed,
   nadpis běží plynule přes celou šířku proti nim. Přední fotky jedou před písmeny, zadní za nimi a rozostřené.
   Dráha se celá vejde mezi menu a text dole. Hýbe se jen transform a opacity (rozostření je předem připravená fotka). */
(() => {
  'use strict';
  const root = document.querySelector('.ob'); if (!root) return;
  const all = [...root.querySelectorAll('.ob-card')], word = root.querySelector('.ob-word'), nav = document.querySelector('.nav');
  const RUN = matchMedia('(prefers-reduced-motion:no-preference) and (scripting:enabled)').matches, TAU = Math.PI * 2;
  const AUTO = RUN ? -.12 : 0;           // rychlost oběhu v radiánech za sekundu (kolo asi za 52 s)
  const LAP = 24;                        // za kolik sekund nadpis uběhne vlastní délku
  const MAX = .158;                      // šířka fotky úplně vpředu, podíl z S
  if (RUN) for (let i = 0; i < 2; i++) { const c = word.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); word.append(c); }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let cards = all, N = all.length, W, H, S, cy, up, wide, card, still = null, unit = 0, tx = null, ang = RUN ? 0 : TAU / 16, vel = AUTO, boost = 0, on = true, drag = null, press = null, last = 0, raf = 0, sy = scrollY;
  // poloha středu a šířka fotky na dráze v násobcích S; c: 1 vpředu, -1 vzadu
  // posun podle sin 2t rozestoupí fotky na užších koncích elipsy, aby se tam nekupily na sebe
  const at = a => { const t = a + .18 * Math.sin(2 * a + 2.88), c = Math.cos(t), s = Math.sin(t), off = .0875 * c + .1595 * s; return { c, x: wide * (-.059 * c + .2525 * s), y: up * off * (off > 0 ? .9 : 1), w: card * (.067 + .091 * Math.pow((c + 1) / 2, 3)) }; };
  const size = () => {
    const old = unit; W = root.clientWidth; H = root.clientHeight;
    cy = parseFloat(getComputedStyle(root).getPropertyValue('--cy')) / 100 * H;
    cards = all.filter(c => getComputedStyle(c).display !== 'none'); N = cards.length;   // na mobilu a tabletu CSS dvě fotky skryje, ostatní se rozestoupí
    const k = clamp((1.2 - W / H) / .6, 0, 1);                                        // 0 na šířku, 1 na výšku: tam je dráha větší a strmější, ať obrazovka není prázdná
    const span = W * (.66 + .24 * k);                                                 // fotky drží uprostřed: na šířku prostředních 66 % obrazovky, na výšku 90 %
    const base = wide = 1.12 - .12 * k; card = .8 + .3 * k;                           // o něco plošší dráha, ať se přední fotky nedotýkají rohy
    const o = root.getBoundingClientRect(), label = root.querySelector('.ob-foot').getBoundingClientRect().top - o.top, menu = nav ? nav.offsetTop + nav.offsetHeight : 0, air = H * .05;
    // na výšku se dráha natáhne, kolik místo dovolí (up), ale nikdy na úkor velikosti fotek
    for (up = 1 + k; ; up -= .05) {
      let hi = 0, lo = 0, side = 0;                                                    // kam až fotky na celém oběhu sahají nad střed, pod něj a do stran
      for (let i = 0; i < 72; i++) { const p = at(i * TAU / 72); hi = Math.max(hi, p.w * .3125 - p.y); lo = Math.max(lo, p.y + p.w * .3125); side = Math.max(side, Math.abs(p.x) + p.w / 2); }
      const fit = span / (2 * side), room = Math.min((cy - menu - air) / hi, (label - cy - air) / lo);   // nad fotkami i pod nimi zůstane volno aspoň 5 % výšky
      S = Math.min(fit, room); if (room >= fit || up <= 1.05) { if (room < fit) wide = clamp(base * (span / (2 * S) - .05) / (side - .05), base, 1.4); break; }   // na nízké obrazovce se dráha roztáhne jen do šířky
    }
    cards.forEach(c => { c.style.width = (S * MAX * card).toFixed(1) + 'px'; });
    if (RUN) {
      unit = word.firstElementChild.getBoundingClientRect().width;
      tx = tx === null ? parseFloat(getComputedStyle(root).getPropertyValue('--start')) / 100 * W : tx * unit / old;   // začíná začátkem věty u levého okraje
    } else { const t = word.firstElementChild.getBoundingClientRect(); still = { l: t.left - o.left, r: t.right - o.left, t: t.top - o.top, b: t.bottom - o.top }; }
  };
  const draw = () => {
    for (let i = 0; i < N; i++) {
      const p = at(ang + i * TAU / N), c = p.c, x = W / 2 + S * p.x, y = cy + S * p.y, w = S * p.w, full = S * MAX * card, e = cards[i];
      e.style.transform = `translate3d(${(x - full / 2).toFixed(2)}px,${(y - full * .3125).toFixed(2)}px,0) scale(${(w / full).toFixed(4)})`;
      if (still) {                                                                    // stojící nadpis musí zůstat čitelný: fotka, která by ho zakryla, se neukáže
        const hw = w / 2 + 8;
        e.style.visibility = x + hw > still.l && x - hw < still.r && y + hw * .66 > still.t && y - hw * .66 < still.b ? 'hidden' : '';
      }
      e.style.zIndex = c > 0 ? 51 + Math.round(c * 40) : 49 + Math.round(c * 40);
      const o = clamp((c + .2) / .8, 0, 1);                                           // ostrost: od .6 dopředu je fotka ostrá, dozadu se rozostřuje
      e.firstElementChild.style.opacity = (1 - clamp((o - .5) / .2, 0, 1)).toFixed(3);
      e.lastElementChild.style.opacity = Math.min(1, o / .55).toFixed(3);
    }
    if (RUN && unit) word.style.transform = `translate3d(${(((tx % unit) + unit) % unit - unit).toFixed(2)}px,0,0)`;
  };
  const tick = now => {
    raf = 0; if (now - last < 12) { go(); return; }                                   // nejvýš 60 snímků za sekundu
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!drag) {
      vel += (AUTO - vel) * (1 - Math.exp(-dt * 2));
      ang += (vel + Math.sign(AUTO) * boost) * dt;
      boost *= Math.exp(-dt * 3);                                                      // po zastavení scrollu plynule zpomalí
      if (!RUN && Math.abs(vel) < .002) { draw(); return; }
    }
    tx += unit / LAP * dt;
    draw(); go();
  };
  const go = () => { if (!raf && on && !document.hidden) raf = requestAnimationFrame(tick); };
  const wake = () => { last = performance.now() - 16; go(); };
  root.orbitAt = a => { ang = a; draw(); };   // jen pro kontrolu rozmístění na celém oběhu
  size(); draw();
  // fotky se ukážou najednou, až jsou připravené (nejdéle po 1,5 s)
  let shown = false; const show = () => { if (shown) return; shown = true; root.classList.add('ready'); wake(); };
  Promise.all([...root.querySelectorAll('.ob-card img')].map(i => i.decode().catch(() => {}))).then(show); setTimeout(show, 1500);
  document.fonts && document.fonts.ready.then(() => { size(); draw(); });
  addEventListener('resize', () => { size(); draw(); });
  document.addEventListener('visibilitychange', wake);
  new IntersectionObserver(e => { on = e[0].isIntersecting; root.classList.toggle('off', !on); wake(); }).observe(root);
  addEventListener('scroll', () => { if (RUN && on) boost = Math.min(2, boost + Math.abs(scrollY - sy) * .01); sy = scrollY; }, { passive: true });   // scroll oběh zrychlí
  root.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a,button')) return;
    press = { x: e.clientX, id: e.pointerId };
  });
  root.addEventListener('pointermove', e => {
    if (press && !drag && Math.abs(e.clientX - press.x) > 4) {                         // pouhé kliknutí oběh nezastaví, chytne ho až tažení
      drag = { x: press.x, t: e.timeStamp - 16 }; vel = boost = 0; root.setPointerCapture(press.id); root.classList.add('grab'); wake();
    }
    if (!drag) return; const da = (e.clientX - drag.x) * .005, dt = Math.max(8, e.timeStamp - drag.t) / 1000;
    ang += da; vel = clamp(vel * .6 + da / dt * .4, -3, 3); drag = { x: e.clientX, t: e.timeStamp };
  });
  const end = () => { press = null; if (!drag) return; drag = null; root.classList.remove('grab'); wake(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => root.addEventListener(k, end));
})();
