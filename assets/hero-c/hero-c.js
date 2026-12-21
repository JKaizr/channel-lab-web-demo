/* Hero varianta C: velký globus s mřížkou rovnoběžek a poledníků, snímky leží v buňkách a jsou natočené po povrchu.
   Vzor podle komponenty Sphere Gallery Globe (Framer); kód je vlastní, bez knihoven: WebGL2, jeden canvas.
   Přidat projekt = přidat položku do PROJECTS (název, symbol, snímky). Snímky se po globu rozdělí samy, projekty
   se střídají. Snímek umí obrázek (src), krátké video (video + src jako plakát) a animovaný obrázek (anim + src;
   na globu je statický src, animace běží v kartě přiblížení). Cesty jsou relativní ke složce assets/.
   Popisek „Fig. N“ (pořadí snímku v PROJECTS) leží na povrchu pod každým snímkem.
   ?rm=1 ukáže statickou verzi jako při prefers-reduced-motion. Pozadí: data-bg na #top (light = schválené, dark a planet
   zůstávají jen pro porovnání přes ?bg=). Kompozice: text uprostřed nahoře, globus jako kopule pod ním (úvod viz INTRO). */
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
    { video: 'hero-b/media/molecula-app.mp4', src: 'hero-b/img/molecula-video-poster.webp', tone: 'ui', en: 'Checking a new medicine in the Molecula app', cs: 'Kontrola nového léku v aplikaci Molecula' },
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

/* Nastavení globu (obdoba nastavení komponenty v referenci: velikost buněk, vzdálenost, rychlosti) */
const CFG = {
  cell: 3,            // buňka mřížky ve stupních: 120 poledníků dokola, 60 pásů od pólu k pólu
  tileW: 4, tileH: 3, // snímek = 4 × 3 buňky (4:3); dál od rovníku je blok vyšší, aby snímek nebyl zmáčknutý
  gapCol: 1,          // mezera mezi sloupci snímků (buňky)
  gapRow: 3,          // mezera mezi řadami (buňky); leží v ní popisek. Jako v referenci víc prázdné mřížky mezi řadami
  fill: .8,           // podíl obsazených míst; zbytek zůstane prázdná mřížka (klidnější plocha)
  wash: [.2, .85],    // jak moc snímek splývá s povrchem: vepředu, u okraje globu (reference: k okraji mizí do tmy)
  desat: .3,          // ubrání sytosti u vlastní grafiky a aplikace (mentolové mapy PET, spektrogram)
  maxLat: 64,         // sloupce snímků jen do této šířky, u pólů zůstává jen mřížka
  dist: 2.6,          // vzdálenost kamery od středu globu v poloměrech (menší = blíž, silnější perspektiva)
  idle: 4,            // klidová rychlost (°/s): globus se sám valí nahoru jako v referenci
  maxSpeed: 32,       // nejvyšší rychlost po popostrčení scrollem (°/s)
  push: .05,          // o kolik °/s zrychlí 1 px scrollu (scroll nahoru valí zpět)
  ease: 1.1,          // jak rychle se rychlost vrací ke klidové (1/s)
};
/* Ztlumení globu: tři úrovně k porovnání (?tlum=1|2|3), výchozí je TLUM_DEFAULT. Úroveň mění podíl obsazených míst,
   splývání snímků s bílou (vepředu, u okraje), sytost, sílu mřížky, velikost kopule pod textem a výšku přechodu do bílé. */
const TLUM = {
  1: { fill: .7, wash: [.32, .88], desat: .45, line: .06, dome: .44, fade: .34, idle: 4 },
  2: { fill: .58, wash: [.5, .92], desat: .6, line: .05, dome: .4, fade: .4, idle: 3.2 },
  3: { fill: .45, wash: [.68, .95], desat: .75, line: .042, dome: .36, fade: .46, idle: 2.6 },
};
const TLUM_DEFAULT = 2;   // George 21. 12. vybral úroveň 2; ?tlum=1 a 3 zůstávají jen pro porovnání
const LV = TLUM[(location.search.match(/[?&]tlum=([123])\b/) || [])[1]] || TLUM[TLUM_DEFAULT];
Object.assign(CFG, { fill: LV.fill, wash: LV.wash, desat: LV.desat, idle: LV.idle });
/* přiblížení: po SPIN ms globus zpomalí, dotočí další snímek na místo, z něj vyroste karta s popiskem */
const T = { first: 4200, spin: 8000, align: 1700, grow: 750, hold: 3200, back: 650 };
/* úvod: globus nejdřív zabírá celou plochu (jako reference), po INTRO.hold ms klesne do kopule pod text a text vyjede;
   scroll, kolečko, dotyk nebo klávesa úvod přeskočí. Při prefers-reduced-motion se začíná rovnou v klidové poloze. */
const INTRO = { hold: 1800, move: 1500, text: .35 };

