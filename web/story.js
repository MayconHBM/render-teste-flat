// "E se a Lua sumisse amanhã?" — 70 s, 2100 frames, three.js Ricks Clips.
// Narrador: soldado romano na ponte, ao luar; a Lua é um cartão 3D no céu
// que encolhe e some exatamente no "sumiu" (f 150-165). 9 planos, um por
// batida do roteiro. Câmeras em glide (camFromKeys), luz por plano, templo
// que desaba quando a Terra balança (plano 3b). Legendas entram depois,
// em pós (PIL, words.json), palavra por palavra — os quadros 3D saem limpos.
import { camFromKeys, idle, blinkAt, walk, M } from './motion.js';

export const FPS = 30, TOTAL = 2100, DECK = 6;
export const SHOTS = [
  { id: 'hook', a: 0, b: 242, light: 'night' },       // 0-8.07s gancho: Lua some
  { id: 'empty', a: 242, b: 382, light: 'night' },    // 8.07-12.74 céu vazio
  { id: 'tides', a: 382, b: 649, light: 'sunset' },   // 12.74-21.62 marés recuam
  { id: 'ocean', a: 649, b: 1104, light: 'deep' },    // 21.62-36.79 oceano/terra balança
  { id: 'seasons', a: 1104, b: 1330, light: 'cold' }, // 36.79-44.34 inverno vira verão
  { id: 'darknight', a: 1330, b: 1546, light: 'nightDark' }, // 44.34-51.54 noite sem luar
  { id: 'turtles', a: 1546, b: 1724, light: 'night' },// 51.54-57.46 tartarugas perdem o rumo
  { id: 'earthfelt', a: 1724, b: 1818, light: 'space' }, // 57.46-60.60 a Terra sentiu
  { id: 'final', a: 1818, b: 2100, light: 'dawn' },   // 60.60-70.00 equilíbrio + cartão final (pós)
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights ----------
export const LIGHTS = {
  night: { az: 40, el: 35, sky: '#3a3f6b', ground: '#2a2438', hemi: 0.9, sun: '#cdd8ff', sunI: 1.2, fog: '#1c1e3a', fogNear: 60, fogFar: 700,
    skyTop: '#0b0e2a', skyHor: '#2c2a55', sunDisc: '#f4f0d8', sunSize: 0.004, sat: 1.05, gain: '#dfe4ff', waterDeep: '#16283e', waterShal: '#2c4a6e',
    glint: '#cfe0ff', vig: 0.3, shadowExt: 18 },
  nightDark: { az: 40, el: 35, sky: '#23264a', ground: '#1a1626', hemi: 0.4, sun: '#8a94c8', sunI: 0.7, fog: '#0e0f24', fogNear: 50, fogFar: 600,
    skyTop: '#05060f', skyHor: '#171830', sunDisc: '#e8e4cc', sunSize: 0.002, sat: 1.0, gain: '#c8cdea', waterDeep: '#0c1a2c', waterShal: '#1c324e',
    glint: '#9fb4d8', vig: 0.34, shadowExt: 18 },
  sunset: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  deep: { az: 120, el: 30, sky: '#7fa8c8', ground: '#3a4a58', hemi: 0.8, sun: '#bfe0ff', sunI: 1.6, fog: '#0e2a44', fogNear: 50, fogFar: 650,
    skyTop: '#0a2a4a', skyHor: '#1a5a8a', sunDisc: '#d8ecff', sunSize: 0.002, sat: 1.08, gain: '#cfe4f4', waterDeep: '#0a3a5a', waterShal: '#1a6a8a',
    glint: '#bfe8ff', vig: 0.28, shadowExt: 18 },
  cold: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sunDisc: '#fff4d8', sunSize: 0.003, sat: 1.1, gain: '#ffffff', waterDeep: '#2c6c8c', waterShal: '#5aaec4',
    glint: '#effaff', vig: 0.2, shadowExt: 18 },
  warm: { az: 8, el: 20, sky: '#b8a0c8', ground: '#7a5a40', hemi: 1.1, sun: '#ffcf7a', sunI: 3.1, fog: '#ffc890', fogNear: 60, fogFar: 800,
    skyTop: '#7a6ab0', skyHor: '#ffd08a', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.14, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#e8a06e',
    glint: '#ffe2a8', vig: 0.24, shadowExt: 18 },
  space: { az: 40, el: 35, sky: '#2a2f55', ground: '#1c1830', hemi: 0.5, sun: '#aab4e8', sunI: 0.9, fog: '#0a0c22', fogNear: 60, fogFar: 900,
    skyTop: '#02030a', skyHor: '#14163a', sunDisc: '#e8e4cc', sunSize: 0.001, sat: 1.02, gain: '#c8cdea', waterDeep: '#0c1a2c', waterShal: '#1c324e',
    glint: '#9fb4d8', vig: 0.32, shadowExt: 18 },
  dawn: { az: 8, el: 12, sky: '#a89ac8', ground: '#6a4c40', hemi: 1.05, sun: '#ffc87a', sunI: 3.0, fog: '#f4c89a', fogNear: 60, fogFar: 800,
    skyTop: '#7a6eb0', skyHor: '#ffcf8a', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  // plano 3: oceano azul-profundo vira noite de tremor na segunda metade
  if (S.id === 'ocean' && f >= 848) {
    const k = smooth(ramp(f, 848, 950));
    const N = LIGHTS.night;
    L.skyTop = k > 0.5 ? N.skyTop : L.skyTop; L.skyHor = k > 0.5 ? N.skyHor : L.skyHor;
    L.fog = k > 0.5 ? N.fog : L.fog; L.hemi = lerp(L.hemi, N.hemi, k); L.sunI = lerp(L.sunI, N.sunI, k);
  }
  // plano 4: inverno frio vira verão quente no meio do plano
  if (S.id === 'seasons' && f >= 1217) {
    const k = smooth(ramp(f, 1217, 1260));
    const W = LIGHTS.warm;
    if (k > 0.5) { L.skyTop = W.skyTop; L.skyHor = W.skyHor; L.fog = W.fog; L.sun = W.sun; }
    L.sunI = lerp(L.sunI, W.sunI, k); L.hemi = lerp(L.hemi, W.hemi, k);
  }
  return L;
};

// ---------- cameras (glide por plano, creep suave, sem tremido) ----------
const SOL = [-21.5, DECK, 0];
const CAMS = {
  hook: [
    { f: 0, pos: [-13, 7.6, 0.3], look: [-22, 8.3, 0], fov: 40 },
    { f: 150, pos: [-13.3, 7.6, 0.2], look: [-22, 8.4, 0], fov: 39.5 },
    { f: 242, pos: [-13.5, 7.6, 0.2], look: [-22, 8.5, 0], fov: 39 },
  ],
  empty: [
    { f: 242, pos: [-12.5, 8, 1.5], look: [-22, 8, 0], fov: 44 },
    { f: 382, pos: [-13, 8, 1.2], look: [-22, 8.2, 0], fov: 43 },
  ],
  tides: [
    { f: 382, pos: [0, 8.5, -4], look: [-2, 3.5, 20], fov: 50 },
    { f: 520, pos: [-0.3, 8.5, -3.8], look: [-2, 3.5, 22], fov: 49 },
    { f: 649, pos: [-0.5, 8.5, -3.6], look: [-2, 3.5, 24], fov: 48 },
  ],
  ocean: [
    { f: 649, pos: [-15.5, 8.2, 0], look: [-21.5, 7.1, 0], fov: 40 },
    { f: 848, pos: [-15.8, 8.1, 0], look: [-21.5, 7.2, 0], fov: 39 },
    { f: 920, pos: [-10, 10, 20], look: [62, 15, -16], fov: 40 },
    { f: 1104, pos: [-10, 10, 20], look: [62, 15, -16], fov: 40 },
  ],
  seasons: [
    { f: 1104, pos: [-15, 8, 1], look: [-21.5, 7, 0], fov: 40 },
    { f: 1330, pos: [-15.5, 8, 0.8], look: [-21.5, 7.2, 0], fov: 39 },
  ],
  darknight: [
    { f: 1330, pos: [-17.5, 7.6, 1.2], look: [-21.5, 7.3, 0], fov: 36 },
    { f: 1546, pos: [-17.8, 7.5, 1.0], look: [-21.5, 7.4, 0], fov: 35 },
  ],
  turtles: [
    { f: 1546, pos: [-15, 8, 1], look: [-21.5, 7, 0], fov: 40 },
    { f: 1724, pos: [-15.5, 8, 0.8], look: [-21.5, 7.2, 0], fov: 39 },
  ],
  earthfelt: [
    { f: 1724, pos: [8.0, 12.0, 18.0], look: [-20, 8.0, 0], fov: 48 },
    { f: 1818, pos: [7.0, 11.5, 17.0], look: [-20, 8.2, 0], fov: 47 },
  ],
  final: [
    { f: 1818, pos: [-18.0, 7.8, 2.0], look: [-21.5, 7.3, 0], fov: 38 },
    { f: 2100, pos: [-17.2, 7.6, 1.6], look: [-21.5, 7.3, 0], fov: 36 },
  ],
};
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0012 });
  // tremor leve da Terra no plano 3b (não é tremido de câmera: é o mundo)
  if (S.id === 'ocean' && f >= 848) {
    const w = Math.sin(f * 0.35) * 0.6 * smooth(ramp(f, 848, 900));
    c.roll = (c.roll || 0) + w;
  }
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const heroD = dist(C.pos, [-21.5, 7.3, 0]);
  switch (S.id) {
    case 'hook': return { focus: heroD, cinf: 9 };
    case 'empty': return { focus: dist(C.pos, [-22, 8, 0]), cinf: 7 };
    case 'tides': return { focus: dist(C.pos, [-1, 6, 2]), cinf: 8 };
    case 'ocean': return f < 920 ? { focus: heroD, cinf: 9 } : { focus: 81, cinf: 6 };
    case 'seasons': return { focus: heroD, cinf: 6 };
    case 'darknight': return { focus: heroD, cinf: 11 };
    case 'turtles': return { focus: heroD, cinf: 8 };
    case 'earthfelt': return { focus: dist(C.pos, [-20, 8, 0]), cinf: 5 };
    case 'final': return { focus: heroD, cinf: 10 };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  // templo desaba no plano 3b (Terra balança), volta ao normal nos cortes seguintes
  const collapse = S.id === 'ocean' && f >= 848 ? smooth(ramp(f, 848, 1020)) : 0;
  return { collapse, banner: 'fall', bannerFall: 0, old: S.id === 'darknight', braceFall: 0, helmet: null };
};

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

