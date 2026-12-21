/* Hero varianta B: rotující koule polí s klinickými snímky (vlastní implementace, CSS 3D + vanilla JS).
   Přidat projekt = přidat položku do PROJECTS (název, symbol, snímky). Počet polí = data-count na #hbStage,
   pole se plní snímky dokola, projekty se střídají. Pole umí obrázek (src), animovaný obrázek (anim + src jako
   statická verze) a krátké video (video + src jako plakát). Cesty jsou relativní ke složce assets/. */
(() => {
'use strict';

const PROJECTS = [
  { name: 'Aireen', symbol: 'brand/aireen-symbol.svg', tiles: [
    { src: 'hero-b/img/aireen-fundus.webp', en: 'Colour fundus photograph of the retina', cs: 'Barevná fotografie očního pozadí' },
    { src: 'hero-b/img/aireen-oct.webp', en: 'OCT cross-section through the macula (Wies6014, CC BY-SA 4.0, cropped)', cs: 'Řez makulou z optické koherentní tomografie (Wies6014, CC BY-SA 4.0, výřez)' },
    { src: 'hero-b/img/aireen-macula.webp', en: 'The macula, detail of a fundus photograph', cs: 'Makula, výřez z fotografie očního pozadí' },
    { src: 'hero-b/img/aireen-disc.webp', en: 'The optic disc and retinal vessels', cs: 'Terč zrakového nervu a cévy sítnice' },
  ]},
  { name: 'Neurona', symbol: 'brand/neurona-symbol.svg', tiles: [
    { src: 'hero-b/img/neurona-pet-mri.webp', tone: 'own', en: 'PET over MRI, SUVR map of the brain', cs: 'PET přes MRI, mapa SUVR mozku' },
    { src: 'hero-b/img/neurona-spectrogram.webp', tone: 'own', en: 'Spectrogram of spoken words', cs: 'Spektrogram mluvené řeči' },
    { src: 'hero-b/img/neurona-pet.webp', tone: 'own', en: 'PET scan of the brain, axial slice', cs: 'PET mozku, příčný řez' },
    { src: 'hero-b/img/neurona-voice.webp', tone: 'own', en: 'Waveform of a voice recording', cs: 'Průběh hlasového záznamu' },
  ]},
  { name: 'Molecula', symbol: 'brand/molecula-symbol.svg', tiles: [
    { video: 'hero-b/media/molecula-app.mp4', src: 'hero-b/img/molecula-video-poster.webp', tone: 'ui', pos: '50% 56%', en: 'Checking a new medicine in the Molecula app', cs: 'Kontrola nového léku v aplikaci Molecula' },
    { src: 'hero-b/img/molecula-cabinet.webp', tone: 'ui', en: 'The family medicine cabinet in the app', cs: 'Rodinná lékárnička v aplikaci' },
    { src: 'hero-b/img/molecula-pgx.webp', tone: 'ui', en: 'Pharmacogenetics of a medicine in the app', cs: 'Farmakogenetika léku v aplikaci' },
    { src: 'hero-b/img/molecula-today.webp', tone: 'ui', en: "Today's medicines and supplements", cs: 'Dnešní léky a doplňky' },
  ]},
  { name: 'Genome X', symbol: 'brand/genome-symbol.svg', tiles: [
    { src: 'hero-b/img/genome-acgt.webp', tone: 'own', en: 'A DNA sequence, bases A, C, G and T', cs: 'Sekvence DNA, báze A, C, G a T' },
    { anim: 'hero-b/img/genome-pileup-anim.webp', src: 'hero-b/img/genome-pileup.webp', tone: 'own', en: 'Sequencing reads aligned to a reference, one variant', cs: 'Čtení zarovnaná na referenci, jedna varianta' },
    { src: 'hero-b/img/genome-chromatogram.webp', tone: 'own', en: 'Sanger sequencing chromatogram', cs: 'Chromatogram Sangerova sekvenování' },
  ]},
];

const D = document, H = D.documentElement;
const stage = D.getElementById('hbStage'), sphere = D.getElementById('hbSphere'), sec = D.getElementById('top');
if (!stage || !sphere || !sec) return;
const ASSETS = new URL('../', D.currentScript.src).href;
const LANG = H.lang === 'cs' ? 'cs' : 'en';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);  // ?rm=1 ukáže statickou verzi
const FINE = matchMedia('(pointer: fine)').matches;
const COUNT = Math.max(8, +stage.dataset.count || 40);
const SAVE = !!(navigator.connection && navigator.connection.saveData);  // úsporný režim dat: místo videa jen plakát

/* projekty se střídají (A, N, M, G, A, N, …), dokud nejsou všechna pole plná */
const seq = [];
for (let k = 0; seq.length < Math.max(COUNT, 1); k++) {
  PROJECTS.forEach(p => { if (seq.length < COUNT) seq.push({ p, t: p.tiles[k % p.tiles.length] }); });
}

function tileEl(it, i) {
  const f = D.createElement('figure');
  f.className = 'hb-tile' + (it.t.tone ? ' t-' + it.t.tone : '');
  const img = D.createElement('img');
  img.alt = ''; img.decoding = 'async'; img.loading = 'lazy'; img.width = 560; img.height = 420;
  img.src = ASSETS + (it.t.anim && !RM ? it.t.anim : it.t.src);
  if (it.t.pos) img.style.objectPosition = it.t.pos;
  f.appendChild(img);
  if (it.t.video && !RM && !SAVE) {
    const v = D.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
    v.poster = ASSETS + it.t.src; v.dataset.src = ASSETS + it.t.video;
    if (it.t.pos) v.style.objectPosition = it.t.pos;
    f.appendChild(v);
  }
  return f;
}

/* ---------- reduced motion: statická mřížka ---------- */
if (RM) {
  stage.classList.add('hb-static');
  const n = Math.min(12, seq.length);
  for (let i = 0; i < n; i++) sphere.appendChild(tileEl(seq[i], i));
  return;
}

/* ---------- koule: rovnoběžky v pásech, počet polí v pásu podle obvodu ---------- */
const BANDS = [-50, -25, 0, 25, 50];
const w = BANDS.map(b => Math.cos(b * Math.PI / 180)), ws = w.reduce((a, b) => a + b, 0);
let counts = w.map(x => Math.max(3, Math.round(COUNT * x / ws)));
let diff = COUNT - counts.reduce((a, b) => a + b, 0);
for (let i = 2; diff !== 0; i = (i + 1) % counts.length) { counts[i] += Math.sign(diff); diff -= Math.sign(diff); }

const tiles = [];
let idx = 0;
BANDS.forEach((lat, b) => {
  const n = counts[b], shift = b % 2 ? 180 / n : 0;
  for (let j = 0; j < n; j++) {
    const it = seq[idx++]; if (!it) return;
    const lon = j * 360 / n + shift;
    const el = tileEl(it);
    el.style.setProperty('--lon', lon + 'deg'); el.style.setProperty('--lat', lat + 'deg');
    sphere.appendChild(el);
    const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
    tiles.push({ el, it, lat, lon, vid: el.querySelector('video'),
      x: Math.cos(la) * Math.sin(lo), y: -Math.sin(la), z: Math.cos(la) * Math.cos(lo), o: -1, on: false });
  }
});

/* ---------- HUD: popisek pole vepředu; při rychlém otáčení se nemění, ať nebliká ---------- */
const hud = D.getElementById('hbHud');
const hudNo = hud && hud.querySelector('.hb-no'), hudCap = hud && hud.querySelector('.hb-cap'), hudProj = hud && hud.querySelector('.hb-proj');
const FIG = LANG === 'cs' ? 'Obr.' : 'Fig.';
const ALL = PROJECTS.flatMap(p => p.tiles);
let shown = null, cand = null, candT = 0;
function setHud(t) {
  if (!hud || t === shown) return;
  shown = t;
  hud.classList.add('swap'); sec.classList.add('hud-swap');
  setTimeout(() => {
    hudNo.textContent = FIG + ' ' + (ALL.indexOf(t.it.t) + 1);
    hudCap.textContent = t.it.t[LANG];
    hudProj.textContent = t.it.p.name;
    const s = D.createElement('img'); s.src = ASSETS + t.it.p.symbol; s.alt = ''; s.width = 16; s.height = 16;
    hudProj.appendChild(s);
    hud.classList.remove('swap'); sec.classList.remove('hud-swap');
  }, 160);
}

/* ---------- pohyb a přiblížení ----------
   Koule se točí sama (IDLE), scroll ji jen mírně popožene. Po SPIN ms zpomalí a dotočí se tak, aby další pole
   (pokaždé z jiné firmy) stálo přesně vepředu; z pole pak vyroste karta se snímkem a popiskem, ostatní pole
   se ztlumí. Po HOLD ms se karta vrátí do pole a koule se rozjede. Scroll přiblížení hned ukončí. Hero není
   připíchnutá: při odjezdu stránkou koule zůstává mírně pozadu (parallax). */
const IDLE = 9, MAXV = 40, REST_PITCH = -10;
const LEADER = false;  // mentolová linka od pole vepředu k popisku; false = bez linky (stačí přepnout, CSS blok .hb-lead může zůstat)
const SPIN = 5000, ALIGN = 1500, GROW = 750, HOLD = 3000, BACK = 650;
let vis = true, yaw = -20, pitch = REST_PITCH, vYaw = IDLE, last = performance.now(), lastY = scrollY, t0 = performance.now();
let phase = 'spin', phaseT = performance.now() + 1200, focus = null, al = null;
new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { rootMargin: '10% 0px' }).observe(sec);
addEventListener('scroll', () => {
  const dy = Math.abs(scrollY - lastY); lastY = scrollY;
  if (vis) vYaw = Math.min(MAXV, vYaw + dy * .12);
}, { passive: true });