/* barvy podle pozadí (CID: bílá, černá #101011, šedá škála, mentolová jen jako akcent) */
const THEMES = {
  light:  { surf: [255, 255, 255], rim: [255, 255, 255], rimW: .3, line: [16, 16, 17, .07], ph: [246, 246, 245], border: [231, 230, 227], ink: '#616161', proj: '#979797' },
  dark:   { surf: [22, 22, 24], rim: [16, 16, 17], rimW: .4, line: [255, 255, 255, .13], ph: [34, 34, 37], border: [42, 42, 44], ink: '#ffffff', proj: '#70E2CB' },
  planet: { surf: [16, 16, 17], rim: [16, 16, 17], rimW: .4, line: [255, 255, 255, .14], ph: [34, 34, 37], border: [42, 42, 44], ink: '#ffffff', proj: '#70E2CB' },
};

THEMES.light.line[3] = LV.line;
const D = document, H = D.documentElement;
const sec = D.getElementById('top'), box = D.getElementById('hcGlobe'), cv = D.getElementById('hcCanvas');
if (!sec || !box || !cv) return;
const world = box.querySelector('.hc-world');
const ASSETS = new URL('../', D.currentScript.src).href;
const LANG = H.lang === 'cs' ? 'cs' : 'en';
const FIG = LANG === 'cs' ? 'Obr.' : 'Fig.';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]rm=1/.test(location.search);
const SAVE = !!(navigator.connection && navigator.connection.saveData);   // úsporný režim dat: video jen jako plakát
const TH = THEMES[sec.dataset.bg] || THEMES.light;
const ALL = PROJECTS.flatMap(p => p.tiles);
const rad = x => x * Math.PI / 180;

/* ---------- rozložení snímků: sloupce podél osy, řady dokola ---------- */
const N = Math.round(360 / CFG.cell);
const seq = [];   // projekty se střídají (A, N, M, G, A, N, …)
const longest = Math.max(...PROJECTS.map(p => p.tiles.length));
for (let k = 0; k < longest; k++) PROJECTS.forEach(p => seq.push({ p, t: p.tiles[k % p.tiles.length] }));
const P = PROJECTS.length;

const tiles = [];
{
  const step = CFG.tileW + CFG.gapCol;
  const cols = [0];
  for (let k = 1; (k * step + CFG.tileW / 2) * CFG.cell <= CFG.maxLat + CFG.cell; k++) cols.push(k, -k);
  cols.sort((a, b) => a - b);
  cols.forEach((k, ci) => {
    const b0 = (k * step - CFG.tileW / 2) * CFG.cell, b1 = b0 + CFG.tileW * CFG.cell, bc = (b0 + b1) / 2;
    const c = Math.cos(rad(bc));
    const h = Math.max(CFG.tileH, Math.round(CFG.tileH / c)), g = Math.max(CFG.gapRow, Math.round(CFG.gapRow / c));
    const rows = Math.floor(N / (h + g));
    for (let r = 0; r < rows; r++) {
      // vynechaná místa: pevný „náhodný“ výběr, ať je rozložení pokaždé stejné
      const hsh = Math.abs(Math.sin((ci + 1) * 127.1 + (r + 1) * 311.7) * 43758.5453) % 1;
      if (k !== 0 && hsh > CFG.fill) continue;
      const s = Math.round(r * N / rows);                       // první buňka řady
      const a0 = s * CFG.cell, a1 = a0 + h * CFG.cell;           // okraje snímku leží na čarách mřížky
      const gr = Math.round((a0 + a1) / 2 / ((CFG.tileH + CFG.gapRow) * CFG.cell));   // společná řada napříč sloupci
      const it = seq[(((gr * (P + 1) + ci * (2 * P + 3)) % seq.length) + seq.length) % seq.length];
      tiles.push({ it, b0, b1, a0, a1, ac: (a0 + a1) / 2, bc, col: ci, cosb: c });
    }
  });
}

/* ---------- statická záloha bez WebGL2: mřížka snímků ---------- */
function fallback() {
  sec.classList.add('hc-nogl');
  const g = D.createElement('div'); g.className = 'hc-static';
  seq.slice(0, 12).forEach(it => { const i = D.createElement('img'); i.alt = ''; i.loading = 'lazy'; i.width = 560; i.height = 420; i.src = ASSETS + it.t.src; if (!it.t.tone) i.className = 't-photo'; g.appendChild(i); });
  world.appendChild(g); cv.remove(); sec.classList.add('ready');
}
const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
if (!gl) { fallback(); return; }

