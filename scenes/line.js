// الأئمّة الاثنا عشر: twelve small paintings, one behind each Imam's name, dissolving where the name changes.
// The names, the chain and the emblem are built by scenes/main.js; this file is only the picture (it replaces S.line).
// Each place is a small world in metres in front of a level camera (x right, y up, z away), painted once, pixel by
// pixel, into two layers: `back` (sky and far hills) and `front` (land, buildings, trees). The stars move between
// them, the lamps flicker over them, and the front layer grows slowly with the scroll, so the place has depth.
// The painters are generators: the one on screen is finished at once, its neighbours a few milliseconds per frame.
// No figure appears in any of them, and the twelfth has no building.
(() => {
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
  // core.js's rng is a plain LCG whose points fall on a lattice: this one does not
  const gen = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const canvas = (w, h) => { const o = document.createElement('canvas'); o.width = w; o.height = h; return o; };
  const sprite = (stops, n = 128) => { const o = canvas(n, n), g = o.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([k, col]) => q.addColorStop(k, col)); g.fillStyle = q; g.fillRect(0, 0, n, n); return o; };

  // ---- noise ----
  const PM = new Uint8Array(512), GV = new Float32Array(256);
  { const r = gen(77); for (let i = 0; i < 256; i++) { PM[i] = i; GV[i] = r(); } for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0, q = PM[i]; PM[i] = PM[j]; PM[j] = q; } PM.copyWithin(256, 0, 256); }
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const X = xi & 255, X1 = X + 1 & 255, a = PM[yi & 255], b = PM[yi + 1 & 255], p = GV[PM[X + a]], q = GV[PM[X1 + a]], r = GV[PM[X + b]], s = GV[PM[X1 + b]]; return p + (q - p) * u + (r - p + (p - q - r + s) * u) * v; };
  const fbm = (x, y, n) => { let a = .5, s = 0, w = 0; for (let i = 0; i < n; i++) { s += a * vn(x, y); w += a; const q = x * 1.62 - y * 1.18 + 13.7; y = x * 1.18 + y * 1.62 + 7.1; x = q; a *= .5; } return s / w; };
  const hash = (a, b) => GV[PM[(a & 255) + PM[b & 255]]];

  // ---- one painting's world ----
  function world(cfg, W, H, tall, bs) {
    const [x0, hy, f, ch] = tall ? cfg.m : cfg.d, l = Math.hypot(...cfg.L);
    const K = { ...cfg, W, H, tall, X0: x0 * W, hy: Math.round(hy * H), F: f * H, ch, L: cfg.L.map((v) => v / l), pts: [], lamps: [], warm: cfg.warm || [1.5, .86, .36], back: canvas(Math.ceil(W * bs), Math.ceil(H * bs)), front: canvas(W, H) };
    K.b = K.back.getContext('2d'); K.b.scale(bs, bs); K.c = K.front.getContext('2d');
    K.lut = new Float32Array(257 * 3);
    for (let i = 0, j = 0; i <= 256; i++) { const v = i / 256, R = cfg.ramp; while (j < R.length - 2 && v > R[j + 1][0]) j++; const q = mixc(R[j][1], R[j + 1][1], smooth(c01((v - R[j][0]) / (R[j + 1][0] - R[j][0])))); K.lut.set(q, i * 3); }
    K.hor = [K.lut[0], K.lut[1], K.lut[2]].map((v, i) => cfg.haze ? cfg.haze[i] : v);
    K.pj = (x, y, z) => [K.X0 + x * K.F / z, K.hy + (ch - y) * K.F / z, K.F / z];
    K.at = (sx, z) => (sx * W - K.X0) * z / K.F; // the world x that stands at a share of the width, at depth z
    if (cfg.sun) { const s = cfg.sun[tall ? 'm' : 'd']; K.sx = s[0] * W; K.sy = s[1] * H; }
    return K;
  }
  // colour of a surface: sky light, the sun or moon, the lamps near it, then the haze between it and us
  const shade = (K, o, A, nx, ny, nz, X, Y, Z, vis = 1, ao = 1, em = 0) => {
    const d = Math.max(0, nx * K.L[0] + ny * K.L[1] + nz * K.L[2]) * vis, s = (.62 + .38 * ny) * ao; let w = em;
    for (let i = 0; i < K.pts.length; i++) { const q = K.pts[i], a = q[0] - X, b = q[1] - Y, e = q[2] - Z, l2 = a * a + b * b + e * e, l = Math.sqrt(l2) + .001; w += q[3] * Math.max(0, .25 + .75 * (a * nx + b * ny + e * nz) / l) / (1 + l2 / (q[4] || 6)); }
    w *= .4 + .6 * ao;
    const f = (1 - Math.exp(-Math.max(0, Z - (K.fog0 ?? 30)) / K.fog)) * .94;
    for (let i = 0; i < 3; i++) { const v = tone(A[i] * (K.amb[i] * s + K.key[i] * d + K.warm[i] * w)); o[i] = v + (K.hor[i] - v) * f; }
  };
  // fill a rectangle of a layer pixel by pixel; q = canvas pixels per sample; fn writes o = [r, g, b, alpha]
  function* blit(c, x0, y0, x1, y1, q, fn, K) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(K.W, Math.ceil(x1)); y1 = Math.min(K.H, Math.ceil(y1));
    const w = Math.ceil((x1 - x0) / q), h = Math.ceil((y1 - y0) / q); if (w < 1 || h < 1) return;
    const cv = canvas(w, h), g = cv.getContext('2d'), id = g.createImageData(w, h), D = id.data, o = [0, 0, 0, 1];
    for (let j = 0, n = 0; j < h; j++) {
      const y = y0 + (j + .5) * q;
      for (let i = 0; i < w; i++, n += 4) { o[3] = 1; fn(x0 + (i + .5) * q, y, o); if (o[3] <= 0) continue; const dt = BAYER[(j & 3) * 4 + (i & 3)]; D[n] = o[0] + dt; D[n + 1] = o[1] + dt; D[n + 2] = o[2] + dt; D[n + 3] = o[3] * 255; }
      if (j % 8 === 7) yield;
    }
    g.putImageData(id, 0, 0); c.drawImage(cv, x0, y0, w * q, h * q);
  }

  // ---- sky and hills (back layer) ----
  function* sky(K) {
    const { W, H, hy, X0, lut } = K, S1 = K.sun, C = K.cloud;
    yield* blit(K.b, 0, 0, W, hy + 4, C || K.milky ? 2 : 3, (x, y, o) => {
      const v = c01(1 - y / hy), e = Math.min(255, v * 256 | 0) * 3, u = (x - X0) / H; o[0] = lut[e]; o[1] = lut[e + 1]; o[2] = lut[e + 2];
      let g = 0;
      if (S1) { const dx = (x - K.sx) / H, dy = (y - K.sy) / H * (S1.flat || 1.6); g = Math.exp(-Math.sqrt(dx * dx + dy * dy) * S1.k) * S1.a; for (let i = 0; i < 3; i++) o[i] += (S1.col[i] - o[i]) * Math.min(1, g); }
      if (K.milky) { const m = K.milky, d = (u * m[0] + (y / H - m[2]) * m[1]), n = fbm(u * 3 + 9, y / H * 3, 5), b = Math.exp(-((d + (n - .5) * .25) ** 2) * 60) * (.35 + 1.1 * n * n) * m[3] * c01(v * 3); o[0] += 74 * b; o[1] += 78 * b; o[2] += 112 * b; }
      if (C) {
        const z = 1 / (v * .9 + .1), cu = u * z * C.f + C.s, cv2 = z * C.f * 2.1, n = fbm(cu, cv2, 5), a = smooth(seg(n, C.lo, C.lo + .26)) * C.a * c01(v * 9);
        if (a > 0) { const li = c01(.42 + (n - fbm(cu + (S1 ? Math.max(-1, Math.min(1, (K.sx - x) / H * 3)) * .12 : .1), cv2 + .14, 3)) * 3.4) * (S1 ? .5 + .9 * g : .7); for (let i = 0; i < 3; i++) o[i] += (C.dark[i] + (C.lit[i] - C.dark[i]) * c01(li) - o[i]) * a; }
      }
    }, K);
    K.b.fillStyle = rgb(K.hor); K.b.fillRect(0, hy + 1, W, H - hy);
  }
  // a range of hills as a real relief, marched column by column from near to far: h = height as a share of H,
  // f = how many, fk = haze before the near and the far slopes, snow = the share of the height where it begins
  function* hills(K, { h, f, s, A, fk, snow = 0, sharp = 1, n: N = 160, near = 900, far = 3000 }) {
    const { W, H, hy, F, X0, L } = K, q = 1.5, w = Math.ceil(W / q), zm = (near + far) / 2, top = h * H * zm / F * 1.5, fr = f * F / (H * zm) * 1.5, hh = Math.ceil(Math.min(hy, h * H * 2.6) / q) + 2, y0 = hy + 3 - hh * q;
    const ht = (X, Z) => { const x = X * fr + s, z = Z * fr + s * 1.7, e = smooth(c01((Z - near) / (zm - near))); let a = .5, v = 0, p = 1; const wx = vn(x * .7, z * .7) * .8; let u = x + wx, t = z - wx; for (let i = 0; i < 5; i++) { let n = 1 - Math.abs(2 * vn(u, t) - 1); n = sharp ? n * n : n * .8; v += a * n * p; p = c01(n * 1.7); const g = u * 1.6 - t * 1.2 + 5.2; t = u * 1.2 + t * 1.6 + 1.3; u = g; a *= .5; } return top * v * (.12 + .88 * e); };
    const cv = canvas(w, hh), g = cv.getContext('2d'), id = g.createImageData(w, hh), D = id.data, o = [0, 0, 0], st = (far / near) ** (1 / N), SN = [.95, .95, 1];
    for (let i = 0; i < w; i++) {
      const dx = ((i + .5) * q - X0) / F; let lo = hh, pr = null;
      for (let z = near, n = 0; n < N && lo > 0; n++, z *= st) {
        const X = dx * z, H0 = ht(X, z), y = (hy - H0 * F / z - y0) / q; if (y >= lo) { pr = null; continue; }
        const e = z * 2.2 / F, gx = (ht(X + e, z) - H0) / e, gz = (ht(X, z + e) - H0) / e, l = 1 / Math.sqrt(1 + gx * gx + gz * gz), sl = 1 - l, k = snow ? smooth(seg(H0 / top - sl * .35 + .1 * (vn(X * fr * 9, z * fr * 9) - .5), snow, snow + .2)) : 0;
        shade(K, o, k ? mixc(A, SN, k) : A, -gx * l, l, -gz * l, 0, 0, 0, 1, .75 + .5 * c01(H0 / top)); const hz = mix(fk, 1 - (1 - fk) * .45, (z - near) / (far - near)), b = hz + (1 - hz) * .55 * (1 - c01(H0 / top * 2.6)); for (let m = 0; m < 3; m++) o[m] += (K.hor[m] - o[m]) * b;
        const a = Math.max(0, Math.floor(y)), c0 = pr || o.slice(), P = pr ? 1 / Math.max(1, lo - y) : 0;
        for (let j = Math.min(hh - 1, Math.ceil(lo)); j >= a; j--) { const m = (j * w + i) * 4, v = c01((lo - j) * P), al = c01(j + 1 - y); if (D[m + 3] === 255) continue; const d2 = D[m + 3] / 255; for (let t = 0; t < 3; t++) { const nv = c0[t] + (o[t] - c0[t]) * v; D[m + t] = d2 ? D[m + t] * d2 + nv * (1 - d2) : nv; } D[m + 3] = Math.max(D[m + 3], al * 255); }
        lo = Math.min(lo, y); pr = o.slice();
      }
      if (i % 12 === 11) yield;
    }
    g.putImageData(id, 0, 0); K.b.drawImage(cv, 0, y0, w * q, hh * q);
  }

  // ---- land and water ----
  // A = colour; rough = relief; flag = size of paving; vis(X, Z) = share of the sun that reaches it; mod(X, Z, o) = last word
  function* land(K, { A, rough = 1, flag = 0, vis, mod, B, sheen = 0 }) {
    const { X0, hy, F, ch, L, H } = K, a = [0, 0, 0];
    yield* blit(K.c, 0, hy, K.W, H, 1.5, (x, y, o) => {
      const Z = ch * F / Math.max(.4, y - hy), X = (x - X0) * Z / F, px = Z / F * (Z / ch) * .5, l1 = 1 / (1 + px * 1.6), l2 = 1 / (1 + px * 7);
      const n0 = fbm(X * .16 + 5, Z * .16, 3), e = .22, n1 = vn(X * 1.1, Z * 1.1), n1b = vn((X + L[0] * e) * 1.1, (Z + L[2] * e) * 1.1), n2 = fbm(X * 5, Z * 5, 2), n2b = fbm(X * 5 + L[0] * .4, Z * 5 + L[2] * .4, 2);
      let ao = 1 + rough * ((n1 - n1b) * 1.5 * l1 + (n2 - n2b) * 1.2 * l2), k = .82 + .36 * n0 + .16 * (n2 - .5) * l2;
      if (flag) { const row = Math.floor(Z / flag), sx = X / flag + (row & 1) * .5, fx = sx - Math.floor(sx), fz = Z / flag - row, w = .035 + px / flag * .7, j = Math.min(fx, 1 - fx, fz, 1 - fz); k *= (.86 + .28 * hash(Math.floor(sx), row) * l1) * (1 - .5 * l1 * (1 - smooth(c01(j / w)))); }
      const m = B ? smooth(seg(n0 + (n1 - .5) * .2, .46, .6)) : 0; for (let i = 0; i < 3; i++) a[i] = (B ? A[i] + (B[i] - A[i]) * m : A[i]) * k;
      shade(K, o, a, 0, 1, 0, X, 0, Z, (vis ? vis(X, Z) : 1) * ao, ao);
      if (sheen) { const s = sheen * l1 * (.5 + n2); for (let i = 0; i < K.pts.length; i++) { const q = K.pts[i], b = x - (X0 + q[0] * F / q[2]), r = F / q[2] * .9; const s2 = Math.exp(-b * b / (r * r)) * q[3] * s * c01((q[2] - Z) * .5) / (1 + (q[2] - Z) * .12); if (s2 > .002) { o[0] += 120 * s2; o[1] += 72 * s2; o[2] += 30 * s2; } } }
      if (mod) mod(X, Z, o, x, y);
      o[3] = c01((y - hy) / 2.5);
    }, K);
  }
  // still water between two banks: what stands behind it is mirrored about the far bank, and broken by small waves
  function* water(K, zn, zf, { deep, amp = 1, k0 = .75 }) {
    const { W, H, hy, F, ch, X0 } = K, yf = hy + ch * F / zf(0), o2 = canvas(W, H), g = o2.getContext('2d', { willReadFrequently: true });
    g.drawImage(K.back, 0, 0, W, H); g.drawImage(K.front, 0, 0); const top = Math.max(0, Math.floor(2 * yf - H) - 60), src = g.getImageData(0, top, W, Math.ceil(yf) - top), D = src.data, SH = src.height; yield;
    const smp = (x, y, i) => { x = x < 0 ? 0 : x > W - 2 ? W - 2 : x; y -= top; y = y < 0 ? 0 : y > SH - 2 ? SH - 2 : y; const a = x | 0, b = y | 0, u = x - a, v = y - b, n = (b * W + a) * 4 + i, m = n + W * 4; return (D[n] * (1 - u) + D[n + 4] * u) * (1 - v) + (D[m] * (1 - u) + D[m + 4] * u) * v; };
    yield* blit(K.c, 0, yf - 3, W, H, 1.25, (x, y, o) => {
      const Z = ch * F / Math.max(.4, y - hy), X = (x - X0) * Z / F, far = zf(X), near = zn(X), e = Math.min((far - Z) / (far * .02), (Z - near) / (near * .05)); if (e < 0) { o[3] = 0; return; }
      const d = (y - yf) / H, w1 = fbm(X * .35, Z * .8, 3) - .5, w2 = vn(X * 1.6 + 3, Z * 5) - .5, fine = 1 / (1 + Z * .02);
      const sx = x + (w1 * 16 + w2 * 9 * fine) * amp * (.25 + d * 3), sy = 2 * yf - y - Math.abs(w1 * 60 + w2 * 34 * fine) * amp * (.1 + d * 2.2) - 2, k = k0 * (1 - .42 * c01(d * 3)), cr = c01((w2 + w1) * 2.2 - .35) * .22 * fine;
      for (let i = 0; i < 3; i++) o[i] = deep[i] + (smp(sx, sy, i) - deep[i]) * k + cr * (K.hor[i] - o[i] * .3);
      o[3] = c01(e);
    }, K);
  }

  // ---- buildings ----
  let ps = 0, ph = 0; // a point behind a wall, as `par` leaves it
  // an upright wall from A to B (metres); mat(s, h, px, o, sh, par) colours the point s metres along and h up. sh(A, nx, ny, nz, ...) lights it
  function* wall(K, ax, az, bx, bz, h0, h1, mat, q = 1) {
    const { X0, hy, F, ch } = K, ex = bx - ax, ez = bz - az, len = Math.hypot(ex, ez), tx = ex / len, tz = ez / len; let nx = tz, nz = -tx; if (nx * -ax + nz * -az < 0) { nx = -nx; nz = -nz; }
    const dp = Math.abs(ax * nx + az * nz), s0 = -(ax * tx + az * tz), a = K.pj(ax, h1, az), b = K.pj(bx, h1, bz), a0 = K.pj(ax, h0, az), b0 = K.pj(bx, h0, bz); let s, h, z, X;
    const par = (t) => { const m = (dp + t) / dp; ps = s0 + (s - s0) * m; ph = ch + (h - ch) * m; };
    const sh = (o, A, ao = 1, em = 0, vis = 1, mx = 0, my = 0) => { const l = 1 / Math.sqrt(1 + mx * mx + my * my); shade(K, o, A, (nx + tx * mx) * l, my * l, (nz + tz * mx) * l, X, h, z, vis, ao, em); };
    yield* blit(K.c, Math.min(a[0], b[0]), Math.min(a[1], b[1]) - 1, Math.max(a[0], b[0]), Math.max(a0[1], b0[1]) + 1, q, (x, y, o) => {
      const dx = (x - X0) / F; s = (dx * az - ax) / (ex - dx * ez); z = az + s * ez; X = ax + s * ex; h = ch - (y - hy) * z / F; s *= len; const px = z / F;
      o[3] = c01((h1 - h) / px + .5) * c01((h - h0) / px + .5); if (o[3] <= 0) return;
      const al = mat(s, h, px, o, sh, par, len); if (al !== undefined) o[3] *= al;
    }, K);
  }
  // inside of a pointed arch, in metres from its edge (half width a, springing at y, k = how pointed)
  const archD = (u, h, a, y, k) => (h < y ? a - Math.abs(u) : a + k - Math.hypot(Math.abs(u) + k, h - y));
  // masonry: courses, joints, wear. Returns the shade factor
  const stone = (s, h, px, w, r) => { const row = Math.floor(h / r), x = s / w + (row & 1) * .5, c = Math.floor(x), fx = (x - c) * w, fy = h - row * r, j = Math.min(fx, w - fx, fy, r - fy), lod = 1 / (1 + (px / r * 5) ** 2); return (1 + (hash(c, row) - .5) * .34 * lod) * (1 - .42 * lod * (1 - smooth(c01(j / (r * .1 + px * .7))))) * (.8 + .4 * fbm(s * .4, h * .4 + 3, 3)); };
  const mul = (A, k) => [A[0] * k, A[1] * k, A[2] * k];
  const plain = (A, w = .8, r = .3, foot = .25) => (s, h, px, o, sh) => sh(o, mul(A, stone(s, h, px, w, r) * (1 - foot * Math.exp(-h * 1.4))));
  // an arcade: bays of `w`, pointed openings; `inside(s, h, o)` paints what is seen through them, `glow` = lamplight in the reveal
  const arcade = ({ A, w, a, y, k, th = .8, r = .32, inside, glow = 0, rim = [.2, .5, .52], h1, frame = 1, bw = .7 }) => (s, h, px, o, sh, par) => {
    const n = Math.floor(s / w), u = s - (n + .5) * w, d = archD(u, h, a, y, k);
    if (d > 0) {
      par(th); const d2 = archD(ps - (n + .5) * w, ph, a, y, k), e = c01(d / px);
      if (d2 > 0 && ph > 0) { inside(ps, ph, o, n, w); if (d2 < px) { const q = c01(d2 / px); for (let i = 0; i < 3; i++) o[i] *= .5 + .5 * q; } }
      else if (ph <= 0) sh(o, mul(A, .7), .8, glow * .8);
      else sh(o, mul(A, .9), .55, glow * (.55 + .45 * c01(d * .8)), .15, -.8 * Math.sign(u), u > 0 ? .1 : 0);
      if (e < 1) { const q = o.slice(0, 3); sh(o, A); for (let i = 0; i < 3; i++) o[i] += (q[i] - o[i]) * e; }
      return;
    }
    let c = A, m = stone(s, h, px, r * 2.4, r);
    if (frame && d > -.34) { const f = smooth(c01(1 - Math.abs(d + .17) / (.1 + px))); c = mixc(A, rim, f * .8); m = m * (1 - f) + f; }
    if (h1 && h > h1 - bw) { const f = (h1 - h) / bw; c = f < .12 || f > .88 ? mixc(A, [.86, .62, .24], .8) : rim; m = .85 + .3 * hash(Math.floor(s * 2), Math.floor(h * 4)); }
    sh(o, mul(c, m * (1 - .3 * Math.exp(-h * 1.6))), 1, 0, 1);
  };
  // a flat-roofed house: front, the side that faces us, the roof if we stand above it; lamp > 0 lights its window
  function* house(K, x, z, w, d, h, A, lamp = 0, sd = 1) {
    const x0 = x - w / 2, x1 = x + w / 2, R = gen(sd * 977 + 5), dr = .25 + .5 * R(), wn = R() < .5 ? dr - .2 : dr + .22, c = K.c;
    const face = (len0) => (s, y, px, o, sh, par, len) => {
      const m = stone(s, y, px, .7, .28), dd = Math.min(.5 - Math.abs(s - dr * len), 1.95 - y), W1 = Math.min(.34 - Math.abs(s - wn * len), .42 - Math.abs(y - h * .62));
      if (len0 && dd > 0) sh(o, mul(A, .25), .5); else if (len0 && W1 > 0) { if (lamp) { o[0] = 255; o[1] = 190; o[2] = 104; } else sh(o, mul(A, .2), .4); }
      else sh(o, mul(A, m * (1 - .3 * Math.exp(-y * 1.5)) * (y > h - .3 ? 1.14 : 1)));
    };
    if (x0 > 0) yield* wall(K, x0, z, x0, z + d, 0, h, face(0)); else if (x1 < 0) yield* wall(K, x1, z, x1, z + d, 0, h, face(0));
    if (K.ch > h) { const o = [0, 0, 0], P = [K.pj(x0, h, z), K.pj(x1, h, z), K.pj(x1, h, z + d), K.pj(x0, h, z + d)]; shade(K, o, A, 0, 1, 0, x, h, z); c.fillStyle = rgb(o); c.beginPath(); P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.fill(); }
    yield* wall(K, x0, z, x1, z, 0, h, face(1));
    if (lamp) { const q = K.pj(x0 + wn * w, h * .62, z); const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], Math.max(8, q[2] * 1.6)); g.addColorStop(0, `rgba(255,190,104,${.55 * lamp})`); g.addColorStop(.3, `rgba(255,150,70,${.16 * lamp})`); g.addColorStop(1, 'rgba(255,140,60,0)'); c.fillStyle = g; c.globalCompositeOperation = 'lighter'; c.fillRect(q[0] - 40, q[1] - 40, 80, 80); c.globalCompositeOperation = 'source-over'; } // painted in, so that a later wall can hide it
  }
  // a turned body: P = [[radius, height], …] bottom to top
  const profile = (P, soft) => {
    const N = 300, h0 = P[0][1], h1 = P[P.length - 1][1], T = new Float32Array(N + 2); let L = P;
    if (soft) { L = []; for (let i = 0; i < P.length - 1; i++) { const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < 14; j++) { const u = j / 14, f = (k) => .5 * (2 * B[k] + (C[k] - A[k]) * u + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * u * u + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * u * u * u); L.push([f(0), f(1)]); } } L.push(P[P.length - 1]); }
    for (let i = 0, j = 0; i <= N; i++) { const h = h0 + (h1 - h0) * i / N; while (j < L.length - 2 && L[j + 1][1] < h) j++; const a = L[j], b = L[j + 1]; T[i] = Math.max(0, a[0] + (b[0] - a[0]) * c01((h - a[1]) / Math.max(1e-6, b[1] - a[1]))); } T[N + 1] = T[N];
    return { h0, h1, rm: Math.max(...T), r: (h) => { const v = (h - h0) / (h1 - h0) * N; if (v <= 0) return T[0]; if (v >= N) return T[N]; const i = v | 0; return T[i] + (T[i + 1] - T[i]) * (v - i); } };
  };
  function* lathe(K, x, z, P, mat, q = 1) {
    const { hy, F, ch } = K, s = F / z, cx = K.X0 + x * s, px = 1 / s, dh = (P.h1 - P.h0) / 300, vx = x / z;
    yield* blit(K.c, cx - P.rm * s * 1.03 - 2, hy + (ch - P.h1) * s - 2, cx + P.rm * s * 1.03 + 2, hy + (ch - P.h0) * F / (z - P.rm) + 2, q, (X, Y, o) => {
      const e = (X - cx) * px; let h = ch - (Y - hy) * px, r = P.r(h), u = 0, w = 0;
      for (let i = 0; i < 3; i++) { u = r > 1e-4 ? Math.max(-1, Math.min(1, e / r)) : 0; w = Math.sqrt(1 - u * u); h = ch - (Y - hy) * (z - r * w) / F; r = P.r(h, u, w); }
      o[3] = c01((r - Math.abs(e)) * s + .5) * c01((h - P.h0) * s + .5) * c01((P.h1 - h) * s + .5); if (o[3] <= 0) return;
      const sl = (P.r(h - dh) - P.r(h + dh)) / (2 * dh), l = 1 / Math.sqrt(1 + sl * sl); // the slope tips the normal up
      const al = mat(Math.atan2(u, w), h, r, u * l, sl * l, -w * l, px, o, x + e, z - r * w, vx, (h - ch) / z); if (al !== undefined) o[3] *= al;
    }, K);
  }
  // polished gold plates: they mirror the sky, the ground and the sun, each plate tipped a little its own way
  const GOLD = [.62, .4, .13];
  const gilt = (K, up = 0, h0 = 0, hh = 30, tile = 1) => (f, h, r, nx, ny, nz, px, o, X, Z, vx, vy) => {
    const rw = Math.floor(h / (.62 * tile)), n = Math.max(8, Math.round(r * TAU / (1.1 * tile))), ft = f / TAU * n , cl = Math.floor(ft), lod = 1 / (1 + (px * 3.2 / tile) ** 2), j1 = (hash(cl, rw) - .5) * .09 * lod, j2 = (hash(rw, cl + 9) - .5) * .09 * lod;
    const e = Math.min(ft - cl, 1 - ft + cl) * 1.1 * tile, g = h - rw * .62 * tile, seam = 1 - .17 * lod * (1 - c01(Math.min(e, g, .62 * tile - g) / (.05 + px * .6)));
    const ax = nx + j1, ay = ny + j2, vl = 1 / Math.hypot(vx, vy, 1), q = 2 * (vx * ax + vy * ay + nz) * vl, rx = vx * vl - q * ax, ry = vy * vl - q * ay, rz = vl - q * nz;
    const sp = Math.max(0, rx * K.L[0] + ry * K.L[1] + rz * K.L[2]), ks = K.gleam ?? 1; shade(K, o, GOLD, ax, ay, nz, X, h, Z, 1, 1, up * (.25 + .75 * Math.exp(-(h - h0) / hh * 1.6)) * (1 - .55 * ay) * (.22 + .95 * nz * nz) * (1 + .5 * ax * Math.sign(-K.L[0]) * -1)); const d0 = o[0], d1 = o[1], d2 = o[2];
    const k = c01(ry * 1.2), i3 = Math.min(255, k * 256 | 0) * 3; let R = K.lut[i3], G = K.lut[i3 + 1], B = K.lut[i3 + 2]; const m = (R + G + B) / 3; R += (m * 1.2 - R) * .7; G += (m - G) * .7; B += (m * .8 - B) * .7;
    if (ry < 0) { const t = c01(-ry * 4); R += (K.gnd[0] - R) * t; G += (K.gnd[1] - G) * t; B += (K.gnd[2] - B) * t; }
    const s1 = (sp ** 60 * 330 + sp ** 9 * 120) * ks * Math.min(1.2, K.key[0]), fr = .78;
    o[0] = Math.min(255, (d0 * .62 + (R + s1) * fr) * seam); o[1] = Math.min(255, (d1 * .62 + (G * .78 + s1 * .8) * fr) * seam); o[2] = Math.min(255, (d2 * .62 + (B * .42 + s1 * .5) * fr) * seam);
  };
  const DOME = (R, y) => profile([[8.4, 0], [9.5, 1.8], [10.1, 4.2], [10, 6.8], [9, 9.6], [7.2, 12.4], [4.8, 14.8], [2.4, 16.6], [.9, 18], [.3, 19.2]].map(([r, h]) => [r * R / 10.1, y + h * R / 10.1]), 1);
  const DRUM = (R, y, h) => profile([[R * .84, y], [R * .84, y + h * .86], [R * .9, y + h * .89], [R * .9, y + h]]);
  const TIP = (R, y) => profile([[.18, 0], [.18, .7], [.62, 1.1], [.62, 1.5], [.18, 1.9], [.36, 2.4], [.05, 4]].map(([r, h]) => [r * R / 8, y + h * R / 8]));
  const MINAR = (k, r) => profile([[1.7 * r, 0], [1.55 * r, 24.4 * k], [2.5 * r, 25.8 * k], [2.5 * r, 27.4 * k], [1.25 * r, 27.5 * k], [1.2 * r, 32 * k], [1.7 * r, 32.3 * k], [1.45 * r, 32.6 * k], [1.62 * r, 33.6 * k], [1.2 * r, 35 * k], [.45 * r, 36.2 * k], [.06, 38 * k]]);
  // a dome on its drum with a ring of small windows, and its finial
  function* domed(K, x, z, R, y, dh, mat, { win = [40, 30, 24], tile = 0 } = {}) {
    yield* lathe(K, x, z, DRUM(R, y, dh), (f, h, r, nx, ny, nz, px, o, X, Z, vx, vy) => {
      const n = 20, u = ((f / TAU * n) % 1 + 1) % 1 - .5, d = archD(u * TAU * R * .84 / n, h - y - dh * .2, .1 * R, dh * .28, .05 * R);
      if (d > 0) { o[0] = win[0]; o[1] = win[1]; o[2] = win[2]; return; }
      if (h > y + dh * .87) { shade(K, o, [.12, .4, .44], nx, ny, nz, X, h, Z); return; }
      mat(f, h, r, nx, ny, nz, px, o, X, Z, vx, vy);
    });
    yield* lathe(K, x, z, DOME(R, y + dh), mat); const top = y + dh + 19 * R / 10.1; yield* lathe(K, x, z, TIP(R, top), tile || mat);
  }

  // ---- trees, stones ----
  // a date palm: a scarred trunk lit from one side and a round crown of feathered fronds
  function palm(K, x, z, h, sd = 1, lean = .06, up = 0) {
    const c = K.c, R = gen(sd * 131 + 7), [bx, by, s] = K.pj(x, 0, z), Hh = h * s, tx = bx + lean * Hh, ty = by - Hh, o = [0, 0, 0], q = Math.min(1, Hh / 150), lx = K.L[0];
    const at = (u) => [bx + (tx - bx) * u * u, by - Hh * u], wd = (u) => Math.max(.7, Hh * (.02 - .008 * u + .012 * Math.exp(-u * 14)));
    const seg2 = Math.max(6, Math.round(26 * q)); c.lineCap = 'butt';
    for (let i = 0; i < seg2; i++) { const [x0, y0] = at(i / seg2), [x1, y1] = at((i + 1.15) / seg2), w = wd(i / seg2) * (i % 2 ? 1 : 1.13), g = c.createLinearGradient(x0 - w, 0, x0 + w, 0); [-1, -.2, .5, 1].forEach((u) => { shade(K, o, mul([.34, .26, .18], i % 2 ? 1 : .8), u, 0, -Math.sqrt(1 - u * u), x, 1 + h * i / seg2, z, 1, 1, up * Math.exp(-i / seg2 * 3)); g.addColorStop((u + 1) / 2, rgb(o)); }); c.strokeStyle = g; c.lineWidth = w * 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    const N = Math.round(18 + 24 * q), Lf = Hh * .3, fr = Array.from({ length: N }, (_, i) => { const a = i * 2.39996 + R() * .4, e = 1.35 - 1.75 * ((i + .5) / N) + (R() - .5) * .2; return [a, e, .82 + .3 * R()]; }).sort((A, B) => Math.sin(B[0]) * Math.cos(B[1]) - Math.sin(A[0]) * Math.cos(A[1]));
    const ln = Math.round(12 + 34 * q); c.lineCap = 'round';
    fr.forEach(([a, e, k]) => {
      const L = Lf * k, dx = Math.cos(a) * Math.cos(e), dz = Math.sin(a) * Math.cos(e), nl = c01(.5 + .5 * (dx * lx * 1.3 - dz * -K.L[2] * .8 + Math.sin(e) * K.L[1]));
      const P = (t) => [tx + dx * L * t, ty - L * (Math.sin(e) * t - (.5 + .2 * Math.cos(e)) * t * t) - dz * L * t * .12];
      shade(K, o, mul([.17, .24, .1], .5 + .9 * nl), lx * .6, .5, -.5, x, h, z, nl, .5 + .6 * nl, up * .15); c.strokeStyle = rgb(o); c.lineWidth = Math.max(.55, Hh * .0027); c.beginPath();
      let p0 = P(0); c.moveTo(p0[0], p0[1]); for (let i = 1; i <= 8; i++) { const v = P(i / 8); c.lineTo(v[0], v[1]); }
      for (let i = 2; i <= ln; i++) { const t = i / ln, v = P(t), w = P(t - .04), ux = v[0] - w[0], uy = v[1] - w[1], ul = Math.hypot(ux, uy) + 1e-3, l = L * (.2 + .13 * R()) * Math.sin(Math.PI * Math.min(1, .12 + t * .86)) ** .7; [-1, 1].forEach((sd2) => { const ex = (ux * .75 - uy * sd2 * .62) / ul, ey = (uy * .75 + ux * sd2 * .62) / ul; c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[0] + ex * l * .6, v[1] + ey * l * .6, v[0] + ex * l, v[1] + ey * l + l * .32); }); }
      c.stroke();
    });
  }
  // small stones with their shadows, thicker near us; keep(X, Z) leaves places free
  function stones(K, n, z0, z1, A, sd = 3, keep = () => 1, size = 1) {
    const c = K.c, R = gen(sd), o = [0, 0, 0], L = []; for (let i = 0; i < n; i++) { const z = z0 + (z1 - z0) * R() ** 2, x = K.at(R() * 1.1 - .05, z), s = (.04 + .16 * R() ** 4) * size; if (keep(x, z)) L.push([z, x, s, R()]); }
    L.sort((a, b) => b[0] - a[0]).forEach(([z, x, s, k]) => { const q = K.pj(x, 0, z), r = s * q[2]; if (r < .5) return; const sx = -K.L[0] * r * 1.6; c.fillStyle = 'rgba(4,4,8,.34)'; c.beginPath(); c.ellipse(q[0] + sx * .6, q[1] + r * .08, r * 1.6, r * .34, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(q[0] - r, q[1] - r, q[0] + r, q[1]); shade(K, o, mul(A, .8 + .4 * k), -.6, .7, -.4, x, 0, z); g.addColorStop(0, rgb(o)); shade(K, o, mul(A, .8 + .4 * k), .7, .3, -.4, x, 0, z); g.addColorStop(1, rgb(o)); c.fillStyle = g; c.beginPath(); c.moveTo(q[0] - r, q[1]); c.quadraticCurveTo(q[0] - r * (.9 - .3 * k), q[1] - r * .9, q[0] - r * .1, q[1] - r * (.8 + .3 * k)); c.quadraticCurveTo(q[0] + r * .8, q[1] - r * .8, q[0] + r, q[1]); c.quadraticCurveTo(q[0], q[1] + r * .25, q[0] - r, q[1]); c.fill(); });
  }
  function grass(K, n, z0, z1, A, sd, keep = () => 1, hh = .5) {
    const c = K.c, R = gen(sd), o = [0, 0, 0]; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const z = z1 + (z0 - z1) * Math.sqrt(i / n), x = K.at(R() * 1.1 - .05, z), k = R(); if (!keep(x, z)) continue; const q = K.pj(x, 0, z), h = hh * (.4 + .8 * k) * q[2]; shade(K, o, mul(A, .6 + .8 * R()), K.L[0] * .5, .7, -.5, x, 0, z); c.strokeStyle = rgb(o); c.lineWidth = Math.max(.6, h * .035); c.beginPath(); for (let j = 0; j < 9; j++) { const a = (R() - .5) * 1.5, l = h * (.5 + .5 * R()); c.moveTo(q[0] + a * h * .14, q[1]); c.quadraticCurveTo(q[0] + a * h * .25, q[1] - l * .6, q[0] + a * l * .8, q[1] - l); } c.stroke(); }
  }
  // the shadow of upright things on the ground: each one a line in plan [ax, az, bx, bz, height or height(share)]
  const shadow = (K, O) => (X, Z) => {
    const [lx, ly, lz] = K.L; let v = 1;
    for (let i = 0; i < O.length; i++) { const [ax, az, bx, bz, h] = O[i]; if (h < 2 && (Math.abs(ax - X) > 8 || Math.abs(az - Z) > 8)) continue; const ex = bx - ax, ez = bz - az, D = lx * ez - lz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((ax - X) * ez - (az - Z) * ex) / D; if (t <= 0) continue; const s = ((ax - X) * lz - (az - Z) * lx) / D; if (s < -.05 || s > 1.05) continue; const hh = typeof h === 'number' ? h : h(c01(s)), sf = .15 + t * .025; v = Math.min(v, 1 - c01((hh - t * ly) / sf) * c01((s + .02) * 25) * c01((1.02 - s) * 25)); }
    return v;
  };
  const wedge = (K, x, z, P) => { const l = Math.hypot(K.L[0], K.L[2]), px = -K.L[2] / l, pz = K.L[0] / l, n = 24, T = Array.from({ length: n + 1 }, (_, i) => { const u = Math.abs(i / n * 2 - 1) * P.rm; for (let h = P.h1; h > P.h0; h -= (P.h1 - P.h0) / 60) if (P.r(h) >= u) return h; return 0; }); return [x - px * P.rm, z - pz * P.rm, x + px * P.rm, z + pz * P.rm, (s) => T[Math.round(s * n)]]; };
  const flame = (K, x, y, z, r, a, sd) => { const q = K.pj(x, y, z); K.lamps.push([q[0], q[1], Math.max(7, r * q[2]), a, sd, Math.max(1, .055 * q[2])]); };

  // ---- the twelve places ----
  const N12 = [
    { // Ali: al-Ghari by night, the gold dome and its two minarets over the lamplit court
      d: [.128, .735, .96, 9], m: [.33, .61, .8, 9], ramp: [[0, [38, 42, 66]], [.18, [24, 29, 54]], [.55, [10, 14, 34]], [1, [4, 6, 17]]], L: [-.55, .6, -.6], key: [.16, .2, .3], amb: [.07, .09, .16], gnd: [70, 46, 24], fog: 260, stars: 1, milky: [.6, .8, .2, .8], scrim: .3, gleam: .02,
      * paint(K) {
        const A = [.62, .5, .36], t = K.tall, B = (s, h, o) => { const k = Math.exp(-(((s % 5.2) / 5.2 - .5) ** 2) * 9 - ((h - 2.6) ** 2) * .1); o[0] = 92 + 160 * k; o[1] = 48 + 118 * k; o[2] = 20 + 62 * k; };
        yield* sky(K); yield* hills(K, { h: .07, f: 1.3, s: 3, A: [.4, .36, .34], fk: .5 });
        K.pts = [[0, 3, 78, 5, 90], [-22, 3, 84, 2.4, 60], [30, 3, 92, 2.6, 60], [56, 3, 118, 1.6, 60]];
        yield* land(K, { A: [.5, .43, .34], flag: 3.2, rough: .7, sheen: .1 });
        const R = gen(5); for (let i = 0; i < 16; i++) { const z = 230 - i * 6; yield* house(K, K.at(.3 + (i * .37 % 1) * .7, z), z, 11 + R() * 6, 10, 5 + R() * 5, mul(A, .8 + .3 * R()), R() < .6 ? 1 : 0, i); }
        const mt = gilt(K, 2.5, 12, 40);
        yield* wall(K, -21, 112, 21, 112, 0, 13, arcade({ A, w: 6, a: 1.9, y: 6, k: 1.4, inside: B, glow: 1.6, h1: 13, bw: 1.2 }));
        yield* domed(K, 0, 118, 9.6, 13, 6, mt, { win: [255, 188, 100] });
        for (const s of [-1, 1]) { yield* lathe(K, s * 16.6, 106, MINAR(1.02, 1), gilt(K, 2, 4, 44, .8)); const q = K.pj(s * 16.6, 27.6, 106); K.lamps.push([q[0], q[1], 4.4 * q[2], .5, s + 2]); }
        yield* wall(K, 27, 92, 96, 150, 0, 7, arcade({ A, w: 5.2, a: 1.7, y: 2.7, k: 1.3, inside: B, glow: 1.5, h1: 7 }));
        yield* wall(K, -40, 97, 27, 92, 0, 7, arcade({ A, w: 5.2, a: 1.7, y: 2.7, k: 1.3, inside: B, glow: 1.5, h1: 7 }));
        const gx = -1.5; yield* wall(K, gx - 5.5, 93, gx + 5.5, 92.4, 0, 12.5, (s, h, px, o, sh, par) => { const d = archD(s - 5.5, h, 3.1, 4.8, 2), e = Math.min(s, 11 - s, 12.5 - h); if (d > 0) { const k = Math.exp(-((s - 5.5) ** 2) * .06 - ((h - 3) ** 2) * .03); o[0] = 70 + 185 * k; o[1] = 40 + 150 * k; o[2] = 18 + 88 * k; return; } const g = Math.abs(e - .5) < .16 || (d > -.4 && d < -.1); sh(o, g ? [.95, .7, .28] : mul([.16, .4, .44], .8 + .5 * hash(Math.floor((s + h) * 2.6), Math.floor((s - h) * 2.6))), 1, .55 * Math.exp(-h * .12)); });
        for (let i = 0; i < 14; i++) for (const e of [-1, 1]) { const z = 33 + i * i * .1 + i * 2.8; flame(K, gx + e * 6.5, .5, z, .8, .7, R()); }
        flame(K, gx, 4.4, 92, 7, .8, .4);
      } },
    { // al-Hasan: al-Baqi' at dusk, plain stones in open ground, palms, the green dome beyond
      d: [.36, .66, .95, 3.2], m: [.4, .6, .72, 3.2], ramp: [[0, [236, 150, 92]], [.16, [196, 104, 82]], [.42, [98, 62, 88]], [1, [24, 22, 48]]], L: [-.8, .16, .45], key: [1, .5, .24], amb: [.36, .27, .32], haze: [178, 104, 78], fog: 330, sun: { d: [.1, .67], m: [.12, .61], k: 2.6, a: .8, col: [255, 186, 110] }, stars: .25, cloud: { f: .9, s: 3, lo: .5, a: .55, dark: [92, 52, 74], lit: [255, 156, 104] }, scrim: .34,
      * paint(K) {
        const t = K.tall; yield* sky(K); yield* hills(K, { h: .16, f: 1.5, s: 8, A: [.34, .26, .26], fk: .4 }); yield* hills(K, { h: .07, f: 2.4, s: 31, A: [.3, .23, .22], fk: .24 });
        const R = gen(11), G = []; for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const z = 11.5 + r * r * .9 + r * 3.2 + R(), x = (i - 4.6 + (r & 1) * .5 + (R() - .5) * .5) * 3.1 + (t ? -1 : -2); G.push([x, z, .42 + .3 * R(), .3 + .16 * R(), (R() - .5) * .12]); }
        const sh = shadow(K, G.map(([x, z, h, w]) => [x - w, z, x + w, z, h]));
        yield* land(K, { A: [.54, .4, .29], rough: 1.3, vis: (X, Z) => (Z < 60 ? sh(X, Z) : 1), B: [.44, .36, .24] });
        for (let i = 0; i < 9; i++) { const z = 235 - i * 9; yield* house(K, K.at(t ? .2 + i * .1 : .4 + (i * .31 % 1) * .42, z), z, 13 + R() * 8, 9, 5 + R() * 5, [.5, .37, .27], R() < .4 ? 1 : 0, i + 20); }
        const gx = K.at(t ? .56 : .565, 190), green = (f, h, r, nx, ny, nz, px, o, X, Z) => shade(K, o, mul([.12, .42, .27], .9 + .2 * Math.cos(f * 24)), nx, ny, nz, X, h, Z);
        yield* wall(K, gx - 12, 188, gx + 12, 188, 0, 11, plain([.6, .48, .36])); yield* domed(K, gx, 190, 8, 11, 4, green);
        for (let i = 0; i < 9; i++) { const z = 150 - i * 7; palm(K, K.at((i * .4 + .04) % 1 * .95, z), z, 9 + 3 * R(), i, (R() - .5) * .1); if (i % 3 === 2) yield; }
        yield* wall(K, K.at(-.02, 62), 62, K.at(1.02, 54), 54, 0, 2.3, plain([.46, .34, .25], .6, .2));
        [[.2, 52, 9.5], [.61, 50, 9], [.5, 58, 6.5], [.1, 42, 11]].forEach(([u, z, h], i) => palm(K, K.at(u, z), z, h, i + 30, (i & 1 ? -.05 : .07))); yield;
        G.sort((a, b) => b[1] - a[1]).forEach(([x, z, h, w, tl]) => { // a low mound and a plain upright stone
          const c = K.c, q = K.pj(x, 0, z), s = q[2], o = [0, 0, 0], X = q[0], Y = q[1], mg = c.createLinearGradient(0, Y - .24 * s, 0, Y + .2 * s); shade(K, o, [.5, .37, .27], -.4, .8, -.1, x, 0, z); mg.addColorStop(0, rgb(o)); shade(K, o, [.4, .3, .22], .3, .3, -.8, x, 0, z); mg.addColorStop(1, rgb(o, 0)); c.fillStyle = mg; c.beginPath(); c.moveTo(X - .75 * s, Y + .16 * s); c.quadraticCurveTo(X - .5 * s, Y - .26 * s, X, Y - .22 * s); c.quadraticCurveTo(X + .55 * s, Y - .2 * s, X + .8 * s, Y + .16 * s); c.fill();
          const W1 = w * s * .72, H1 = h * s, V = [[-1, .06], [-.98, -.55], [-.66, -.96], [-.1, -1.08], [.42, -.98], [.86, -.72], [1, -.2], [1, .06]].map(([a, b], n) => [X + a * W1 * (.86 + .28 * hash(n, x * 9 | 0)) - b * tl * H1, Y + b * H1 * (.9 + .2 * hash(n + 9, z * 9 | 0))]), path = (k, dx, dy) => { c.beginPath(); V.forEach(([a, b], n) => (n ? c.lineTo(X + (a - X) * k + dx, Y + (b - Y) * k + dy) : c.moveTo(X + (a - X) * k + dx, Y + (b - Y) * k + dy))); c.closePath(); };
          shade(K, o, [.6, .5, .42], -.8, .5, .3, x, .3, z); path(1, 0, 0); c.fillStyle = rgb(o.map((v) => v * .8)); c.fill();
          const g = c.createLinearGradient(X - W1, Y - H1, X + W1 * .8, Y); shade(K, o, [.5, .42, .37], -.5, .3, -.8, x, .3, z); g.addColorStop(0, rgb(o.map((v) => v * 1.12))); g.addColorStop(1, rgb(o.map((v) => v * .6))); path(.95, W1 * .06, H1 * .01); c.fillStyle = g; c.fill();
        });
        stones(K, 260, 9.6, 50, [.44, .35, .28], 5); grass(K, 60, 9.8, 34, [.34, .3, .15], 8, undefined, .4);
        palm(K, K.at(t ? .07 : .045, 24), 24, t ? 11 : 12.6, 3, .09);
      } },
    { // al-Husayn: Karbala under a red sky, the river and its palms, the tents and one banner
      d: [.3, .635, 1, 5], m: [.36, .57, .74, 5], ramp: [[0, [238, 138, 62]], [.14, [214, 82, 40]], [.42, [126, 30, 22]], [1, [34, 8, 12]]], L: [-.22, .1, 1], key: [1.1, .42, .14], amb: [.24, .11, .1], haze: [196, 78, 42], fog: 300, sun: { d: [.17, .575], m: [.26, .52], k: 2.7, a: 1, col: [255, 206, 122], disc: .034 }, cloud: { f: 1, s: 11, lo: .47, a: .7, dark: [78, 16, 18], lit: [255, 128, 62] }, scrim: .32,
      * paint(K) {
        const t = K.tall; yield* sky(K); yield* hills(K, { h: .035, f: 2, s: 5, A: [.3, .16, .13], fk: .35 });
        const T = (t ? [[.1, 40, 1], [.33, 50, 1.05], [.5, 38, .95], [.22, 26, 1], [.68, 44, 1], [.86, 34, 1]] : [[.055, 33, 1], [.33, 42, 1.05], [.455, 33, 1], [.2, 27, 1.05], [.62, 40, 1], [.72, 30, 1]]).map(([u, z, k]) => [K.at(u, z), z, k]).sort((a, b) => b[1] - a[1]);
        const cone = (k) => { const P = profile([[3.3 * k, 0], [3.1 * k, 1.5 * k], [3.35 * k, 1.55 * k], [2.2 * k, 2.4 * k], [1.2 * k, 3.4 * k], [.45 * k, 4.4 * k], [.06, 5 * k]]); return P; };
        yield* land(K, { A: [.42, .24, .17], B: [.34, .19, .13], rough: 1.5, vis: shadow(K, T.map(([x, z, k]) => wedge(K, x, z, cone(k)))) });
        const R = gen(21); for (let i = 0; i < 24; i++) { const z = 210 - i * 3.6; palm(K, K.at((i * .382 + .03) % 1, z), z, 10 + 6 * R(), i, (R() - .5) * .14); if (i % 5 === 4) yield; }
        yield* water(K, (X) => 52 + 6 * vn(X * .05, 3) + 2 * vn(X * .3, 1), (X) => 122, { deep: [70, 22, 22], k0: 1.1 });
        grass(K, 90, 48, 56, [.22, .18, .08], 4, undefined, 1.5);
        for (const [x, z, k] of T) { // cloth on a pole and ropes, the low sun coming through it
          const c = K.c, P = cone(k), o = [0, 0, 0], s = K.F / z; c.strokeStyle = 'rgba(30,8,6,.7)'; c.lineWidth = Math.max(.7, .05 * s); c.beginPath(); [-1.7, -1.2, 1.2, 1.7].forEach((e) => { const a = K.pj(x + Math.sign(e) * 3.2 * k, 1.6 * k, z), b = K.pj(x + e * 3.3 * k, 0, z - 1); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }); c.stroke();
          yield* lathe(K, x, z, P, (f, h, r, nx, ny, nz, px, q, X, Z) => { const w = Math.cos(f * 16) * .22, fl = h < 1.55 * k; shade(K, q, [.5, .34, .25], nx + (fl ? Math.sin(f * 40) * .3 : -Math.sin(f * 16) * .09), ny, nz, X, h, Z, 1, .8 + .25 * w); const g = (.16 + .5 * (1 - Math.abs(nz)) ** 2 + .16 * c01(h / 5)) * (.9 + .1 * w) * (Math.abs(((f * 2.546) % 1 + 1) % 1 - .5) > .47 ? .7 : 1), d = .5 * (1 - h / (2.5 * k)) - Math.abs(f + .25); q[0] += 190 * g; q[1] += 74 * g; q[2] += 26 * g; if (d > 0) { q[0] = 34; q[1] = 10; q[2] = 9; } });
        }
        stones(K, 220, 14.5, 46, [.36, .22, .17], 9);
        const z = 28, [bx, by, s] = K.pj(K.at(t ? .4 : .545, z), 0, z), c = K.c, ph0 = 10.5 * s, g = c.createLinearGradient(bx - .1 * s, 0, bx + .1 * s, 0); g.addColorStop(0, '#d06a34'); g.addColorStop(.5, '#4a1a10'); g.addColorStop(1, '#1c0806'); c.fillStyle = g; c.fillRect(bx - .09 * s, by - ph0, .18 * s, ph0);
        K.live = (d, tm) => { const n = 22, fw = 3.5 * s, fh = 2 * s, E = (u) => Math.sin(u * 7 - tm * 2.3) * .13 * u ** .7 * fh + u * u * .22 * fh; for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1.3) / n, k = .5 + .5 * Math.cos(u * 7 - tm * 2.3 + .4); d.fillStyle = rgb(mixc([84, 10, 12], [206, 44, 30], k * .85)); d.beginPath(); d.moveTo(bx + u * fw, by - ph0 + E(u)); d.lineTo(bx + v * fw, by - ph0 + E(v)); d.lineTo(bx + v * fw, by - ph0 + fh * (1 - .1 * v) + E(v)); d.lineTo(bx + u * fw, by - ph0 + fh * (1 - .1 * u) + E(u)); d.fill(); } };
      } },
    { // al-Sajjad: a mihrab at night, one lamp hanging in it
      d: [.3, .7, .9, 1.75], m: [.52, .62, .7, 1.75], ramp: [[0, [34, 40, 66]], [.22, [20, 26, 52]], [.6, [9, 13, 33]], [1, [4, 5, 16]]], L: [.6, .6, -.5], key: [.12, .16, .25], amb: [.05, .065, .12], gnd: [60, 40, 20], fog: 170, stars: 1.25, milky: [-.55, .8, .28, 1.25], scrim: .22,
      * paint(K) {
        const t = K.tall, A = [.6, .48, .35], ax = t ? -4.9 : -6.35, bx = t ? .25 : -1, az = t ? 13.4 : 12.6, bz = t ? 13.8 : 13.7, len = Math.hypot(bx - ax, bz - az), c0 = len / 2, lx = ax + (bx - ax) / 2, lz = az - .1;
        yield* sky(K); yield* hills(K, { h: .12, f: 1.2, s: 15, A: [.34, .32, .34], fk: .42 });
        K.pts = [[lx, 3.5, lz + .1, 3.4, 5], [lx, 1.2, lz - 1.6, .7, 8]];
        yield* land(K, { A: [.52, .43, .33], flag: 1.15, rough: .8, sheen: .05 });
        [[.47, 34, 9], [.62, 40, 10], [.55, 52, 10]].forEach(([u, z, h], i) => palm(K, K.at(t ? u + .18 : u, z), z, h, i + 3, i & 1 ? .06 : -.05)); yield;
        yield* wall(K, bx - .1, 19, K.at(1.03, 25), 25, 0, 2.6, plain(A, .9, .34));
        yield* wall(K, bx, bz, bx - .1, 19, 0, 7.1, plain(mul(A, .85), .8, .3));
        yield* wall(K, ax, az, bx, bz, 0, 7.1, (s, h, px, o, sh, par) => {
          const u = s - c0, d = archD(u, h, 1.5, 3.1, 1.3); let k = stone(s, h, px, .72, .28);
          if (d > 0) {
            const D = 1.5; par(D); const u2 = ps - c0, d2 = archD(u2, ph, 1.5, 3.1, 1.3);
            if (d2 > 0 && ph > 0) { const d3 = archD(u2, ph, .95, 2.7, .9), e = Math.abs(d3), r = Math.hypot(u2, ph - 3.4), l = 1.5 / (1 + r * r * .3), ta = (u2 + ph) * 5.5, tb = (u2 - ph) * 5.5, tj = c01(Math.min(Math.abs(ta - Math.round(ta)), Math.abs(tb - Math.round(tb))) / .12), tl = (.55 + .45 * tj) * (.85 + .3 * hash(Math.round(ta - .5), Math.round(tb - .5))); const c = d3 > 0 ? mul([.18, .42, .42], tl) : e < .16 ? [.95, .7, .3] : mul(A, .95); sh(o, c, .6, l * (d3 > 0 ? .8 : 1) * (e < .05 ? .5 : 1)); }
            else if (ph <= 0) sh(o, mul(A, .8), .8, .8);
            else { const r = Math.hypot(h - 3.5, .6), w = c01(1 - d * .12); sh(o, mul(A, .9 + .1 * k), .6, 1.7 / (1 + r * r * .3) * w); }
            const e = c01(d / px); if (e < 1) for (let i = 0; i < 3; i++) o[i] *= .55 + .45 * e; return;
          }
          const f = Math.abs(d + .34), fr = d > -.62, e2 = Math.min(s, len - s, 7.1 - h), pan = Math.max(Math.abs(u) - 2.25, h - 6.1); // the moulded frame round the niche
          if (fr) sh(o, f < .1 ? [.95, .7, .3] : mul([.2, .42, .42], .75 + .5 * hash(Math.floor(Math.atan2(h - 3.1, u) * 9), 3)), 1, 0, 1); else sh(o, mul(A, k * (Math.abs(pan) < .07 ? 1.35 : pan < .12 && pan > 0 ? .6 : 1) * (e2 < .22 ? 1.12 : 1) * (1 - .3 * Math.exp(-h * 2))));
        });
        const c = K.c, q = K.pj(lx, 3.45, lz), s = q[2], tp = K.pj(lx, 4.95, lz); c.strokeStyle = 'rgba(60,40,20,.95)'; c.lineWidth = Math.max(1, .02 * s); c.beginPath(); c.moveTo(tp[0], tp[1]); c.lineTo(q[0], q[1] - .42 * s); [-1, 1].forEach((e) => { c.moveTo(q[0], q[1] - .42 * s); c.lineTo(q[0] + e * .17 * s, q[1] - .1 * s); }); c.stroke();
        const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], .24 * s); g.addColorStop(0, '#fffbe8'); g.addColorStop(.5, '#ffd98a'); g.addColorStop(1, '#c47a2c'); c.fillStyle = g; c.beginPath(); c.moveTo(q[0] - .17 * s, q[1] - .1 * s); c.bezierCurveTo(q[0] - .22 * s, q[1] + .2 * s, q[0] - .08 * s, q[1] + .26 * s, q[0], q[1] + .27 * s); c.bezierCurveTo(q[0] + .08 * s, q[1] + .26 * s, q[0] + .22 * s, q[1] + .2 * s, q[0] + .17 * s, q[1] - .1 * s); c.fill();
        K.lamps.push([q[0], q[1] + .06 * s, 3.1 * s, .8, .3], [q[0], q[1] + .06 * s, .8 * s, .8, .6]); stones(K, 40, 7, 14, A, 4, (x) => x > bx + .5, .7);
      } },
    { // al-Baqir: morning in the court of a mosque, the sun through the arches
      d: [.24, .735, 1, 1.8], m: [.42, .63, .74, 1.8], ramp: [[0, [250, 214, 150]], [.16, [214, 184, 146]], [.45, [112, 134, 146]], [1, [44, 70, 96]]], L: [0, .2, 1], key: [1.5, 1.08, .62], amb: [.36, .34, .36], haze: [214, 178, 126], fog: 210, sun: { d: [.15, .555], m: [.3, .475], k: 3, a: .95, col: [255, 236, 186] }, cloud: { f: .8, s: 21, lo: .5, a: .5, dark: [128, 128, 132], lit: [255, 232, 190] }, scrim: .42,
      * paint(K) {
        const t = K.tall, zw = 38, x0 = K.at(-.06, zw), x1 = K.at(1.06, zw), w = 5, a = 1.75, y = 2.5, k = 1.3, h1 = 7, A = [.56, .47, .36], D = 5.5; K.L = [(K.sx - K.X0) / K.F, (K.hy - K.sy) / K.F, 1];
        const ln = Math.hypot(...K.L), Lh = [K.L[0], K.L[1]]; K.L = K.L.map((v) => v / ln);
        yield* sky(K);
        const open = (s, h) => archD(((s % w) + w) % w - w / 2, h, a, y, k);
        yield* land(K, { A: [.6, .52, .42], flag: 1.7, rough: .6, vis: (X, Z) => { if (Z > zw) return 0; const tt = zw - Z, h = Lh[1] * tt, s = X + Lh[0] * tt - x0, sf = .05 + tt * .012; const v2 = c01((h - h1) / sf); if (v2 >= 1) return 1.6; const t2 = tt + D; return 1.6 * Math.max(v2, c01(open(s, h) / sf + .5) * c01(open(X + Lh[0] * t2 - x0, Lh[1] * t2) / sf + .5)); } });
        const far = (s, h, o) => { const X = x0 + s, d = Math.hypot((X - (K.sx - K.X0) * (zw + D) / K.F) * .06, (h - 6) * .05), g = Math.exp(-d * 1.5); o[0] = 196 + 59 * g; o[1] = 150 + 92 * g; o[2] = 98 + 104 * g; const v = c01(1 - h * .5), m = t ? .74 : 1; o[0] = (o[0] - 30 * v) * m; o[1] = (o[1] - 30 * v) * m; o[2] = (o[2] - 26 * v) * m; };
        const mt = arcade({ A, w, a, y, k, th: .9, h1, glow: .55, rim: [.4, .46, .42], inside: (s, h, o, n) => { const d = open(s * (1 + D / zw) - (x0 * D / zw) * 0, h); if (d > 0) far(s, h, o); else { const q = Math.exp(-Math.abs(d) * 1.4); o[0] = 84 + 70 * q; o[1] = 62 + 52 * q; o[2] = 44 + 32 * q; } } });
        yield* wall(K, x0, zw, x1, zw, 0, h1, mt);
        { const c = K.c, g = c.createLinearGradient(0, K.pj(0, h1, zw)[1] - 2, 0, K.pj(0, h1, zw)[1] + 5); g.addColorStop(0, 'rgba(255,236,190,.85)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; c.fillRect(0, K.pj(0, h1, zw)[1] - 1, K.W, 6); }
        if (!t) yield* wall(K, -9.6, 9, -13.5, zw, 0, h1, arcade({ A: mul(A, .8), w: 4.8, a: 1.65, y: 2.5, k: 1.2, th: .8, h1, rim: [.36, .42, .4], inside: (s, h, o) => { o[0] = 60; o[1] = 46; o[2] = 36; } }));
        yield* blit(K.c, 0, 0, K.W, K.H, 5, (x, yy, o) => { // the light in the dusty air
          const dx = (x - K.sx) / K.H, dy = (yy - K.sy) / K.H, r = Math.hypot(dx, dy), an = Math.atan2(dy, dx), n = smooth(seg(fbm(an * 5 + 40, r * .35, 3), .36, .7)); o[0] = 255; o[1] = 232; o[2] = 178; o[3] = c01(Math.exp(-r * 2.6) * (.2 + .34 * n * (dy > 0 ? 1 : .35))); }, K);
        K.over = (c) => { const R = .021 * Math.min(K.H, K.W * 1.3), g = c.createRadialGradient(K.sx, K.sy, 0, K.sx, K.sy, R * 7); g.addColorStop(0, 'rgba(255,253,240,1)'); g.addColorStop(.13, 'rgba(255,248,214,1)'); g.addColorStop(.17, 'rgba(255,244,204,.8)'); g.addColorStop(.42, 'rgba(255,232,172,.32)'); g.addColorStop(1, 'rgba(255,220,150,0)'); c.fillStyle = g; c.fillRect(K.sx - R * 7, K.sy - R * 7, R * 14, K.pj(0, h1, zw)[1] - K.sy + R * 7); };
      } },
    { // al-Sadiq: the arcades of a mosque at night, lamp beside lamp down their length and over the floor
      d: [.42, .665, .9, 2.6], m: [.72, .6, .74, 2.6], ramp: [[0, [30, 32, 50]], [.25, [18, 21, 42]], [.6, [9, 11, 27]], [1, [4, 5, 13]]], L: [.4, .7, -.5], key: [.08, .1, .16], amb: [.05, .058, .095], gnd: [80, 50, 24], fog: 150, stars: .9, milky: [.5, .85, .15, .7], scrim: .3,
      * paint(K) {
        const t = K.tall, A = [.62, .5, .36], xa = t ? -5.2 : -8.6, xb = t ? -6.4 : -11, zb = 44, w = 5, a = 1.8, y = 2.7, k = 1.35, h1 = 7.6, ex = K.at(1.06, zb), R = gen(61); yield* sky(K);
        const n1 = Math.floor(Math.hypot(xb - xa, zb - 7) / w), L1 = Array.from({ length: n1 }, (_, i) => { const u = (i + .5) * w / Math.hypot(xb - xa, zb - 7); return [mix(xa, xb, u), mix(7, zb, u)]; }), L2 = Array.from({ length: Math.floor((ex - xb) / w) }, (_, i) => [xb + (i + .5) * w, zb]);
        K.pts = L1.map(([x, z]) => [x + .7, 3.6, z, 1.5, 7]).concat(L2.map(([x]) => [x, 3.4, zb - 1, 1.3, 8]));
        const fl = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 8 + r * 3; i++) { const an = Math.PI * (.06 + .88 * (i + .5) / (8 + r * 3)), rad = 4 + r * 2.7, x = Math.cos(an) * rad * 1.35 + (t ? -.8 : 1.4), z = 29 - Math.sin(an) * rad * .95; if (x > xa + 1) fl.push([x, z]); }
        yield* land(K, { A: [.5, .42, .33], flag: 1.5, rough: .5, sheen: .9, mod: (X, Z, o) => { let g = 0; for (let i = 0; i < fl.length; i++) { const u = X - fl[i][0], v = Z - fl[i][1], r = u * u + v * v; if (r < 9) g += 1 / (1 + r * 5) * (1 - r / 9); } o[0] += 120 * g; o[1] += 70 * g; o[2] += 28 * g; } });
        const inside = (s, h, o, n) => { const u = s - (n + .5) * w, r = (u * u) * .5 + (h - 3) ** 2 * .32, g = 1 / (1 + r), ar = c01(archD(u * 1.12, h, 1.2, 2.2, 1) * 6), j = .85 + .15 * vn(s * 3, h * 3); o[0] = (56 + 196 * g) * j * (1 - .32 * ar); o[1] = (32 + 138 * g) * j * (1 - .38 * ar); o[2] = (16 + 66 * g) * j * (1 - .4 * ar); };
        const mt = arcade({ A, w, a, y, k, th: .9, h1, glow: 1.5, inside, rim: [.18, .44, .48] });
        yield* wall(K, xb, zb, ex, zb, 0, h1, mt); yield* wall(K, xa, 7, xb, zb, 0, h1, mt);
        const c = K.c; [...L2, ...L1.slice().reverse()].forEach(([x, z], i) => { const q = K.pj(x + (i >= L2.length ? .45 : 0), 3.7, z - .4), s = q[2], tp = K.pj(x, 4.9, z); c.strokeStyle = 'rgba(40,24,12,.9)'; c.lineWidth = Math.max(.7, .025 * s); c.beginPath(); c.moveTo(q[0], tp[1]); c.lineTo(q[0], q[1]); c.stroke(); K.lamps.push([q[0], q[1], Math.max(14, 1.9 * s), .85, R(), Math.max(1.4, .13 * s)]); });
        fl.sort((p, q) => q[1] - p[1]).forEach(([x, z]) => { const q = K.pj(x, 0, z), s = q[2]; c.fillStyle = '#5a3418'; c.beginPath(); c.ellipse(q[0], q[1], .17 * s, .07 * s, 0, 0, TAU); c.fill(); flame(K, x, .16, z, .8, .8, R()); });
      } },
    { // al-Kazim: a stone cell, moonlight through its one barred window
      d: [.385, .6, .85, 2.2], m: [.62, .6, .66, 2.2], ramp: [[0, [96, 118, 158]], [.5, [48, 66, 108]], [1, [22, 32, 62]]], L: [-.72, 1.28, 1], key: [1.5, 1.8, 2.4], amb: [.085, .092, .115], warm: [.62, .78, 1.1], fog: 1e4, scrim: .2,
      * paint(K) {
        const t = K.tall, zb = 10, xl = t ? -4.9 : -6.3, wa = t ? -3.85 : -5.15, wb = wa + 1.75, ha = 4.1, hb = 6.1, A = [.4, .37, .34], M = K.L.map((v) => v / K.L[2]), win = (s, h, e) => c01(Math.min(s - wa, wb - s, h - ha, archD(s - (wa + wb) / 2, h - ha, (wb - wa) / 2, 1.3, .35)) / e + .5), bars = (s, h, e) => { let v = 1; for (let i = 1; i < 5; i++) v *= 1 - c01((.045 + e * .4 - Math.abs(s - wa - i * (wb - wa) / 5)) / e); [.6, 1.25].forEach((u) => { v *= 1 - c01((.035 + e * .4 - Math.abs(h - ha - u)) / e); }); return v; };
        const beam = (X, Y, Z) => { const d = zb - Z, e = .02 + d * .012; return win(X + M[0] * d, Y + M[1] * d, e) * bars(X + M[0] * d, Y + M[1] * d, e); };
        const pz = zb - (ha + .9) / M[1], pxx = (wa + wb) / 2 - M[0] * (zb - pz); K.pts = [[pxx, .3, pz, 1.05, 7], [(wa + wb) / 2, 5.2, zb - 1, .5, 5]];
        yield* land(K, { A: [.42, .39, .36], flag: 1.25, rough: 1.3, vis: (X, Z) => (Z < zb ? beam(X, 0, Z) : 0), sheen: .02 });
        const rock = (r, w) => (s, h, px, o, sh) => { const row = Math.floor(h / r), xx = s / w + (row & 1) * .5 + hash(row, 7) * .3, cc = Math.floor(xx), u = (xx - cc - .5) * 2, v = (h / r - row - .5) * 2, bx = Math.sign(u) * Math.abs(u) ** 7, by = Math.sign(v) * Math.abs(v) ** 5, n = fbm(s * 3.2, h * 3.2, 4), nx = (fbm(s * 3.2 + .1, h * 3.2, 4) - n) * 4, ny = (fbm(s * 3.2, h * 3.2 + .1, 4) - n) * 4, j = c01(Math.min((1 - Math.abs(u)) * w, (1 - Math.abs(v)) * r) / .07), dp = c01(1 - fbm(s * .5 + 4, h * .24, 3) * 1.1); sh(o, mul(A, (.62 + .55 * hash(cc, row)) * (.45 + .55 * j) * (.7 + .6 * n) * (1 - .4 * dp)), .5 + .5 * j, 0, 0, bx * .9 + nx, by * .9 + ny); };
        yield* wall(K, xl, 2.1, xl, zb, 0, 11, rock(.62, 1.35), 1.25);
        const bk = rock(.62, 1.35), xr = K.at(1.04, zb);
        yield* wall(K, xl, zb, xr, zb, 0, 11, (s, h, px, o, sh, par) => {
          const X = s + xl, d = Math.min(X - wa, wb - X, h - ha, archD(X - (wa + wb) / 2, h - ha, (wb - wa) / 2, 1.3, .35));
          if (d <= 0) { bk(s, h, px, o, sh); if (d > -.3) { const q = .85 + .3 * c01(1 + d * 4); for (let i = 0; i < 3; i++) o[i] *= q; } return; }
          par(.45); const b = bars(ps + xl, ph, px * 1.5); par(.7); const X2 = ps + xl, e = Math.min(X2 - wa, wb - X2, ph - ha, archD(X2 - (wa + wb) / 2, ph - ha, (wb - wa) / 2, 1.3, .35));
          if (e > 0) { const mx = (X2 - wa) / (wb - wa), my = (ph - ha) / 2, md = Math.hypot((mx - .42) * 1.75, (my - .46) * 2), g = Math.exp(-md * 2.2), n = fbm(mx * 3 + 2, my * 5, 4); o[0] = 40 + 110 * g + 26 * n; o[1] = 56 + 122 * g + 30 * n; o[2] = 98 + 116 * g + 34 * n; const m = c01((.3 - md) / (px * 1.4)); if (m > 0) { const cr = .9 + .1 * vn(mx * 22, my * 22); o[0] += (250 * cr - o[0]) * m; o[1] += (250 * cr - o[1]) * m; o[2] += (244 * cr - o[2]) * m; } }
          else { const q = c01(1 + e * .5); sh(o, mul(A, 1.25), 1, (ph < ha ? 1.5 : .42) * q); }
          const m = .1 + .9 * b; o[0] *= m; o[1] *= m; o[2] *= m;
        });
        yield* blit(K.c, 0, 0, K.W, K.H, 4, (x, yy, o) => { // the shaft: how much lit air the eye looks through
          const dx = (x - K.X0) / K.F, dy = (K.hy - yy) / K.F; const own = win(dx * zb, K.ch + dy * zb, .02) > .5; let g = 0; for (let i = 0; i < 26; i++) { const z = 3 + (i + BAYER[(yy / 4 & 3) * 4 + (x / 4 & 3)]) * .27, Y = K.ch + dy * z; if (Y < 0) break; const d = zb - z; if (win(dx * z + M[0] * d, Y + M[1] * d, .12) > .5) g += (own ? .08 : .27) * (.7 + .6 * vn(dx * z * 1.4, Y * 1.4 + z)); } o[0] = 176; o[1] = 202; o[2] = 250; o[3] = Math.min(.34, g * .13); }, K);
      } },
    { // al-Rida: Tus at first light, a gold dome under the snow of the mountains
      d: [.16, .705, 1.1, 5], m: [.33, .61, .82, 5], ramp: [[0, [244, 196, 164]], [.2, [204, 150, 156]], [.5, [104, 104, 148]], [1, [36, 48, 90]]], L: [-.72, .34, -.6], key: [1.2, .78, .5], amb: [.24, .26, .38], gnd: [88, 74, 72], haze: [206, 164, 160], fog: 420, stars: .12, cloud: { f: .8, s: 41, lo: .52, a: .5, dark: [128, 108, 144], lit: [255, 208, 184] }, scrim: .5,
      * paint(K) {
        const t = K.tall; yield* sky(K);
        yield* hills(K, { h: t ? .26 : .3, f: 1.5, s: 52, A: [.3, .28, .33], fk: .12, snow: .3, n: 520 }); yield* hills(K, { h: .12, f: 1.9, s: 17, A: [.34, .3, .3], fk: .42 });
        const P = DOME(8.4, 15), sh = shadow(K, [[-19, 118, 19, 118, 10], wedge(K, 0, 126, P)]); yield* land(K, { A: [.42, .37, .26], B: [.3, .32, .17], rough: 1.4, vis: sh });
        const R = gen(71), A = [.66, .54, .42]; for (let i = 0; i < 15; i++) { const z = 250 - i * 7; yield* house(K, K.at(((i * .382) % 1) * (t ? .95 : .8) + .02, z), z, 11 + R() * 7, 9, 4.5 + R() * 3.5, mul(A, .85 + .25 * R()), i % 4 === 0 ? .8 : 0, i + 50); }
        const mt = gilt(K, .12, 10, 24);
        yield* wall(K, -19, 118, 19, 118, 0, 10, arcade({ A, w: 5.4, a: 1.75, y: 3.9, k: 1.4, h1: 10, bw: 1, rim: [.15, .42, .5], glow: .5, inside: (s, h, o) => { const g = Math.exp(-((h - 2) ** 2) * .12); o[0] = 52 + 128 * g; o[1] = 42 + 74 * g; o[2] = 44 + 24 * g; } }));
        yield* wall(K, 19, 118, 19, 140, 0, 10, plain(A));
        yield* domed(K, 0, 126, 8.4, 10, 5, mt, { win: [150, 96, 56] });
        yield* wall(K, -5, 116.5, 5, 116.5, 0, 14, (s, h, px, o, sh2) => { const d = archD(s - 5, h, 2.9, 5.6, 2), e = Math.min(s, 10 - s, 14 - h); if (d > 0) { const g = Math.exp(-((h - 3) ** 2) * .05); o[0] = 48 + 170 * g; o[1] = 40 + 108 * g; o[2] = 46 + 40 * g; return; } sh2(o, Math.abs(e - .5) < .17 || (d > -.4 && d < -.12) ? [.95, .7, .28] : mul([.15, .4, .5], .75 + .5 * hash(Math.floor((s + h) * 2.6), Math.floor((s - h) * 2.6)))); });
        yield* wall(K, K.at(-.03, 84), 84, K.at(1.03, 70), 70, 0, 2.2, plain([.56, .45, .35], .7, .24));
        stones(K, 260, 14.5, 70, [.5, .44, .4], 12); grass(K, 260, 15, 66, [.24, .25, .12], 13, undefined, .5); flame(K, 0, 4.5, 116, 5, .55, .3);
      } },
    { // al-Jawad: two gold domes on the river at dusk
      d: [.133, .65, 1.08, 5], m: [.36, .55, .78, 5], ramp: [[0, [222, 158, 104]], [.17, [150, 136, 118]], [.45, [44, 92, 100]], [1, [10, 34, 46]]], L: [.7, .24, -.62], key: [.95, .58, .32], amb: [.13, .2, .23], gnd: [70, 74, 66], haze: [156, 126, 100], fog: 460, sun: { d: [.44, .66], m: [.8, .56], k: 2.3, a: .75, col: [255, 184, 112] }, stars: .3, cloud: { f: .85, s: 63, lo: .52, a: .5, dark: [44, 72, 80], lit: [240, 160, 108] }, scrim: .3,
      * paint(K) {
        const t = K.tall, A = [.6, .5, .38], R = gen(81); yield* sky(K); yield* hills(K, { h: .03, f: 3, s: 9, A: [.2, .24, .2], fk: .4 });
        K.pts = [[0, 2, 108, 1.6, 90], [-20, 2, 110, .8, 40], [22, 2, 110, .8, 40]]; yield* land(K, { A: [.34, .3, .22], rough: 1 });
        for (let i = 0; i < 18; i++) { const z = 230 - i * 5; if (i % 2) palm(K, K.at((i * .382 + .1) % 1, z), z, 10 + 4 * R(), i, (R() - .5) * .1); else yield* house(K, K.at((i * .382 + .3) % 1, z), z, 12 + R() * 6, 9, 5 + R() * 3, mul(A, .75), i % 4 ? 1 : 0, i + 80); }
        const B = (s, h, o) => { const g = Math.exp(-((h - 2.2) ** 2) * .14); o[0] = 50 + 186 * g; o[1] = 36 + 116 * g; o[2] = 24 + 50 * g; }, mt = gilt(K, .3, 9, 22);
        yield* wall(K, -23, 122, 23, 122, 0, 9.5, arcade({ A, w: 5.1, a: 1.7, y: 3.6, k: 1.35, h1: 9.5, bw: 1, inside: B, glow: .9 }));
        yield* wall(K, 23, 122, 23, 142, 0, 9.5, plain(A));
        for (const s of [-1, 1]) yield* domed(K, s * 8.6, 130, 6.4, 9.5, 4.4, mt, { win: [255, 188, 104] });
        for (const s of [-1, 1]) { yield* lathe(K, s * 17.6, 119, MINAR(.88, .92), gilt(K, .3, 3, 30, .8)); const q = K.pj(s * 17.6, 24, 119); K.lamps.push([q[0], q[1], 3.6 * q[2], .5, s + 5]); }
        yield* wall(K, K.at(-.03, 108), 108, K.at(1.03, 108), 108, 0, 1.6, plain([.44, .38, .3], 1, .3));
        [[.5, 11], [.56, 13], [.63, 12], [.69, 13.5], [.02, 12]].forEach(([u, h], i) => palm(K, K.at(t ? u * 1.05 + .02 : u, 109), 109, h, i + 3, i & 1 ? .07 : -.06)); yield;
        for (let i = 0; i < 9; i++) { const u = K.at(.03 + i * .075, 107); flame(K, u, 2.4, 107, 1.5, .7, R()); const q = K.pj(u, 2.2, 107), c = K.c; c.fillStyle = '#ffdf9a'; c.fillRect(q[0] - 1.5, q[1] - 2, 3, 4); }
        yield* water(K, (X) => 16 + 2.4 * vn(X * .3, 4) + 6 * c01((X + (t ? 2 : 1)) * -.12), () => 103, { deep: [9, 30, 38], k0: .82, amp: .9 });
        stones(K, 90, 14, 19, [.3, .27, .22], 14); grass(K, 190, 14.4, 18.6, [.2, .24, .12], 15, (x) => x < K.at(.2, 17) || x > K.at(.52, 17), 1.5);
      } },
    { // al-Hadi: Samarra at sunset, the spiral minaret
      d: [.158, .735, 1.02, 3], m: [.36, .62, .74, 3], ramp: [[0, [250, 178, 98]], [.18, [216, 124, 64]], [.48, [128, 68, 56]], [1, [38, 26, 40]]], L: [.86, .22, -.42], key: [1.35, .74, .34], amb: [.24, .19, .22], haze: [212, 142, 88], fog: 420, sun: { d: [.55, .7], m: [.86, .6], k: 2.4, a: .85, col: [255, 214, 136] }, cloud: { f: 1.05, s: 84, lo: .5, a: .6, dark: [104, 58, 58], lit: [255, 176, 98] }, scrim: .44,
      * paint(K) {
        const t = K.tall, z = 118, A = [.66, .49, .34]; yield* sky(K); yield* hills(K, { h: .04, f: 1.6, s: 24, A: [.4, .28, .22], fk: .45 });
        const tN = 5.2, H0 = 3.4, H1 = 45, pit = (H1 - H0) / tN; // five turns of the ramp, each set back from the one below
        const P = { h0: 0, h1: 51, rm: 17, r: (h, u = 0, w = 1) => { if (h < H0) return 16.8; if (h > H1) return h < 50.2 ? 3.1 : 3.3; const v = (h - H0) / pit - Math.atan2(u, w) / TAU - .5, n = Math.floor(v), k = c01((n + Math.atan2(u, w) / TAU + .5) / tN); return 15.6 - 11.4 * k; } };
        const sh = shadow(K, [wedge(K, 0, z, { ...P, r: (h) => (h > H1 ? 3.1 : 16 - 11 * h / H1) }), [24, 128, 130, 150, 9]]);
        yield* land(K, { A: [.56, .41, .28], B: [.48, .34, .23], rough: 1.5, vis: sh });
        const R = gen(91); for (let i = 0; i < 12; i++) { const zz = 260 - i * 8; yield* house(K, K.at(.32 + ((i * .382) % 1) * .6, zz), zz, 12 + R() * 7, 9, 4.5 + R() * 3, mul(A, .9), i % 3 ? 0 : 1, i + 9); }
        for (let i = 0; i < 6; i++) { const zz = 190 - i * 9; palm(K, K.at(t ? .6 + i * .07 : .36 + (i * .382 % 1) * .34, zz), zz, 9 + 3 * R(), i + 9, (R() - .5) * .1); } yield;
        yield* wall(K, 22, 126, K.at(1.03, 150), 150, 0, 9.4, plain(A, 1, .36)); // the long wall of the great mosque, with its round buttresses
        for (let i = 7; i >= 0; i--) { const u = i / 7, zz = mix(126, 150, u), x = mix(22, K.at(1, 150), u); yield* lathe(K, x, zz - .5, profile([[2.5, 0], [2.3, 9.9]]), (f, h, r, nx, ny, nz, px, o, X, Z) => shade(K, o, mul(A, stone(f * r, h, px, 1, .36)), nx, ny, nz, X, h, Z)); }
        yield* wall(K, -18, z - 17, 18, z - 17, 0, 3.4, (s, h, px, o, sh2) => { const n = Math.floor(s / 3), d = archD(s - (n + .5) * 3, h, .85, 1.5, .5); sh2(o, mul(A, stone(s, h, px, 1, .34) * (d > 0 ? .72 : 1)), d > 0 ? .7 : 1); }); yield* wall(K, 18, z - 17, 18, z + 17, 0, 3.4, plain(A));
        yield* lathe(K, 0, z, P, (f, h, r, nx, ny, nz, px, o, X, Z) => {
          let e = 1, k = stone(f * r, h, px, 1.1, .4), al = 1; const w = Math.sqrt(1 - Math.min(1, (nx) ** 2));
          if (h > H0 && h < H1) { const v = (h - H0) / pit - f / TAU - .5, g = v - Math.floor(v); e = 1 - .5 * Math.exp(-g * 9); if (g > .9) { k *= 1.3; al = 1.15; } else if (g > .87) k *= .6; else { const n = Math.max(6, Math.round(r * 2.1)), u = ((f / TAU * n) % 1 + 1) % 1 - .5, d = archD(u * TAU * r / n, (g - .3) * pit, .55, 1.6, .4); if (d > 0) { k *= .74; e *= .8; } } }
          else if (h >= H1) { const u = ((f / TAU * 8) % 1 + 1) % 1 - .5, d = archD(u * TAU * r / 8, h - H1 - .5, .62, 2, .4); if (d > 0) { k *= .42; e = .7; } }
          shade(K, o, mul(A, k), nx, 0, -Math.sqrt(Math.max(0, 1 - nx * nx)), X, h, Z, al, e);
        }, .6);
        stones(K, 320, 11, 80, [.5, .37, .27], 17); grass(K, 90, 12, 50, [.3, .22, .11], 18, undefined, .4);
      } },
    { // al-'Askari: the walls of the garrison town at night, torches on the towers
      d: [.3, .7, .98, 2.6], m: [.46, .62, .74, 2.6], ramp: [[0, [44, 40, 56]], [.2, [28, 28, 48]], [.55, [13, 15, 33]], [1, [5, 6, 16]]], L: [-.6, .6, -.5], key: [.13, .16, .25], amb: [.055, .064, .11], gnd: [60, 36, 20], fog: 190, stars: .85, cloud: { f: .8, s: 95, lo: .5, a: .4, dark: [22, 24, 42], lit: [62, 62, 88] }, warm: [1.6, .78, .28], scrim: .26,
      * paint(K) {
        const t = K.tall, A = [.58, .46, .35], h1 = 9.5, ax = t ? -9.5 : -17.5, az = 33, bx = t ? 34 : 62, bz = 104, len = Math.hypot(bx - ax, bz - az), R = gen(101); yield* sky(K); yield* hills(K, { h: .06, f: 1.5, s: 66, A: [.3, .28, .3], fk: .5 });
        const at = (s) => [mix(ax, bx, s / len), mix(az, bz, s / len)], TW = Array.from({ length: 6 }, (_, i) => at(i * (len / 5.02))), nx = (bz - az) / len, nz = -(bx - ax) / len;
        K.pts = TW.map(([x, z]) => [x - nx * -4.6 * 0 + nx * 4.4, 7, z + nz * 4.4, 3.4, 9]); const mid = TW.slice(0, 5).map((p, i) => [(p[0] + TW[i + 1][0]) / 2 + nx * 1.1, (p[1] + TW[i + 1][1]) / 2 + nz * 1.1]); mid.forEach(([x, z]) => K.pts.push([x, 5.2, z, 2.2, 8]));
        yield* land(K, { A: [.46, .37, .28], rough: 1.6, B: [.38, .31, .23] });
        const cren = (s, h, px, top, w, d) => { const u = ((s / w) % 1 + 1) % 1; return c01((top - d - h) / px + .5) || c01((.31 - Math.abs(u - .5)) * w / px + .5); };
        for (let i = 0; i < 6; i++) { const s = 20 + i * 14, [x, z] = at(s); yield* house(K, x + 16, z + 34, 13, 8, 11 + R() * 5, mul(A, .8), R() < .7 ? 1 : 0, i + 4); }
        yield* wall(K, ax, az, bx, bz, 0, h1, (s, h, px, o, sh) => { const top = h > h1 - 1.5, sl = Math.min(.12 - Math.abs(((s / 3.6) % 1 + 1) % 1 * 3.6 - 1.8), .8 - Math.abs(h - 5.6)); sh(o, mul(A, stone(s, h, px, .95, .36) * (sl > 0 ? .15 : 1) * (top ? 1.1 : 1) * (Math.abs(h - h1 + 1.6) < .14 ? .5 : 1) * (1 - .35 * Math.exp(-h)))); return cren(s, h, px, h1, 1.7, .95); });
        for (let i = 5; i >= 0; i--) { const [x, z] = TW[i], r = 3.7, top = 12.6; yield* lathe(K, x, z, profile([[4.3, 0], [r, 3], [r * .95, 10.4], [r * 1.12, 10.9], [r * 1.12, top]]), (f, h, rr, ax2, ny, az2, px, o, X, Z) => { shade(K, o, mul(A, stone(f * rr, h, px, .95, .36) * (Math.abs(h - 10.65) < .2 ? .55 : 1) * (Math.abs(f - .1) < .035 && Math.abs(h - 5.5) < .8 ? .15 : 1)), ax2, ny, az2, X, h, Z); return cren(f * rr, h, px, top, 1.55, 1); }); const q = K.pj(x + nx * 4.4, 7.1, z + nz * 4.4); K.lamps.push([q[0], q[1], 4.6 * q[2], .8, R(), 0, .5 * q[2]]); }
        mid.forEach(([x, z]) => { const q = K.pj(x, 5.3, z); K.lamps.push([q[0], q[1], 3.6 * q[2], .7, R(), 0, .42 * q[2]]); });
        stones(K, 300, 8.6, 60, [.44, .37, .31], 19); grass(K, 50, 9, 40, [.3, .27, .14], 20, undefined, .4);
      } },
    { // al-Mahdi: the sky before dawn over open land. No building, no figure
      d: [.36, .72, 1, 6], m: [.3, .66, .74, 6], ramp: [[0, [196, 206, 182]], [.1, [146, 176, 178]], [.28, [72, 104, 146]], [.6, [24, 38, 86]], [1, [7, 10, 32]]], L: [-.1, .3, 1], key: [.5, .52, .4], amb: [.24, .32, .4], haze: [150, 172, 170], fog: 230, fog0: 60, sun: { d: [.33, .74], m: [.3, .67], k: 2.5, a: .9, flat: 2.3, col: [246, 236, 196] }, stars: 1, cloud: { f: .7, s: 128, lo: .53, a: .5, dark: [52, 74, 116], lit: [240, 214, 176] }, scrim: .26, dawn: 1,
      * paint(K) {
        yield* sky(K); yield* hills(K, { h: .13, f: 1.1, s: 14, A: [.2, .25, .32], fk: .5 }); yield* hills(K, { h: .07, f: 1.8, s: 36, A: [.15, .2, .25], fk: .28 });
        yield* land(K, { A: [.26, .3, .24], B: [.2, .27, .17], rough: 1.6 });
        const pool = (X) => 46 + 13 * vn(X * .035 + 4, 2) + 3 * vn(X * .2, 7); yield* water(K, pool, (X) => 118, { deep: [16, 30, 46], k0: .9, amp: .5 });
        yield* blit(K.c, 0, K.hy - 24, K.W, K.hy + K.H * .14, 4, (x, y, o) => { const d = (y - K.hy) / K.H, n = fbm(x / K.H * 2.2, d * 16 + 5, 4); o[0] = 196; o[1] = 208; o[2] = 200; o[3] = c01(Math.exp(-(((d - .018) / .034) ** 2)) * (n * 1.5 - .32)) * .62; }, K); // mist on the water
        stones(K, 220, 21, 56, [.2, .22, .24], 23, (x, z) => z < pool(x) - 1, 2); grass(K, 900, 22, 54, [.24, .32, .2], 24, (x, z) => z < pool(x) && vn(x * .22, z * .22) > .42, .62);
      } },
  ];

  const N = N12.length, at = (i) => .05 + i * .072;
  S.line = {
    init(host, st) {
      st.cv = host.querySelector('canvas'); st.ctx = st.cv.getContext('2d'); st.set = [];
      st.lamp = sprite([[0, 'rgba(255,226,160,1)'], [.08, 'rgba(255,196,112,.62)'], [.3, 'rgba(255,150,70,.17)'], [.62, 'rgba(240,120,50,.04)'], [1, 'rgba(240,110,40,0)']], 256);
      st.soft = sprite([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,255,255,.42)'], [.55, 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]);
      const r = gen(4711); st.stars = Array.from({ length: 1100 }, () => [r(), r() ** 1.15, r() ** 2.6, r()]);
    },
    frame(p, t, host, st) {
      const cv = st.cv, c = st.ctx, narrow = innerWidth <= 640, d = Math.min(2, devicePixelRatio || 1);
      if (fit(cv, Math.min(1, 1.5 / d))) st.set = [];
      const W = cv.width, H = cv.height, dpr = W / (cv.clientWidth || W);
      const get = (j) => st.set[j] ||= (() => { const K = world(N12[j], W, H, narrow, .7); K.job = K.paint(K); return K; })();
      const done = (K, ms) => { const e = performance.now() + ms; while (K.job && performance.now() < e) if (K.job.next().done) K.job = null; return K; };
      let i = 0; while (i < N - 1 && p >= at(i + 1) - .02) i++;
      const k = i > 0 ? smooth(seg(p, at(i) - .02, at(i) + .004)) : 1;
      if (k < 1) done(get(i - 1), 1e6);
      done(get(i), 1e6);
      st.next = () => { const j = [i + 1, i - 1, i + 2, i - 2].find((v) => v >= 0 && v < N && (!st.set[v] || st.set[v].job)); return j === undefined ? null : get(j); };
      if (!st.tm) { const step = () => { const K = st.next(); st.tm = K && (done(K, 6), setTimeout(step, 4)); }; st.tm = setTimeout(step, 4); } // the neighbours are painted between frames
      st.set.forEach((K, j) => { if (Math.abs(j - i) > 2) { K.back.width = K.front.width = 0; delete st.set[j]; } });

      const draw = (g, j) => {
        const K = st.set[j], q = Math.min(1.2, Math.max(0, (p - at(j) + .02) / .092)), z = 1 + .05 * q, zb = 1 + .014 * q, ox = K.X0, oy = K.hy;
        const lay = (s) => g.setTransform(s, 0, 0, s, ox * (1 - s), oy * (1 - s));
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; lay(zb); g.drawImage(K.back, 0, 0, W, H);
        if (K.stars) { g.fillStyle = '#f4efe2'; st.stars.forEach(([x, y, m, tk]) => { const Y = y * oy, a = K.stars * (.22 + .78 * m) * (.76 + .24 * Math.sin(t * (1.1 + tk * 2.4) + tk * 60)) * c01((1 - y) * 3.4 - .25) * (K.dawn ? c01(1.2 - y * 1.5) * (1 - .55 * q) : 1); if (a < .02) return; const s = (.65 + 1.75 * m) * dpr; g.globalAlpha = Math.min(1, a); g.fillRect(x * W, Y, s, s); if (m > .62) { g.globalAlpha *= .45; g.drawImage(st.soft, x * W - s * 3, Y - s * 3, s * 7, s * 7); } }); g.globalAlpha = 1; }
        if (K.sun?.disc) { const R = K.sun.disc * Math.min(H, W * 1.3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75; g.drawImage(st.lamp, K.sx - R * 8, K.sy - R * 8, R * 16, R * 16); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const s = g.createRadialGradient(K.sx, K.sy, R * .8, K.sx, K.sy, R * 1.06); s.addColorStop(0, '#fff6da'); s.addColorStop(1, 'rgba(255,236,186,0)'); g.fillStyle = s; g.beginPath(); g.arc(K.sx, K.sy, R * 1.06, 0, TAU); g.fill(); }
        if (K.dawn) { // the light grows along the horizon as the scroll goes on, and an old moon stands before it
          const x = K.sx, R = Math.max(W, H) * .62, s = g.createRadialGradient(x, oy, 0, x, oy, R), a = .1 + .5 * smooth(c01(q)); g.save(); g.translate(0, oy); g.scale(1, .55); g.translate(0, -oy); s.addColorStop(0, `rgba(255,240,196,${a.toFixed(3)})`); s.addColorStop(.4, `rgba(206,226,196,${(a * .4).toFixed(3)})`); s.addColorStop(1, 'rgba(160,200,200,0)'); g.fillStyle = s; g.fillRect(-W, -H, W * 3, H * 2 + oy); g.restore();
          const mr = H * (narrow ? .02 : .026), mx = W * (narrow ? .2 : .53), my = H * (narrow ? .345 : .2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .22; g.drawImage(st.soft, mx - mr * 6, my - mr * 6, mr * 12, mr * 12); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
          g.save(); g.translate(mx, my); g.rotate(2.2); g.fillStyle = 'rgba(150,170,200,.1)'; g.beginPath(); g.arc(0, 0, mr, 0, TAU); g.fill(); g.fillStyle = '#fbf6e2'; g.beginPath(); g.arc(0, 0, mr, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, mr * .74, mr, 0, Math.PI / 2, -Math.PI / 2, true); g.fill(); g.restore();
        }
        lay(z); g.drawImage(K.front, 0, 0);
        K.live?.(g, t);
        g.globalCompositeOperation = 'lighter';
        K.lamps.forEach(([x, y, r, a, f, s, fl]) => { const w = .86 + .14 * Math.sin(t * (5 + f * 5) + f * 40) * Math.sin(t * (2.3 + f * 2) + f * 9); g.globalAlpha = Math.min(1, a * w); g.drawImage(st.lamp, x - r, y - r, r * 2, r * 2); if (s) { g.fillStyle = '#fff0c4'; g.beginPath(); g.ellipse(x, y, s * .7, s * 1.2, 0, 0, TAU); g.fill(); } if (fl) { g.globalAlpha = .95; const e = Math.sin(t * 7 + f * 30) * .16 * fl; [[1, 'rgba(255,140,50,.85)'], [.6, 'rgba(255,226,150,.95)']].forEach(([u, col]) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - fl * .3 * u, y); g.quadraticCurveTo(x - fl * .42 * u, y - fl * .55 * u, x + e, y - fl * 1.5 * u * w); g.quadraticCurveTo(x + fl * .42 * u, y - fl * .5 * u, x + fl * .3 * u, y); g.quadraticCurveTo(x, y + fl * .25 * u, x - fl * .3 * u, y); g.fill(); }); } });
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        // a calm place behind the name
        const en = !narrow && document.documentElement.classList.contains('en'), s = K.scrim + (en ? .3 : 0), ik = mixc([6, 8, 14], [K.lut[384], K.lut[385], K.lut[386]], .16).map(Math.round).join(); if (narrow) { const v = g.createLinearGradient(0, 0, 0, H * .36); v.addColorStop(0, `rgba(${ik},${(s + .2).toFixed(2)})`); v.addColorStop(.7, `rgba(${ik},${(s + .08).toFixed(2)})`); v.addColorStop(1, `rgba(${ik},0)`); g.fillStyle = v; g.fillRect(0, 0, W, H * .36); }
        else { g.save(); g.translate(W * (en ? .26 : .375), H * (en ? .57 : .475)); g.scale(1, en ? .62 : .52); const v = g.createRadialGradient(0, 0, 0, 0, 0, W * (en ? .42 : .34)); v.addColorStop(0, `rgba(${ik},${(s + .06).toFixed(2)})`); v.addColorStop(.5, `rgba(${ik},${(s * .72).toFixed(2)})`); v.addColorStop(1, `rgba(${ik},0)`); g.fillStyle = v; g.fillRect(-W, -H * 2, W * 2, H * 4); g.restore(); }
        if (K.over) { lay(z); K.over(g); g.setTransform(1, 0, 0, 1, 0, 0); }
      };
      c.setTransform(1, 0, 0, 1, 0, 0);
      if (k < 1) {
        draw(c, i - 1); const m = st.mix ||= canvas(1, 1); if (m.width !== W || m.height !== H) { m.width = W; m.height = H; }
        draw(st.mc ||= m.getContext('2d'), i); c.globalAlpha = k; c.drawImage(m, 0, 0); c.globalAlpha = 1;
      } else draw(c, i);

      // ---- the frame: darker edges, the calm side under the chain, a fine grain ----
      const vg = c.createRadialGradient(W * .4, H * .55, Math.max(W, H) * .36, W * .4, H * .55, Math.max(W, H) * .85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      if (!st.fade || st.fade.width !== W || st.fade.height !== H) { // on a phone the chain begins at .4 of the height, so the sky above it is left clear
        st.fade = canvas(W, H); const q = st.fade.getContext('2d'), f = q.createLinearGradient(W * (narrow ? .42 : .47), 0, W * (narrow ? .7 : .8), 0); f.addColorStop(0, 'rgba(13,14,11,0)'); f.addColorStop(1, `rgba(13,14,11,${narrow ? .88 : .92})`); q.fillStyle = f; q.fillRect(0, 0, W, H);
        if (narrow) { const v = q.createLinearGradient(0, H * .24, 0, H * .41); v.addColorStop(0, 'rgba(0,0,0,.25)'); v.addColorStop(1, 'rgba(0,0,0,1)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = v; q.fillRect(0, 0, W, H); }
      }
      c.drawImage(st.fade, 0, 0);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