const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const EASE = 'cubic-bezier(.16,1,.3,1)';

/* karta přiblížení: obrázek (nebo video) ve stejné úpravě jako pole + popisek */
const orbit = stage.parentElement;
const card = D.createElement('figure'); card.className = 'hb-focus'; card.setAttribute('aria-hidden', 'true');
card.innerHTML = '<div class="hb-fimg"></div><figcaption class="hb-fcap"><span class="hb-no"></span> · <span class="hb-cap"></span><br><b class="hb-proj"></b></figcaption>';
orbit.appendChild(card);
const fimg = card.querySelector('.hb-fimg');

let turn = -1; const seen = new Set();
function pickNext() {
  // firmy jdou dokola v pořadí PROJECTS; z dané firmy pole z pásů do ±25°, které přijde dopředu nejdřív,
  // a pokud možno snímek, který ještě nebyl přiblížený
  const want = PROJECTS[(turn + 1) % PROJECTS.length];
  if (PROJECTS.every(pr => pr.tiles.every(x => seen.has(x)))) seen.clear();
  let best = null, bd = 1e9;
  for (const t of tiles) {
    if (Math.abs(t.lat) > 25) continue;
    let d = ((-t.lon - yaw) % 360 + 360) % 360;      // o kolik stupňů koule ještě musí dotočit
    if (d < 12) d += 360;
    const cost = d + (t.it.p === want ? 0 : 10000) + (seen.has(t.it.t) ? 1000 : 0);
    if (cost < bd) { bd = cost; best = t; }
  }
  if (!best) return null;
  turn = PROJECTS.indexOf(best.it.p); seen.add(best.it.t);
  return { t: best, y0: yaw, y1: yaw + (bd % 1000), p0: pitch, p1: -best.lat };
}