/* ---------- shadery ---------- */
const SPH = `vec3 sph(float a,float b){return vec3(sin(b),cos(b)*sin(a),cos(b)*cos(a));}`;
const VS_PATCH = `#version 300 es
in vec2 aUV;uniform vec4 uRect;uniform mat3 uM;uniform mat4 uP;uniform float uD,uR;out vec2 vUV;out float vF;${SPH}
void main(){vec3 n=uM*sph(mix(uRect.z,uRect.w,aUV.y),mix(uRect.x,uRect.y,aUV.x));vec3 v=n*uR-vec3(0.,0.,uD);
vF=dot(n,normalize(-v));vUV=aUV;gl_Position=uP*vec4(v,1.);}`;
const FS_TILE = `#version 300 es
precision highp float;in vec2 vUV;in float vF;uniform sampler2D uTex;uniform vec4 uCrop;uniform vec2 uSize;
uniform float uTone,uReady,uAlpha,uDpr,uDesat;uniform vec2 uWash,uFade;uniform vec3 uPh,uBorder,uSurf;out vec4 o;
float sdr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 p=(vUV-.5)*uSize;float d=sdr(p,uSize*.5,uSize.y*.06);float fw=max(fwidth(d),1e-6);
float a=clamp(.5-d/fw,0.,1.);vec3 c=uPh;
if(uReady>.5){c=texture(uTex,uCrop.xy+vec2(vUV.x,1.-vUV.y)*uCrop.zw).rgb;
 if(uTone<.5){float g=dot(c,vec3(.2126,.7152,.0722));g=clamp((g-.5)*1.06+.5,0.,1.);
  c=vec3(g)*mix(vec3(1.),vec3(.439,.886,.796),clamp(1.-vUV.y/.62,0.,1.)*.6);}
 else if(uTone>1.5){c=mix(uBorder,c,clamp(-d/(fw*uDpr)-.5,0.,1.));}}
if(uTone>.5)c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),uDesat);
c=mix(c,uSurf,mix(uWash.x,uWash.y,1.-smoothstep(.18,.72,vF)));
a*=smoothstep(.06,.42,vF)*uAlpha*smoothstep(uFade.x,uFade.y,gl_FragCoord.y);o=vec4(c*a,a);}`;
const FS_CAP = `#version 300 es
precision highp float;in vec2 vUV;in float vF;uniform sampler2D uTex;uniform float uAlpha;uniform vec2 uFade;out vec4 o;
void main(){o=texture(uTex,vec2(vUV.x,1.-vUV.y))*smoothstep(.35,.75,vF)*uAlpha*smoothstep(uFade.x,uFade.y,gl_FragCoord.y);}`;
const VS_BODY = `#version 300 es
in vec3 aP;uniform mat4 uP;uniform float uD;out vec3 vN;out vec3 vV;
void main(){vec3 v=aP-vec3(0.,0.,uD);vN=aP;vV=-v;gl_Position=uP*vec4(v,1.);}`;
const FS_BODY = `#version 300 es
precision highp float;in vec3 vN;in vec3 vV;uniform vec3 uSurf,uRim;uniform float uRimW;out vec4 o;
void main(){float f=dot(normalize(vN),normalize(vV));o=vec4(mix(uRim,uSurf,smoothstep(0.,uRimW,f)),1.);}`;
const VS_LINE = `#version 300 es
in vec2 aAB;uniform mat3 uM;uniform mat4 uP;uniform float uD,uR;out float vF;out float vB;${SPH}
void main(){vec3 n=uM*sph(aAB.x,aAB.y);vec3 v=n*uR-vec3(0.,0.,uD);vF=dot(n,normalize(-v));vB=abs(aAB.y);gl_Position=uP*vec4(v,1.);}`;
const FS_LINE = `#version 300 es
precision highp float;in float vF;in float vB;uniform vec4 uCol;uniform float uAlpha;uniform vec2 uFade;out vec4 o;
void main(){float a=uCol.a*uAlpha*smoothstep(.04,.55,vF)*(1.-smoothstep(1.2,1.5,vB))*smoothstep(uFade.x,uFade.y,gl_FragCoord.y);o=vec4(uCol.rgb*a,a);}`;

let prog, bufs, lost = false;
function compile(vs, fs, attr) {
  const p = gl.createProgram();
  gl.bindAttribLocation(p, 0, attr);   // jediný atribut je vždy na indexu 0
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
  return { p, u };
}
function vao(data, size, attr, idx) {
  const v = gl.createVertexArray(); gl.bindVertexArray(v);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 0, 0);
  if (idx) { const e = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
  gl.bindVertexArray(null);
  return v;
}
function grid(nx, ny) {   // ploška nx × ny čtverců v (u, v) 0..1
  const p = [], ix = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) p.push(i / nx, j / ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; ix.push(a, b, d, a, d, c); }
  return { p: new Float32Array(p), i: new Uint16Array(ix) };
}
function initGL() {
  prog = { tile: compile(VS_PATCH, FS_TILE, 'aUV'), cap: compile(VS_PATCH, FS_CAP, 'aUV'), body: compile(VS_BODY, FS_BODY, 'aP'), line: compile(VS_LINE, FS_LINE, 'aAB') };
  const tp = grid(14, 14), cp = grid(14, 1);
  // tělo globu: UV koule (poloměr 1)
  const bp = [], bi = [], SL = 128, ST = 64;
  for (let j = 0; j <= ST; j++) { const th = j / ST * Math.PI; for (let i = 0; i <= SL; i++) { const ph = i / SL * 2 * Math.PI; bp.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); } }
  for (let j = 0; j < ST; j++) for (let i = 0; i < SL; i++) { const a = j * (SL + 1) + i, b = a + 1, c = a + SL + 1, d = c + 1; bi.push(a, c, b, b, c, d); }
  // mřížka: poledníky (stálé a) a rovnoběžky (stálé b), po 2° segmentech
  const ln = [], S = 2;
  for (let k = 0; k < N; k++) { const a = rad(k * CFG.cell); for (let b = -88; b < 88; b += S) ln.push(a, rad(b), a, rad(b + S)); }
  for (let b = -Math.floor(88 / CFG.cell) * CFG.cell; b <= 88; b += CFG.cell) for (let a = 0; a < 360; a += S) ln.push(rad(a), rad(b), rad(a + S), rad(b));
  bufs = {
    tile: vao(tp.p, 2, 0, tp.i), tileN: tp.i.length, cap: vao(cp.p, 2, 0, cp.i), capN: cp.i.length,
    body: vao(new Float32Array(bp), 3, 0, new Uint32Array(bi)), bodyN: bi.length,
    line: vao(new Float32Array(ln), 2, 0), lineN: ln.length / 2,
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  texs.clear(); caps.clear(); loadTextures();
}

