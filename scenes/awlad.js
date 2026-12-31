(() => {
// awlad — «أولاده»: his children, as a tree of light whose boughs carry their names over the land the captions name,
// inside the chapter «خديجة». The list is al-Kafi's (1:439–440), in its order: from Khadija القاسم، رقيّة، زينب، أمّ كلثوم,
// then الطيّب، الطاهر، فاطمة; from Mariya, إبراهيم (I'lam al-Wara 1:276). The rows are only the tree's shape, not a claim
// about dates.
//   p −.05 → .135  Mecca by night, its lamps, the Kaaba in its court, the granite hills. The trunk of light rises from the
//                  town to مُحَمَّد ﷺ; a bough to خديجة; from her four boughs, each name written as the light reaches it
//      .15 → .275  the camera comes close to القاسم: his light settles, a thin shaft lifts from it (Kafi 3:218)
//      .29 → .415  three more boughs from خديجة: الطيّب، الطاهر، فاطمة (gold, a dashed halo ring) (Kafi 1:439–440)
//      .43 → .55   الطاهر settles the same way (Kafi 3:219)
//      .555 → .675 across to Medina by day: palms, mud houses, bare ground; a bough to مارية and from her to إبراهيم;
//                  as the words reach the Baqi', a small fresh grave on the ground under his name (I'lam al-Wara 1:276)
//      .685 → .785 إبراهيم settles; the camera comes nearer the grave (Kafi 3:262–263)
//      .785 → .875 the sun eclipsed: the land goes dusk-dark, a few stars, a dim light all round the horizon; then the
//                  sun comes back clear (Kafi 3:208)
//      .885 → 1.05 night over the same land, its lamps lit. عليّ is written beside فاطمة, a link of light joins them and
//                  two boughs go on to الحسن and الحسين (gold, halo rings), their light running on below. Every other
//                  name recedes by the same amount (focus, not a claim); the camera draws back (Amali, majlis 58)
// Names only, no figure and no orb; no moon is drawn (the texts give no phase). Only the deaths the captions tell
// (al-Qasim, al-Tahir, Ibrahim) dim. Everything follows from p; t only breathes the light, the leaves and the stars.
//
// How it is painted: each land (Mecca by night, Medina by day, Medina dark) is painted once per size, in metres under a
// pinhole camera, into four plates: hills, ground, far things, near things. A frame slides the plates by their depth
// (the ground row by row), blends day and dark, and draws the sky, the lamps and the tree live.
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${+a.toFixed(4)})`;
const lerp = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const bump = (p, a, b, c, d) => smooth(seg(p, a, b)) * (1 - smooth(seg(p, c, d)));
const keyAt = (K, p) => { let i = 1; while (i < K.length - 1 && p > K[i][0]) i++; const A = K[i - 1], B = K[i], k = smooth(c01((p - A[0]) / (B[0] - A[0]))); return A.slice(1).map((v, j) => lerp(v, B[j + 1], k)); };
const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
// its own generator: core.js's rng is a plain LCG and thousands of points placed with it fall on a lattice
const rnd = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const sprite = (stops, n = 128) => { const s = mk(n, n), g = s.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, n, n); return s; };
const hull = (P) => {
  const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo = [], up = [], cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  for (const q of s) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = s.length - 1; i >= 0; i--) { const q = s[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up);
};
const NZ = (() => { const r = rnd(1703), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r(); return a; })();
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), j0 = (yi & 63) * 1, i0 = (xi & 63) * 64, i1 = ((xi + 1) & 63) * 64, j1 = (yi + 1) & 63, a = NZ[i0 + j0], b = NZ[i1 + j0], c = NZ[i0 + j1], d = NZ[i1 + j1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, n = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < n; i++) { s += a * vn(x * f, y * f); f *= 2.03; a *= .5; } return s / (1 - .5 ** n); };
const rid = (x, y) => { let s = 0, a = .5, f = 1; for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(2 * vn(x * f + o * 7.3, y * f - o * 3.1) - 1); s += a * n * n; a *= .5; f *= 2.03; } return s / .97; };

// ================================================== THE TREE ==================================================
const WHITE = [255, 249, 234], IVORY = [246, 234, 204], BRONZE = [150, 128, 96], GREEN = [204, 236, 216], GOLD = [243, 206, 128], GOLDHI = [243, 217, 143], GGLOW = [121, 201, 162];
const FONT_N = 'Amiri, "Noto Naskh Arabic", serif', FS = 56; // names are drawn once at FS px and scaled
// in units (x right, y down): [id, name, [wide x, y], [phone x, y], size, kind, written at, death at]
const NODES = [
  ['mo', 'مُحَمَّد ﷺ', [0, 0], [0, 0], 3.4, 'root', -1],
  ['kh', 'خديجة', [20, 8], [13, 7], 2.6, 'mother', .03],
  ['qa', 'القاسم', [38.5, 17], [21, 13.8], 2.6, 'kid', .068, .175],
  ['ru', 'رقيّة', [33.2, 24.2], [11.8, 13.8], 2.6, 'kid', .081],
  ['za', 'زينب', [27.6, 17], [21.6, 20], 2.6, 'kid', .092],
  ['uk', 'أمّ كلثوم', [24.6, 24.2], [12, 20], 2.6, 'kid', .105],
  ['ty', 'الطيّب', [18.4, 17], [23, 26.2], 2.6, 'kid', .318],
  ['th', 'الطاهر', [15.4, 24.2], [15.6, 26.2], 2.6, 'kid', .331, .455],
  ['fa', 'فاطمة', [6.3, 23.5], [6.2, 27.4], 2.8, 'holy', .343],
  ['ma', 'مارية', [-17.5, 8], [-9.5, 7.5], 2.6, 'mother', .588],
  ['ib', 'إبراهيم', [-22.5, 15.8], [-12.3, 14.6], 2.6, 'kid', .618, .7],
  ['al', 'عليّ', [-6.3, 23.5], [-6.2, 27.4], 2.8, 'holy', .898],
  ['ha', 'الحسن', [6.3, 40.4], [6.2, 42.6], 2.7, 'holy', .915],
  ['hu', 'الحسين', [-6.3, 40.4], [-6.2, 42.6], 2.7, 'holy', .92],
];
const LINE = new Set(['mo', 'fa', 'al', 'ha', 'hu']); // the names that do not recede at the end
const KEEP = new Set(['kh', 'fa', 'ha', 'hu', 'link']); // the light's path to al-Hasan and al-Husayn stays bright
const RING = 4.8; // halo radius in units at size 2.8
// boughs: [to, grow start, grow end, width at the root, points on wide, points on phone]
const BR = [
  ['kh', 0, .032, .95, [[.1, 11], [1.6, 7.4], [6.4, 4.2], [14, 3.2], [18.6, 4.2], [20, 6.3]], [[.1, 9], [1.3, 5.9], [4.6, 3.5], [9.4, 2.9], [12.2, 3.6], [13, 5.3]]],
  ['qa', .05, .07, .5, [[20.2, 9.8], [24, 12], [32, 11.8], [37.6, 12.8], [38.5, 15.2]], [[13.2, 8.8], [16.6, 10.2], [20, 10.4], [21, 12.1]]],
  ['ru', .061, .083, .5, [[20.2, 9.8], [24.5, 12.4], [30, 13], [32.9, 16.6], [33.2, 22.4]], [[13, 8.8], [12.8, 10.3], [11.8, 12.1]]],
  ['za', .073, .094, .45, [[20.1, 9.8], [23, 12.2], [26.6, 12.9], [27.6, 15.2]], [[13.1, 8.8], [15.2, 11.2], [15.9, 14.6], [19.4, 16.6], [21.6, 18.3]]],
  ['uk', .085, .107, .5, [[20, 9.8], [21.6, 12.6], [23.3, 16.4], [24.6, 22.4]], [[13, 8.8], [14.9, 11.4], [15.3, 14.8], [13.2, 16.7], [12, 18.2]]],
  ['ty', .3, .32, .42, [[19.8, 9.8], [19.2, 12.4], [18.4, 15.2]], [[13.2, 8.8], [15.5, 11.4], [16.2, 15], [17.6, 20], [20.6, 22.4], [23, 24.4]]],
  ['th', .311, .333, .5, [[19.7, 9.8], [16.6, 12.2], [14.4, 15.6], [14.5, 19.4], [15.4, 22.4]], [[13.1, 8.8], [15.4, 11.4], [16, 15], [17.4, 20], [16.6, 22.4], [15.6, 24.4]]],
  ['fa', .322, .345, .6, [[19.5, 9.8], [14, 11.4], [8, 12.8], [6.3, 18.7]], [[12.7, 8.8], [9.2, 10.6], [7.4, 13.8], [6.5, 18], [6.2, 22.6]]],
  ['ma', .56, .59, .95, [[-.1, 10], [-1.5, 6.8], [-5.4, 4.2], [-11.6, 3.4], [-16, 4.3], [-17.5, 6.3]], [[-.1, 8.4], [-1.1, 5.6], [-3.6, 3.6], [-6.8, 3.2], [-8.9, 4.1], [-9.5, 5.8]]],
  ['ib', .6, .62, .5, [[-17.6, 9.8], [-18.8, 11.2], [-21.6, 11.5], [-22.5, 14]], [[-9.6, 9.3], [-10.4, 10.7], [-11.9, 11.3], [-12.3, 12.8]]],
  ['link', .886, .902, .42, [[6.3, 28.3], [4.4, 30.3], [0, 31], [-4.4, 30.3], [-6.3, 28.3]], [[6.2, 32.2], [4.4, 34], [0, 34.6], [-4.4, 34], [-6.2, 32.2]]],
  ['ha', .903, .918, .45, [[0, 31], [.5, 32.9], [2.8, 34], [5.5, 34.1], [6.3, 35.8]], [[0, 34.6], [.5, 36], [2.8, 36.8], [5.4, 36.7], [6.2, 38]]],
  ['hu', .906, .922, .45, [[0, 31], [-.5, 32.9], [-2.8, 34], [-5.5, 34.1], [-6.3, 35.8]], [[0, 34.6], [-.5, 36], [-2.8, 36.8], [-5.4, 36.7], [-6.2, 38]]],
];
// the camera on the tree: boxes in units [p, x0, x1, y0, y1], fitted into the free part of the frame from its top down
const CAMW = [[-.05, -6.6, 42.6, -4, 27], [.13, -6.6, 42.6, -4, 27], [.18, 14, 43, 2, 27], [.25, 14, 43, 2, 27], [.3, -6.6, 42.6, -4, 28], [.42, -6.6, 42.6, -4, 28],
  [.465, .8, 36.6, 4, 28], [.53, .8, 36.6, 4, 28], [.59, -27.4, 11.6, -4, 26], [.67, -27.4, 11.6, -4, 26], [.79, -27.4, 11.6, -4.4, 26], [.878, -27.4, 11.6, -4.4, 26],
  [.912, -17, 17, 16.5, 47], [.958, -17, 17, 16.5, 47], [.988, -27.5, 42.6, -4, 49.5], [1.05, -27.5, 42.6, -4, 49.5]];
const CAMP = [[-.05, -6.6, 25.6, -4, 32], [.13, -6.6, 25.6, -4, 32], [.18, 7, 26, 4, 24], [.25, 7, 26, 4, 24], [.3, -6.6, 26.4, -4, 32.5], [.42, -6.6, 26.4, -4, 32.5],
  [.465, 1, 26.6, 9.6, 33], [.53, 1, 26.6, 9.6, 33], [.59, -16.8, 7.4, -4, 25], [.67, -16.8, 7.4, -4, 25], [.79, -17, 7.2, -4, 26], [.878, -17, 7.2, -4, 26],
  [.912, -13, 13, 21, 49.5], [.958, -13, 13, 21, 49.5], [.988, -16.4, 26.4, -4, 51.5], [1.05, -16.4, 26.4, -4, 51.5]];
const curve = (P, n = 9) => { // a smooth line through the points
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const u = j / n; out.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u))); }
  }
  out.push(P[P.length - 1]); return out;
};
const trunkX = (y) => .42 * Math.sin((y - 2.6) * .24 + .2) * c01((y - 2.6) / 3) - .12 * Math.sin((y - 2.6) * .55); // the trunk's sway, in units
const PATHS = [0, 1].map((ph) => BR.map(([to, g0, g1, w0, A, B], bi) => {
  const P = (ph ? B : A).map((q, i) => (i === 0 && (to === 'kh' || to === 'ma') ? [trunkX(q[1]), q[1]] : q)), Q = curve(P), cum = [0]; for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const L = cum[cum.length - 1], r = rnd(900 + bi), leaves = [], twigs = [];
  if (to !== 'link') for (let s = 1.3; s < L - .9; s += .62 + r() * .5) {
    let i = 1; while (cum[i] < s) i++; const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1]);
    leaves.push({ s, x: lerp(Q[i - 1][0], Q[i][0], f), y: lerp(Q[i - 1][1], Q[i][1], f), a: Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]) + (leaves.length % 2 ? 1 : -1) * (.6 + r() * .5), l: .75 + r() * .6, k: r() });
  }
  if (to !== 'link' && (!ph || w0 > .55)) for (let s = 1.8, sd = 1; s < L - 2.4; s += 1.1 + r() * 1.1, sd = -sd) { // short side twigs, each with its leaves
    let i = 1; while (cum[i] < s) i++; const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), x = lerp(Q[i - 1][0], Q[i][0], f), y = lerp(Q[i - 1][1], Q[i][1], f), a = Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]) + sd * (.5 + r() * .4), l = (1.1 + r() * 1.3) * (w0 > .9 ? 1.25 : .8), b = a + sd * (.2 + r() * .4), mx = x + Math.cos(a) * l * .5, my = y + Math.sin(a) * l * .5, ex = mx + Math.cos(b) * l * .5, ey = my + Math.sin(b) * l * .5;
    twigs.push({ s, x, y, mx, my, ex, ey });
    for (let j = 1; j <= 5; j++) { const u = .25 + j * .15, v = 1 - u; leaves.push({ s: s + u * l, x: v * v * x + 2 * v * u * mx + u * u * ex, y: v * v * y + 2 * v * u * my + u * u * ey, a: b + (j === 5 ? 0 : j % 2 ? .8 : -.8), l: .55 + r() * .4, k: r() }); }
  }
  const clear = (x, y) => NODES.every((n) => { const [a, b] = n[ph ? 3 : 2]; return Math.abs(x - a) > (n[0] === 'uk' ? 4.9 : 3.9) || Math.abs(y - b) > 1.7; }); // no leaf lies over a name
  return { to, g0, g1, w0, Q, cum, L, leaves: leaves.filter((f) => clear(f.x + Math.cos(f.a) * f.l * .6, f.y + Math.sin(f.a) * f.l * .6)), twigs: twigs.filter((w) => clear(w.ex, w.ey)) };
}));
let fontGen = 0;
document.fonts?.addEventListener('loadingdone', () => { fontGen++; });
// a name: its ink, its glow (gold, or green for the mothers), its settled bronze (paler by day), and a halo of shade
function nameSprite(txt, col, glowCol) {
  const font = `700 ${FS}px ${FONT_N}`, m = mk(4, 4).getContext('2d'); m.font = font;
  const tw = Math.max(FS, m.measureText(txt).width), pad = FS * 1.3, W = Math.ceil(tw + pad * 2), H = Math.ceil(FS * 3.4);
  const put = (g, c) => { g.font = font; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = rgb(c); g.fillText(txt, W / 2, H * .52); };
  const ink = (c) => { const s = mk(W, H); put(s.getContext('2d'), c); return s; };
  const halo = (c, blurs) => { const s = mk(W, H), g = s.getContext('2d'); g.translate(-4000, 0); g.shadowOffsetX = 4000; for (const [b, a] of blurs) { g.shadowColor = rgb(c, a); g.shadowBlur = b * FS; put(g, c); } return s; };
  return { base: ink(col), glow: halo(glowCol, [[.16, .9], [.6, .8]]), dim: ink(BRONZE), pale: ink([226, 210, 180]), dark: halo([14, 22, 44], [[.12, .9], [.5, .9], [.5, .7]]), W, H, tw, lo: (W - tw) / 2, hi: (W + tw) / 2 };
}
// a soft vertical shaft: gaussian across, fading toward both ends (the light that lifts from a name as its death is told)
const SHAFT = (() => { const s = mk(48, 192), g = s.getContext('2d'), id = g.createImageData(48, 192); for (let y = 0; y < 192; y++) for (let x = 0; x < 48; x++) { const u = (x - 23.5) / 24, v = y / 191, k = (y * 48 + x) * 4; id.data[k] = 255; id.data[k + 1] = 232; id.data[k + 2] = 186; id.data[k + 3] = 255 * Math.exp(-u * u * 8) * Math.sin(Math.PI * v) ** 1.6; } g.putImageData(id, 0, 0); return s; })();

// ================================================== THE LANDS ==================================================
// metres: x right, y up, z away from the camera. The Kaaba at KA, the grave at GR.
const KA = [0, 104], GR = [0, 25];
const SUN = norm([-.8, .5, .42]); // over Medina: to the left and a little ahead, so the shadows run right and toward us
const LIGHTS = {
  mecca: { amb: [.06, .08, .15], key: [.24, .3, .47], dir: norm([-.62, .55, -.55]), haze: [31, 38, 72], fog: 520, sh: .5, shc: [3, 4, 12] },
  day: { amb: [.7, .7, .74], key: [1.5, 1.24, .86], bounce: .42, dir: SUN, haze: [214, 206, 192], fog: 1000, sh: .4, shc: [44, 40, 66] },
  dark: { amb: [.084, .106, .19], key: [.11, .135, .24], bounce: .3, dir: SUN, haze: [40, 46, 84], fog: 620, sh: .3, shc: [4, 5, 16] },
};
const lit = (L, alb, nx, ny, nz, ao = 1) => { const d = Math.max(0, nx * L.dir[0] + ny * L.dir[1] + nz * L.dir[2]), s = (.62 + .38 * ny + (L.bounce || 0) * (1 - Math.abs(ny))) * ao; // bounce: the bright ground lights the walls by day
  return [0, 1, 2].map((j) => tone(alb[j] * (L.amb[j] * s + L.key[j] * d))); };
const fogOf = (L, z) => c01((1 - Math.exp(-Math.max(0, z - 25) / L.fog)) * .94);
const HILLS = {
  mecca: (x, z) => { // granite all round the valley, two spurs coming forward on either side
    const side = smooth(c01((Math.abs(x + 10) - 105 - .16 * z) / 210)) * smooth(c01((z - 190) / 160)), back = smooth(c01((z - 430) / 330)), m = Math.max(side, back);
    return m <= 0 ? 0 : m * (26 + 128 * rid(x * .0036 + 3.1, z * .0036 + 1.3) + 34 * rid(x * .013, z * .013)) * (z > 900 ? 1.25 : 1);
  },
  med: (x, z) => { // the flat oasis, a long red mountain to the left, low black ridges, far ranges
    const a = Math.exp(-(((x + 330) / 560) ** 4)) * Math.exp(-(((z - 1500) / 380) ** 2));
    return a * (120 + 120 * rid(x * .004 + 5, z * .004)) + smooth(c01((z - 2400) / 1400)) * (90 + 190 * rid(x * .0011 + 2, z * .0011)) + smooth(c01((z - 520) / 300)) * 16 * rid(x * .008, z * .008);
  },
};
const LAND = {};
function makeLand(kind) { // the things that stand on each land, placed once
  const r = rnd(kind === 'mecca' ? 41 : 57), B = [], P = [], S0 = [], hits = (x, z, w, d, m) => B.some((q) => Math.abs(q.x - x) < (q.w + w) / 2 + m && Math.abs(q.z - z) < (q.d + d) / 2 + m);
  if (kind === 'mecca') {
    for (let i = 0; i < 9000 && B.length < 330; i++) {
      const z = 50 + r() ** 1.15 * 300, x = (r() - .5) * (90 + z * 1.55), w = 5 + r() * 5, d = 5 + r() * 4, cd = Math.hypot(x - KA[0], (z - KA[1]) * .95);
      if (cd < 27 + w / 2 || (z < KA[1] && Math.abs(x - KA[0]) < 16 + (KA[1] - z) * .1) || hits(x, z, w, d, .7)) continue;
      B.push({ x, z, w, d, h: 3 + r() * 2.2 + (r() < .24 ? 2.8 : 0), k: r(), s: r(), lamp: r() < .52 });
    }
  } else {
    [[-15, 58, 9, 7, 3.4], [-26, 66, 8, 7, 3.2], [13, 47, 9.5, 7.5, 3.6], [22.5, 56, 8, 8, 3.3], [31, 47, 8, 7, 3.4], [3, 76, 9, 7, 3.3], [-7, 86, 8, 7, 3.4], [16, 74, 8, 7, 3.1], [-36, 82, 10, 8, 3.6], [44, 66, 9, 8, 3.5], [30, 88, 9, 8, 3.2], [-20, 104, 10, 8, 3.5], [10, 108, 9, 8, 3.3], [-52, 108, 9, 8, 3.2], [52, 104, 10, 8, 3.4]]
      .forEach(([x, z, w, d, h], i) => B.push({ x, z, w, d, h, k: r(), s: r(), lamp: i % 3 !== 1, med: 1 }));
    for (let i = 0; i < 4000 && P.length < 210; i++) {
      const z = P.length < 14 ? 40 + r() * 34 : P.length < 70 ? 62 + r() * 80 : 130 + r() ** 1.4 * 420, x = (r() - .5) * (40 + z * 1.7);
      if (z < 70 && Math.abs(x + 1) < 11) continue;
      if (hits(x, z, 1.4, 1.4, .6) || (z < 130 && P.some((q) => Math.hypot(q.x - x, q.z - z) < 3.4))) continue;
      P.push({ x, z, h: 7 + r() * 5, v: r() * 4 | 0, f: r() < .5 });
    }
    P.push({ x: 26.5, z: 36, h: 8.3, v: 1 }, { x: 31, z: 39, h: 8, v: 2 });
  }
  for (let i = 0; i < (kind === 'mecca' ? 90 : 170); i++) {
    const z = (kind === 'mecca' ? 48 : 14) + r() ** 1.5 * 70, x = (r() - .5) * z * 1.9;
    if (hits(x, z, 1, 1, .4) || (kind !== 'mecca' && (Math.hypot(x - GR[0], (z - GR[1]) * .8) < 3.4 || (Math.abs(x - GR[0]) < 4 && z < GR[1])))) continue;
    S0.push({ x, z, r: .1 + r() ** 3 * .5, k: r(), bush: r() < .32 });
  }
  return { B, P, S0 };
}
// a date palm, painted once per light: a ringed trunk, a crown of feathered fronds, the light on its left side
function palmArt(L, v) {
  const n = 400, H = n * 1.35, s = mk(n, H), g = s.getContext('2d'), r = rnd(300 + v), day = L === LIGHTS.day, cx = n / 2, top = n * .42, lean = (r() - .5) * 60;
  const tr = lit(L, [.44, .35, .27], -.55, .2, -.3), tl = lerp(lit(L, [.62, .5, .38], -.7, .3, .5), [255, 214, 150], day ? .12 : .02);
  for (let y = H; y > top; y -= 5) {
    const u = (H - y) / (H - top), x = cx + lean * (u * u - 1), w = mix(15, 9, u) + (((y / 5) | 0) % 3 ? 0 : 2.4), q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    q.addColorStop(0, rgb(tl)); q.addColorStop(.4, rgb(tr)); q.addColorStop(1, rgb(lerp(tr, [0, 0, 0], .45))); g.fillStyle = q; g.fillRect(x - w / 2, y - 5, w, 6);
  }
  const fr = Array.from({ length: 24 }, (_, i) => ({ a: i / 24 * TAU + r() * .25, up: r(), l: n * (.36 + r() * .1) })).sort((a, b) => Math.sin(b.a) - Math.sin(a.a));
  for (const f of fr) { // sin a > 0: the fronds that lean away from us, painted first
    const sd = Math.cos(f.a), dp = Math.sin(f.a), ex = cx + sd * f.l, ey = top + f.l * (.42 - .5 * f.up * Math.abs(sd) + .25 * (1 - Math.abs(sd))) * (dp > 0 ? .75 : 1.05), mx = cx + sd * f.l * .52, my = top - f.l * (.34 + .24 * f.up);
    const c0 = lit(L, dp > 0 ? [.17, .27, .16] : [.24, .37, .19], -sd * .4 - .3, .5, .4), c1 = lerp(c0, day ? [214, 206, 120] : [96, 112, 150], sd < 0 ? (day ? .34 : .2) : .07);
    g.strokeStyle = rgb(lerp(c1, [120, 96, 60], day ? .3 : .08)); g.lineWidth = 2.6; g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    for (const [side, col] of [[-1, c1], [1, lerp(c0, [0, 0, 0], .22)]]) {
      g.strokeStyle = rgb(col); g.lineWidth = 1.7; g.beginPath();
      for (let j = 3; j < 34; j++) {
        const u = j / 34, w = 1 - u, x = w * w * cx + 2 * w * u * mx + u * u * ex, y = w * w * top + 2 * w * u * my + u * u * ey, tx = w * (mx - cx) + u * (ex - mx), ty = w * (my - top) + u * (ey - my), l = Math.hypot(tx, ty) || 1, ll = n * .085 * Math.sin(Math.PI * Math.min(1, u * .85 + .16));
        g.moveTo(x, y); g.lineTo(x + (tx / l * .75 - side * ty / l * .5) * ll, y + (ty / l * .75 + side * tx / l * .5) * ll + ll * .55);
      }
      g.stroke();
    }
  }
  g.fillStyle = rgb(lit(L, [.5, .3, .12], -.4, .1, 0)); for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(cx + (r() - .5) * 40, top + 10 + r() * 34, 3.2, 0, TAU); g.fill(); } // the dates
  return { s, cx: cx - lean, top, H, n };
}
// the plates of one land. V = the layout: W, H, focal F, horizon row hy, camera height ch, camera x cx0, plate density q
function paintLand(kind, light, V) {
  const L = LIGHTS[light], D = LAND[kind] || (LAND[kind] = makeLand(kind)), { W, H, F, hy, ch, cx0, q } = V, PW = Math.ceil(W * 1.56), C = PW / 2, day = light === 'day', mecca = kind === 'mecca';
  const X = (x, z) => C + (x - cx0) * F / z, Y = (y, z) => hy + (ch - y) * F / z, y0 = hy - Math.min(hy, H * .34), zn = ch * F / (H - hy) * .8;
  const plate = (top = y0) => { const cv = mk(PW * q, (H - top) * q), g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, -top * q); return { cv, g, top }; };
  const fogged = (c, z) => lerp(c, L.haze, fogOf(L, z));
  // ----- hills: a shaded heightfield under the same camera -----
  const hl = plate();
  {
    const NS = 84, NK = 220, NC = NK / 2 + 1, TX = new Float32Array(NS * (NK + 1)), TY = new Float32Array(NS * (NK + 1)), TC = new Float32Array(NS * NC * 3), h = HILLS[kind], z0 = 185, z1 = mecca ? 2600 : 6500;
    const rock = mecca ? [.5, .42, .37] : [.56, .4, .33], flat = mecca ? [.6, .52, .41] : [.52, .5, .35];
    for (let i = 0; i < NS; i++) {
      const z = z0 * (z1 / z0) ** (1 - i / (NS - 1)), e = Math.max(3, z * .006);
      for (let k = 0; k <= NK; k++) {
        const sx = k * PW / NK, x = cx0 + (sx - C) * z / F, hh = h(x, z), o = i * (NK + 1) + k; TX[o] = sx; TY[o] = Y(hh, z) - y0;
        if (k % 2) continue;
        const hx = (h(x + e, z) - hh) / e, hz = (h(x, z + e) - hh) / e, l = Math.hypot(hx, 1, hz), n = vn(x * .02, z * .02 + hh * .06), al = lerp(flat, rock.map((v) => v * (.72 + .5 * n)), c01(hh / 22));
        const c = lit(L, al, -hx / l, 1 / l, -hz / l, .7 + .3 * vn(x * .05 + 9, z * .05)), f = Math.min(.93, fogOf(L, z * .52) * (1 - .22 * c01(hh / 170))), m = (i * NC + k / 2) * 3; for (let j = 0; j < 3; j++) TC[m + j] = mix(c[j], L.haze[j], f);
      }
    }
    hl.g.setTransform(q, 0, 0, q, 0, 0); terrainRaster({}, hl.g, PW, H - y0, NS, NK, 2, TX, TY, TC, .1);
  }
  // ----- ground: sand in perspective, the shadows that lie on it, grit -----
  const gt = Math.ceil(hy + ch * F / 420), gd = plate(gt);
  {
    const g = gd.g, hq = .5, gw = Math.ceil(PW * hq), gh = Math.ceil((H - gt) * hq), c = mk(gw, gh), cc = c.getContext('2d'), id = cc.createImageData(gw, gh), dt = id.data;
    const A = mecca ? [.62, .53, .41] : [.74, .62, .46], A2 = mecca ? [.47, .4, .33] : [.62, .52, .37], base = lit(L, [1, 1, 1], 0, 1, 0).map((v) => -Math.log(1 - v / 255) / 1.15);
    for (let j = 0; j < gh; j++) {
      const z = ch * F / (gt + (j + .5) / hq - hy), f = fogOf(L, z), oct = z > 150 ? 2 : z > 60 ? 3 : 4;
      for (let i = 0; i < gw; i++) {
        const x = cx0 + ((i + .5) / hq - C) * z / F, n = fbm(x * .11 + 7, z * .11, oct), rl = z < 130 ? fbm(x * 1.5, z * .8 + n * 2, 3) - fbm(x * 1.5 + .4, z * .8 + n * 2, 3) : 0; // relief: the slope toward the light
        let k = smooth(c01((n - .3) * 2.3)); if (mecca) k = mix(k, 1.25, .75 * (1 - smooth(c01((Math.hypot(x - KA[0], z - KA[1]) - 12) / 14)))); // the worn round about the House
        const b = 1 + rl * .95 * (1 - z / 140), o = (j * gw + i) * 4; for (let m = 0; m < 3; m++) dt[o + m] = mix(tone(mix(A2[m], A[m], k) * base[m] * b), L.haze[m], f);
        dt[o + 3] = 255 * Math.min(1, j / (gh * .06));
      }
    }
    cc.putImageData(id, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, gt, PW, H - gt);
    const ox = -L.dir[0] / L.dir[1], oz = -L.dir[2] / L.dir[1], sh = (P) => { const Q = hull(P.map(([x, z]) => [x, Math.max(zn, z)])); if (Q.length < 3) return; Q.forEach(([x, z], i) => (i ? g.lineTo(X(x, z), Y(0, z)) : g.moveTo(X(x, z), Y(0, z)))); g.closePath(); };
    const box = (x, z, w, d, h) => { const c4 = [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]]; sh(c4.concat(c4.map(([a, b]) => [a + ox * h, b + oz * h]))); };
    g.save(); g.shadowColor = rgb(L.shc, L.sh); g.shadowBlur = 5 * q; g.shadowOffsetX = 9000; g.translate(-9000 / q, 0); g.beginPath(); // one pass, so shadows that overlap do not stack
    D.B.forEach((b) => box(b.x, b.z, b.w, b.d, b.h)); if (mecca) box(KA[0], KA[1], 11, 10, 9);
    D.S0.forEach((s) => { if (s.r > .14) sh([[s.x - s.r, s.z], [s.x + s.r, s.z], [s.x + s.r * .6 + ox * s.r, s.z + oz * s.r], [s.x - s.r * .6 + ox * s.r, s.z + oz * s.r]]); });
    D.P.forEach((p) => {
      if (p.z > 150) return; const tx = p.x + ox * p.h, tz = p.z + oz * p.h; sh([[p.x - .2, p.z], [p.x + .2, p.z], [tx + .15, tz], [tx - .15, tz]]);
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, ex = tx + Math.cos(a) * 2.6, ez = tz + Math.sin(a) * 2.6; sh([[tx, tz], [mix(tx, ex, .5) - Math.sin(a) * .4, mix(tz, ez, .5) + Math.cos(a) * .4], [ex, ez], [mix(tx, ex, .5) + Math.sin(a) * .4, mix(tz, ez, .5) - Math.cos(a) * .4]]); }
    });
    g.fillStyle = '#000'; g.fill('nonzero'); g.restore();
    const r = rnd(77); for (let i = 0; i < 2600; i++) { const z = zn + r() ** 1.7 * 90, x = cx0 + (r() - .5) * PW * z / F, s = (.02 + r() * .05) * F / z; g.fillStyle = rgb(r() < .5 ? L.shc : lerp(base.map((v) => tone(v * .8)), [255, 240, 214], day ? .3 : 0), day ? .3 : .22); g.beginPath(); g.ellipse(X(x, z), Y(0, z), s * 1.4, s * .55, 0, 0, TAU); g.fill(); }
  }
  // ----- what stands on it, far to near, on two plates -----
  const far = plate(), near = plate(), lamps = [], cutZ = mecca ? 92 : 64, on = (z) => (z > cutZ ? far.g : near.g), items = [];
  const face = (g, P, col) => { g.beginPath(); P.forEach(([x, y, z], i) => (i ? g.lineTo(X(x, z), Y(y, z)) : g.moveTo(X(x, z), Y(y, z)))); g.closePath(); g.fillStyle = col; g.fill(); };
  const wall = (g, a, b, n, h, alb, z, side) => { // lit by the sky at its top, darker and stained at its foot
    const top = fogged(lit(L, alb, n[0], .1, n[1]), z), bot = fogged(lit(L, alb.map((v) => v * .72), n[0], -.1, n[1], .86), z), gr = g.createLinearGradient(0, Y(h, z), 0, Y(0, z));
    gr.addColorStop(0, rgb(top)); gr.addColorStop(1, rgb(side ? lerp(bot, [0, 0, 0], .25) : bot)); face(g, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]], gr);
  };
  const house = (b) => {
    const g = on(b.z), { x, z, w, d, h } = b, x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, alb = b.med ? lerp([.74, .6, .44], [.64, .5, .37], b.k) : lerp([.66, .56, .44], [.5, .42, .35], b.k), s = F / z0;
    if (z0 < 6) return;
    if (cx0 < x0) wall(g, [x0, z0], [x0, z1], [-1, 0], h, alb, z, 1);
    if (cx0 > x1) wall(g, [x1, z0], [x1, z1], [1, 0], h, alb, z, 1);
    wall(g, [x0, z0], [x1, z0], [0, -1], h, alb, z);
    if (ch > h) { const i = .4; face(g, [[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], rgb(fogged(lit(L, alb, 0, 1, 0), z))); face(g, [[x0 + i, h, z0 + i], [x1 - i, h, z0 + i], [x1 - i, h, z1 - i], [x0 + i, h, z1 - i]], rgb(fogged(lit(L, alb.map((v) => v * .74), 0, 1, 0), z))); }
    g.strokeStyle = rgb(fogged(lerp(lit(L, alb, L.dir[0], .7, L.dir[2]), day ? [255, 236, 196] : [150, 166, 220], day ? .5 : .22), z), .85); g.lineWidth = Math.max(.7, .07 * s); g.beginPath(); g.moveTo(X(x0, z0), Y(h, z0)); g.lineTo(X(x1, z0), Y(h, z0)); g.stroke(); // the parapet's edge
    if (s > 7) { // beam ends, and the stains of the plaster
      g.fillStyle = rgb(fogged(lit(L, [.3, .22, .16], 0, 0, -1), z), .9); for (let u = x0 + .7; u < x1 - .3; u += 1.15) g.fillRect(X(u, z0), Y(h - .5, z0), .15 * s, .15 * s);
      const r = rnd(b.s * 1e6 | 0); for (let i = 0; i < 9; i++) { const u = x0 + r() * w * .96, l = (.6 + r() * 1.5) * s, x = X(u, z0), y = Y(h - .05, z0), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, rgb(L.shc, .16)); gr.addColorStop(1, rgb(L.shc, 0)); g.fillStyle = gr; g.fillRect(x, y, (.1 + r() * .22) * s, l); } // rain streaks under the parapet
    }
    const dk = rgb(fogged(lit(L, [.14, .1, .08], 0, 0, -1), z)), du = x0 + w * (.25 + .45 * b.s), wu = b.med ? du : x0 + w * (.2 + .5 * b.k), wy = h * .5;
    if (b.med || b.k > .5) face(g, [[du, 0, z0], [du + .95, 0, z0], [du + .95, 1.95, z0], [du, 1.95, z0]], dk);
    if (b.lamp && !day) lamps.push({ x: X(wu + .45, z0), y: Y(b.med ? .97 : wy + .45, z0), z: z0, w: (b.med ? .95 : .7) * s, h: (b.med ? 1.95 : .9) * s, r: 4.2 * s, k: b.s, f: fogOf(L, z), floor: b.med ? Y(0, z0) : 0 });
    else if (!b.med && b.s > .45) face(g, [[wu, wy, z0], [wu + .7, wy, z0], [wu + .7, wy + .8, z0], [wu, wy + .8, z0]], dk);
  };
  D.B.forEach((b) => items.push([b.z, () => house(b)]));
  if (mecca) items.push([KA[1], () => { // the Kaaba: a plain house under dark cloth in its court, the low curved wall beside it
    const g = far.g, c = Math.cos(.5), s = Math.sin(.5), R = (u, v) => [KA[0] + u * c - v * s, KA[1] + u * s + v * c], hw = 5.6, hd = 5, h = 9, A = R(-hw, -hd), B = R(hw, -hd), C2 = R(hw, hd), D2 = R(-hw, hd);
    for (let i = 14; i >= 0; i--) { const a0 = -Math.PI / 2 + i / 15 * Math.PI, a1 = a0 + Math.PI / 15, a = R(-hw - 7 * Math.cos(a0), 6 * Math.sin(a0)), b = R(-hw - 7 * Math.cos(a1), 6 * Math.sin(a1)); face(g, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 1.25, b[1]], [a[0], 1.25, a[1]]], rgb(lit(L, [.5, .46, .4], -.3, .3, -.6))); }
    for (const [a, b, n] of [[A, D2, [-c, -s]], [A, B, [s, -c]]]) {
      const m = Math.max(0, n[0] * L.dir[0] + n[1] * L.dir[2]), gr = g.createLinearGradient(0, Y(h, KA[1]), 0, Y(0, KA[1])), r = rnd(9); gr.addColorStop(0, rgb([9 + 15 * m, 10 + 17 * m, 18 + 27 * m])); gr.addColorStop(1, rgb([4 + 6 * m, 5 + 7 * m, 9 + 12 * m]));
      face(g, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]], gr);
      for (let i = 1; i < 9; i++) { const u = c01(.04 + (i + (r() - .5) * 1.3) / 9.6), x = mix(a[0], b[0], u), z = mix(a[1], b[1], u); g.strokeStyle = r() < .6 ? 'rgba(0,0,0,.16)' : `rgba(150,166,220,${.012 + .026 * m})`; g.lineWidth = Math.max(.6, (.1 + r() * .22) * F / z); g.beginPath(); g.moveTo(X(x, z), Y(h, z)); g.lineTo(X(x, z), Y(.4, z)); g.stroke(); }
      face(g, [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], .4, b[1]], [a[0], .4, a[1]]], rgb(lit(L, [.5, .46, .4], n[0], .2, n[1])));
    }
    face(g, [A, B, C2, D2].map(([x, z]) => [x, h, z]), rgb([20, 23, 38]));
    g.strokeStyle = 'rgba(170,186,240,.34)'; g.lineWidth = 1; g.beginPath(); [D2, A, B].forEach(([x, z], i) => (i ? g.lineTo(X(x, z), Y(h, z)) : g.moveTo(X(x, z), Y(h, z)))); g.moveTo(X(A[0], A[1]), Y(h, A[1])); g.lineTo(X(A[0], A[1]), Y(0, A[1])); g.stroke();
  }]);
  const art = D.P.length ? [0, 1, 2, 3].map((v) => palmArt(L, v)) : [];
  D.P.forEach((p) => items.push([p.z, () => {
    const g = on(p.z), a = art[p.v], s = p.h * F / p.z / (a.H - a.top); g.save(); g.imageSmoothingQuality = 'high'; g.translate(X(p.x, p.z), Y(0, p.z)); if (p.f && p.z > 60) g.scale(-1, 1);
    g.globalAlpha = 1 - fogOf(L, p.z) * .78; g.drawImage(a.s, -a.cx * s, -a.H * s, a.n * s, a.H * s); g.restore();
  }]));
  D.S0.forEach((o) => items.push([o.z, () => { // stones and dry tufts
    const g = on(o.z), u = F / o.z, x = X(o.x, o.z), y = Y(0, o.z), e = o.r * u, r = rnd(o.k * 1e6 | 0);
    if (o.bush) { const c = lit(L, [.34, .36, .2], -.3, .7, -.2); g.lineWidth = Math.max(.6, .018 * u); for (let i = 0; i < 16; i++) { const a = -Math.PI * (.08 + .84 * r()), l = (.22 + r() * .4) * u; g.strokeStyle = rgb(lerp(c, i % 3 ? [0, 0, 0] : [230, 220, 160], i % 3 ? .25 : day ? .25 : .05)); g.beginPath(); g.moveTo(x + (r() - .5) * .12 * u, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .8, x + Math.cos(a) * l, y + Math.sin(a) * l * .75); g.stroke(); } return; }
    const v = [[-1.1, .05], [-.95, -.4 - .2 * r()], [-.4, -.75 - .2 * r()], [.25, -.8 + .15 * r()], [.8, -.45 - .2 * r()], [1.1, .05], [.3, .2], [-.6, .18]], gr = g.createLinearGradient(x - e, y - e, x + e * .6, y + e * .2), al = lerp([.5, .42, .35], [.66, .55, .43], o.k);
    gr.addColorStop(0, rgb(lit(L, al, -.4, .8, L.dir[2] > 0 ? .4 : -.4))); gr.addColorStop(1, rgb(lit(L, al.map((k) => k * .6), .5, .1, -.6))); g.fillStyle = gr; g.beginPath(); v.forEach(([a, b], i) => (i ? g.lineTo(x + a * e, y + b * e) : g.moveTo(x + a * e, y + b * e))); g.closePath(); g.fill();
  }]));
  items.sort((a, b) => b[0] - a[0]).forEach((i) => i[1]());
  const blocks = D.B.map((b) => [b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, b.h]).concat(mecca ? [[KA[0] - 7, KA[0] + 7, KA[1] - 7, KA[1] + 6, 9]] : []); // a lamp behind something nearer is not seen
  const seen = lamps.filter((l) => !blocks.some(([x0, x1, z0, z1, hh]) => z1 < l.z - 1 && l.x > Math.min(X(x0, z0), X(x0, z1)) && l.x < Math.max(X(x1, z0), X(x1, z1)) && l.y > Math.min(Y(hh, z0), Y(hh, z1))));
  return { hl, gd, far, near, lamps: seen, PW, V, mecca, zf: mecca ? KA[1] : 90, zn: mecca ? 68 : 44, cutZ, grave: mecca ? null : graveArt(L, day), gx: X(GR[0], GR[1]), gy: Y(0, GR[1]) };
}
// the grave: a small low mound of fresh earth, nothing on it
function graveArt(L, day) {
  const S = 150, w = 3.6, h = 1.5, cv = mk(w * S, h * S), g = cv.getContext('2d'), r = rnd(12), cx = w * S / 2, by = 1.05 * S, hw = 1.12 * S, hh = .33 * S;
  const e = lit(L, [.44, .31, .2], -.2, .9, -.1), dk = lit(L, [.4, .3, .21], .1, .5, -.5), hi = lerp(lit(L, [.66, .5, .35], -.4, .8, .45), [255, 226, 170], day ? .22 : 0);
  let q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb(dk, .9)); q.addColorStop(.6, rgb(dk, .5)); q.addColorStop(1, rgb(dk, 0)); g.save(); g.translate(cx + .08 * S, by + .06 * S); g.scale(1.6 * S, .38 * S); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); // turned earth and shade round it
  g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; g.lineTo(cx + u * hw, by - hh * (1 - Math.abs(u) ** 2.3) ** .9 - (r() - .5) * 3); }
  for (let i = 40; i >= 0; i--) { const u = i / 20 - 1; g.lineTo(cx + u * hw, by + .17 * S * Math.sqrt(1 - u * u * .98) + (r() - .5) * 2); } g.closePath();
  q = g.createLinearGradient(cx - hw * .3, by - hh, cx + hw * .12, by + .16 * S); q.addColorStop(0, rgb(hi)); q.addColorStop(.34, rgb(e)); q.addColorStop(1, rgb(dk)); g.fillStyle = q; g.fill(); g.save(); g.clip();
  for (let i = 0; i < 520; i++) { const x = cx + (r() - .5) * 2 * hw, y = by - hh + r() * (hh + .2 * S), s = 1.5 + r() ** 3 * 6; g.fillStyle = rgb(r() < .5 ? lerp(hi, e, c01((y - by + hh) / hh)) : lerp(e, dk, .4), .2); g.beginPath(); g.ellipse(x, y, s, s * .65, r(), 0, TAU); g.fill(); } g.restore();
  for (let i = 0; i < 46; i++) { const a = r() * TAU, s = 1.5 + r() * 4; g.fillStyle = rgb(lerp(e, dk, r() * .4), .6); g.beginPath(); g.ellipse(cx + Math.cos(a) * hw * (1 + r() * .3), by + .05 * S + Math.sin(a) * .2 * S * (1 + r() * .4), s, s * .6, 0, 0, TAU); g.fill(); }
  return { cv, w, h, cy: by / S };
}

// ================================================== THE SCENE ==================================================
S.awlad = {
  init(el, st) {
    st.cv = el.querySelector('.cv'); st.ctx = st.cv.getContext('2d'); st.pl = {};
    const r = rnd(5309); // two stars in five gathered along the Milky Way's band
    st.stars = Array.from({ length: 1300 }, (_, i) => { const u = r() * 1.2 - .1, v = i % 5 < 2 ? .98 - u * .72 + (r() + r() + r() - 1.5) * .26 : r() ** 1.15; return [u, v, r() ** 2.6, r() * TAU]; });
  },
  frame(p, t, el, st) {
    const cv = st.cv, resized = fit(cv), w = cv.clientWidth, h = cv.clientHeight;
    if (w < 2 || h < 2) return;
    const g = st.ctx, d = cv.width / w, wide = w >= 820 || w > h * 1.05;
    if (document.fonts && !st.fl) { st.fl = 1; document.fonts.load(`700 ${FS}px Amiri`, NODES.map((n) => n[1]).join(' ')).then(() => { st.fk = ''; if (reduced) S.awlad.frame(p, t, el, st); }, () => {}); }
    if (!st.GW) {
      const gl = (c) => sprite([[0, rgb(c, 1)], [.25, rgb(c, .42)], [.6, rgb(c, .1)], [1, rgb(c, 0)]]);
      st.GW = gl([255, 226, 170]); st.GS = gl([255, 244, 218]); st.LP = sprite([[0, 'rgba(255,214,150,.85)'], [.12, 'rgba(255,184,104,.42)'], [.35, 'rgba(255,160,84,.13)'], [.65, 'rgba(255,150,80,.035)'], [1, 'rgba(255,150,80,0)']], 128);
      const m = st.mw = mk(240, 130), q = m.getContext('2d'), id = q.createImageData(240, 130); // the glow of the Milky Way
      for (let y = 0; y < 130; y++) for (let x = 0; x < 240; x++) { const u = x / 200 - .1, e = (y / 130 - (.98 - u * .72)) / .15, n = fbm(u * 6 + 3, y / 26, 5), k = (y * 240 + x) * 4; id.data[k] = 150 + 50 * n; id.data[k + 1] = 148 + 30 * n; id.data[k + 2] = 215; id.data[k + 3] = 82 * Math.exp(-e * e) * c01((n - .3) * 2.1) * Math.min(1, x / 24, (240 - x) / 24); }
      q.putImageData(id, 0, 0);
    }
    if (st.fk !== `${fontGen}`) {
      st.fk = `${fontGen}`; st.N = {}; let mw = 1, mh = 1;
      NODES.forEach(([id, txt, , , , kind]) => { const q = st.N[id] = nameSprite(txt, kind === 'root' ? WHITE : kind === 'mother' ? GREEN : kind === 'holy' ? GOLDHI : IVORY, kind === 'mother' ? GGLOW : GOLD); mw = Math.max(mw, q.W); mh = Math.max(mh, q.H); });
      st.tmp = mk(mw, mh);
    }
    // ---------- the free part of the frame, the camera on the tree ----------
    const ax0 = wide ? w * .025 : 8, ax1 = wide ? Math.max(w * .45, w - w * .04 - Math.min(w * .5, 512) - 18) : w - 8, ay0 = h * (wide ? .05 : .44), ay1 = h * (wide ? .76 : .915), aw = ax1 - ax0;
    const [bx0, bx1, by0, by1] = keyAt(wide ? CAMW : CAMP, p), s = Math.min(aw / (bx1 - bx0), (ay1 - ay0) / (by1 - by0)), ox = ax0 + aw / 2 - (bx0 + bx1) / 2 * s, oy = ay0 - by0 * s;
    const X = (u) => ox + u * s, Y = (v) => oy + v * s;
    // ---------- beats ----------
    const med = smooth(seg(p, .54, .57)); // Mecca gives way to Medina
    const day = bump(p, .563, .605, .883, .912);
    const mv = .5 * smooth(seg(p, .787, .826)) + .5 * smooth(seg(p, .843, .874)); // the moon's crossing, 0 → .5 (full) → 1
    const cover = p < .787 || p > .874 ? 0 : Math.max(0, 1 - Math.abs(mv - .5) * 2.1), dimK = cover ** 1.7; // the light fails late, as it does
    const bright = day * (1 - .93 * dimK), ecl = dimK * day, rec = smooth(seg(p, .885, .925)), breathe = 1 + .05 * Math.sin(t * 1.2) + .03 * Math.sin(t * 2.7 + 1);
    const nd = {};
    NODES.forEach(([id, , a, b, f, kind, wAt, dieAt]) => {
      const [x, y] = wide ? a : b, hw = st.N[id].tw * f * s / FS / 2;
      const edge = smooth(c01(Math.min(X(x) - hw + 10, (wide ? ax1 + w * .035 : w) - X(x) - hw + 4, Y(y) - f * s * .85 - (wide ? 0 : h * .415), (wide ? 1e4 : h * .935) - Y(y) - f * s * .5) / 26)); // a name leaves the frame whole, never sliced
      nd[id] = { id, x, y, f, kind, edge, wr: wAt < 0 ? 1 : ease.out(seg(p, wAt, wAt + .02)), die: dieAt ? smooth(seg(p, dieAt, dieAt + .06)) : 0, rec: LINE.has(id) ? 0 : rec, ring: kind === 'holy' ? RING * f / 2.8 : 0, ringK: kind === 'holy' ? ease.io(seg(p, wAt + .006, wAt + .036)) : 0 };
    });
    // ---------- the lands: painted when first needed ----------
    if (resized) { st.pl = {}; st.gr = null; }
    const q = Math.min(1.35, d * 1.15), F = wide ? Math.min(h * 1.12, w * .78) : h * .8, gx = w * (wide ? .19 : .22); // gx: where the grave stands in the painted frame
    const V = { mecca: { W: w, H: h, F, hy: h * (wide ? .655 : .735), ch: 16, q, cx0: KA[0] - (w * (wide ? .36 : .57) - w / 2) * KA[1] / F }, med: { W: w, H: h, F, hy: h * (wide ? .61 : .7), ch: wide ? 6 : 5.6, q, cx0: GR[0] - (gx - w / 2) * GR[1] / F } };
    const get = (key, kind) => st.pl[key] || (st.pl[key] = paintLand(kind, key, V[kind]));
    if (!reduced && p > .03 && p < .5) { const next = [['mecca', 'mecca'], ['day', 'med'], ['dark', 'med']].find(([k]) => !st.pl[k]); if (next) get(...next); } // painted ahead, one a frame, so the crossing does not stall
    const M = med < 1 ? get('mecca', 'mecca') : null, MD = p > .5 && p < .915 ? get('day', 'med') : null, MN = p > .5 ? get('dark', 'med') : null;

    // ---------- sky ----------
    g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    const hy = mix(V.mecca.hy, V.med.hy, med), sg = g.createLinearGradient(0, 0, 0, hy);
    [[0, [4, 7, 20], [34, 72, 128], [8, 13, 34]], [.55, [12, 19, 48], [72, 118, 168], [22, 32, 66]], [.84, [26, 33, 70], [142, 166, 188], [62, 62, 92]], [1, [44, 48, 88], [232, 210, 174], [176, 116, 84]]].forEach(([o, n, dd, e]) => sg.addColorStop(o, rgb(lerp(lerp(n, dd, day), e, ecl * .94))));
    g.fillStyle = sg; g.fillRect(0, 0, w, hy + 4);
    const shx = -(bx0 + bx1) / 2 * s * .03, starK = Math.max(1 - day, .5 * ecl);
    if (starK > .01) {
      g.globalAlpha = starK * (1 - ecl); g.drawImage(st.mw, shx - w * .1, 0, w * 1.2, hy); g.fillStyle = '#f0ecdf';
      for (const [u, v, m, ph] of st.stars) {
        if (ecl > .02 && m < .45) continue; const x = u * w + shx, y = v * hy, z = .8 + 1.7 * m; if (x < 0 || x > w || y > hy) continue;
        g.globalAlpha = starK * (.24 + .76 * m) * (.78 + .22 * Math.sin(t * (1 + m * 2) + ph)) * c01((hy - y) / (hy * .16)); g.fillRect(x, y, z, z);
        if (m > .8) { g.globalAlpha *= .3; g.drawImage(st.GS, x - z * 3, y - z * 3, z * 7, z * 7); }
      }
      g.globalAlpha = 1;
    }
    // ---------- the sun over Medina, and the eclipse (Kafi 3:208) ----------
    const R = wide ? Math.min(w, h) * .034 : 15, sunK = ease.out(seg(p, .572, .606)) * (1 - ease.in(seg(p, .875, .9))), sx = mix(-R * 13, w * (wide ? .068 : .12), sunK), sy = h * (wide ? .15 : .5); // it comes into the frame from the left as the camera crosses, and leaves it the same way, always at full light
    if (sunK > .01) {
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = .5 * (1 - .96 * dimK); g.drawImage(st.GS, sx - R * 13, sy - R * 13, R * 26, R * 26);
      g.globalAlpha = .6 * (1 - .8 * seg(p, .785, .789) * (1 - seg(p, .872, .876))) * (1 - .7 * dimK); g.drawImage(st.GS, sx - R * 4, sy - R * 4, R * 8, R * 8);
      const kc = smooth(c01((cover - .8) / .2)); // the corona, only at the full
      if (kc > 0) {
        g.globalAlpha = kc; const c2 = g.createRadialGradient(sx, sy, R * .9, sx, sy, R * 4.4); c2.addColorStop(0, 'rgba(255,250,238,.95)'); c2.addColorStop(.09, 'rgba(240,236,232,.5)'); c2.addColorStop(.35, 'rgba(206,212,236,.14)'); c2.addColorStop(1, 'rgba(190,200,236,0)'); g.fillStyle = c2; g.fillRect(sx - R * 5, sy - R * 5, R * 10, R * 10);
        const c3 = g.createRadialGradient(sx, sy, R, sx, sy, R * 4); c3.addColorStop(0, 'rgba(236,236,244,.1)'); c3.addColorStop(1, 'rgba(210,216,240,0)'); g.fillStyle = c3; // its streamers, fine and uneven
        for (let i = 0; i < 40; i++) { const a = i * 2.399 + Math.sin(i * 5) * .3, l = R * (1.3 + 2.7 * ((i * .618) % 1) * Math.cos(a - .5) ** 2), e = .08 + .22 * ((i * .37) % 1); g.beginPath(); g.moveTo(sx + Math.cos(a - e) * R, sy + Math.sin(a - e) * R); g.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); g.lineTo(sx + Math.cos(a + e) * R, sy + Math.sin(a + e) * R); g.fill(); }
      }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill();
      if (mv > 0 && mv < 1) { const off = R * 2.12 * (1 - 2 * mv); g.save(); g.beginPath(); g.arc(sx, sy, R + .7, 0, TAU); g.clip(); g.fillStyle = rgb(lerp([112, 146, 186], [10, 13, 28], smooth(c01(cover * 1.5)))); g.beginPath(); g.arc(sx + off, sy - off * .25, R * 1.03, 0, TAU); g.fill(); g.restore(); } // only the bite shows
      g.globalAlpha = 1;
    }
    // ---------- the land ----------
    const close = bump(p, .13, .19, .25, .31), close2 = bump(p, .42, .47, .53, .57), zM = 1 + .1 * close + .08 * close2, zD = 1 + (wide ? .16 : .1) * bump(p, .6, .74, .885, .935);
    const pM = -w * (.03 * close + .02 * close2) + w * .16 * smooth(seg(p, .525, .575)); // px at the Kaaba's depth
    const target = Math.min(w * .3, Math.max(w * .12, X(nd.ib.x))), pD = (target - w / 2) / zD + w / 2 - gx - w * .14 * (1 - med); // the grave keeps under his name
    const land = (P, pan, k, a) => { // pan: px at the depth of the land's subject; every plate slides by its own depth
      if (!P || a <= .003) return;
      const { hy: H0, ch } = P.V, zr = P.mecca ? KA[1] : GR[1], base = (w - P.PW) / 2, at = (z) => w / 2 + (base + pan * zr / z - w / 2) * k, put = (pl, z) => g.drawImage(pl.cv, at(z), H0 + (pl.top - H0) * k, P.PW * k, (h - pl.top) * k);
      g.globalAlpha = a; put(P.hl, 420);
      const G0 = P.gd, qs = G0.cv.width / P.PW; // the ground, row by row, each at its own depth
      for (let y = Math.round((H0 + (G0.top - H0) * k) * d) / d; y < h;) {
        const n = Math.min(h, Math.round((y + Math.max(1, (y - H0) / 60)) * d) / d), z = ch * P.V.F * k / ((y + n) / 2 - H0), s0 = (H0 + (y - H0) / k - G0.top) * qs;
        g.drawImage(G0.cv, 0, s0, G0.cv.width, (n - y) / k * qs, at(z), y, P.PW * k, n - y); y = n;
      }
      put(P.far, P.zf);
      if (P.grave) { const G2 = P.grave, u = P.V.F / GR[1] * k, x = at(GR[1]) + P.gx * k, y = H0 + (P.gy - H0) * k; g.globalAlpha = a * smooth(seg(p, .622, .648)); g.drawImage(G2.cv, x - G2.w * u / 2, y - G2.cy * u, G2.w * u, G2.h * u); g.globalAlpha = a; }
      put(P.near, P.zn); g.globalAlpha = 1;
    };
    const lampsOf = (P, pan, k, a) => { // a lit door or window, its glow, its light on the ground before it
      if (!P || a <= .01) return; const base = (w - P.PW) / 2, H0 = P.V.hy, zr = P.mecca ? KA[1] : GR[1];
      for (const l of P.lamps) {
        const x = w / 2 + (base + l.x + pan * zr / (l.z > P.cutZ - 4 ? P.zf : P.zn) - w / 2) * k; if (x < -60 || x > w + 60) continue;
        const y = H0 + (l.y - H0) * k; let nk = 1; for (const n of Object.values(nd)) if (n.wr > 0 && n.edge > 0) nk = Math.min(nk, 1 - n.wr * n.edge * (1 - smooth(seg(Math.hypot((x - X(n.x)) / 1.5, y - Y(n.y)) / s, 2.4, 3.6)))); // a lamp gives way to a name written over it
        const fl = nk * (.86 + .14 * Math.sin(t * (2 + l.k * 3) + l.k * 40)) * a * (1 - .5 * l.f), lw = Math.max(1.3, l.w * k), lh = Math.max(1.6, l.h * k), r = Math.max(12, l.r * 1.35 * k);
        g.globalAlpha = fl; g.fillStyle = '#ffc677'; g.fillRect(x - lw / 2, y - lh / 2, lw, lh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .62 * fl; g.drawImage(st.LP, x - r, y - r, r * 2, r * 2);
        if (l.floor) { g.globalAlpha = .5 * fl; g.drawImage(st.LP, x - r * 1.2, H0 + (l.floor - H0) * k - r * .22, r * 2.4, r * .5); }
        g.globalCompositeOperation = 'source-over';
      }
      g.globalAlpha = 1;
    };
    if (med < 1) land(M, pM, zM, 1);
    if (med > 0) { const full = MD && bright > .995; if (!full) land(MN, pD, zD, med); land(MD, pD, zD, med * (full ? 1 : bright)); }
    if (ecl > .02) { const e = g.createLinearGradient(0, hy - h * .1, 0, hy + h * .05); e.addColorStop(0, 'rgba(255,150,90,0)'); e.addColorStop(.66, rgb([255, 150, 92], .3 * ecl)); e.addColorStop(1, 'rgba(255,140,90,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = e; g.fillRect(0, hy - h * .1, w, h * .15); g.globalCompositeOperation = 'source-over'; } // the far day all round the horizon
    { // the tree's light on the roofs and the ground below it: dodge, so what is paler takes more of it
      const pool = (x, y, rx, ry, a) => { if (a < .01) return; g.save(); g.translate(x, y); g.scale(1, ry / rx); const q2 = g.createRadialGradient(0, 0, 0, 0, 0, rx); q2.addColorStop(0, rgb([196, 158, 108], a)); q2.addColorStop(.45, rgb([180, 142, 96], a * .45)); q2.addColorStop(1, 'rgba(170,130,90,0)'); g.fillStyle = q2; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
      const grow = .35 + .4 * seg(p, .03, .12) + .25 * seg(p, .32, .37), k = ((1 - day) ** 1.6 * (1 - .6 * med) + .3 * ecl ** 2) * breathe, gh = h - hy;
      if (k > .02) { g.save(); g.beginPath(); g.rect(0, hy - 2, w, gh + 2); g.clip(); g.globalCompositeOperation = 'color-dodge'; pool(X(0), hy + gh * .46, w * (wide ? .26 : .6), gh * .5, .66 * k * (1 - .4 * ecl)); pool(X((nd.kh.x + nd.za.x) / 2), hy + gh * .5, w * (wide ? .34 : .8), gh * .52, .5 * k * grow * (1 - .5 * med)); g.restore(); }
      lampsOf(M, pM, zM, (1 - med) ** 4); lampsOf(MN, pD, zD, med * (1 - day));
    }
    // ---------- the frame: edges, the calm behind the words ----------
    {
      const fill = (gr, stops, y, hh) => { stops.forEach(([o, a]) => gr.addColorStop(o, rgb([5, 9, 22], a))); g.fillStyle = gr; g.fillRect(0, y, w, hh); };
      fill(g.createRadialGradient(w * .45, h * .5, Math.min(w, h) * .4, w * .45, h * .5, Math.hypot(w, h) * .64), [[0, 0], [1, .55 - .33 * bright]], 0, h);
      if (wide) { fill(g.createLinearGradient(ax1 - w * .06, 0, w, 0), [[0, 0], [.5, .16 + .1 * bright], [1, .26 + .16 * bright]], 0, hy); fill(g.createLinearGradient(0, h, 0, h * .86), [[0, .42 - .2 * bright], [1, 0]], h * .86, h * .14); }
      else fill(g.createLinearGradient(0, h * .36, 0, h * .5), [[0, .5 * bright], [1, 0]], 0, h * .5);
    }

    // ---------- the tree, on its own layer, faded where it runs under the words ----------
    const tl = st.tl && st.tl.width === cv.width && st.tl.height === cv.height ? st.tl : (st.tl = mk(cv.width, cv.height)), c = tl.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, tl.width, tl.height); c.setTransform(d, 0, 0, d, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
    const bark = lerp([70, 50, 30], [64, 42, 26], bright);
    const leaf = (x, y, dir, l, k, al) => { // a leaf of light, green by day, stirring a little
      const a = dir + Math.sin(t * (.8 + k) + k * 30) * .09, ca = Math.cos(a) * l, sa = Math.sin(a) * l;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + ca * .5 - sa * .3, y + sa * .5 + ca * .3, x + ca, y + sa); c.quadraticCurveTo(x + ca * .5 + sa * .3, y + sa * .5 - ca * .3, x, y);
      c.fillStyle = rgb(lerp(lerp(lerp([214, 186, 110], [150, 190, 130], k), [255, 240, 200], .25 * k), lerp([70, 104, 44], [176, 184, 84], k), .85 * bright), (.42 + .4 * k + .3 * bright) * al); c.fill();
    };
    const trunk = () => { // it rises from the land, bark with strands of light in it, and gathers under مُحَمَّد ﷺ
      const x0 = X(0), yT = Y(2.6), yB = hy + (h - hy) * .46, H2 = yB - yT, a = (1 - .3 * rec) * (1 - .1 * bright), low = 1 - smooth(seg(p, .88, .906)), N = 34; // low: at the last beat it fades below the crown, so the boughs to الحسن and الحسين grow only from the link of عليّ and فاطمة
      if (H2 < 20 || x0 < -s * 8) return;
      const str = (col, k) => { const f = c.createLinearGradient(0, yT, 0, yB); f.addColorStop(0, rgb(col, 0)); f.addColorStop(Math.min(.3, 2.2 * s / H2), rgb(col, k * a)); f.addColorStop(c01(10 * s / H2), rgb(col, k * a)); f.addColorStop(c01(15.5 * s / H2), rgb(col, k * a * low)); f.addColorStop(.7, rgb(col, k * a * .85 * low)); f.addColorStop(1, rgb(col, 0)); return f; };
      const cen = (v) => x0 + trunkX(2.6 + v * H2 / s) * s, wid = (v) => (.03 + .47 * smooth(c01((v * H2 / s - 1.2) / 8.4)) + .16 * v + 2.4 * v ** 7) * s; // v: 0 under the name, 1 at the land
      c.globalCompositeOperation = 'lighter'; for (let i = 1; i < 9; i += 2) { const v = i / 9, gr = s * 4.2; c.globalAlpha = .13 * a * (1 - .5 * bright) * (v * H2 / s < 11 ? 1 : low); c.drawImage(st.GW, cen(v) - gr, yT + v * H2 - gr * 1.2, gr * 2, gr * 2.4); } c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over'; c.beginPath(); for (let i = 0; i <= N; i++) { const v = i / N; c.lineTo(cen(v) - wid(v), yT + v * H2); } for (let i = N; i >= 0; i--) { const v = i / N; c.lineTo(cen(v) + wid(v), yT + v * H2); } c.closePath(); c.fillStyle = str(lerp(bark, [150, 108, 56], .3), .94); c.fill();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) { // the strands, winding about one another and parting at the root
        const e = (i - 4) / 4.4; c.beginPath(); for (let j = 0; j <= N; j++) { const v = j / N; c.lineTo(cen(v) + mix(Math.sin(v * 7 + i * 1.7), e, .4 + .6 * v ** 3) * wid(v) * .86, yT + v * H2); }
        c.strokeStyle = str(GOLD, .1); c.lineWidth = Math.max(1.4, s * .22); c.stroke(); c.strokeStyle = str([255, 230, 176], .24 + .3 * ((i * .618) % 1)); c.lineWidth = Math.max(.7, s * .06); c.stroke();
        if (i % 3 === 1) { c.setLineDash([s * .8, s * 7]); c.lineDashOffset = t * s * 1.2 + i * 9; c.strokeStyle = str([255, 244, 216], .5); c.lineWidth = Math.max(1, s * .09); c.stroke(); c.setLineDash([]); }
      }
      c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 13; i++) leaf(x0 + trunkX(3 + i * .48) * s, Y(3 + i * .48), -Math.PI / 2 + (i ? (i % 2 ? 1 : -1) * (.5 + (i * .37) % .4) : 0), (.75 + (i * .618) % .5) * s, (i * .618) % 1, a);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .26 * (1 - bright) * a * low; c.drawImage(st.GW, x0 - s * 8.5, yB - s * 3.4, s * 17, s * 4.8); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
    const order = PATHS[wide ? 0 : 1], main = order.filter((P) => P.to === 'kh' || P.to === 'ma');
    for (const P of [...main, null, ...order.filter((P) => !main.includes(P))]) {
      if (!P) { trunk(); continue; } // over the joint of the two great boughs
      const k = ease.io(seg(p, P.g0, P.g1)); if (k <= 0) continue;
      const L = k * P.L, pt = [], to = nd[P.to], br = (1 - .62 * Math.min(1, (KEEP.has(P.to) ? 0 : rec) + .55 * (to ? to.die : 0))) * (to && to.kind !== 'mother' ? to.edge : 1);
      for (let i = 0; i < P.Q.length; i++) {
        if (P.cum[i] <= L) { pt.push([X(P.Q[i][0]), Y(P.Q[i][1]), P.cum[i] / P.L]); continue; }
        const f = (L - P.cum[i - 1]) / (P.cum[i] - P.cum[i - 1]); pt.push([X(lerp(P.Q[i - 1][0], P.Q[i][0], f)), Y(lerp(P.Q[i - 1][1], P.Q[i][1], f)), k]); break;
      }
      if (pt.length < 2 || br < .01) continue;
      const line = () => { c.beginPath(); pt.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
      const body = (m) => { // a tapering bough
        const A = [], B = [];
        pt.forEach(([x, y, u], i) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(pt.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ww = s * (P.to === 'link' ? .13 : mix(P.w0, .14, Math.sqrt(u)) / 2) * m, nx = -(b[1] - a[1]) / l * ww, ny = (b[0] - a[0]) / l * ww; A.push([x + nx, y + ny]); B.push([x - nx, y - ny]); });
        c.beginPath(); A.concat(B.reverse()).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
      };
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 * br * (1 - .6 * bright); for (let i = 1; i < pt.length; i += 3) c.drawImage(st.GW, pt[i][0] - s * 2, pt[i][1] - s * 2, s * 4, s * 4); c.globalAlpha = br;
      c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgb(lerp(bark, [196, 146, 74], .5)); c.lineWidth = Math.max(.7, s * .08); c.beginPath(); for (const w2 of P.twigs) if (L > w2.s + 1) { c.moveTo(X(w2.x), Y(w2.y)); c.quadraticCurveTo(X(w2.mx), Y(w2.my), X(w2.ex), Y(w2.ey)); } c.stroke(); c.globalAlpha = Math.min(1, br * 1.6);
      c.globalCompositeOperation = 'source-over'; body(1); c.fillStyle = rgb(lerp(bark, [196, 146, 74], .42 * br)); c.fill(); c.globalAlpha = 1; body(.36); c.fillStyle = rgb([255, 226, 164], .85 * br); c.fill();
      for (const f of P.leaves) { // leaves of light, unfolding as the light passes
        const o = smooth(c01((L - f.s) / 1.4)); if (o <= 0) continue;
        leaf(X(f.x), Y(f.y), f.a, f.l * s * o, f.k, br);
      }
      c.globalCompositeOperation = 'lighter';
      if (k >= 1) { line(); c.setLineDash([s * .5, s * 3.6]); c.lineDashOffset = -t * s * 1.3; c.strokeStyle = rgb([255, 244, 214], .4 * br); c.lineWidth = Math.max(1.2, s * .13); c.stroke(); c.setLineDash([]); } // the light keeps flowing down the bough
      else { const [x, y] = pt[pt.length - 1]; c.globalAlpha = .6; c.drawImage(st.GW, x - s, y - s, s * 2, s * 2); c.globalAlpha = 1; } // its head, where it still grows
      c.globalCompositeOperation = 'source-over';
    }
    const run = smooth(seg(p, .942, .975)); // the light runs on below al-Hasan and al-Husayn
    if (run > 0) for (const id of ['ha', 'hu']) {
      const n = nd[id], x = X(n.x), y0 = Y(n.y + n.ring), y1 = y0 + 6 * s * run;
      for (let i = -1; i <= 1; i++) { const q2 = c.createLinearGradient(0, y0, 0, y1 + 1); q2.addColorStop(0, rgb([255, 226, 164], i ? .5 : .9)); q2.addColorStop(1, rgb(GOLD, 0)); c.strokeStyle = q2; c.lineWidth = Math.max(1, s * .1); c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + i * s * .2, (y0 + y1) / 2, x + ((id === 'ha' ? .6 : -.6) + i * 1.7) * s, y1); c.stroke(); }
    }
    // the halo rings of the four of the Kisa named here: a dashed gold ring drawn round the name (as .fr-halo)
    for (const n of Object.values(nd)) {
      if (!n.ringK || n.edge <= 0) continue;
      const r = n.ring * s, arc = () => { c.beginPath(); c.arc(X(n.x), Y(n.y), r, -Math.PI / 2, -Math.PI / 2 - TAU * n.ringK, true); c.stroke(); };
      c.globalAlpha = n.edge; if (bright > .05) { c.strokeStyle = rgb([16, 24, 46], .26 * bright); c.lineWidth = s * .24; arc(); }
      c.setLineDash([r * .13, r * .17]); c.lineDashOffset = -t * r * .05; c.strokeStyle = rgb(GOLDHI, .9 * n.ringK); c.lineWidth = Math.max(1.2, s * .1); arc(); c.setLineDash([]); c.globalAlpha = 1;
    }
    // the names: shade, glow, ink, and the settled bronze of those whose death is told; a shaft of light lifts from them
    const tmp = st.tmp, tq = tmp.getContext('2d'), big = wide ? 1 : 1 + .14 * smooth(seg(p, .965, .988));
    for (const n of Object.values(nd)) {
      if (n.wr <= 0 || n.edge <= .004) continue;
      const S2 = st.N[n.id], sc = n.f * s * big / FS, dw = S2.W * sc, dh = S2.H * sc, x = X(n.x), y = Y(n.y);
      const glow = (n.kind === 'holy' || n.kind === 'root' ? 1.15 : .9) * (1 - .92 * n.die) * (1 - .6 * n.rec) * breathe, a = (1 - .42 * n.rec) * (1 - .15 * n.die), soft = (S2.hi - S2.lo) * .15, edge = S2.hi + soft - (S2.hi - S2.lo + soft * 2) * n.wr;
      const one = (img, alpha, op) => {
        alpha *= n.edge; if (alpha <= .004) return; let im = img;
        if (n.wr < 1) { // written from the right, as Arabic is
          tq.globalCompositeOperation = 'source-over'; tq.clearRect(0, 0, tmp.width, tmp.height); tq.drawImage(img, 0, 0);
          tq.globalCompositeOperation = 'destination-in'; const m = tq.createLinearGradient(edge - soft, 0, edge + soft * .3, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); tq.fillStyle = m; tq.fillRect(0, 0, tmp.width, tmp.height); im = tmp;
        }
        c.globalCompositeOperation = op; c.globalAlpha = Math.min(1, alpha); c.drawImage(im, 0, 0, S2.W, S2.H, x - dw / 2, y - dh / 2, dw, dh);
      };
      one(S2.dark, .45 + .5 * bright, 'source-over'); // keeps it readable over sky, hills and leaves
      if (glow > .02) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, .15 * glow * n.wr * n.edge * (1 - .7 * bright) * (n.kind === 'root' ? 1.6 : 1)); c.drawImage(st.GW, x - dw * .75, y - dh * .3, dw * 1.5, dh * .6); }
      one(S2.glow, .6 * glow * (1 - .55 * bright), 'lighter'); one(S2.base, a * (1 - n.die), 'source-over');
      if (n.die > 0) { one(S2.dim, a * n.die * (1 - bright), 'source-over'); one(S2.pale, a * n.die * .86 * bright, 'source-over'); }
      const lift = bump(n.die, 0, .3, .55, 1);
      if (lift > .01) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .45 * lift; const sh = n.f * s * 2.6, up = n.f * s * (.15 + 1.1 * n.die); c.drawImage(SHAFT, x - n.f * s * .5, y - up - sh, n.f * s, sh); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    c.globalCompositeOperation = 'destination-in';
    { const m = wide ? c.createLinearGradient(ax1 - w * .03, 0, ax1 + w * .045, 0) : c.createLinearGradient(0, h * .405, 0, h * .45); m.addColorStop(0, wide ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)'); m.addColorStop(1, wide ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)'); c.fillStyle = m; c.fillRect(0, 0, w, h); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(tl, 0, 0);
    // grain over everything, so the dark reads as a surface and does not band
    g.globalCompositeOperation = 'overlay'; g.globalAlpha = .07; g.fillStyle = st.gr || (st.gr = g.createPattern(grainTile(), 'repeat')); g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  },
};
})();