// Lua: cartão 3D no céu. A escala muda por frame (mesh.scale), sem redesenhar.
const moonDraw = (p) => {
  p.ell(300, 420, 190, 190, '#f4f0d8', 10);
  p.ell(240, 360, 34, 26, '#ddd6b4', 0);
  p.ell(360, 470, 48, 36, '#ddd6b4', 0);
  p.ell(330, 320, 24, 18, '#e4ddbd', 0);
  p.ell(270, 500, 28, 20, '#e4ddbd', 0);
};
const qmarkDraw = (p) => {
  const g = p.g;
  g.save(); g.setLineDash([26, 18]); g.lineWidth = 10; g.strokeStyle = '#ffbe3c';
  g.beginPath(); g.arc(300, 420, 190, 0, Math.PI * 2); g.stroke(); g.restore();
  g.save(); g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 22; g.strokeStyle = '#241726'; g.strokeText('?', 300, 430);
  g.fillStyle = '#ffbe3c'; g.fillText('?', 300, 430); g.restore();
};
const moonScale = (f) => {
  if (f < 147) return 2.5;                       // Lua cheia até 4.9s
  if (f > 165) return 0;                         // sumiu de verdade aos 5.5s
  return 2.5 * (1 - smooth((f - 147) / 18));     // encolhe no "sumiu" (5.02-5.50s)
};
const moonActor = (f) => {
  const s = moonScale(f);
  if (s <= 0.01) return null;
  return { key: 'moon', draw: moonDraw, x: -26, y: 7.2, z: -0.5, s, tint: '#ffffff', blob: false, shadow: false };
};
const qmarkActor = (f) => {
  const S = shotAt(f);
  if (!((S.id === 'hook' && f >= 165) || S.id === 'empty')) return null;
  return { key: 'qmark', draw: qmarkDraw, x: -26, y: 7.2, z: -0.5, s: 2.5, tint: '#ffffff', blob: false, shadow: false };
};