/* ---------- textury: snímky, video, popisky ---------- */
const texs = new Map(), caps = new Map();
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
const maxAniso = aniso ? Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
function upload(tex, src, mip = true) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
}
function newTex(mip = true) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (aniso && mip) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
  return t;
}
let video = null, vtex = null, vReady = false;
function loadTextures() {
  ALL.forEach(t => {
    const e = { tex: newTex(), ready: false, w: 4, h: 3 };
    texs.set(t, e);
    const img = new Image(); img.decoding = 'async';
    img.onload = () => { if (lost) return; e.w = img.naturalWidth; e.h = img.naturalHeight; upload(e.tex, img); e.ready = true; need(); };
    img.src = ASSETS + t.src;
  });
  const vt = ALL.find(t => t.video);
  if (vt && !RM && !SAVE) {
    if (!video) {
      video = D.createElement('video');
      video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
      video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
      video.src = ASSETS + vt.video;
    }
    vtex = newTex(false); vReady = false;
  }
  const mk = () => { if (!lost) ALL.forEach(t => caps.set(t, capTex(t))); need(); };
  (D.fonts && D.fonts.load) ? Promise.all([D.fonts.load('600 40px Inter'), D.fonts.ready]).then(mk, mk) : mk();
}
/* popisek pod snímkem: „Fig. N“ vlevo, firma vpravo; plátno má stejný poměr stran jako pruh na globu */
const CAP_H = .12, CAP_GAP = .05;   // výška pruhu a mezera nad ním (poměr k výšce snímku na rovníku)
function capTex(t) {
  const w = 1024, h = Math.round(w * CAP_H * CFG.tileH / CFG.tileW);
  const c = D.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  const fs = Math.round(h * .46), font = getComputedStyle(D.body).fontFamily;
  x.textBaseline = 'alphabetic';
  x.font = `600 ${fs}px ${font}`; x.fillStyle = TH.ink; x.fillText(FIG + ' ' + (ALL.indexOf(t) + 1), 2, Math.round(h * .72));
  const p = PROJECTS.find(p => p.tiles.includes(t));
  x.font = `600 ${fs}px ${font}`; x.fillStyle = TH.proj; x.textAlign = 'right'; x.fillText(p.name, w - 2, Math.round(h * .72));
  const tex = newTex(); upload(tex, c);
  return tex;
}

/* ---------- kamera a rozložení ----------
   Dvě polohy globu: G0 úvodní (přes celou plochu, oříznutý okraji) a G1 klidová (kopule pod textem uprostřed).
   k jde z 0 do 1 během úvodu; poloha, poloměr i perspektiva se mezi nimi plynule prolnou. */
