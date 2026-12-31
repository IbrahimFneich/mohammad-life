(() => {
// iqra: the first revelation, inside the cave of Hira, 27 Rajab, at forty. A small gap under great fallen slabs of
// granite; a cleft on the left looks out on the night (stars wheeling, far ridges, the lamps of Mecca far below). The
// Prophet ﷺ sits in contemplation (Holy.draw 'sit'). Then light enters by the cleft (Gabriel is never drawn: light
// only), strikes the floor and the near rock, and pulses five times as the five verses come (the DOM carries their
// exact text). It settles while the sky in the cleft turns to the first dawn. All of it follows from p; t only
// twinkles stars and lamps and drifts the motes.
//   p  0   → .22  night: the disc's own light on the rock, stars turning in the cleft           (Nahj 192)
//      .23 → .42  the light comes: the cleft pales, then blazes; the shaft falls across him      (al-Qummi 2:430)
//      .44 → .72  five pulses of light, one per verse                                           (al-'Alaq 1–5)
//      .72 → 1    the light settles; outside the night turns toward dawn                         (Masar al-Shi'a 59)
// The rock is a true solid: every slab is a convex block in metres (x right, y up, z into the cave) and the cave is
// ray-cast once per canvas size into four stills: the night, the light, the dawn, and the lit air of the shaft. A
// frame only blends those stills. The casting (quarry, below) runs in a Worker, first coarse, then finer; where no
// Worker can be made, or it stays silent, it runs here in short slices between frames. Until the first cast lands a plain dark rock tone
// stands behind him.
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const sprite = (stops, n = 128) => {
  const c = mk(n, n), g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  stops.forEach(([o, s]) => q.addColorStop(o, s)); g.fillStyle = q; g.fillRect(0, 0, n, n); return c;
};
const PK = [.455, .515, .575, .635, .695]; // the five verses (the DOM lines reveal at the same p)

// All that casts the cave, in one function that leans on nothing outside its arguments: its own text is the Worker's code
function quarry(TAU, c01, mix) {
// core.js's rng is a plain LCG: points placed with it fall on a lattice, so this scene has its own generator
const gen = (s) => () => { s = s + 0x6d2b79f5 | 0; let q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };

// ---------- smooth noise in space ----------
const LAT = new Float32Array(4096); { const r = gen(77); for (let i = 0; i < 4096; i++) LAT[i] = r() * 2 - 1; }
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const h0 = Math.imul(xi, 73) + Math.imul(yi, 1181) + Math.imul(zi, 2917), h1 = h0 + 1181, h2 = h0 + 2917, h3 = h2 + 1181;
  const a = LAT[h0 & 4095], b = LAT[h1 & 4095], c = LAT[h2 & 4095], d = LAT[h3 & 4095];
  const e = a + (LAT[h0 + 73 & 4095] - a) * u, f = b + (LAT[h1 + 73 & 4095] - b) * u, g = c + (LAT[h2 + 73 & 4095] - c) * u, h = d + (LAT[h3 + 73 & 4095] - d) * u;
  const m = e + (f - e) * v; return m + (g + (h - g) * v - m) * w;
}
// the relief of the granite in metres: broad swells, then pits
const relief = (x, y, z) => {
  return .085 * noise(x * 1.9, y * 1.9, z * 1.9) + .042 * noise(x * 4.7, y * 4.7 + 3, z * 4.7) + .02 * noise(x * 11, y * 11, z * 11 + 5) + .009 * noise(x * 27, y * 27, z * 27);
};

// granite breaks in flat faces: space is cut into rough cells, each with a tilt of its own. Sets TL to the tilt at a
// point and returns how near the crack to the next cell is (0 in the crack)
const TL = [0, 0, 0];
function facet(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let a = 9, b = 9, n = 0;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const h = Math.imul(xi + i, 73) + Math.imul(yi + j, 1181) + Math.imul(zi + k, 2917);
    const d = (xi + i + .5 + .48 * LAT[h & 4095] - x) ** 2 + (yi + j + .5 + .48 * LAT[h + 11 & 4095] - y) ** 2 + (zi + k + .5 + .48 * LAT[h + 29 & 4095] - z) ** 2;
    if (d < a) { b = a; a = d; n = h; } else if (d < b) b = d;
  }
  const e = c01((Math.sqrt(b) - Math.sqrt(a)) / .09);
  TL[0] = LAT[n + 41 & 4095] * e; TL[1] = LAT[n + 53 & 4095] * e; TL[2] = LAT[n + 67 & 4095] * e; return e;
}

// ---------- the rock: convex blocks as lists of planes n·x ≤ d ----------
// [x, y, z, half width, half height, half depth, yaw°, pitch°, roll°, seed, chamfer]; yaw swings the block's depth to the left
const D2R = Math.PI / 180;
function block([x, y, z, hx, hy, hz, yaw = 0, pit = 0, rol = 0, seed = 1, ch = .8]) {
  const r = gen(seed * 991), h = [hx, hy, hz], cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), cp = Math.cos(pit * D2R), sp = Math.sin(pit * D2R), cr = Math.cos(rol * D2R), sr = Math.sin(rol * D2R);
  const turn = ([a, b, c]) => { const a1 = a * cr - b * sr, b1 = a * sr + b * cr, b2 = b1 * cp - c * sp, c2 = b1 * sp + c * cp; return [a1 * cy - c2 * sy, b2, a1 * sy + c2 * cy]; };
  const pl = [];
  const add = (n, d) => { const w = turn(n); pl.push(w[0], w[1], w[2], d + w[0] * x + w[1] * y + w[2] * z); };
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const n = [(r() - .5) * .16, (r() - .5) * .16, (r() - .5) * .16]; n[i] = s; const l = Math.hypot(...n); add(n.map((v) => v / l), h[i]); }
  for (let i = 0; i < 9; i++) { // the corners and edges broken off
    const n = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1].map((v, j) => (Math.sign(v) * (.25 + Math.abs(v))) / Math.sqrt(h[j])); if (i % 3 < 2) n[i % 2 ? 1 : 2] *= .15;
    const l = Math.hypot(...n), m = n.map((v) => v / l); add(m, (Math.abs(m[0]) * hx + Math.abs(m[1]) * hy + Math.abs(m[2]) * hz) * (ch - .1 + r() * .2));
  }
  return { x, y, z, R2: hx * hx + hy * hy + hz * hz, pl: Float64Array.from(pl), n: pl.length / 4, bev: Math.min(.3, .32 * Math.min(hx, hy, hz)), tone: .82 + r() * .36, red: r() };
}
// The cleft leads out to the left and back, the way the light comes in: both its walls are turned to that line.
const CAVE = [
  [-5.05, 2.5, 5.62, 2.2, 3.9, .5, 44, 0, -4, 3, .96], [-.95, 2.5, 8.65, 1.95, 3.9, .5, 44, 0, 8, 4, .96], // the two masses either side of the cleft
  [.35, 1.6, 8.3, 1.3, 3.2, .6, 6, 6, -7, 32, .88], [-2.0, .35, 7.1, .5, .75, .42, 30, 0, 14, 33, .76], // the slab behind him, a stone at the foot of the cleft
  [-3.42, 3.0, 6.75, .46, .5, .42, 30, 8, 20, 34, .74], // a stone jutting into the cleft
  [-3.5, -.25, 7.05, 1.7, .78, .8, 24, 4, -4, 5, .86], // its sill
  [-3.4, 5.9, 6.6, 3.2, 1.0, 1.7, 10, 0, 6, 31, .85], // the stone wedged above it
  [1.9, 4.25, 5.6, 6.2, .85, 3.3, -6, -5, -13, 6, .9], // the great fallen slab: the roof
  [1.95, 1.5, 7.3, 1.35, 2.5, .8, -14, 8, 17, 7, .86], [4.5, 1.7, 6.4, 1.7, 2.9, .9, -34, 6, -8, 8, .86], [6.4, 1.2, 4.3, 1.3, 2.9, 1.5, -58, 0, 5, 9, .86],
  [-5.6, 1.0, 4.1, 1.2, 1.9, 1.3, 40, 0, -10, 10, .82],
  [2.75, .3, 5.55, .92, .62, .66, -22, 0, 8, 11, .74], [3.9, .2, 4.4, .7, .5, .55, 15, 0, -6, 12, .72], [1.05, .12, 6.35, .5, .34, .42, 30, 0, 5, 13, .74],
  [-3.95, .2, 5.0, .62, .46, .52, 12, 0, 9, 14, .72], [-2.35, .05, 5.95, .36, .24, .3, 40, 0, -5, 15, .74],
  [.1, -.38, 4.85, 2.7, .44, 1.95, 12, 1.5, .8, 16, .92], [3.1, -.38, 3.6, 2.2, .44, 1.2, -20, 0, -1.5, 17, .92], [-3.3, -.38, 3.7, 1.7, .43, 1.1, 33, 0, 1.5, 18, .9], // the floor's own slabs
  [1.35, .08, 4.3, .17, .12, .15, 20, 0, 9, 19, .74], [1.72, .06, 4.55, .1, .08, .1, 60, 0, 0, 20, .74], [-1.95, .07, 4.45, .15, .11, .13, 50, 0, -8, 21, .74], [2.1, .07, 3.75, .13, .1, .12, 10, 0, 5, 22, .74], [-1.6, .04, 3.6, .09, .07, .08, 0, 0, 0, 23, .74], [.75, .05, 3.35, .1, .07, .09, 30, 0, 0, 24, .74],
];
const NEARW = [[-2.35, -.12, 2.5, .95, .62, .5, 24, 0, 12, 41, .76], [2.75, -.25, 2.6, 1.1, .66, .55, -20, 0, -9, 42, .76], [-2.7, 3.55, 2.9, 1.7, .8, .6, 16, 0, -13, 43, .8]];
const NEARP = [[-1.35, -.35, 2.7, .75, .5, .4, 20, 0, 12, 41, .76], [1.5, -.42, 2.7, .7, .52, .4, -20, 0, -10, 42, .76]];
const CLEFT = [-3.02, 2.1, 7.2]; // the middle of the gap
const LD = (() => { const v = [-2.65, 1.85, 2.75], l = Math.hypot(...v); return v.map((a) => a / l); })(); // toward the light outside
const SKYP = [[-3.45, .95], [-3.4, 1.55], [-3.35, 2.15], [-3.3, 2.8], [-3.25, 3.5]].map(([x, y]) => [x - .15, y, 7.75]); // the gap as a lamp: points up its height
const MAN = { x: -.55, z: 4.6, h: 1.72 };

