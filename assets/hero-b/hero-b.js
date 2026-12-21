/* Hero varianta B, 2. verze (21. 12. 2026): koule z plochých karet s barevnými snímky (vlastní implementace, vanilla JS).
   Karty se po kouli neohýbají: každá míří pořád k divákovi a jen se zmenšuje do hloubky, jako v referenci
   interactivesphere.framer.website. Pár silných vizuálů se opakuje dokola.
   Přidat projekt = přidat položku do PROJECTS (název, symbol, vizuály). Počet karet = data-count na #hbStage
   (na mobilu ~70 %). Karta umí obrázek (src) a krátké video (video + src jako plakát; phone: true = video na výšku
   leží v rámečku telefonu na plakátu). Cesty jsou relativní
   ke složce assets/. 1. verze (pole ohnutá po kouli) je v _build/hero-b-src/v1/. */
(() => {
'use strict';

const PROJECTS = [
  { name: 'Aireen', symbol: 'brand/aireen-symbol.svg', tiles: [
    { src: 'hero-b/colour/aireen-fundus.webp', en: 'Colour fundus photograph of the retina', cs: 'Barevná fotografie očního pozadí' },
    { src: 'hero-b/colour/aireen-disc.webp', en: 'The optic disc and retinal vessels', cs: 'Terč zrakového nervu a cévy sítnice' },
  ]},
  { name: 'Neurona', symbol: 'brand/neurona-symbol.svg', tiles: [
    { src: 'hero-b/colour/neurona-pet-mri.webp', en: 'PET over MRI, SUVR map of the brain', cs: 'PET přes MRI, mapa SUVR mozku' },
    { src: 'hero-b/colour/neurona-spectrogram.webp', en: 'Spectrogram of spoken words', cs: 'Spektrogram mluvené řeči' },
  ]},
  { name: 'Molecula', symbol: 'brand/molecula-symbol.svg', tiles: [
    { video: 'hero-b/media/molecula-app.mp4', src: 'hero-b/colour/molecula-video-poster.webp', phone: true, en: 'Checking a new medicine in the Molecula app', cs: 'Kontrola nového léku v aplikaci Molecula' },
    { src: 'hero-b/colour/molecula-today.webp', en: "Today's medicines and supplements in the app", cs: 'Dnešní léky a doplňky v aplikaci' },
  ]},
  { name: 'Genome X', symbol: 'brand/genome-symbol.svg', tiles: [
    { src: 'hero-b/colour/genome-chromatogram.webp', en: 'Sanger sequencing chromatogram', cs: 'Chromatogram Sangerova sekvenování' },
    { src: 'hero-b/colour/genome-pileup.webp', en: 'Sequencing reads aligned to a reference, one variant', cs: 'Čtení zarovnaná na referenci, jedna varianta' },
  ]},
];

const D = document, H = D.documentElement;
const stage = D.getElementById('hbStage'), sphere = D.getElementById('hbSphere'), sec = D.getElementById('top');
if (!stage || !sphere || !sec) return;
const ASSETS = new URL('../', D.currentScript.src).href;
const LANG = H.lang === 'cs' ? 'cs' : 'en';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);  // ?rm=1 ukáže statickou verzi
const MOBILE = matchMedia('(max-width: 760px)').matches;
const SAVE = !!(navigator.connection && navigator.connection.saveData);  // úsporný režim dat: místo videa jen plakát
const COUNT = Math.max(12, Math.round((+stage.dataset.count || 64) * (MOBILE ? .7 : 1)));
const ALL = PROJECTS.flatMap(p => p.tiles.map(t => ({ p, t })));
const FIG = LANG === 'cs' ? 'Obr.' : 'Fig.';
const figNo = it => FIG + ' ' + (ALL.findIndex(a => a.t === it.t) + 1);

function tileEl(it) {
  const f = D.createElement('figure');
  f.className = 'hb-tile' + (it.t.phone ? ' t-phone' : '');
  const img = D.createElement('img');
  img.alt = ''; img.decoding = 'async'; img.width = 800; img.height = 600;
  img.src = ASSETS + it.t.src;
  if (it.t.pos) img.style.objectPosition = it.t.pos;
  f.appendChild(img);
  return f;
}

/* ---------- reduced motion: statická mřížka, každý vizuál jednou ---------- */
if (RM) {
  stage.classList.add('hb-static');
  ALL.forEach(it => sphere.appendChild(tileEl(it)));
  return;
}

/* ---------- body na kouli (Fibonacciho spirála), sousední karty pokaždé jiný vizuál ---------- */
const GA = Math.PI * (3 - Math.sqrt(5));
const pts = [];
for (let i = 0; i < COUNT; i++) {
  const y = 1 - 2 * (i + .5) / COUNT, r = Math.sqrt(1 - y * y), a = i * GA;
  pts.push({ x: Math.cos(a) * r, y, z: Math.sin(a) * r });
}
const used = ALL.map(() => 0), pick = [];
const near = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 < 6.5 / COUNT * 4;
pts.forEach((p, i) => {
  const ban = new Set(), banP = new Set();
  for (let j = 0; j < i; j++) if (near(p, pts[j])) { ban.add(pick[j]); banP.add(ALL[pick[j]].p); }
  let best = -1, bs = 1e9;
  ALL.forEach((it, k) => {
    const s = used[k] * 10 + (ban.has(k) ? 1000 : 0) + (banP.has(it.p) ? 100 : 0) + (it.t.video ? used[k] * 40 : 0) + ((k * 7 + i * 3) % ALL.length) * .01;
    if (s < bs) { bs = s; best = k; }
  });
  pick.push(best); used[best]++;
});

const tiles = pts.map((p, i) => {
  const it = ALL[pick[i]], el = tileEl(it);
  sphere.appendChild(el);
  return { el, it, x: p.x, y: p.y, z: p.z, lon: Math.atan2(p.x, p.z) * 180 / Math.PI, lat: -Math.asin(p.y) * 180 / Math.PI,
    vid: null, zi: -1, sx: 0, sy: 0, ss: 1, depth: 0 };
});
// video jen u karet s videem; hraje vždy jen ta nejpřednější (ostatní ukazují plakát)
if (!SAVE) tiles.forEach(t => {
  if (!t.it.t.video) return;
  const v = D.createElement('video');
  v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.dataset.src = ASSETS + t.it.t.video;   // plakát je obrázek pod videem
  if (t.it.t.pos) v.style.objectPosition = t.it.t.pos;
  t.el.appendChild(v); t.vid = v;
});

/* poloměr v px: měřítko .hb-r má šířku var(--r) (kontejnerové jednotky) */
const ruler = D.createElement('i'); ruler.className = 'hb-r'; stage.appendChild(ruler);
let R = 300;
const measure = () => { R = ruler.offsetWidth || R; };
measure(); new ResizeObserver(measure).observe(stage.parentElement);

/* ---------- HUD: popisek karty vepředu; mění se, až když je vepředu chvíli, ať nebliká ---------- */
const hud = D.getElementById('hbHud');
const hudNo = hud && hud.querySelector('.hb-no'), hudCap = hud && hud.querySelector('.hb-cap'), hudProj = hud && hud.querySelector('.hb-proj');
let shown = null, cand = null, candT = 0;
function fillCap(no, cap, proj, it) {
  no.textContent = figNo(it); cap.textContent = it.t[LANG]; proj.textContent = it.p.name;
  const s = D.createElement('img'); s.src = ASSETS + it.p.symbol; s.alt = ''; s.width = 16; s.height = 16;
  proj.appendChild(s);   // symbol firmy vždy za názvem
}
function setHud(t) {
  if (!hud || !t || t.it.t === shown) return;
  shown = t.it.t;
  hud.classList.add('swap');
  setTimeout(() => { fillCap(hudNo, hudCap, hudProj, t.it); hud.classList.remove('swap'); }, 160);
}

/* ---------- pohyb a přiblížení ----------
   Koule se točí sama (IDLE) kolem mírně nakloněné osy, scroll ji jen popožene. Po SPIN ms zpomalí a dotočí
   se tak, aby karta další firmy stála vepředu uprostřed; z ní vyroste velká karta s popiskem, ostatní se
   ztlumí. Po HOLD ms se vrátí a koule se rozjede. Scroll přiblížení hned ukončí. Hero není připíchnutá:
   při odjezdu stránkou koule zůstává mírně pozadu (parallax). */
const IDLE = 10, MAXV = 46, REST_PITCH = -14, CAM = 2.6;   // CAM: vzdálenost kamery v poloměrech (perspektiva)
const SPIN = 5200, ALIGN = 1500, GROW = 750, HOLD = 3000, BACK = 650;
let vis = true, yaw = 0, pitch = REST_PITCH, vYaw = IDLE, last = performance.now(), lastY = scrollY, t0 = performance.now();
let phase = 'spin', phaseT = performance.now() + 1200, focus = null, al = null, playing = null;
new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { rootMargin: '10% 0px' }).observe(sec);
addEventListener('scroll', () => {
  const dy = Math.abs(scrollY - lastY); lastY = scrollY;
  if (vis) vYaw = Math.min(MAXV, vYaw + dy * .12);
}, { passive: true });