let W = 1, Hh = 1, dpr = 1, cx = 0, cy = 0, Rs = 1, f = 1, PM = new Float32Array(16), yaw0 = 0, tilt = 0, target = [0, 0], cardW = 400, wide = true;
let G0 = null, G1 = null, k = 1;
const pin = sec.querySelector('.hc-pin');
function offRect(e) {   // obdélník prvku v ploše úvodu bez vlivu transformací (text při náběhu jede odspodu)
  let x = 0, y = 0, n = e;
  while (n && n !== pin) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { l: x, t: y, r: x + e.offsetWidth, b: y + e.offsetHeight };
}
function layout() {
  W = Math.max(1, box.offsetWidth); Hh = Math.max(1, box.offsetHeight);
  let s = Math.min(2, devicePixelRatio || 1);
  if (W * Hh * s * s > 5e6) s = Math.sqrt(5e6 / (W * Hh));
  dpr = s;
  const cw = Math.round(W * s), ch = Math.round(Hh * s);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  // spodní hrana textu a tlačítek: kopule globu začíná pod ní
  const tb = Math.max(0, ...[...sec.querySelectorAll('.hc-copy > *')].filter(e => e.offsetWidth).map(e => offRect(e).b));
  wide = W >= 860;
  const gap = wide ? 44 : 28;
  const r1 = wide ? Math.max(W * LV.dome, 420) : Math.max(W * .96, 300);
  G1 = { cx: W / 2, cy: tb + gap + r1, R: r1 };
  G0 = wide ? { cx: W / 2, cy: Hh * .96, R: Math.max(Hh * .84, W * .52) } : { cx: W / 2, cy: 104 + Math.max(W * 1.15, Hh * .48), R: Math.max(W * 1.15, Hh * .48) };   // mobil: horní okraj globu těsně pod menu
  yaw0 = 0; tilt = 0;
  // místo přiblížení: uprostřed viditelné kopule; karta nesmí zajet do textu
  const top = tb + 16, m = 16;
  cardW = wide ? Math.min(420, Math.max(300, W * .27)) : Math.min(300, W * .8);
  cardW = Math.max(220, Math.min(cardW, (Hh - top - m - 56) / .75));
  const cardH = cardW * .75 + 56;
  target = [W / 2, Math.max(top + cardH / 2, Math.min(Hh - cardH / 2 - m, (tb + gap + Hh) / 2))];
  colAim = null;
  geom();
}
const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
function geom() {
  const e = easeIO(Math.max(0, Math.min(1, k))), L = (a, b) => a + (b - a) * e;
  cx = L(G0.cx, G1.cx); cy = L(G0.cy, G1.cy); Rs = L(G0.R, G1.R);
  // perspektiva s posunem objektivu: střed globu se promítne do (cx, cy), obrys má poloměr Rs
  const d = CFG.dist; f = Rs * Math.sqrt(d * d - 1);
  const near = d - 1.05, far = d + 1.05, A = -(far + near) / (far - near), B = -2 * far * near / (far - near);
  PM.set([2 * f / W, 0, 0, 0, 0, 2 * f / Hh, 0, 0, -(2 * cx / W - 1), -(1 - 2 * cy / Hh), A, -1, 0, 0, B, 0]);
  need();
}