function openCard(t) {
  focus = t;
  fimg.className = 'hb-fimg' + (t.it.t.tone ? ' t-' + t.it.t.tone : '');
  fimg.innerHTML = '';
  const img = D.createElement('img'); img.alt = ''; img.src = ASSETS + t.it.t.src; if (t.it.t.pos) img.style.objectPosition = t.it.t.pos;
  fimg.appendChild(img);
  if (t.vid && t.vid.src) {
    const v = D.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.src = t.vid.src; v.currentTime = t.vid.currentTime || 0; if (t.it.t.pos) v.style.objectPosition = t.it.t.pos;
    fimg.appendChild(v); v.play().catch(() => {});
  } else if (t.it.t.anim) img.src = ASSETS + t.it.t.anim;
  card.querySelector('.hb-no').textContent = FIG + ' ' + (ALL.indexOf(t.it.t) + 1);
  card.querySelector('.hb-cap').textContent = t.it.t[LANG];
  const pr = card.querySelector('.hb-proj'); pr.textContent = t.it.p.name;
  const s = D.createElement('img'); s.src = ASSETS + t.it.p.symbol; s.alt = ''; s.width = 16; s.height = 16; pr.appendChild(s);
  card.classList.add('on'); sec.classList.add('focusing');
  card.getAnimations().forEach(a => a.cancel());
  card.animate(flip(t), { duration: GROW, easing: EASE, fill: 'both' });
}

