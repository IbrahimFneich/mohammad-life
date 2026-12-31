// الغلاف: جبل النور ليلاً. Mount Nur under a low moon that stands out of the frame to the left; behind it the valley of
// Mecca with its lamps and the ranges in haze; high on the flank the cave, a gap under fallen granite, with the
// Prophet ﷺ seated in its mouth (Holy.draw: veiled, gold disc). A column of light comes down onto the cave (the
// revelation, a metaphor; the Prophet himself is never a light) and lights the rock it touches. Scrolling pushes the
// camera from the whole mountain to the cave. Everything follows from p; t only stirs lamps, stars, dust and cloth.
// At rest the three painted backgrounds of the hero lie over this canvas (see init); the first scroll uncovers it.
//
// The rock is a relief: for every pixel of a plate, how far the granite stands out toward the viewer, in metres
// (x right, y up from the foot, d out). Blocks, slabs and boulders are laid into that depth, then it is lit: the
// moon with cast shadows, the sky, the lamps' warmth from below, and on a second plate the light of the cave and the
// column. Three nested plates (the mountain, the upper flank, the cave) share one function, so they lie exactly on
// each other while the camera goes in. All of that casting (quarry, below) runs in a Worker, coarse, then middle, then
// fine; where no Worker can be made, or it stays silent, it runs here in slices of about 4 ms. No frame waits for it:
// until the first cast lands the night stands over a plain dark mountain.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const sprite = (stops, n = 128) => {
    const c = mk(n, n), g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => q.addColorStop(o, col)); g.fillStyle = q; g.fillRect(0, 0, n, n);
    return c;
  };
  // All that casts the rock and the land, in one function that leans on nothing outside its arguments: its own text is
  // the Worker's code
  function quarry(TAU, c01, mix, smooth, terrainRaster) {
  const PEAK = 42, CX = 3.1, CY = 32.4, ZC = 4.7; // the summit; the floor of the cave mouth and how far it stands out
  const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
  const track = (K, p) => { // smooth through the keys, never past them
    if (p <= K[0][0]) return K[0][1];
    for (let i = 1; i < K.length; i++) if (p <= K[i][0]) {
      const [a, u] = K[i - 1], [b, v] = K[i], sl = (j) => (j < 1 || j > K.length - 2 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]));
      const k = (p - a) / (b - a), d = b - a, k2 = k * k, k3 = k2 * k;
      return (2 * k3 - 3 * k2 + 1) * u + (k3 - 2 * k2 + k) * d * sl(i - 1) + (3 * k2 - 2 * k3) * v + (k3 - k2) * d * sl(i);
    }
    return K[K.length - 1][1];
  };
  // core.js's rng is a plain LCG: points placed with it fall on a lattice, so stars and rock get this one
  const gen = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };

  // ---------- noise ----------
  const R0 = gen(610), PM = new Uint8Array(512), TB = new Float32Array(256 * 7);
  { const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = R0() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) PM[i] = a[i & 255]; }
  for (let i = 0; i < 256; i++) { const a = (R0() - .5) * 1.3; TB.set([R0() - .5, R0() - .5, Math.cos(a), Math.sin(a), (R0() - .5) * 1.1, (R0() - .5) * .9, R0()], i * 7); }
  const vn = (x, y) => { // value noise, 0..1
    const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = PM[ix & 255], b = PM[ix + 1 & 255], j = iy & 255, a0 = PM[a + j], b0 = PM[b + j], a1 = PM[a + j + 1], b1 = PM[b + j + 1];
    return (a0 + (b0 - a0) * u + (a1 - a0 + (b1 - a1 - b0 + a0) * u) * v) / 255;
  };
  const ridge = (x, y) => 1 - Math.abs(2 * vn(x, y) - 1);
  // a heap of angular blocks: every cell holds one block, a tilted flat face with bevelled sides, and the block that
  // stands out furthest is the one seen. PID is a number of that block's own, for its colour.
  let PID = 0;
  function blocks(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y); let best = -9;
    for (let j = iy - 1; j <= iy + 1; j++) for (let i = ix - 1; i <= ix + 1; i++) {
      const h = PM[PM[i & 255] + (j & 255)] * 7, dx = x - i - .5 - TB[h] * .8, dy = y - j - .5 - TB[h + 1] * .8;
      const u = Math.abs(dx * TB[h + 2] + dy * TB[h + 3]), w = Math.abs(dy * TB[h + 2] - dx * TB[h + 3]), s = (u + w) * .74;
      let m = u > w ? u : w; if (s > m) m = s; m -= .3;
      const v = TB[h + 6] * .6 + TB[h + 4] * dx + TB[h + 5] * dy - (m > 0 ? m * m * 3.4 : 0);
      if (v > best) { best = v; PID = TB[h + 6]; }
    }
    return best;
  }

  // ---------- the boulders fallen round the mouth: [x, y, d, r, stretch x, stretch y, turn°, seed], from (CX, CY, ZC) ----------
  const HEAP = [
    [-2, 4.75, -1.3, 2.5, 1.3, .8, 11, 3], [2.5, 4.1, -1.6, 1.5, 1.05, .9, -16, 5], [1.5, 3.05, .1, .62, 1.2, .85, 9, 35], // what lies on the roof
    [-3.15, 1, .1, 2, .72, 1.12, 17, 11], [3.05, .8, 0, 1.75, .78, 1.05, -13, 13], // the two it leans on
    [.1, 2.3, .3, 1.75, 1.8, .42, -8, 15], // the roof, one long slab lying across them
    [4.75, -.55, -.5, 1.3, 1, .85, 10, 19], [-5.2, -.7, -.1, 1.5, 1.2, .8, -9, 17],
    [-2.3, -.5, 1.6, .5, 1.3, .75, 14, 21], [2.35, -.62, 1.5, .62, 1.2, .8, -9, 23], [1.45, -.98, 1.75, .3, 1.4, .8, 6, 25], [-1.35, -.86, 1.8, .24, 1.3, .8, -12, 37],
    [-.75, -1.36, 1.4, 1.2, 1.7, .6, -5, 27], [2.2, -2.1, 1, 1.3, 1.3, .75, 9, 29], [-3.5, -2.3, 1, 1.45, 1.15, .8, 7, 31],
  ];
  const planesOf = (seed) => { // the planes that cut one boulder: a face, five oblique cuts, seven steep sides
    const r = gen(seed * 977), P = [];
    P.push([(r() - .5) * .3, (r() - .3) * .35, 1, .62 + r() * .12]);
    for (let i = 0; i < 5; i++) { const a = (i + r() * .7) / 5 * TAU, z = .5 + r() * .25, q = Math.sqrt(1 - z * z); P.push([Math.cos(a) * q, Math.sin(a) * q, z, .8 + r() * .13]); }
    for (let i = 0; i < 7; i++) { const a = (i + r() * .6) / 7 * TAU; P.push([Math.cos(a), Math.sin(a), .13, .84 + r() * .16]); }
    return P;
  };
  const MOON = (() => { const v = [-.7, .5, .56], l = Math.hypot(...v); return v.map((a) => a / l); })();

  // ---------- one plate of relief, painted in slices. o: { x0, y1 (top left, metres), k (px per metre), w, h, fine, feather, fore } ----------
  function* relief(o) {
    const { w, h, k, x0, y1, fine } = o, n = w * h, D = new Float32Array(n), A = new Float32Array(n), M = new Float32Array(n), F = new Float32Array(n), I = new Uint8Array(n);
    for (let j = 0; j < h; j++) {
      const y = y1 - (j + .5) / k;
      for (let i = 0; i < w; i++) {
        const x = x0 + (i + .5) / k, q = j * w + i;
        const wx = x + 1.5 * (vn(x * .21 + 40, y * .21) - .5), wy = y + 1.5 * (vn(x * .21, y * .21 + 70) - .5), pm = vn(x * .16 + 9, y * .13 + 31);
        const b1 = blocks((wx * .94 + wy * .34) / 7.6, (wy * .94 - wx * .34) / 5.4 + 3), id1 = PID;
        const b2 = blocks((wx * .97 + wy * .24) / 2.9 + 17, (wy * .97 - wx * .24) / 2.1), id2 = PID;
        const b3 = blocks((wx * .9 - wy * .43) / 1.05, (wy * .9 + wx * .43) / .8 + 50), id3 = PID;
        const f0 = k > 6 ? .1 * blocks(x / .36 + 80, y / .3) : 0; let fd = f0; // the small stuff
        if (fine) fd += .05 * vn(x * 5, y * 5) + .022 * vn(x * 13, y * 13) + .011 * vn(x * 31, y * 31);
        fd += .012 * vn(x * 47, y * 41);
        let d, e;
        if (o.fore) { // the near ledge: ground that climbs toward the eye
          e = o.top(x) - y + .5 * (b2 - .2) + .2 * b3; d = e * .8 + 1.5 * b1 + .85 * b2 + .3 * b3 + fd;
        } else {
          const tt = Math.max(0, PEAK - y), xc = .9 * Math.sin(tt * .17) - .4, u = x - xc;
          let R = 1.7 * Math.sqrt(Math.min(1, tt / 1.6)) + .37 * tt + .0074 * tt * tt; R *= 1 + .12 * c01(-u / (R + 1));
          R += .9 * (mix(vn(y * .32, 3), vn(y * .32, 8), smooth(c01(u / R * .5 + .5))) - .5) * Math.min(1, tt / 3);
          const cx = x - CX, cy = y - CY, near = 1 - Math.hypot(cx / 6, (cy - .8) / 5);
          e = R - Math.abs(u) + 2.6 * Math.max(0, near) + (1.5 * (b1 - .25) + .95 * (b2 - .2) + .4 * b3) * Math.min(1, tt / 2 + .3) - (tt <= 0 ? 9 : 0);
          const u2 = Math.min(Math.abs(u), R), a = Math.asin(R > .01 ? u2 / R : 0) * Math.sign(u);
          const aw = a + .75 * (vn(x * .1 + 60, y * .1) - .5) + .3 * (vn(x * .33, y * .33 + 20) - .5), gl = vn(aw * 3.1 + 5, y * .045 + 2) * .6 + vn(aw * 7.3 + 11, y * .09) * .4; // spurs and gullies down from the summit
          d = .85 * Math.sqrt(Math.max(0, R * R - u2 * u2)) + Math.min(R * .75, 9) * smooth(c01(tt / 13)) * (gl - .5) + (.7 + pm * 1.2) * 1.9 * b1 + (.45 + 1.1 * pm) * 1.05 * b2 + (.2 + 1.3 * (1 - pm)) * .3 * b3 + fd;
          // the shelf of the cave: the flank is levelled, the gap is hollowed out and its floor runs out as a ledge
          if (near > 0) {
            d = mix(d, ZC - .7 - .026 * cx * cx + 1.7 * smooth(c01(-.15 - cy)) + .35 * b2 + .22 * b3 + fd, smooth(Math.min(1, near * 1.7)));
            if (cy > -1.6 && Math.abs(cx) < 4) { // the floor breaks off along an uneven edge
              const m = 1 - Math.pow(Math.abs(cx) / 3, 2.4) - Math.pow(Math.max(0, cy) / 2.5, 2.4);
              const ex = Math.max(0, Math.abs(cx) - 2 - .7 * vn(cy * 1.3 + 4, 9)) * 2 + Math.max(0, -cy - .22 - .5 * vn(cx * .9 + 20, 6) - .16 * vn(cx * 3.1, 2)) * 7;
              const fl = ZC + (.1 - cy) * 3.4 + .5 * (vn(cx * .8 + 30, cy * 2) - .5) + .14 * b3 + fd * .7 - ex * 1.3;
              if (m > 0) { const bk = ZC - .4 - 3.1 * Math.sqrt(m) + .8 * b3 + .7 * b2 + fd; d = Math.max(bk, fl); I[q] = bk > fl ? 2 : 1; } else if (cy < .3) d = Math.max(d, fl);
            }
          }
        }
        D[q] = d; F[q] = fd - f0 * .78 + .16 * vn(wx * .9 + 11, wy * .9) + .09 * ridge(wx * 1.7, wy * 1.3 + 5) + .06 * vn(x * 3.1, y * 3.1 + 8); A[q] = c01(e * k * .8 + .5);
        M[q] = (.8 + .22 * id1 + .2 * id2 + .12 * id3) * (.82 + .36 * vn(x * .5 + 3, y * .23)) * (1 - .3 * smooth(c01(vn(wx * 1.5, y * .16 + 90) * 3 - 1.9)));
      }
      yield;
    }
    for (const [bx, by, bd, r, sx, sy, deg, seed] of o.fore ? o.heap : HEAP) { // the boulders, nearer than the rock behind them
      const X = (o.fore ? 0 : CX) + bx, Y = (o.fore ? 0 : CY) + by, Z = (o.fore ? 0 : ZC) + bd, P = planesOf(seed), ca = Math.cos(deg / 57.3), sa = Math.sin(deg / 57.3), rad = r * Math.max(sx, sy) * 1.15, al = .8 + (seed * .37 % 1) * .35;
      const i0 = Math.max(0, Math.floor((X - rad - x0) * k)), i1 = Math.min(w, Math.ceil((X + rad - x0) * k)), j0 = Math.max(0, Math.floor((y1 - Y - rad) * k)), j1 = Math.min(h, Math.ceil((y1 - Y + rad) * k)), soft = .1;
      for (let j = j0; j < j1; j++) {
        if (j % 3 === 0) yield;
        const y = y1 - (j + .5) / k - Y;
        for (let i = i0; i < i1; i++) {
          const x = x0 + (i + .5) / k - X, u = (x * ca + y * sa) / (r * sx) + .3 * (vn(x / r * 1.3 + seed, y / r * 1.3) - .5) + .08 * (vn(x / r * 4 + seed, y / r * 4) - .5), v = (y * ca - x * sa) / (r * sy) + .3 * (vn(x / r * 1.3, y / r * 1.3 + seed) - .5) + .08 * (vn(x / r * 4, y / r * 4 + seed) - .5);
          let s = 9;
          for (let m = 0; m < P.length; m++) { const p = P[m], z = (p[3] - p[0] * u - p[1] * v) / p[2], g = soft - Math.abs(s - z); s = (z < s ? z : s) - (g > 0 ? g * g / (4 * soft) : 0); if (s < -.9) break; }
          if (s < -.9) continue;
          const q = j * w + i, z = Z + s * r + F[q];
          if (z > D[q] || A[q] < .5) { D[q] = Math.max(z, A[q] < .5 ? -1e9 : D[q]); I[q] = 0; A[q] = Math.max(A[q], c01((s + .9) * .13 * r * k + .3)); M[q] = al * (.86 + .3 * vn(x * 1.1 + seed, y * 1.1)); }
        }
      }
      yield;
    }
    for (let q = 0; q < n; q++) if (A[q] <= 0) D[q] = -40;
    yield;
    const box = function* (rad) { // the mean depth around each pixel, for the dark of the hollows
      const r = Math.max(1, Math.round(rad)), a = new Float32Array(n), b = new Float32Array(n), c = 1 / (2 * r + 1), f = (q) => Math.max(D[q], -6);
      for (let j = 0; j < h; j++) { let s = 0; const o0 = j * w; for (let i = -r; i <= r; i++) s += f(o0 + Math.min(w - 1, Math.max(0, i))); for (let i = 0; i < w; i++) { a[o0 + i] = s * c; s += f(o0 + Math.min(w - 1, i + r + 1)) - f(o0 + Math.max(0, i - r)); } if (j % 16 === 15) yield; }
      const s = new Float32Array(w); for (let j = -r; j <= r; j++) { const o0 = Math.min(h - 1, Math.max(0, j)) * w; for (let i = 0; i < w; i++) s[i] += a[o0 + i]; }
      for (let j = 0; j < h; j++) { const o0 = j * w, oa = Math.min(h - 1, j + r + 1) * w, ob = Math.max(0, j - r) * w; for (let i = 0; i < w; i++) { b[o0 + i] = s[i] * c; s[i] += a[oa + i] - a[ob + i]; } if (j % 16 === 15) yield; }
      return b;
    };
    const ra = Math.max(3, k * .16), rb = Math.max(9, k * .75), B1 = yield* box(ra), B2 = yield* box(rb), a1 = k / ra * .62, a2 = k / rb * .5;
    // ---- the light ----
    const im = new ImageData(w, h), px = im.data;
    const li = o.fore ? null : new ImageData(w, h), lp = li && li.data;
    const ST = []; { const lx = Math.hypot(MOON[0], MOON[1]); for (let s = Math.max(1.5 / k, .05); s < (o.fore ? 5 : fine ? 7 : 13); s *= fine ? 1.22 : 1.3) ST.push([MOON[0] / lx * s * k, -MOON[1] / lx * s * k, s * MOON[2] / lx, 1 / (.05 + .16 * s)]); }
    const rn = gen(99), GX = CX, GY = CY + .95, GZ = ZC + 1.5; // the light in the mouth stands just before him
    for (let j = 0; j < h; j++) {
      const y = y1 - (j + .5) / k;
      for (let i = 0; i < w; i++) {
        const q = j * w + i; if (A[q] <= 0) continue;
        const x = x0 + (i + .5) / k, d = D[q];
        const l = i > 0 && A[q - 1] > 0 ? q - 1 : q, r = i < w - 1 && A[q + 1] > 0 ? q + 1 : q, u = j > 0 && A[q - w] > 0 ? q - w : q, b = j < h - 1 && A[q + w] > 0 ? q + w : q;
        let nx = r > l ? (D[l] - D[r]) * k / (r - l) : 0, ny = b > u ? (D[b] - D[u]) * k / ((b - u) / w) : 0; const nl = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= nl; ny *= nl; const nz = nl;
        const ao = 1 / (1 + Math.max(0, (B1[q] - d) * a1)) / (1 + Math.max(0, (B2[q] - d) * a2)), cur = c01((d - B1[q]) * a1 * .7);
        let sh = 1; const jt = fine ? .91 + .18 * rn() : .87 + .26 * rn();
        for (let s = 0; s < ST.length; s++) { const S0 = ST[s], ii = i + Math.round(S0[0] * jt), jj = j + Math.round(S0[1] * jt); if (ii < 0 || jj < 0 || ii >= w) break; const z = 1 - (D[jj * w + ii] - d - S0[2] * jt) * S0[3]; if (z < sh) { sh = z; if (sh <= 0) { sh = 0; break; } } }
        const md = Math.max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2]) * sh * (I[q] === 2 ? .2 : I[q] ? .25 : 1), sk = (.62 + .38 * ny) * ao * (I[q] ? .4 : 1);
        const low = o.fore ? .2 : c01(1 - y / 34), wf = Math.max(0, .3 - .55 * ny + .5 * nx) * ao * (.25 + .75 * low) * (I[q] ? .2 : 1);
        const m = M[q] * (o.fore ? .45 : 1) * (.92 + .5 * cur), al = [m * .6, m * .585, m * .56];
        let cr = al[0] * (.055 * sk + .7 * md + .15 * wf), cg = al[1] * (.085 * sk + .87 * md + .085 * wf), cb = al[2] * (.13 * sk + 1.1 * md + .04 * wf);
        const hz = o.fore ? 0 : .5 * smooth(c01(1 - y / 17)), dt = rn() - .5, z4 = q * 4;
        px[z4] = mix(tone(cr), 20, hz) + dt; px[z4 + 1] = mix(tone(cg), 32, hz) + dt; px[z4 + 2] = mix(tone(cb), 46, hz) + dt;
        let av = A[q];
        if (o.feather) { const f = Math.min(i, w - 1 - i, j, h - 1 - j) / o.feather; if (f < 1) av *= smooth(f); }
        px[z4 + 3] = av * 255;
        if (lp) { // the cave's own light and the column: a lamp in the mouth with its hard shadows, and light from straight above
          const vx = GX - x, vy = GY - y, vz = GZ - d, r2 = vx * vx + vy * vy + vz * vz, ds = Math.sqrt(r2), fo = 1 / (1 + r2 / 3.2);
          let pt = 0, bm = 0;
          if (fo > .008) {
            pt = Math.max(0, (nx * vx + ny * vy + nz * vz) / ds * .88 + .12) * fo;
            if (pt > .004) { let s1 = 1; for (let s = 1; s < 11; s++) { const f = (s - .5 + rn()) / 12 * ((s + .2) / 12), ii = i + Math.round(vx * k * f), jj = j - Math.round(vy * k * f); if (ii < 0 || jj < 0 || ii >= w || jj >= h) break; const z = 1 - (D[jj * w + ii] - d - vz * f - .03) * (2.2 / (.12 + ds * f)); if (z < s1) s1 = z; if (s1 <= 0) { s1 = 0; break; } } pt *= .12 + .88 * s1; }
          }
          const off = (x - CX) / 1.75, up = Math.max(0, ny * .86 + nz * .32);
          if (off * off < 7) bm = Math.exp(-off * off) * up * up * smooth(c01((y - CY + 2.6) / 1.8)) * (.35 + .65 * ao) * (I[q] ? 1 - smooth(c01((y - CY - .1) / .8)) : 1);
          const s0 = (1.5 * pt + .42 * bm) * (.55 + .45 * ao), a = av * 255;
          lp[z4] = tone(al[0] * 1.35 * s0 * 1.5) + dt; lp[z4 + 1] = tone(al[1] * .93 * s0 * 1.5) + dt; lp[z4 + 2] = tone(al[2] * .48 * s0 * 1.5) + dt; lp[z4 + 3] = a;
        }
      }
      yield;
    }
    return { x0, y1, k, w, h, im: li ? [im, li] : [im] };
  }

  // ---------- the far land: Mecca's valley between its hills, from the height of the mountain (metres; z away) ----------
  const VX = (z) => 300 + z * .16 + 260 * Math.sin(z * .0011 + .4);
  const EYE = 560;
  const land = (x, z) => {
    const off = Math.abs(x - VX(z)), side = smooth(c01((off - 330) / 1300)), a = z * .0011, b = x * .0011;
    const f = ridge(b + 3, a + 1) ** 2 * .6 + ridge(b * 2.3 + 7, a * 2.1 + 5) ** 2 * .34 + ridge(b * 5.1, a * 4.7 + 9) ** 2 * .19 + ridge(b * 11, a * 10) * .08;
    return side * f * (330 + 250 * smooth(c01((z - 4200) / 5000))) + 90 * smooth(c01((z - 6500) / 2500)) * ridge(b * 1.9 + 1, 3) ** 2 * 1.5 + 5 * vn(x * .01, z * .01);
  };
  function* farLand(W, H, tall) { // the land as pixels, its skyline, and where the houses stand, in the plate's own pixels
    const F = tall ? H * .82 : W * .84, hy = H * .2, NS = 150, NK = 260;
    const TX = new Float32Array(NS * (NK + 1)), TY = new Float32Array(NS * (NK + 1)), TC = new Float32Array(NS * (NK / 2 + 1) * 3);
    const fog = [34, 53, 72], cx = W * (tall ? .4 : .5), M = [-.62, .5, -.3], ml = Math.hypot(...M);
    for (let i = 0; i < NS; i++) {
      const z = 620 * (15000 / 620) ** (1 - i / (NS - 1)), fa = Math.min(.95, 1 - Math.exp(-Math.max(0, z - 700) / 5000));
      for (let j = 0; j <= NK; j++) {
        const sx = -W * .02 + j * W * 1.04 / NK, x = (sx - cx) * z / F, y = land(x, z), q = i * (NK + 1) + j;
        TX[q] = sx; TY[q] = hy + (EYE - y) * F / z;
        if (j % 2) continue;
        const e = 14 + z * .006, gx = (land(x + e, z) - land(x - e, z)) / (2 * e), gz = (land(x, z + e) - land(x, z - e)) / (2 * e), l = Math.hypot(gx, 1, gz);
        const md = 1.7 * Math.max(0, (-gx * M[0] + M[1] - gz * M[2]) / l / ml) ** 2.4, town = Math.exp(-(((x - VX(z)) / 420) ** 2)) * Math.exp(-(((z - 2700) / 1100) ** 2)), v = (.8 + .4 * vn(x * .012, z * .012)) * (1 - .55 * town), n = (i * (NK / 2 + 1) + j / 2) * 3;
        TC[n] = mix((16 + 92 * md) * v + 15 * town, fog[0], fa); TC[n + 1] = mix((24 + 118 * md) * v + 9 * town, fog[1], fa); TC[n + 2] = mix((36 + 148 * md) * v + 4 * town, fog[2], fa);
      }
      yield;
    }
    // the kit's own land painter, handed its buffers so that it needs no page: it fills im, and top is the skyline
    const u = Math.min(.6, Math.sqrt(32e4 / (W * H))), w = Math.ceil(W * u), h = Math.ceil(H * u), im = new ImageData(w, h), top = new Float32Array(w);
    terrainRaster({ terr: { cv: { width: w, height: h }, g: { putImageData() {} }, img: im, px: new Uint32Array(im.data.buffer), top, py: new Float32Array(w), pc: new Float32Array(w * 3) } }, { drawImage() {} }, W, H, NS, NK, 2, TX, TY, TC);
    yield;
    const r = gen(77), hs = [];
    const g3 = () => r() + r() + r() - 1.5, Q = Array.from({ length: 17 }, () => { const z = 2500 + g3() * 1300; return [VX(z) + g3() * 420, z, 60 + r() * 90]; }); // its quarters
    Q.forEach(([qx, qz, sp]) => { for (let i = 0; i < sp * .75; i++) { const x = qx + g3() * sp * 1.3, z = qz + g3() * sp * 2.4; if (z > 1100 && land(x, z) < 70) hs.push([x, z, r(), r(), r()]); } });
    hs.sort((a, b) => b[1] - a[1]).forEach((o) => o.push(land(o[0], o[1])));
    return { W, H, F, cx, hy, fog, u, top, hs, town: VX(2500), im: [im] };
  }

  function* shaftSprite() { // the column: one soft sheet of light, bell-shaped across, gathering as it comes down, no edges
    const w = 128, h = 256, im = new ImageData(w, h), r = gen(5);
    for (let j = 0; j < h; j++) { yield; for (let i = 0; i < w; i++) {
      const y = (j + .5) / h, x = ((i + .5) / w * 2 - 1) / mix(.42, .95, y ** 1.3), core = Math.exp(-x * x * 26), body = Math.exp(-x * x * 5.5) * c01((1 - Math.abs(x)) * 5);
      const a = (body * .62 + core * .38) * mix(.42, 1, y ** 1.2) * (1 - .62 * smooth(c01((y - .6) / .16))) * (1 - smooth(c01((y - .8) / .2))), q = (j * w + i) * 4;
      im.data[q] = 255; im.data[q + 1] = 232 - 10 * (1 - core); im.data[q + 2] = 184 - 34 * (1 - core); im.data[q + 3] = a * 255 + r() - .5;
    } }
    return { w, h, im: [im] };
  }

  // ---------- the camera: e is how far the push has gone (0 the whole mountain, 1 the cave) ----------
  const PUSH = [[-.05, 0], [.06, .01], [.2, .07], [.3, .2], [.42, .62], [.54, .9], [.7, .965], [1.05, 1]];
  const view = (p, W, H, tall) => {
    const e = track(PUSH, p), s0 = tall ? Math.min(H * .0132, W * .0285) : Math.min(H * .0182, W * .0125), s1 = tall ? Math.min(W * .235, H * .112) : Math.min(H * .15, W * .096), s = s0 * (s1 / s0) ** e;
    const x0 = tall ? W * .5 : W * .335, y0 = tall ? H * .535 + (PEAK - CY) * s0 : H * .125 + (PEAK - CY) * s0;
    return { e, s, ax: mix(x0, tall ? W * .5 : W * .33, e), ay: mix(y0, tall ? H * .775 : H * .7, smooth(e)) };
  };

  // ---------- the plates of one size of canvas; f: how fine (1 the finished ones) ----------
  function plan(W, H, tall, dpr, f) {
    const J = {}, q = Math.min(dpr, 1.35), v0 = view(0, W, H, tall), v1 = view(1.05, W, H, tall);
    const job = (name, o, budget) => { // o: the rectangle in metres
      const k = Math.min(o.k, Math.sqrt(budget / ((o.x1 - o.x0) * (o.y1 - o.y0)))) * f, w = Math.round((o.x1 - o.x0) * k), h = Math.round((o.y1 - o.y0) * k);
      J[name] = { ...o, k, w, h, feather: o.soft ? Math.min(w, h) * .14 : 0 };
    };
    const rect = (v, m) => ({ x0: CX - v.ax / v.s - m, x1: CX + (W - v.ax) / v.s + m, y0: CY - (H - v.ay) / v.s - m, y1: CY + v.ay / v.s + m });
    const a = rect(v0, 1); a.y1 = Math.min(a.y1, PEAK + 2); a.x0 = Math.max(a.x0, -40); a.x1 = Math.min(a.x1, 40);
    const z = rect(v1, .7), hw = (z.x1 - z.x0) * 1.35, hh = (z.y1 - z.y0) * 1.35, mx = CX + (tall ? 0 : 1), my = CY + (tall ? 1.5 : .8);
    job('A', { ...a, k: v0.s * 1.5 * q }, 8.5e5);
    const fk = Math.min(W, H) / (tall ? 7 : 13), fw = W * 1.2 / fk;
    const heap = [[.09, .9, 1.7, 1.5, 1.35, .75, -8, 41], [.2, .25, 2.2, .8, 1.4, .7, 10, 43], [.9, .55, 1.6, 1.35, 1.5, .7, 7, 45], [.79, .05, 2.2, .6, 1.3, .8, -12, 47], [.5, -.3, 2.2, .45, 1.5, .7, 5, 49], [.36, -.2, 2, .3, 1.2, .8, -5, 51]].map(([x, ...v]) => [x * fw, ...v]);
    job('F', { x0: 0, x1: fw, y0: -1.6, y1: 3.4, k: fk * q, fore: 1, heap, top: (x) => { const u = x / fw; return .1 + 1.1 * (1 - smooth(c01(u / .4))) + .7 * smooth(c01((u - .72) / .28)) + .9 * (vn(x * .4, 4) - .5); } }, 4.5e5);
    job('B', { x0: mx - hw / 2 * (tall ? 1.3 : 1.05), x1: mx + hw / 2 * (tall ? 1.3 : 1.05), y0: my - hh / 2, y1: Math.min(PEAK + 1.5, my + hh / 2), k: v1.s * .5 * q, soft: 1, fine: 0 }, 8e5);
    job('C', { ...z, k: v1.s * q, soft: 1, fine: 1 }, 1.05e6);
    return J;
  }
  function* cast(name, W, H, tall, dpr, f) {
    if (name === 'S') return yield* shaftSprite();
    if (name === 'L') { const q = Math.min(dpr, 1.35, 1.2); return yield* farLand(W * 1.1 * q, H * .95 * q, tall); }
    return yield* relief(plan(W, H, tall, dpr, f)[name]);
  }
  const flank = (tt) => 1.7 * Math.sqrt(Math.min(1, tt / 1.6)) + .37 * tt + .0074 * tt * tt; // the bare cone under the rock
  return { PEAK, CX, CY, EYE, gen, view, cast, flank };
  }
  const { PEAK, CX, CY, EYE, gen, view, cast, flank } = quarry(TAU, c01, mix, smooth, terrainRaster);
  const SOFT = sprite([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.4)'], [.55, 'rgba(255,255,255,.08)'], [1, 'rgba(255,255,255,0)']]);

  function* farPaint({ W, H, F, cx, hy, fog, u, top, hs, town, im: [im] }) { // the land onto its plate, then the town: the lamps are lit in every frame
    const cv = mk(W, H), c = cv.getContext('2d'), raw = mk(im.width, im.height), n = im.width;
    raw.getContext('2d').putImageData(im, 0, 0); yield;
    c.drawImage(raw, 0, 0, W, H); yield;
    c.save(); c.beginPath(); c.moveTo(0, H); // the grain lies on the land only, as terrainRaster lays it
    for (let i = 0; i < n; i += 2) c.lineTo(i / u, Math.min(H, top[i] / u));
    c.lineTo(W, Math.min(H, top[n - 1] / u)); c.lineTo(W, H); c.closePath(); c.clip();
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = .1; c.fillStyle = c.createPattern(grainTile(), 'repeat'); c.fillRect(0, 0, W, H); c.restore();
    yield;
    { const z = 2500, X = cx + town * F / z, Y = hy + EYE * F / z, R = 950 * F / z; c.save(); c.translate(X, Y); c.scale(1, .3); const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(255,170,92,.16)'); g.addColorStop(1, 'rgba(255,150,70,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); } // the lamps' warmth over the town
    const lamps = [];
    for (const [x, z, a, b, d, y0] of hs) { // the houses, small and flat-roofed, one in three with a lamp
      const s = F / z, X = cx + x * s, w = (6 + a * 7) * s, h = (3 + b * 3) * s, Y = hy + (EYE - y0) * s, k = Math.min(.8, 1 - Math.exp(-(z - 700) / 4300));
      c.fillStyle = rgb(mixc([24, 29, 37], fog, k)); c.fillRect(X, Y - h, w, h);
      c.fillStyle = rgb(mixc([36, 44, 55], fog, k)); c.fillRect(X, Y - h, w * .3, h); // the wall the moon finds
      c.fillStyle = rgb(mixc([50, 60, 74], fog, k)); c.fillRect(X, Y - h - Math.max(.6, w * .16), w, Math.max(.7, w * .17));
      if (d < .3) lamps.push([X + w * .62, Y - h * .5, Math.max(.8, 2.1 * s) * (.8 + a * .5), .45 + .55 * b, d * 200]);
      yield;
    }
    return { cv, lamps };
  }

  function* skyPlate(W, H, u, cv, live, soft) { // the night, its stars and the river of them, and the glow of the moon beyond the left edge
    const c = cv.getContext('2d'), r = gen(2027);
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#03070f'); g.addColorStop(.3, '#071220'); g.addColorStop(.55, '#0f2030'); g.addColorStop(.72, '#1b3042'); g.addColorStop(1, '#1f3547');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(-W * .06, H * .42, 0, -W * .06, H * .42, Math.max(W, H) * .62);
    g.addColorStop(0, 'rgba(150,182,214,.36)'); g.addColorStop(.3, 'rgba(110,146,184,.15)'); g.addColorStop(1, 'rgba(90,130,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    yield;
    const band = (s) => [W * (.12 + s * .8), H * (.66 - s * .78)], L = Math.max(W, H);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 150; i++) { const s = r() * 1.1 - .05, [x, y] = band(s), o = (r() + r() + r() - 1.5) * L * .1, q = L * (.035 + r() * .07); c.globalAlpha = .013 + .02 * r(); c.drawImage(soft, x + o * .7 - q, y + o * .7 - q, q * 2, q * 2); if (i % 5 === 4) yield; }
    const cols = ['#f6eedc', '#e6ecf6', '#ffe6c2'];
    for (let i = 0; i < 3400; i++) {
      if (i % 40 === 39) yield;
      let x = r() * W, y = r() * H * .86;
      if (i % 5 < 2) { const s = r() * 1.1 - .05, b = band(s), o = (r() + r() + r() - 1.5) * L * .15; x = b[0] + o * .7; y = b[1] + o * .7; }
      const m = r() ** 18, z = (.6 + 1.5 * m) * u, a = (.12 + .5 * r() ** 3 + .38 * m) * c01(1.35 - y / H * 1.7);
      if (a < .03 || x < 0 || x > W || y < 0) continue;
      c.globalAlpha = a; c.fillStyle = cols[i % 3];
      if (m > .3) { c.beginPath(); c.arc(x, y, z * .62, 0, TAU); c.fill(); c.globalAlpha = a * .3; c.drawImage(soft, x - z * 4, y - z * 4, z * 8, z * 8); live.push([x / W, y / H, z / u, a, r() * 9]); } else c.fillRect(x, y, z, z);
    }
  }

  // ---------- the plates belong to a size, not to an element: kept here, cast again only when the size changes ----------
  let bench = null, kept = null; // the Worker's address; the plates
  const worker = () => {
    bench = bench || URL.createObjectURL(new Blob([`const BAYER = ${JSON.stringify(BAYER)};
const Q = (${quarry})(Math.PI * 2, ${c01}, ${mix}, ${smooth}, ${terrainRaster});
onmessage = ({ data }) => { const g = Q.cast(...data); let s; do s = g.next(); while (!s.done); postMessage(s.value, s.value.im.map((i) => i.data.buffer)); };`], { type: 'text/javascript' }));
    return new Worker(bench);
  };
  function plates(W, H, tall, dpr, el, st, p, t) {
    const key = `${Math.round(W)}x${Math.round(H)}@${dpr}`, now = performance.now();
    const same = kept && (kept.key === key || (kept.W === W && tall && Math.abs(kept.H - H) < 130)); // a phone's address bar comes and goes
    if (kept && !same && t > 0 && kept.next !== key) { kept.next = key; kept.since = now; }
    if (!same && !(kept && t > 0 && now - kept.since < 250)) kept = begin(key, W, H, tall, dpr, t); // a window being dragged: wait until it rests
    kept.n++; Object.assign(kept, { el, st, p, t });
    return kept;
  }
  function begin(key, W, H, tall, dpr, t) {
    const was = kept, K = { key, W, H, n: 0, t, s: { ...was?.s } }, q = Math.min(dpr, 1.35), queue = [];
    was?.stop(); // the old size's job ends; its plates stand in until the new ones land
    let wk = null, timer = 0, watch = 0, live = true;
    const lone = () => K.n < 2 && K.t > 0; // a page that draws one frame and stops: nothing to make room for
    const shown = () => lone() || K.t === 0;
    const pump = () => { // everything done on this thread goes through here, about 4 ms at a time
      timer = 0; const t0 = performance.now(); let s;
      do { s = queue[0].next(); if (s.done) queue.shift(); } while (queue.length && performance.now() - t0 < 4);
      if (queue.length && live) timer = setTimeout(pump, lone() ? 0 : 12);
    };
    const add = (g) => { if (!live) return; queue.push(g); timer = timer || setTimeout(pump, 0); };
    K.stop = () => { live = false; queue.length = 0; clearTimeout(timer); clearTimeout(watch); wk?.terminate(); wk = null; };
    const redraw = () => { if (shown()) { S.hira.frame(K.p, K.t, K.el, K.st); K.n--; } }; // no loop will do it
    const land = (name, P) => { const o = K.s[name]; P.at = shown() ? 0 : performance.now(); if (o && 'LS'.includes(name)) P.at = 0; else if (o && P.at) { o.prev = null; o.at = 0; P.prev = o; } K.s[name] = P; };

    const sky = { cv: mk(W * q, H * q), live: [], soft: SOFT }, paint = skyPlate(W * q, H * q, q, sky.cv, sky.live, SOFT);
    if (!K.s.sky) { paint.next(); K.s.sky = sky; } // the bare night at once, its stars in slices
    add((function* () { yield* paint; K.s.sky = sky; redraw(); })());

    // three passes: coarse, middle, fine; a page of one frame wants only the last
    const todo = [['S'], ['L']];
    const passes = () => { for (const f of lone() ? [1] : [.3, .6, 1]) for (const n of ['A', 'F', 'B', 'C']) todo.push([n, f]); };
    const args = () => [todo[0][0], W, H, tall, dpr, todo[0][1]];
    function* hang(name, v) { // the raw pixels onto canvases, a band at a time
      let P;
      if (name === 'L') P = yield* farPaint(v);
      else {
        const L = [];
        for (const i of v.im) { const cv = mk(i.width, i.height), c = cv.getContext('2d'), b = Math.max(1, Math.ceil(6e4 / i.width)); for (let y = 0; y < i.height; y += b) { c.putImageData(i, 0, 0, 0, y, i.width, b); yield; } L.push(cv); }
        P = { x0: v.x0, y1: v.y1, k: v.k, w: v.w, h: v.h, cv: L[0], lv: L[1] };
      }
      land(name, P); redraw();
    }
    const next = () => {
      if (todo.length === 1 && todo[0][0] === 'L') passes();
      todo.shift();
      if (!todo.length) { wk?.terminate(); wk = null; } else if (wk) { wk.postMessage(args()); if (lone()) watch = setTimeout(here, 300); }
    };
    function* castHere() { while (todo.length) { const [name] = todo[0], v = yield* cast(...args()); yield* hang(name, v); next(); } }
    const here = () => { if (!wk) return; wk.terminate(); wk = null; clearTimeout(watch); add(castHere()); };
    try {
      wk = worker(); wk.onerror = (e) => { e.preventDefault(); here(); };
      wk.onmessage = (e) => { clearTimeout(watch); if (!wk) return; add(hang(todo[0][0], e.data)); next(); };
      // silent for 3 s: the work moves here. A page of one frame does not wait that long: its clock may outrun the Worker
      watch = setTimeout(() => { if (lone()) here(); else watch = setTimeout(here, 2700); }, 300); wk.postMessage(args());
    } catch { wk = null; add(castHere()); }
    return K;
  }

  const P0 = (P) => (P.at ? c01((performance.now() - P.at) / 500) : 1); // how far a plate has faded in since it landed
  const on = (P) => (!P ? 0 : P.prev ? 1 : P0(P));

  S.hira = {
    init(el, st) {
      st.cv = el.querySelector('.cv'); st.ctx = st.cv.getContext('2d');
      st.lamp = sprite([[0, 'rgba(255,222,160,1)'], [.16, 'rgba(255,190,104,.55)'], [.45, 'rgba(255,160,74,.14)'], [1, 'rgba(255,150,60,0)']], 64);
      st.glow = sprite([[0, 'rgba(255,238,200,.9)'], [.2, 'rgba(255,214,146,.38)'], [.5, 'rgba(248,190,110,.1)'], [1, 'rgba(243,190,100,0)']], 256);
      st.mist = sprite([[0, 'rgba(116,146,172,.5)'], [.4, 'rgba(100,130,156,.2)'], [1, 'rgba(90,120,150,0)']], 128);
      st.shade = sprite([[0, 'rgba(4,5,8,.9)'], [.5, 'rgba(4,5,8,.55)'], [1, 'rgba(4,5,8,0)']], 128);
      const r = gen(12); st.motes = Array.from({ length: 60 }, () => [r(), r(), r(), r()]);
      // Hero art: three painted backgrounds (proto/hero-1..3.html: Mount Nur, the road of the Hijra, the Green Dome) in a
      // shuffled order over this night, the next one every 14 s with a 1.6 s crossfade. The first scroll fades them out
      // (data-fx) onto the mountain below; after that the layer is hidden, so their pages stop painting.
      // Reduced motion: none is loaded, and the cover stays the still night it always was.
      const art = st.art = el.querySelector('.hero-art');
      if (!art || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const pages = [1, 2, 3].sort(() => Math.random() - .5);
      let i = 0, cur = null;
      const show = () => {
        const f = document.createElement('iframe');
        f.src = `proto/hero-${pages[i++ % 3]}.html?embed`; f.tabIndex = -1; f.title = 'خلفية الغلاف';
        f.onload = () => { requestAnimationFrame(() => f.classList.add('on')); const old = cur; cur = f; if (old) setTimeout(() => old.remove(), 1700); };
        art.append(f);
      };
      show();
      setInterval(() => { if (!document.hidden && !art.hidden) show(); }, 14000);
    },
    frame(p, t, el, st) {
      if (st.art) st.art.hidden = p > .22;
      const cv = st.cv, c = st.ctx;
      fit(cv);
      const W = cv.clientWidth, H = cv.clientHeight;
      if (W < 2 || H < 2) return;
      const dpr = cv.width / W, tall = W < H * .8, K = plates(W, H, tall, dpr, el, st, p, t).s;
      const { e, s, ax, ay } = view(p, W, H, tall), lift = seg(p, .3, .85), e2 = smooth(e);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ---- the sky ----
      const sk = 1 + .07 * e, sx = (1 - sk) * W * .5, sy = (1 - sk) * H * .2;
      c.drawImage(K.sky.cv, sx, sy, W * sk, H * sk);
      c.globalCompositeOperation = 'lighter';
      K.sky.live.forEach(([x, y, z, a, ph]) => { c.globalAlpha = a * .5 * (.5 + .5 * Math.sin(t * (.7 + ph * .16) + ph * 7)); const q = z * 4.5; c.drawImage(K.sky.soft, sx + x * W * sk - q, sy + y * H * sk - q, q * 2, q * 2); });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ---- the valley of Mecca: as the eye climbs it opens out below ----
      const fk = mix(1, 1.2, e2), fw = W * 1.1 * fk, fh = H * .95 * fk, fx = -W * .05 - (fw - W * 1.1) * .62, fy = H * (tall ? mix(.6, .47, e2) : mix(.555, .4, e2)) - fh * .2, fs = K.L ? fw / K.L.cv.width : 1;
      if (K.L) {
      c.globalAlpha = P0(K.L); c.drawImage(K.L.cv, fx, fy, fw, fh);
      c.globalCompositeOperation = 'lighter';
      K.L.lamps.forEach(([x, y, r, a, ph]) => { const q = r * fs * 3.6 + 1.6, X = fx + x * fs, Y = fy + y * fs; if (X < -q || X > W + q || Y > H + q) return; c.globalAlpha = P0(K.L) * a * (.8 + .2 * Math.sin(t * (1.6 + ph % 3) + ph)); c.drawImage(st.lamp, X - q, Y - q, q * 2, q * 2); });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }

      // ---- the mountain, and on it the light of the cave ----
      const lk = .42 + .06 * Math.sin(t * .5) + .5 * lift;
      const lay = (P, a) => {
        if (!P) return;
        if (P.prev) { if (P0(P) < 1) lay(P.prev, a); else P.prev = null; }
        a *= P0(P);
        if (a <= .003) return;
        const X = ax + (P.x0 - CX) * s, Y = ay - (P.y1 - CY) * s, w = P.w / P.k * s, h = P.h / P.k * s;
        c.globalAlpha = a; c.drawImage(P.cv, X, Y, w, h);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * lk; c.drawImage(P.lv, X, Y, w, h);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      };
      const bB = smooth(seg(p, .2, .32)), bC = smooth(seg(p, .36, .48));
      const near = on(K.C) === 1, ma = on(K.A); // no light and no figure before there is a mountain to hold them
      if (ma < 1) { // the mountain before its first cast: a plain dark mass
        const g = c.createLinearGradient(0, ay - (PEAK - CY) * s, 0, H); g.addColorStop(0, '#2a3644'); g.addColorStop(1, '#141c27');
        c.fillStyle = g; c.beginPath(); const side = (i, d) => { const tt = i * i / 12; c.lineTo(ax + (d * flank(tt) - CX) * s, ay + (tt - PEAK + CY) * s); };
        for (let i = 26; i >= 0; i--) side(i, -1.05); for (let i = 1; i <= 26; i++) side(i, 1); c.closePath(); c.fill();
      }
      if (e < .94 || !near) lay(K.A, 1);
      if (bC < 1 || e < .97 || !near) lay(K.B, bB);
      lay(K.C, bC);

      // ---- the haze that lies about its foot ----
      const hz = 1 - smooth(seg(e, .1, .7));
      if (hz > .01) for (let i = 0; i < 7; i++) { const w = W * (.36 + .1 * (i % 3)) * (tall ? 1.7 : 1), x = W * (i / 6) + Math.sin(t * .05 + i * 2) * W * .02, y = H * (.86 + .035 * Math.sin(i * 2.4)) + e * H * .8; c.globalAlpha = hz * .55; c.drawImage(st.mist, x - w / 2, y - H * .085, w, H * .17); }
      c.globalAlpha = 1;

      // ---- the column of light, down onto the cave ----
      const by = ay + .35 * s, bw = mix(9, 4.6, Math.min(1, e * 1.3)) * s, top = Math.min(0, by - 7 * s), br = .3 + .02 * Math.sin(t * .5) + .26 * lift;
      if (ma > 0) {
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = br * ma; if (K.S) c.drawImage(K.S.cv, ax - bw / 2, top, bw, by - top);
      const gr = 2.5 * s; c.globalAlpha = (.16 + .2 * lift) * ma; c.drawImage(st.glow, ax - gr, ay - .8 * s - gr, gr * 2, gr * 2);
      if (e > .3) { // dust in it
        c.fillStyle = '#ffe9bd';
        st.motes.forEach(([a, b, d, g]) => { const f = (a + t * (.012 + .014 * d)) % 1, y = ay - (4.6 - f * 4.4) * s, x = ax + ((b - .5) * 1.9 + Math.sin(t * .4 + g * 20) * .08) * s, z = .6 + 1.1 * d; c.globalAlpha = ma * seg(e, .3, .8) * (.25 + .6 * lift) * Math.sin(Math.PI * f) * (.3 + .7 * g); c.fillRect(x, y, z, z); });
      }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ---- the Prophet ﷺ, seated in the mouth ----
      const q = 200, m = 1.62 * s / q; // drawn at one size and scaled, so his figure does not change as the camera comes
      c.save(); c.globalAlpha = ma; c.translate(ax, ay - .1 * s);
      c.drawImage(st.shade, -.95 * s, -.2 * s, 1.9 * s, .42 * s);
      c.scale(m, m); Holy.draw(c, { who: 'prophet', pose: 'sit', x: 0, y: 0, h: q, t, amb: .42 }); c.restore();
      }

      // ---- the ledge before the eye: it drops away as the camera rises ----
      if (K.F && e < .6) { const P = K.F, w = W * 1.2 * (1 + e * 1.6), h = w * P.h / P.w; if (P.prev) { if (P0(P) < 1) c.drawImage(P.prev.cv, -(w - W) * .5, H - h * .84 + e * H * 1.1, w, h); else P.prev = null; } c.globalAlpha = P0(P); c.drawImage(P.cv, -(w - W) * .5, H - h * .84 + e * H * 1.1, w, h); c.globalAlpha = 1; }

      // ---- the frame: a calm dark behind the words, darker edges, a fine grain ----
      let g;
      if (tall) { g = c.createLinearGradient(0, 0, 0, H * .62); g.addColorStop(0, 'rgba(3,7,12,.8)'); g.addColorStop(.62, 'rgba(3,7,12,.5)'); g.addColorStop(1, 'rgba(3,7,12,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .62); }
      else { g = c.createRadialGradient(W * .9, H * .36, 0, W * .9, H * .36, W * .46); g.addColorStop(0, 'rgba(3,7,12,.62)'); g.addColorStop(.5, 'rgba(3,7,12,.4)'); g.addColorStop(1, 'rgba(3,7,12,0)'); c.fillStyle = g; c.fillRect(W * .4, 0, W * .6, H); }
      g = c.createRadialGradient(W * .45, H * .55, Math.min(W, H) * .5, W * .45, H * .55, Math.hypot(W, H) * .66);
      g.addColorStop(0, 'rgba(2,4,8,0)'); g.addColorStop(1, 'rgba(2,4,8,.6)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