/* rotace: Rz(tilt) · Ry(yaw0) · valení kolem osy X o roll (bod na úhlu a se posune na a + roll, tedy nahoru) */
function rot(roll) {
  const cr = Math.cos(rad(roll)), sr = Math.sin(rad(roll)), cyw = Math.cos(rad(yaw0)), syw = Math.sin(rad(yaw0)), ct = Math.cos(rad(tilt)), st = Math.sin(rad(tilt));
  const Rr = [[1, 0, 0], [0, cr, sr], [0, -sr, cr]];
  const Ry = [[cyw, 0, syw], [0, 1, 0], [-syw, 0, cyw]];
  const Rz = [[ct, -st, 0], [st, ct, 0], [0, 0, 1]];
  const mul = (a, b) => a.map((r, i) => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
  return mul(Rz, mul(Ry, Rr));
}
const colMajor = m => new Float32Array([m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]);
function project(m, a, b) {   // stupně → [x, y v CSS px plochy, natočení k divákovi]
  const A = rad(a), B = rad(b), p = [Math.sin(B), Math.cos(B) * Math.sin(A), Math.cos(B) * Math.cos(A)];
  const n = [0, 1, 2].map(i => m[i][0] * p[0] + m[i][1] * p[1] + m[i][2] * p[2]);
  const v = [n[0], n[1], n[2] - CFG.dist], w = -v[2], l = Math.hypot(...v);
  return [cx + f * v[0] / w, cy - f * v[1] / w, -(n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / l];
}

/* ---------- kreslení ---------- */
let roll = 0, globalA = 1, queued = false;
const FADE = LV.fade;   // jak vysoko odspodu sahá přechod do bílé v klidu (podle úrovně ztlumení)
/* statická verze kreslí jen na vyžádání (načtený snímek, změna velikosti); animace kreslí každý snímek sama */
function need() { if (!RM || queued || !prog) return; queued = true; requestAnimationFrame(() => { queued = false; draw(); }); }
/* přechod do ztracena: spodní část globu se rozpouští do bílé; při odjezdu stránkou (exitP) pás stoupá a globus
   zmizí dřív, než přijede další sekce. Hodnoty jsou podíl výšky plochy odspodu. */
let exitP = 0;
const fade = new Float32Array(2);
function draw() {
  if (lost) return;
  const ch = cv.height, ex = exitP;
  fade[0] = ch * Math.min(1, ex * 1.05); fade[1] = ch * (FADE + ex * 1.25);
  globalA = 1 - Math.max(0, Math.min(1, (ex - .25) / .4));
  gl.viewport(0, 0, cv.width, cv.height);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const m = rot(roll), M = colMajor(m);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND);
  let p = prog.body; gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uP, false, PM); gl.uniform1f(p.u.uD, CFG.dist);
  gl.uniform3fv(p.u.uSurf, TH.surf.map(x => x / 255)); gl.uniform3fv(p.u.uRim, TH.rim.map(x => x / 255)); gl.uniform1f(p.u.uRimW, TH.rimW);
  gl.bindVertexArray(bufs.body); gl.drawElements(gl.TRIANGLES, bufs.bodyN, gl.UNSIGNED_INT, 0);
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  p = prog.line; gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uP, false, PM); gl.uniformMatrix3fv(p.u.uM, false, M); gl.uniform1f(p.u.uD, CFG.dist); gl.uniform1f(p.u.uR, 1.0008);
  gl.uniform4f(p.u.uCol, TH.line[0] / 255, TH.line[1] / 255, TH.line[2] / 255, TH.line[3] * (dpr > 1.4 ? 1.35 : 1)); gl.uniform1f(p.u.uAlpha, globalA); gl.uniform2fv(p.u.uFade, fade);
  gl.bindVertexArray(bufs.line); gl.drawArrays(gl.LINES, 0, bufs.lineN);
  // snímky
  p = prog.tile; gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uP, false, PM); gl.uniformMatrix3fv(p.u.uM, false, M); gl.uniform1f(p.u.uD, CFG.dist); gl.uniform1f(p.u.uR, 1.0016);
  gl.uniform3fv(p.u.uPh, TH.ph.map(x => x / 255)); gl.uniform3fv(p.u.uBorder, TH.border.map(x => x / 255)); gl.uniform1f(p.u.uDpr, dpr);
  gl.uniform3fv(p.u.uSurf, TH.surf.map(x => x / 255)); gl.uniform2f(p.u.uWash, CFG.wash[0], CFG.wash[1]); gl.uniform1f(p.u.uDesat, CFG.desat);
  gl.uniform1f(p.u.uAlpha, globalA); gl.uniform2fv(p.u.uFade, fade); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(p.u.uTex, 0);
  gl.bindVertexArray(bufs.tile);
  const vis = [];
  for (const t of tiles) {
    const q = project(m, t.ac, t.bc); t.face = q[2];
    if (t.face < -.05 || q[0] < -W * .4 || q[0] > W * 1.4 || q[1] < -Hh * .4 || q[1] > Hh * 1.4) continue;   // za globem nebo mimo plochu
    vis.push(t);
    const e = texs.get(t.it.t), useV = t.it.t.video && vReady;
    gl.bindTexture(gl.TEXTURE_2D, useV ? vtex : e.tex);
    const iw = useV ? video.videoWidth : e.w, ih = useV ? video.videoHeight : e.h;
    const sw = rad(t.b1 - t.b0), sh = rad(t.a1 - t.a0) * t.cosb, ta = sw / sh, ia = iw / ih;
    // výřez jako object-fit: cover
    if (ia > ta) gl.uniform4f(p.u.uCrop, (1 - ta / ia) / 2, 0, ta / ia, 1); else gl.uniform4f(p.u.uCrop, 0, (1 - ia / ta) / 2, 1, ia / ta);
    gl.uniform2f(p.u.uSize, sw, sh);
    gl.uniform4f(p.u.uRect, rad(t.b0), rad(t.b1), rad(t.a0), rad(t.a1));
    gl.uniform1f(p.u.uTone, t.it.t.tone === 'own' ? 1 : t.it.t.tone === 'ui' ? 2 : 0);
    gl.uniform1f(p.u.uReady, useV || e.ready ? 1 : 0);
    gl.drawElements(gl.TRIANGLES, bufs.tileN, gl.UNSIGNED_SHORT, 0);
  }
  // popisky pod snímky
  p = prog.cap; gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uP, false, PM); gl.uniformMatrix3fv(p.u.uM, false, M); gl.uniform1f(p.u.uD, CFG.dist); gl.uniform1f(p.u.uR, 1.0016);
  gl.uniform1f(p.u.uAlpha, globalA * (1 - CFG.wash[0] * .7)); gl.uniform2fv(p.u.uFade, fade); gl.uniform1i(p.u.uTex, 0);   // popisky slábnou se snímky
  gl.bindVertexArray(bufs.cap);
  const eqH = CFG.tileH * CFG.cell;   // výška snímku na rovníku (°)
  for (const t of vis) {
    const ct = caps.get(t.it.t); if (!ct) continue;
    gl.bindTexture(gl.TEXTURE_2D, ct);
    const top = t.a0 - eqH * CAP_GAP / t.cosb, bot = top - eqH * CAP_H / t.cosb;
    gl.uniform4f(p.u.uRect, rad(t.b0), rad(t.b1), rad(bot), rad(top));
    gl.drawElements(gl.TRIANGLES, bufs.capN, gl.UNSIGNED_SHORT, 0);
  }
  gl.bindVertexArray(null);
}

/* ---------- pohyb a přiblížení ----------
   Globus se valí sám (CFG.idle), scroll ho popožene ve svém směru. Po T.spin ms zpomalí a dotočí se tak, aby další
   snímek (pokaždé z jiné firmy) stál na místě přiblížení; z něj vyroste karta se snímkem a popiskem, globus se ztlumí.
   Po T.hold ms se karta vrátí a globus se rozjede. Scroll přiblížení hned ukončí. Hero není připíchnutá: při odjezdu
   stránkou globus mírně zaostává (parallax v CSS přes --exit). */