export const actorsAt = (f, T) => {
  const out = [];
  const tint = '#ffe2c8';
  const S = shotAt(f);
  // idle quantizado: sem isso o cartão redesenharia a cada quadro
  const idl = (seed) => { const v = idle(f, seed); return { bob: q(v.bob, 3), tilt: q(v.tilt * 2, 0) / 2, headTilt: q(v.headTilt * 2, 0) / 2 }; };
  const hero = (o, pos = SOL, extra = {}) => out.push(R(T, 'legion', { seed: 3, blink: blinkAt(f, 3), ...idl(3), ...o }, pos, { tint, ...extra }));
  const civA = (o, pos, extra = {}) => out.push(R(T, 'civA', { seed: 11, blink: blinkAt(f, 11), ...idl(11), ...o }, pos, { tint, ...extra }));
  const civB = (o, pos, extra = {}) => out.push(R(T, 'civB', { seed: 33, blink: blinkAt(f, 33), ...idl(33), ...o }, pos, { tint, ...extra }));
  const civC = (o, pos, extra = {}) => out.push(R(T, 'civC', { seed: 44, blink: blinkAt(f, 44), ...idl(44), ...o }, pos, { tint, ...extra }));
  const old = (o, pos, extra = {}) => out.push(R(T, 'old', { seed: 21, blink: blinkAt(f, 21), ...idl(21), ...o }, pos, { tint, ...extra }));
  const toga = (o, pos, extra = {}) => out.push(R(T, 'toga', { seed: 31, blink: blinkAt(f, 31), ...idl(31), ...o }, pos, { tint, ...extra }));

  const m = moonActor(f); if (m) out.push(m);
  const qm = qmarkActor(f); if (qm) out.push(qm);

  if (S.id === 'hook') {
    hero({ L: 'point', R: 'spear', expr: f >= 150 ? 'shock' : 'nervous', wv: 0 });
    civA({ L: 'up', R: 'hang', expr: 'nervous', facing: 1 }, [-23.2, DECK, 1.1]);
    civB({ L: 'hang', R: 'belly', expr: 'nervous', facing: -1 }, [-23.4, DECK, -1.1]);
  } else if (S.id === 'empty') {
    hero({ L: 'up', R: 'up', expr: 'shock' });
    civA({ L: 'up', R: 'hang', expr: 'shock', facing: 1 }, [-23.2, DECK, 1.1]);
    old({ L: 'hang', R: 'hang', expr: 'pained', facing: -1 }, [-23.6, DECK, -1.2]);
  } else if (S.id === 'tides') {
    // câmera olha ao longo do rio (+z): herói na beira do deck, água atrás
    hero({ L: 'point', R: 'spear', expr: 'stern' }, [-1, DECK, 2]);
    civA({ L: 'point', R: 'hang', expr: 'nervous', facing: 1 }, [-2, DECK, 1.8]);
    civC({ L: 'hang', R: 'hang', expr: 'dazed', facing: -1 }, [0.5, DECK, 1.8]);
  } else if (S.id === 'ocean') {
    if (f < 848) {
      hero({ L: 'hang', R: 'spear', expr: 'pained' });
      civB({ L: 'belly', R: 'hang', expr: 'pained', facing: 1 }, [-23.2, DECK, 1.1]);
      toga({ L: 'temple', R: 'hang', expr: 'nervous', facing: -1, swirl: q((f * 0.35) % 6.283, 1) }, [-23.6, DECK, -1.2]);
    } else {
      // Terra balança: todos se segurando, templo caindo ao fundo
      hero({ L: 'up', R: 'up', expr: 'shock', tilt: q(3 * Math.sin(f * 0.35), 1) });
      civA({ L: 'up', R: 'hang', expr: 'shock', facing: 1, tilt: q(-3 * Math.sin(f * 0.35), 1) }, [-23.2, DECK, 1.1]);
      civB({ L: 'hang', R: 'belly', expr: 'shock', facing: -1 }, [-23.4, DECK, -1.1]);
    }
  } else if (S.id === 'seasons') {
    hero({ L: 'up', R: 'up', expr: f < 1217 ? 'dazed' : 'grin' });
    civA({ L: 'hang', R: 'hang', expr: f < 1217 ? 'pained' : 'laugh', facing: 1 }, [-23.2, DECK, 1.1]);
    civC({ L: 'up', R: 'hang', expr: f < 1217 ? 'nervous' : 'grin', facing: -1 }, [-23.4, DECK, -1.1]);
  } else if (S.id === 'darknight') {
    hero({ L: 'hang', R: 'spear', expr: 'nervous' });
    old({ L: 'hang', R: 'hang', expr: 'stern', facing: 1 }, [-23.2, DECK, 1.1]);
    civB({ L: 'cheek', R: 'hang', expr: 'nervous', facing: -1 }, [-23.4, DECK, -1.1]);
  } else if (S.id === 'turtles') {
    // civC caminha para o lado errado (para o leste, longe do rio), herói aponta o rumo certo
    const w = walk(f, 1546, 0.9, 0.8);
    hero({ L: 'point', R: 'spear', expr: 'nervous' });
    civC({ L: 'hang', R: 'hang', expr: 'dazed', facing: 1, step: q(w.phase * 20, 0) / 20 }, [-24 + w.dist, DECK, -1.2]);
    civA({ L: 'up', R: 'hang', expr: 'shock', facing: 1 }, [-22.6, DECK, 1.2]);
  } else if (S.id === 'earthfelt') {
    hero({ L: 'hang', R: 'spear', expr: 'pained' }, [-15, DECK, 0.5]);
    civA({ L: 'belly', R: 'hang', expr: 'pained', facing: 1 }, [-16.2, DECK, 1]);
    old({ L: 'hang', R: 'hang', expr: 'stern', facing: -1 }, [-16.5, DECK, -1]);
  } else { // final: amanhecer, alívio
    hero({ L: 'wave', R: 'spear', expr: 'grin', wv: q(Math.sin(f * 0.5), 1) });
    civA({ L: 'wave', R: 'hang', expr: 'laugh', facing: 1, wv: q(Math.sin(f * 0.5 + 1), 1) }, [-23.2, DECK, 1.1]);
    civB({ L: 'hang', R: 'belly', expr: 'relief', facing: -1 }, [-23.4, DECK, -1.1]);
  }
  return out;
};

// ---------- effects ----------
export const fxAt = (f, T) => [];