// the camera: at the back of the cave, a seated man's eye. Wide: he sits left of the middle, the words on the right.
// Tall: the same place from further back, the cave in the lower half.
function camOf(W, H) {
  if (W >= H * .8) { const F = Math.min(Math.max(H * 1.06, W * .63), W * .72); return { tall: false, F, cx: W * .5, cy: H * .565, y: 1.35, z: 0 }; }
  const F = Math.min(W * 1.42, H * .66); return { tall: true, F, cx: W * .79, cy: H * .715, y: 1.35, z: -.2 };
}

// ---------- the cast ----------
// Paints W × H at `q` pixels per canvas pixel; a generator, so the caller chooses how long to stay in it.
function* cast(W, H, q, C, rocks, near) {
  const BW = Math.ceil(W * q), BH = Math.ceil(H * q), B = rocks.map(block), nb = B.length;
  const img = [0, 1, 2].map(() => new ImageData(BW, BH)), dep = new Float32Array(BW * BH), r = gen(5);
  let HB = -1; // the block the last ray met; -2 the floor
  const T0 = (o0, o1, o2, d0, d1, d2, tmax, any) => { // the nearest hit along a ray
    let best = tmax; HB = -1;
    if (d1 < -1e-6 && !any) { const tf = -o1 / d1; if (tf > .001 && tf < best) { best = tf; HB = -2; } }
    for (let i = 0; i < nb; i++) {
      const b = B[i], ex = b.x - o0, ey = b.y - o1, ez = b.z - o2, m = ex * d0 + ey * d1 + ez * d2, e2 = ex * ex + ey * ey + ez * ez;
      if (e2 - m * m > b.R2 || (m < 0 && e2 > b.R2)) continue;
      const P = b.pl; let t0 = 0, t1 = best;
      for (let k = 0, n = b.n * 4; k < n; k += 4) {
        const dn = P[k] * d0 + P[k + 1] * d1 + P[k + 2] * d2, s = P[k + 3] - P[k] * o0 - P[k + 1] * o1 - P[k + 2] * o2;
        if (dn < 0) { const t = s / dn; if (t > t0) t0 = t; } else if (s < 0) { t1 = -1; break; } else if (dn > 0) { const t = s / dn; if (t < t1) t1 = t; }
        if (t0 >= t1) break;
      }
      if ((any || t0 > .001) && t0 < t1) { // a point already inside another block is in its dark
        best = t0; HB = i; if (any) return best; }
    }
    return best;
  };
  const free = (x, y, z, d0, d1, d2, L) => { T0(x, y, z, d0, d1, d2, L, true); return HB === -1; };
  const inBeam = (x, y, z, j0 = 0, j1 = 0) => { // does the light outside reach this point through the cleft
    const s = (7.7 - z) / LD[2], cx = x + (LD[0] + j0) * s, cy = y + (LD[1] + j1) * s;
    return s > 0 && cx > -5.2 && cx < -2.5 && cy > .1 && cy < 5.2 && free(x, y, z, LD[0] + j0, LD[1] + j1, LD[2], s + 1.6);
  };
  const enc = new Uint8ClampedArray(4096); for (let i = 0; i < 4096; i++) enc[i] = 255 * Math.pow(1 - Math.exp(-i / 4096 * 6), 1 / 2.2) + .5;
  const DISC = [MAN.x, .86, MAN.z - .25], POOL = [-.7, .45, 4.3];
  for (let py = 0; py < BH; py++) {
    for (let px = 0; px < BW; px++) {
      if (!(px & 31)) yield;
      const i = py * BW + px, i4 = i * 4, X0 = (px + .5) / q - C.cx, Y0 = C.cy - (py + .5) / q, F = C.F;
      // the edges of broken rock are never ruled lines: the eye's ray is bent a little by the noise
      const nu = X0 / F, nv = Y0 / F;
      const d0 = nu + .0075 * noise(nu * 17, nv * 17, near) + .001 * noise(nu * 60, nv * 60, 3), d1 = nv + .0075 * noise(nu * 17, nv * 17, 7 + near) + .001 * noise(nu * 60, nv * 60, 9), l = Math.hypot(d0, d1, 1);
      const e0 = d0 / l, e1 = d1 / l, e2 = 1 / l;
      const tt = T0(0, C.y, C.z, e0, e1, e2, 40, false);
      const x = e0 * tt, y = C.y + e1 * tt, z = C.z + e2 * tt;
      if (near ? HB < 0 : HB === -1 || (HB === -2 && z > 8.2)) { dep[i] = 12; const xw = d0 * (7.4 - C.z); if (!near && !(xw > -5 && xw < -2.2)) for (const g of img) g.data[i4 + 3] = 255; continue; }
      dep[i] = tt;
      let n0 = 0, n1 = 1, n2 = 0, tone = .95, red = .4;
      if (HB >= 0) { // the face, its edges worn round
        const b = B[HB], P = b.pl; n1 = 0; tone = b.tone; red = b.red;
        for (let k = 0; k < b.n * 4; k += 4) { const s = P[k + 3] - P[k] * x - P[k + 1] * y - P[k + 2] * z; if (s < b.bev) { const w = (1 - Math.max(0, s) / b.bev) ** 2; n0 += P[k] * w; n1 += P[k + 1] * w; n2 += P[k + 2] * w; } }
        const m = Math.hypot(n0, n1, n2) || 1; n0 /= m; n1 /= m; n2 /= m;
      }
      const ox = x + n0 * .012, oy = y + n1 * .012, oz = z + n2 * .012, bump = 1.15 - .55 * c01(n1 * 2 - 1);
      { const h = Math.max(.012, .7 * tt / (F * q)), a = relief(x, y, z), g0 = (relief(x + h, y, z) - a) / h, g1 = (relief(x, y + h, z) - a) / h, g2 = (relief(x, y, z + h) - a) / h, gn = g0 * n0 + g1 * n1 + g2 * n2;
        n0 -= bump * (g0 - gn * n0); n1 -= bump * (g1 - gn * n1); n2 -= bump * (g2 - gn * n2); const m = Math.hypot(n0, n1, n2); n0 /= m; n1 /= m; n2 /= m; }
      const wx = x + .1 * noise(x * 2.3, y * 2.3, z * 2.3) + .22 * y, wy = y + .1 * noise(x * 2.3 + 7, y * 2.3, z * 2.3) - .25 * x, crack = facet(wx * 1.15, wy * .6, z * 1.15);
      n0 += .55 * TL[0]; n1 += .55 * TL[1]; n2 += .55 * TL[2]; facet(wx * 3.1, wy * 2, z * 3.1); n0 += .34 * TL[0]; n1 += .34 * TL[1]; n2 += .34 * TL[2];
      { const m = Math.hypot(n0, n1, n2); n0 /= m; n1 /= m; n2 /= m; }
      // how closed in the place is
      let ao = 0;
      for (let k = 0; k < 5; k++) {
        const a = (k + r()) / 5 * TAU, u = .25 + .7 * r(), v = Math.sqrt(1 - u * u), a0 = Math.cos(a) * v, a1 = Math.sin(a) * v, s = n2 >= 0 ? 1 : -1, w = -1 / (s + n2), bb = n0 * n1 * w;
        const v0 = (1 + s * n0 * n0 * w) * a0 + bb * a1 + n0 * u, v1 = s * bb * a0 + (s + n1 * n1 * w) * a1 + n1 * u, v2 = -s * n0 * a0 - n1 * a1 + n2 * u;
        const t = v1 < 0 ? Math.min(1.1, oy / -v1) : 1.1; ao += Math.min(t, T0(ox, oy, oz, v0, v1, v2, 1.1, true)) / 1.1;
      }
      ao = Math.max(0, ao / 5) ** 1.3; const cr = .8 + .2 * crack;
      // the cleft as a lamp
      let sky = 0;
      for (let k = 0; k < 5; k++) { const s = SKYP[k], a0 = s[0] + (r() - .5) * .2 - ox, a1 = s[1] + (r() - .5) * .6 - oy, a2 = s[2] - oz, L2 = a0 * a0 + a1 * a1 + a2 * a2, L = Math.sqrt(L2), c = (a0 * n0 + a1 * n1 + a2 * n2) / L; if (c > 0 && free(ox, oy, oz, a0 / L, a1 / L, a2 / L, L)) sky += c / (1.2 + L2); }
      // the light itself, straight through the gap
      let key = 0; const kl = n0 * LD[0] + n1 * LD[1] + n2 * LD[2];
      if (kl > 0) { for (let k = 0; k < 4; k++) if (inBeam(ox, oy, oz, ((k & 1) + r() - 1) * .03, ((k >> 1) + r() - 1) * .03)) key += kl / 4; }
      // what the lit floor sends back up, and the disc's own quiet light
      let pool = 0, disc = 0;
      for (let k = 0; k < 3; k++) { const a0 = POOL[0] + (k - 1 + r() - .5) * .45 - ox, a1 = POOL[1] - oy, a2 = POOL[2] + (r() - .5) * 1.2 - oz, L2 = a0 * a0 + a1 * a1 + a2 * a2, L = Math.sqrt(L2), c = (a0 * n0 + a1 * n1 + a2 * n2) / L * .85 + .15; if (c > 0 && free(ox, oy, oz, a0 / L, a1 / L, a2 / L, L)) pool += c / (3 + 3 * L2); }
      { const a0 = DISC[0] + (r() - .5) * .2 - ox, a1 = DISC[1] + (r() - .5) * .2 - oy, a2 = DISC[2] - oz, L2 = a0 * a0 + a1 * a1 + a2 * a2, L = Math.sqrt(L2), c = (a0 * n0 + a1 * n1 + a2 * n2) / L; if (c > 0 && free(ox, oy, oz, a0 / L, a1 / L, a2 / L, L)) disc = c / (.6 + L2); }
      // granite: warm and grey masses, dark varnish in streaks, mica and feldspar
      const st = noise(x * 1.3 + 4, y * .5, z * 1.3), mo = noise(x * 3.1, y * 3.1, z * 3.1 + 8), sk = noise(x * 48, y * 48, z * 48), sp = r();
      let al = cr * tone * (.92 + .22 * mo + .16 * sk - .3 * c01(st * 2 - .35)); if (sp < .045) al *= .55; else if (sp > .97) al *= 1.35;
      const kr = c01(.35 + .5 * red + .5 * st), A0 = al * mix(.36, .47, kr), A1 = al * mix(.35, .365, kr), A2 = al * mix(.36, .285, kr);
      const put = (g, a, b, c) => { const D = g.data, dt = r() - .5; D[i4] = enc[Math.min(4095, a * A0 * 682.6 | 0)] + dt; D[i4 + 1] = enc[Math.min(4095, b * A1 * 682.6 | 0)] + dt; D[i4 + 2] = enc[Math.min(4095, c * A2 * 682.6 | 0)] + dt; D[i4 + 3] = 255; };
      const am = .006 + .02 * ao;
      put(img[0], .7 * am + .5 * sky + .46 * disc, .9 * am + .72 * sky + .275 * disc, 1.55 * am + 1.28 * sky + .08 * disc);
      put(img[1], 3 * am + 5 * sky + 7 * key + 3.6 * pool, 2.1 * am + 3.6 * sky + 5.1 * key + 2.15 * pool, 1.4 * am + 1.9 * sky + 2.7 * key + .95 * pool);
      put(img[2], 1.9 * am + 1.9 * sky + .5 * disc, 1.6 * am + 1.25 * sky + .32 * disc, 1.95 * am + 1.3 * sky + .15 * disc);
    }
  }
  // the outlines: where one stone ends before another, each pixel takes the mean of its neighbours
  const far = (a, b) => Math.abs(dep[a] - dep[b]) > .035 * Math.min(dep[a], dep[b]);
  for (const im of img) {
    const D = im.data, src = D.slice();
    yield;
    for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) {
      if (x === 1) yield;
      const i = y * BW + x; if (!(far(i, i + 1) || far(i, i - 1) || far(i, i + BW) || far(i, i - BW))) continue;
      let a = 0, b = 0, c = 0, d = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const w = (j ? 1 : 2) * (k ? 1 : 2), n = (i + j * BW + k) * 4, al = src[n + 3] * w; a += src[n] * al; b += src[n + 1] * al; c += src[n + 2] * al; d += al; }
      if (d) { const n = i * 4; D[n] = a / d; D[n + 1] = b / d; D[n + 2] = c / d; D[n + 3] = d / 16; }
    }
  }
  if (near) return img;
  // the lit air: along each line of sight, how much of it stands in the light
  const aw = Math.ceil(BW / Math.max(1, q * 5)), ah = Math.ceil(BH / Math.max(1, q * 5)), ag = new ImageData(aw, ah), NA = 22;
  for (let py = 0; py < ah; py++) {
    for (let px = 0; px < aw; px++) {
      if (!(px & 31)) yield;
      const bx = Math.min(BW - 1, (px + .5) / aw * BW | 0), by = Math.min(BH - 1, (py + .5) / ah * BH | 0);
      const d0 = ((px + .5) / aw * W - C.cx) / C.F, d1 = (C.cy - (py + .5) / ah * H) / C.F, l = Math.hypot(d0, d1, 1), T = Math.min(dep[by * BW + bx], 7.4 * l);
      let s = 0;
      for (let k = 0; k < NA; k++) { const u = 1.6 + (T - 1.6) * (k + r()) / NA, x = d0 / l * u, y = C.y + d1 / l * u, z = C.z + u / l; if (inBeam(x, y, z)) s += (T - 1.6) / NA * (.8 + 1.1 * Math.exp(-Math.hypot(x - CLEFT[0], y - CLEFT[1], z - CLEFT[2]) / 1.7)); }
      const i4 = (py * aw + px) * 4; ag.data[i4] = 255; ag.data[i4 + 1] = 214; ag.data[i4 + 2] = 140; ag.data[i4 + 3] = 255 * (1 - Math.exp(-1.15 * s));
    }
  }
  return [...img, ag];
}
return { gen, camOf, cast, CAVE, NEARW, NEARP, CLEFT, LD, MAN };
}
const { gen, camOf, cast, CAVE, NEARW, NEARP, CLEFT, LD, MAN } = quarry(TAU, c01, mix);
let bench = null; // the Worker's address, made once
const worker = () => {
  bench = bench || URL.createObjectURL(new Blob([`const Q = (${quarry})(Math.PI * 2, ${c01}, ${mix});
onmessage = ({ data: [W, H, q, near] }) => {
  const C = Q.camOf(W, H), g = Q.cast(W, H, q, C, near ? (C.tall ? Q.NEARP : Q.NEARW) : Q.CAVE, near); let s; do s = g.next(); while (!s.done);
  postMessage(s.value, s.value.map((i) => i.data.buffer));
};`], { type: 'text/javascript' }));
  return new Worker(bench);
};