const INTRO_ON = !RM && sec.classList.contains('intro') && scrollY < 10;
let vis = true, vRoll = INTRO_ON ? 14 : CFG.idle, last = performance.now(), lastY = scrollY, al = null, focus = null;
let phase = INTRO_ON ? 'intro' : 'spin', phaseT = INTRO_ON ? performance.now() : performance.now() - T.spin + T.first;
k = INTRO_ON ? 0 : 1;
if (!INTRO_ON) sec.classList.add('ready');
function skipIntro() { if (phase === 'intro' && performance.now() - phaseT < INTRO.hold) phaseT = performance.now() - INTRO.hold; }
['wheel', 'touchstart', 'keydown'].forEach(t => addEventListener(t, skipIntro, { passive: true }));
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (video) vis && !RM ? video.play().catch(() => {}) : video.pause(); }, { rootMargin: '10% 0px' }).observe(sec);
addEventListener('scroll', () => {
  const dy = scrollY - lastY; lastY = scrollY; skipIntro();
  if (vis && !RM) vRoll = Math.max(-CFG.maxSpeed, Math.min(CFG.maxSpeed, vRoll + dy * CFG.push));
}, { passive: true });

const card = D.createElement('figure'); card.className = 'hc-focus'; card.setAttribute('aria-hidden', 'true');
card.innerHTML = '<div class="hc-fimg"></div><figcaption class="hc-fcap"><span class="hc-no"></span> <span class="hc-cap"></span><br><b class="hc-proj"></b></figcaption>';
world.appendChild(card);
const fimg = card.querySelector('.hc-fimg');