const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const EASE = 'cubic-bezier(.16,1,.3,1)';

/* karta přiblížení: obrázek (nebo video) + popisek */
const orbit = stage.parentElement;
const card = D.createElement('figure'); card.className = 'hb-focus'; card.setAttribute('aria-hidden', 'true');
card.innerHTML = '<div class="hb-fimg"></div><figcaption class="hb-fcap"><span class="hb-no"></span> · <span class="hb-cap"></span><br><b class="hb-proj"></b></figcaption>';
orbit.appendChild(card);
const fimg = card.querySelector('.hb-fimg');

let turn = -1; const seen = new Set();
function pickNext() {
  // firmy jdou dokola v pořadí PROJECTS; z dané firmy karta u rovníku, která přijde dopředu nejdřív,
  // a pokud možno vizuál, který ještě nebyl přiblížený
  const want = PROJECTS[(turn + 1) % PROJECTS.length];
  if (ALL.every(a => seen.has(a.t))) seen.clear();
  let best = null, bd = 1e9;
  for (const t of tiles) {
    if (Math.abs(t.lat) > 28) continue;
    let d = ((-t.lon - yaw) % 360 + 360) % 360;      // o kolik stupňů koule ještě musí dotočit
    if (d < 15) d += 360;
    const cost = d + (t.it.p === want ? 0 : 10000) + (seen.has(t.it.t) ? 1000 : 0);
    if (cost < bd) { bd = cost; best = t; }
  }
  if (!best) return null;
  turn = PROJECTS.indexOf(best.it.p); seen.add(best.it.t);
  return { t: best, y0: yaw, y1: yaw + (bd % 1000), p0: pitch, p1: -best.lat };
}