// ---------- the night outside ----------
const STARS = (() => { const r = gen(4051); return Array.from({ length: 1500 }, () => { const m = r() ** 3; return { R: .75 + r() * .7, a: Math.PI + (r() - .5) * 1.9, r: .5 + 1.15 * m, al: .45 + .55 * r(), sp: .5 + r() * 2, ph: r() * TAU, c: r() < .16 ? '255,214,170' : '232,237,255' }; }); })();
const LAMPS = (() => { const r = gen(612); return Array.from({ length: 60 }, () => { const a = r() * TAU, q = Math.sqrt(r()); return { x: -.425 + Math.cos(a) * q * .07, y: -.062 + Math.sin(a) * q * .014, a: .4 + r() * .6, ph: r() * TAU, r: .55 + r() * .7 }; }); })();
const RIDGE = [ // crest over the horizon and its swell, in units of the focal length; night then dawn colours of crest and foot
  [.026, .022, 13, 1.2, [22, 30, 50], [30, 40, 64], [126, 96, 116], [196, 134, 118]], [.002, .02, 19, 3.4, [15, 21, 37], [24, 33, 54], [84, 68, 96], [150, 106, 112]],
  [-.028, .012, 24, 5.2, [9, 13, 24], [19, 26, 42], [50, 43, 66], [104, 80, 94]], [-.092, .022, 15, .6, [4, 6, 11], [8, 11, 19], [24, 21, 32], [46, 38, 50]],
];
function outside(c, C, p, t, dawn, glare) {
  const F = C.F, X = (u) => C.cx + u * F, Y = (v) => C.cy - v * F, x0 = X(-.74), x1 = X(-.27), y0 = Y(.66), y1 = Y(-.2);
  c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  let g = c.createLinearGradient(0, Y(.6), 0, Y(-.02));
  g.addColorStop(0, rgb(mixc([3, 5, 13], [24, 38, 78], dawn))); g.addColorStop(.5, rgb(mixc([7, 12, 27], [66, 78, 124], dawn))); g.addColorStop(.8, rgb(mixc([14, 22, 43], [176, 128, 136], dawn))); g.addColorStop(1, rgb(mixc([26, 37, 64], [246, 184, 128], dawn)));
  c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const sa = (1 - smooth(seg(dawn, .15, .85))) * (1 - glare), rot = (p - .5) * .5;
  if (sa > .01) for (const s of STARS) {
    const a = s.a + rot, u = .5 + s.R * Math.cos(a), v = .75 + s.R * Math.sin(a) * .9; // they wheel about a pole high on the right
    if (u < -.74 || u > -.27 || v < .01 || v > .66) continue;
    c.fillStyle = `rgba(${s.c},${(s.al * sa * (.75 + .25 * Math.sin(t * s.sp + s.ph)) * c01(v * 9)).toFixed(3)})`; c.beginPath(); c.arc(X(u), Y(v), s.r * F / 900, 0, TAU); c.fill();
  }
  RIDGE.forEach(([h, amp, f, ph, n0, n1, d0, d1], i) => {
    c.beginPath(); c.moveTo(x0, y1);
    for (let u = -.74; u <= -.265; u += .004) c.lineTo(X(u), Y(h + amp * (.55 * Math.sin(u * f + ph) + .3 * Math.sin(u * f * 2.3 + ph * 2) + .15 * Math.sin(u * f * 6.1 + ph)) + .003 * Math.sin(u * 160 + i)));
    c.lineTo(x1, y1); c.closePath();
    g = c.createLinearGradient(0, Y(h + amp), 0, Y(h - .055)); g.addColorStop(0, rgb(mixc(n0, d0, dawn))); g.addColorStop(1, rgb(mixc(n1, d1, dawn))); c.fillStyle = g; c.fill();
    const la = (1 - .75 * dawn) * (1 - glare);
    if (i !== 2 || la < .02) return;
    c.globalCompositeOperation = 'lighter'; // Mecca in its valley, far below
    const q = .1 * F, w = c.createRadialGradient(0, 0, 0, 0, 0, q); w.addColorStop(0, `rgba(255,176,92,${.3 * la})`); w.addColorStop(1, 'rgba(255,176,92,0)');
    c.save(); c.translate(X(-.425), Y(-.06)); c.scale(1, .28); c.fillStyle = w; c.fillRect(-q, -q, q * 2, q * 2); c.restore();
    for (const s of LAMPS) { c.fillStyle = `rgba(255,205,130,${(s.a * la * (.75 + .25 * Math.sin(t * 1.7 + s.ph))).toFixed(3)})`; c.beginPath(); c.arc(X(s.x), Y(s.y), s.r * F / 900, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  });
  if (glare > .003) { // the light, whitest at its heart
    const q = c.createRadialGradient(X(-.43), Y(.1), 0, X(-.43), Y(.1), F * .46);
    q.addColorStop(0, `rgba(255,253,244,${Math.min(1, glare * 1.15)})`); q.addColorStop(.35, `rgba(255,240,200,${Math.min(1, glare * 1.06)})`); q.addColorStop(1, `rgba(246,190,104,${glare})`);
    c.globalCompositeOperation = 'lighter'; c.fillStyle = q; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  c.restore();
}

const MOTES = (() => { const r = gen(88); return Array.from({ length: 150 }, () => [r(), r() - .5, r() - .5, r(), r()]); })();

S.iqra = {
  init(el, st) {
    st.cv = el.querySelector('.cv'); st.ctx = st.cv.getContext('2d');
    st.bloom = sprite([[0, 'rgba(255,246,222,1)'], [.12, 'rgba(255,230,172,.5)'], [.34, 'rgba(250,206,124,.15)'], [.65, 'rgba(243,190,100,.035)'], [1, 'rgba(243,190,100,0)']], 256);
    st.mote = sprite([[0, 'rgba(255,246,220,1)'], [.3, 'rgba(255,232,180,.55)'], [1, 'rgba(255,220,150,0)']], 32);
    st.man = mk(1, 1); st.wave = mk(1, 1);
  },
  build(el, st, W, H) {
    st.stop?.(); st.key = `${W}x${H}`; st.n = 0;
    const none = mk(1, 1), rock = mk(1, 256), g = rock.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256), C = camOf(W, H);
    [[0, '#17161a'], [.55, '#28231f'], [.8, '#33291f'], [1, '#1f1a18']].forEach(([o, s]) => q.addColorStop(o, s)); g.fillStyle = q; g.fillRect(0, 0, 1, 256);
    st.cave = { layers: [rock, rock, rock], air: none }; st.near = { layers: [none, none, none] };

    // three passes, each the cave and then the near boulders; one small task at a time, with room for a frame between
    const todo = [3e4, 1.8e5, C.tall ? 6.5e5 : 9e5].flatMap((n) => { const k = Math.min(1, Math.sqrt(n / (W * H))); return [[W, H, k, 0], [W, H, k * .75, 1]]; });
    let wk = null, timer = 0, watch = 0, live = true, cave = null;
    const later = (f) => { if (live) timer = setTimeout(f, st.n > 1 ? 12 : 0); }; // a page that draws one still has no frames to make room for
    st.stop = () => { live = false; clearTimeout(timer); clearTimeout(watch); wk?.terminate(); wk = null; };
    const hang = (im) => { // the raw pixels onto canvases, one still per task
      const L = [], near = todo[0][3];
      const one = () => {
        const i = im[L.length], c = mk(i.width, i.height); c.getContext('2d').putImageData(i, 0, 0); L.push(c);
        if (L.length < im.length) return later(one);
        if (!near) { // the air is halved and grown again: the grain of the samples goes
          let air = L.pop(); const { width: w, height: h } = air;
          for (const k of [.5, 1]) { const c2 = mk(w * k, h * k), g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(air, 0, 0, c2.width, c2.height); air = c2; }
          cave = { layers: L, air };
        } else { st.cave = cave; st.near = { layers: L }; S.iqra.frame(st.p, st.t, el, st); st.n--; }
        todo.shift(); if (todo.length) later(step); else st.stop();
      };
      later(one);
    };
    const step = () => {
      if (wk) return wk.postMessage(todo[0]);
      const [, , k, near] = todo[0], job = cast(W, H, k, C, near ? (C.tall ? NEARP : NEARW) : CAVE, near);
      const slice = () => { const t0 = performance.now(); let s; do s = job.next(); while (!s.done && performance.now() - t0 < (st.n > 1 ? 4 : 7)); if (s.done) hang(s.value); else later(slice); };
      later(slice);
    };
    const here = () => { if (!wk) return; wk.terminate(); wk = null; clearTimeout(timer); clearTimeout(watch); step(); };
    try { wk = worker(); wk.onmessage = (e) => { clearTimeout(watch); if (wk) hang(e.data); }; wk.onerror = (e) => { e.preventDefault(); here(); }; watch = setTimeout(here, 3000); } catch { wk = null; }
    later(step);
  },
  frame(p, t, el, st) {
    const cv = st.cv; fit(cv);
    const c = st.ctx, W = cv.width, H = cv.height, dpr = W / (cv.clientWidth || W);
    if (W < 4 || H < 4) return;
    st.p = p; st.t = t; st.n++;
    if (st.key !== `${W}x${H}`) S.iqra.build(el, st, W, H);
    const C = camOf(W, H), tall = C.tall, F = C.F;

    // the timeline
    const lin = smooth(seg(p, .225, .37)), dawn = smooth(seg(p, .72, 1.02)), settle = smooth(seg(p, .72, .88));
    let pulse = 0, steps = 0;
    PK.forEach((k) => {
      const u = (p - k) / .055;
      if (u > -.25 && u < 1) pulse += u < 0 ? smooth((u + .25) / .25) : (1 - u) ** 2;
      steps += smooth(seg(p, k - .01, k + .03));
    });
    const glare = Math.min(1, lin * (1 - settle)); // the cleft ablaze
    const air = Math.min(1, lin * (.55 + .03 * steps) * (1 - .62 * settle) + .4 * pulse); // the shaft
    const lit = c01(lin * (.8 + .03 * steps) * (1 - .42 * settle) + .16 * pulse), dK = .5 * dawn;

    // the slow step in: the night outside holds still, the near boulders pass the eye
    const push = ease.io(seg(p, 0, 1)), z = 1 + .075 * push, pj = (x, y, d) => [C.cx + x * F / (d - C.z), C.cy + (C.y - y) * F / (d - C.z)];
    const man = pj(MAN.x, 0, MAN.z), h = MAN.h * F / (MAN.z - C.z), fx = man[0], fy = man[1] - h * .3;
    const view = (k) => c.setTransform(k, 0, 0, k, fx * (1 - k), fy * (1 - k));
    const still = (k, L, a, b) => { view(k); c.drawImage(L[0], 0, 0, W, H); if (a > .003) { c.globalAlpha = a; c.drawImage(L[1], 0, 0, W, H); } if (b > .003) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = b; c.drawImage(L[2], 0, 0, W, H); c.globalCompositeOperation = 'source-over'; } c.globalAlpha = 1; };

    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.fillStyle = '#040508'; c.fillRect(0, 0, W, H);
    view(1 + .03 * push); outside(c, C, p, t, dawn, glare);
    still(z, st.cave.layers, lit, dK);

    // each verse sends its light out of the cleft over the rock: the lit cave, seen through a widening ring
    const cl = pj(...CLEFT);
    PK.forEach((k) => {
      const u = seg(p, k - .006, k + .05); if (u <= 0 || u >= 1) return;
      const w = W >> 2, hh = H >> 2, s = w / W, R = F * (.12 + 1.5 * ease.out(u)) * s, q = st.wave; if (q.width !== w || q.height !== hh) { q.width = w; q.height = hh; }
      const g = q.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(st.cave.layers[1], 0, 0, w, hh); g.globalCompositeOperation = 'destination-in';
      const gr = g.createRadialGradient(cl[0] * s, cl[1] * s, Math.max(0, R - F * .34 * s), cl[0] * s, cl[1] * s, R + F * .1 * s);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.72, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 * Math.sin(Math.PI * u) ** .7 * (1 - .4 * u); c.drawImage(q, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    });

    // the air: the bloom at the cleft, the shaft; two thirds of it behind him, the rest before
    const glow = (im, x, y, rx, ry, a) => { if (a < .004) return; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(im, x, y, rx, ry); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
    const spot = (x, y, r, a, sy = 1) => glow(st.bloom, x - r, y - r * sy, r * 2, r * 2 * sy, a);
    glow(st.cave.air, 0, 0, W, H, air * .75);
    spot(cl[0], cl[1], F * .62, .36 * glare + .2 * pulse, 1.35);

    // the Prophet ﷺ, seated: the soft shade under him, then the figure, taking the light from the side of the cleft
    c.save(); c.translate(man[0] + h * .05, man[1] - h * .005); c.scale(1, .17);
    let gr = c.createRadialGradient(0, 0, h * .1, 0, 0, h * .5); gr.addColorStop(0, 'rgba(0,0,0,.72)'); gr.addColorStop(.55, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gr; c.fillRect(-h * .5, -h * .5, h, h); c.restore();
    const q = st.man, n = Math.ceil(h * 1.02); if (q.width !== n) q.width = q.height = n;
    const g = q.getContext('2d'), o = { who: 'prophet', pose: 'sit', x: n / 2, y: n * .86, h, t, amb: .3 + .45 * lit + .12 * dawn, glow: 0, seed: 2 }, hd = Holy.head(o);
    spot(man[0] + hd.x - o.x, man[1] + hd.y - o.y, h * .62, .34 - .12 * lit);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, n, n); Holy.draw(g, o);
    g.globalCompositeOperation = 'source-atop';
    [[-.27, `rgba(255,222,160,${.5 * lit})`, 'rgba(255,222,160,0)'], [.29, `rgba(3,5,10,${.3 + .4 * lit})`, 'rgba(3,5,10,0)']].forEach(([dx, a, b]) => { // the cloak only; the disc and the veil keep their own light
      const x = o.x + dx * h, y = o.y - .1 * h; gr = g.createRadialGradient(x, y, 0, x, y, h * .3); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, n, n);
    });
    c.drawImage(q, man[0] - o.x, man[1] - o.y);
    glow(st.cave.air, 0, 0, W, H, air * .3);

    // motes adrift down the shaft
    const ma = Math.min(1, air * 1.3 + lit * .2);
    if (ma > .01) {
      c.globalCompositeOperation = 'lighter';
      for (const [a, b, d, e, f] of MOTES) {
        const u = (a + t * (.006 + .012 * e) + p * .5) % 1, s = u * 4.6, k = .35 + .25 * u, m = pj(CLEFT[0] - LD[0] * s + b * k * 1.6 + Math.sin(t * .5 + e * 30) * .05, CLEFT[1] - LD[1] * s + d * 2.6 * (1 - .45 * u) + Math.cos(t * .4 + f * 30) * .05, CLEFT[2] - LD[2] * s + b * .5);
        const r = (1 + 2.4 * f * f) * dpr * (1 + u); c.globalAlpha = ma * (.25 + .6 * Math.sin(t * 1.1 + e * 40) ** 2) * Math.sin(Math.PI * u); c.drawImage(st.mote, m[0] - r, m[1] - r, r * 2, r * 2);
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    still(1 + .17 * push, st.near.layers, lit * .55, dK * .6);

    // the frame: the dark closing in, a deeper corner behind the words, a fine grain
    c.setTransform(1, 0, 0, 1, 0, 0);
    gr = c.createRadialGradient(W * (tall ? .5 : .38), H * (tall ? .74 : .56), Math.min(W, H) * .35, W * .5, H * .5, Math.max(W, H) * .8);
    gr.addColorStop(0, 'rgba(2,3,6,0)'); gr.addColorStop(1, 'rgba(2,3,6,.62)'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (tall) { gr = c.createLinearGradient(0, 0, 0, H * .5); gr.addColorStop(0, 'rgba(5,5,8,.8)'); gr.addColorStop(.6, 'rgba(5,5,8,.5)'); gr.addColorStop(1, 'rgba(5,5,8,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H * .5); }
    else { gr = c.createLinearGradient(W, 0, W * .5, 0); gr.addColorStop(0, `rgba(5,5,8,${.35 + .2 * lit})`); gr.addColorStop(1, 'rgba(5,5,8,0)'); c.fillStyle = gr; c.fillRect(W * .5, 0, W * .5, H); }
    st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = .09; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
};
})();