/* kam se má snímek dotočit: pro každý sloupec úhel valení, při kterém jeho snímek stojí nejblíž místu přiblížení */
let colAim = null;
function aims() {
  colAim = new Map();
  const m0 = rot(0);
  for (const t of tiles) {
    if (colAim.has(t.col)) continue;
    let best = null;
    for (let a = -180; a < 180; a += .5) {
      const q = project(m0, a, t.bc); if (q[2] < .35) continue;
      const dd = Math.hypot(q[0] - target[0], q[1] - target[1]);
      if (!best || dd < best.d) best = { a, d: dd };
    }
    colAim.set(t.col, best);
  }
}
let turn = -1; const seen = new Set();
function pickNext() {
  if (!colAim) aims();
  const want = PROJECTS[(turn + 1) % P];
  if (ALL.every(x => seen.has(x))) seen.clear();
  const dmin = Math.min(...[...colAim.values()].filter(Boolean).map(x => x.d));
  let best = null, bc = 1e9;
  for (const t of tiles) {
    const ca = colAim.get(t.col); if (!ca || ca.d > dmin + 70) continue;
    let dl = (((ca.a - t.ac - roll) % 360) + 360) % 360;    // o kolik stupňů se ještě musí dovalit
    if (dl < 14) dl += 360;
    const cost = dl + ca.d * .2 + (t.it.p === want ? 0 : 10000) + (seen.has(t.it.t) ? 1000 : 0);
    if (cost < bc) { bc = cost; best = { t, dl }; }
  }
  if (!best) return null;
  turn = PROJECTS.indexOf(best.t.it.p); seen.add(best.t.it.t);
  return { t: best.t, r0: roll, r1: roll + best.dl };
}
function tileRect(t) {   // obdélník snímku na obrazovce (CSS px plochy)
  const m = rot(roll); let l = 1e9, tp = 1e9, r = -1e9, b = -1e9;
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
    if (i % 4 && j % 4) continue;
    const q = project(m, t.a0 + (t.a1 - t.a0) * j / 4, t.b0 + (t.b1 - t.b0) * i / 4);
    l = Math.min(l, q[0]); r = Math.max(r, q[0]); tp = Math.min(tp, q[1]); b = Math.max(b, q[1]);
  }
  return { l, t: tp, r, b };
}
function openCard(t) {
  focus = t;
  const it = t.it.t;
  card.style.width = cardW + 'px'; card.style.left = target[0] + 'px'; card.style.top = target[1] + 'px';
  fimg.className = 'hc-fimg' + (it.tone ? ' t-' + it.tone : '');
  fimg.innerHTML = '';
  const img = D.createElement('img'); img.alt = ''; img.src = ASSETS + (it.anim || it.src); fimg.appendChild(img);
  if (it.video && video && vReady) {
    const v = D.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', '');
    v.src = video.currentSrc || video.src; v.currentTime = video.currentTime || 0; fimg.appendChild(v); v.play().catch(() => {});
  }
  card.querySelector('.hc-no').textContent = FIG + ' ' + (ALL.indexOf(it) + 1);
  card.querySelector('.hc-cap').textContent = it[LANG];
  const pr = card.querySelector('.hc-proj'); pr.textContent = t.it.p.name;
  const s = D.createElement('img'); s.src = ASSETS + t.it.p.symbol; s.alt = ''; s.width = 16; s.height = 16; pr.appendChild(s);
  card.classList.add('on'); sec.classList.add('focusing');
  card.getAnimations().forEach(a => a.cancel());
  card.animate(flip(t), { duration: T.grow, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
}
function closeCard(fast) {
  if (!focus) return;
  const t = focus; focus = null; sec.classList.remove('focusing');
  card.getAnimations().forEach(a => a.cancel());
  const kf = fast ? [{ opacity: 1 }, { opacity: 0 }] : flip(t).reverse().map(k => (k.offset !== undefined ? Object.assign({}, k, { offset: 1 - k.offset }) : k));
  const a = card.animate(kf, { duration: fast ? 200 : T.back, easing: fast ? 'linear' : 'cubic-bezier(.5,0,.75,0)', fill: 'both' });
  a.onfinish = () => { if (!focus) { card.classList.remove('on'); a.cancel(); const v = fimg.querySelector('video'); if (v) v.pause(); } };
}
/* FLIP: karta začíná přesně na místě snímku na globu a roste na místo přiblížení */
function flip(t) {
  card.style.transform = '';
  const C = card.getBoundingClientRect(), I = fimg.getBoundingClientRect(), B = world.getBoundingClientRect(), R = tileRect(t);
  const sc = B.width / Math.max(1, world.offsetWidth);   // měřítko plochy (při odjezdu se zmenšuje)
  const tw = (R.r - R.l) * sc, tcx = B.left + (R.l + R.r) / 2 * sc, tcy = B.top + (R.t + R.b) / 2 * sc;
  const s = tw / Math.max(1, I.width), ccx = C.left + C.width / 2, ccy = C.top + C.height / 2;
  const dx = tcx - ccx - s * (I.left + I.width / 2 - ccx), dy = tcy - ccy - s * (I.top + I.height / 2 - ccy);
  return [
    { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`, opacity: 0, '--cap': 0 },
    { offset: .12, opacity: 1 },
    { offset: .6, '--cap': 0 },
    { transform: 'none', opacity: 1, '--cap': 1 },
  ];
}

let vFrame = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!vis || lost) return;
  const p = Math.max(0, Math.min(1, scrollY / (sec.offsetHeight || innerHeight)));
  sec.style.setProperty('--exit', p.toFixed(3)); exitP = p;
  const el = now - phaseT;
  if (el > 20000 && phase !== 'spin' && phase !== 'intro') { phase = 'spin'; phaseT = now; closeCard(true); }   // návrat ze skryté záložky
  if (phase !== 'spin' && phase !== 'intro' && p > .04) { closeCard(true); phase = 'spin'; phaseT = now; }        // scroll přiblížení ukončí
  if (phase === 'intro') {
    vRoll += (CFG.idle - vRoll) * (1 - Math.exp(-dt * CFG.ease));
    roll += vRoll * dt;
    const x = Math.max(0, (el - INTRO.hold) / INTRO.move);
    if (x > INTRO.text) sec.classList.add('ready');
    if (x > 0) { k = Math.min(1, x); geom(); }
    if (x >= 1) { k = 1; geom(); colAim = null; phase = 'spin'; phaseT = now - T.spin + T.first; }
  } else if (phase === 'spin') {
    vRoll += (CFG.idle - vRoll) * (1 - Math.exp(-dt * CFG.ease));
    roll += vRoll * dt;
    if (el > T.spin && p < .02 && Math.abs(vRoll - CFG.idle) < 1 && (al = pickNext())) { phase = 'align'; phaseT = now; }
  } else if (phase === 'align') {
    // Hermitova křivka: začne rychlostí, kterou se globus právě valí, a zastaví se přesně na snímku
    const x = Math.min(1, el / T.align), v0 = vRoll * T.align / 1000;
    roll = al.r0 + v0 * (x - 2 * x * x + x * x * x) + (al.r1 - al.r0) * (3 * x * x - 2 * x * x * x);
    if (x >= 1) { roll = al.r1; vRoll = 0; phase = 'hold'; phaseT = now; draw(); openCard(al.t); }
  } else if (phase === 'hold') {
    if (el > T.grow + T.hold) { closeCard(false); phase = 'back'; phaseT = now; }
  } else if (phase === 'back') {
    if (el > T.back + 150) { phase = 'spin'; phaseT = now; }
  }
  roll %= 360;
  if (video && !vReady && video.readyState >= 2) vReady = true;
  if (vReady && video.readyState >= 2 && !video.paused && (vFrame++ & 1) === 0) upload(vtex, video, false);
  draw();
}

/* jen pro ověření (headless test): stav pohybu, nic nemění */
box.hcState = () => ({ roll, vRoll, phase, k, tiles: tiles.length, W, H: Hh, Rs });
/* ---------- start ---------- */
try { initGL(); } catch (e) { console.warn('hero-c: WebGL', e); fallback(); return; }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
cv.addEventListener('webglcontextrestored', () => { lost = false; vtex = null; vReady = false; initGL(); layout(); draw(); });
layout();
new ResizeObserver(layout).observe(box);
D.fonts && D.fonts.ready.then(layout);
setTimeout(layout, 1100);   // po náběhu textu (animace posouvá jeho obdélník)
if (RM) { sec.classList.add('hc-rm'); roll = 8; need(); }   // statická verze: jeden snímek globu, bez valení, přiblížení a videa
else requestAnimationFrame(frame);
})();