function closeCard(fast) {
  if (!focus) return;
  const t = focus; focus = null; sec.classList.remove('focusing');
  card.getAnimations().forEach(a => a.cancel());
  const kf = fast ? [{ opacity: 1 }, { opacity: 0 }] : flip(t).reverse().map(k => (k.offset !== undefined ? Object.assign({}, k, { offset: 1 - k.offset }) : k));
  const a = card.animate(kf, { duration: fast ? 200 : BACK, easing: fast ? 'linear' : 'cubic-bezier(.5,0,.75,0)', fill: 'both' });
  a.onfinish = () => { if (!focus) { card.classList.remove('on'); a.cancel(); const v = fimg.querySelector('video'); if (v) v.pause(); } };
}

/* FLIP: karta začíná přesně na místě pole (obrázek karty = pole) a roste do středu koule */
function flip(t) {
  card.style.transform = '';
  const C = card.getBoundingClientRect(), I = fimg.getBoundingClientRect(), T = t.el.getBoundingClientRect();
  const s = T.width / Math.max(1, I.width);
  const cx = C.left + C.width / 2, cy = C.top + C.height / 2;
  const dx = (T.left + T.width / 2) - cx - s * (I.left + I.width / 2 - cx);
  const dy = (T.top + T.height / 2) - cy - s * (I.top + I.height / 2 - cy);
  return [
    { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`, opacity: 0, '--cap': 0 },
    { offset: .12, opacity: 1 },
    { offset: .6, '--cap': 0 },
    { transform: 'none', opacity: 1, '--cap': 1 },
  ];
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!vis) return;
  const p = Math.max(0, Math.min(1, scrollY / (sec.offsetHeight || innerHeight)));
  const el = now - phaseT;
  if (el > 20000) { phase = 'spin'; phaseT = now; closeCard(true); }        // návrat ze skryté záložky
  if (phase !== 'spin' && p > .04) { closeCard(true); phase = 'spin'; phaseT = now; }   // scroll přiblížení ukončí
  if (phase === 'spin') {
    vYaw += (IDLE - vYaw) * (1 - Math.exp(-dt * 1.2));
    yaw += vYaw * dt;
    const pBase = REST_PITCH + Math.sin((now - t0) / 1000 * .35) * 7;
    pitch += (pBase - pitch) * (1 - Math.exp(-dt * 1.6));
    if (el > SPIN && p < .02 && (al = pickNext())) { phase = 'align'; phaseT = now; }
  } else if (phase === 'align') {
    // dotočení: začne aktuální rychlostí a zastaví se přesně na vybraném poli
    // Hermitova křivka: začne rychlostí, kterou se koule právě točí, skončí v klidu přesně na poli
    const x = Math.min(1, el / ALIGN), v0 = vYaw * ALIGN / 1000;
    yaw = al.y0 + v0 * (x - 2 * x * x + x * x * x) + (al.y1 - al.y0) * (3 * x * x - 2 * x * x * x);
    pitch = al.p0 + (al.p1 - al.p0) * easeIO(x);
    if (x >= 1) { yaw = al.y1; pitch = al.p1; vYaw = 0; phase = 'hold'; phaseT = now; applyTransform(p); openCard(al.t); }
  } else if (phase === 'hold') {
    if (el > GROW + HOLD) { closeCard(false); phase = 'back'; phaseT = now; }
  } else if (phase === 'back') {
    if (el > BACK + 150) { phase = 'spin'; phaseT = now; }
  }
  applyTransform(p);

  const cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180);
  const cp = Math.cos(pitch * Math.PI / 180), spn = Math.sin(pitch * Math.PI / 180);
  let best = null, bz = -9;
  for (const t of tiles) {
    // rotateY(yaw), pak rotateX(pitch): normála pole směrem k divákovi (z)
    const x1 = t.x * cy + t.z * sy, z1 = -t.x * sy + t.z * cy;
    const y2 = t.y * cp - z1 * spn, z2 = t.y * spn + z1 * cp;
    const o = Math.round(sm(.06, .38, z2) * 50) / 50;   // plynulé zmizení k okraji, zadní polokoule skrytá
    if (o !== t.o) { t.o = o; t.el.style.opacity = o; if ((o > 0) !== t.v) { t.v = o > 0; t.el.style.visibility = t.v ? 'visible' : 'hidden'; } }
    const score = z2 - Math.abs(y2) * .6 - Math.abs(x1) * .3;
    if (score > bz) { bz = score; best = t; }
    if (t.vid) {
      const on = z2 > .55;
      if (on !== t.on) {
        t.on = on;
        if (on) { if (!t.vid.src) t.vid.src = t.vid.dataset.src; t.vid.play().catch(() => {}); } else t.vid.pause();
      }
    }
  }
  if (lead) drawLead(dt);
  // popisek v rohu: pole, které je vepředu aspoň 250 ms (při přiblížení má popisek karta)
  if (best && phase === 'spin') {
    if (best !== cand) { cand = best; candT = now; }
    else if (now - candT > 250) setHud(best);
  }
}
/* linka k popisku: tečka na poli, které popisek popisuje, svisle dolů nad popisek a vodorovně podél něj.
   Tečka pole sleduje, jak se koule otáčí; při změně popisku plynule přejede na nové pole. */
const pin = sec.querySelector('.hb-pin');
let lead = null, ax = null, ay = 0;
if (LEADER && hud) {
  // čára je pod koulí (vidět v mezerách a pod ní), tečka nad polem
  const mk = (cls, html) => { const e = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('class', cls); e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; return e; };
  lead = { line: mk('hb-lead hb-lead-under', '<path fill="none"/>'), dot: mk('hb-lead', '<circle r="4"/>') };
  stage.parentElement.before(lead.line);
  hud.after(lead.dot);
}
function drawLead(dt) {
  const t = shown;
  if (!t || phase !== 'spin' || t.o < .5) { sec.classList.add('lead-off'); return; }
  const P = pin.getBoundingClientRect(), T = t.el.getBoundingClientRect(), Hr = hud.getBoundingClientRect();
  const tx = T.right - T.width * .14 - P.left, ty = T.bottom - T.height * .16 - P.top;   // tečka u pravého dolního rohu pole
  if (ax === null) { ax = tx; ay = ty; }
  const k = 1 - Math.exp(-dt * 9); ax += (tx - ax) * k; ay += (ty - ay) * k;
  const hl = Hr.left - P.left, hr = Hr.right - P.left, ht = Hr.top - P.top - 10;
  const ex = ax > (hl + hr) / 2 ? hl : hr;              // vodorovně k vzdálenějšímu konci popisku
  const d = ay < ht - 4 ? `M${ax.toFixed(1)} ${ay.toFixed(1)}V${ht.toFixed(1)}H${ex.toFixed(1)}` : `M${ax.toFixed(1)} ${ay.toFixed(1)}L${ex.toFixed(1)} ${ht.toFixed(1)}`;
  lead.line.firstChild.setAttribute('d', d);
  lead.dot.firstChild.setAttribute('cx', ax.toFixed(1)); lead.dot.firstChild.setAttribute('cy', ay.toFixed(1));
  sec.classList.remove('lead-off');
}

function applyTransform(p) {
  sec.style.setProperty('--exit', p.toFixed(3));
  sphere.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
}
requestAnimationFrame(frame);
})();