function openCard(t) {
  focus = t;
  fimg.innerHTML = ''; fimg.className = 'hb-fimg' + (t.it.t.phone ? ' t-phone' : '');
  const img = D.createElement('img'); img.alt = ''; img.src = ASSETS + t.it.t.src; if (t.it.t.pos) img.style.objectPosition = t.it.t.pos;
  fimg.appendChild(img);
  if (t.vid && t.vid.src) {
    const v = D.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.src = t.vid.src; v.currentTime = t.vid.currentTime || 0; if (t.it.t.pos) v.style.objectPosition = t.it.t.pos;
    fimg.appendChild(v); v.play().catch(() => {});
  }
  fillCap(card.querySelector('.hb-no'), card.querySelector('.hb-cap'), card.querySelector('.hb-proj'), t.it);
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

/* FLIP: karta začíná přesně na místě karty v kouli a roste do středu */
function flip(t) {
  card.style.transform = '';
  const C = card.getBoundingClientRect(), I = fimg.getBoundingClientRect(), T = t.el.getBoundingClientRect();
  const s = T.width / Math.max(1, I.width);
  const cx = C.left + C.width / 2, cy = C.top + C.height / 2;
  const dx = (T.left + T.width / 2) - cx - s * (I.left + I.width / 2 - cx);
  const dy = (T.top + T.height / 2) - cy - s * (I.top + I.height / 2 - cy);
  return [
    { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`, opacity: 0, '--cap': 0 },
    { offset: .1, opacity: 1 },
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
    const pBase = REST_PITCH + Math.sin((now - t0) / 1000 * .3) * 6;
    pitch += (pBase - pitch) * (1 - Math.exp(-dt * 1.6));
    if (el > SPIN && p < .02 && (al = pickNext())) { phase = 'align'; phaseT = now; }
  } else if (phase === 'align') {
    // Hermitova křivka: začne rychlostí, kterou se koule právě točí, skončí v klidu přesně na kartě
    const x = Math.min(1, el / ALIGN), v0 = vYaw * ALIGN / 1000;
    yaw = al.y0 + v0 * (x - 2 * x * x + x * x * x) + (al.y1 - al.y0) * (3 * x * x - 2 * x * x * x);
    pitch = al.p0 + (al.p1 - al.p0) * easeIO(x);
    if (x >= 1) { yaw = al.y1; pitch = al.p1; vYaw = 0; phase = 'hold'; phaseT = now; render(p, now); openCard(al.t); }
  } else if (phase === 'hold') {
    if (el > GROW + HOLD) { closeCard(false); phase = 'back'; phaseT = now; }
  } else if (phase === 'back') {
    if (el > BACK + 150) { phase = 'spin'; phaseT = now; }
  }
  render(p, now);
}

/* projekce: otočení kolem svislé osy (yaw), pak náklon (pitch), perspektiva CAM; karta je plochá
   a míří k divákovi, mění se jen poloha, velikost a pořadí v hloubce */
function render(p, now) {
  sec.style.setProperty('--exit', p.toFixed(3));
  const cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180);
  const cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
  let best = null, bz = -9, front = null, fz = -9;
  for (const t of tiles) {
    const x1 = t.x * cy + t.z * sy, z1 = -t.x * sy + t.z * cy;
    const y2 = t.y * cp - z1 * sp, z2 = t.y * sp + z1 * cp;
    const k = CAM / (CAM - z2), s = k * (CAM - 1) / CAM;   // karta vepředu 1, vzadu (CAM-1)/(CAM+1)
    const X = x1 * R * k, Y = y2 * R * k;
    t.depth = z2;
    t.el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    const zi = Math.round((z2 + 1) * 200);
    if (zi !== t.zi) { t.zi = zi; t.el.style.zIndex = zi; }
    const score = z2 - Math.abs(y2) * .8 - Math.abs(x1) * .5;
    if (score > bz) { bz = score; best = t; }
    if (t.vid && z2 > fz) { fz = z2; front = t; }
  }
  const want = front && fz > .45 ? front : null;   // video hraje jen nejpřednější karta s videem
  if (want !== playing) {
    if (playing) playing.vid.pause();
    playing = want;
    if (want) { if (!want.vid.src) want.vid.src = want.vid.dataset.src; want.vid.play().catch(() => {}); }
  }
  // popisek: karta, která je vepředu aspoň 600 ms (při přiblížení má popisek karta přiblížení)
  if (best && phase === 'spin') {
    if (best !== cand) { cand = best; candT = now; }
    else if (now - candT > 600) setHud(best);
  }
}
requestAnimationFrame(frame);
})();
