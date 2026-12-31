// النور في الأصلاب: "from the tree from which He brought forth His prophets". A great old tree alone on a rocky rise by
// night, a valley of mist and ranges of hills behind it. Its trunk carries the lineage, عدنان at the root and each son a
// step higher. With the scroll the light climbs in the wood: where it passes, the name lights, the fissures of the bark
// glow from within and the boughs that leave the trunk at that height come into leaf; at the crown the boughs flower
// round the name of the Prophet ﷺ while the first dawn touches the horizon. Names only, no figure, no orb.
//
// Metres, x from the trunk to the right, y up from the root, z away from the eye; the tree stands at z = ZT. The tree is
// painted once (a depth buffer of tapered limbs, bark relief, moonlight, its own shadows), the land once per size (a
// height field marched column by column). A frame only places the finished layers, the leaves and the names.
//
// All the painting is generators cut into small steps. A pump runs them in slices of a few milliseconds with room for
// frames between; tree and land are painted small first (a fiftieth of the work), then fine. No frame waits for the fine ones.
(() => {
  const NASAB = ['عدنان', 'مَعَدّ', 'نِزار', 'مُضَر', 'إلياس', 'مُدرِكة', 'خُزَيمة', 'كِنانة', 'النَّضر', 'مالك', 'فِهر', 'غالب', 'لُؤَيّ', 'كَعب', 'مُرّة', 'كِلاب', 'قُصَيّ', 'عبد مَناف', 'هاشم', 'عبد المطّلب', 'عبد الله', 'مُحَمَّد ﷺ'];
  const N = NASAB.length, Y0 = 1.05, STEP = .77, YTOP = 17.75, ZT = 22;
  const nameY = (i) => (i === N - 1 ? YTOP : Y0 + STEP * i);
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const rand = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const sprite = (stops, n = 128) => {
    const c = canvas(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, n, n);
    return c;
  };
  const curve = (K, y) => { let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; return mix(K[i][1], K[i + 1][1], smooth(seg(y, K[i][0], K[i + 1][0]))); };
  const LAT = (() => { const r = rand(77), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
  const vn = (x, y) => { // smooth value noise, 0 to 1
    const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const a = (yi & 255) << 8, b = (yi + 1 & 255) << 8, c = xi & 255, d = xi + 1 & 255, p = LAT[a + c], q = LAT[b + c];
    const t = p + (LAT[a + d] - p) * u; return t + (q + (LAT[b + d] - q) * u - t) * v;
  };
  const MOON = [-.62, .56, .55]; // towards the moon: left, above, and on the eye's side

  // ---------------------------------------------------------------- the tree
  const TX0 = -11.2, TY1 = 23, TWm = 22.4, THm = 25;
  const HALF = [[-.6, 2.9], [.6, 2.3], [2.4, 1.85], [6, 1.62], [10, 1.4], [14, 1.05], [16.4, .75], [18, .4]];
  const hw = (y) => curve(HALF, y), axis = (y) => (.34 * Math.sin(y * .34 + .5) - .16) * smooth(seg(y, 0, 3)) * (1 - smooth(seg(y, 14, 17.5)));
  const put = function* (g, I) { for (let y = 0; y < I.height; y += 48) { g.putImageData(I, 0, 0, 0, y, I.width, 48); yield; } }; // a large picture, handed over in strips
  let BONES = null, TREE = null;
  function* growBones() {
    const r = rand(4157), segs = [], tips = [];
    // a limb through points [x, y, z, radius, the height the light must reach before it lights]
    const tube = (P, trunk = 0) => { const uo = r() * 60; let s = r() * 40; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, s, s + l, trunk, uo]); s += l; } };
    const branch = (x, y, z, ang, len, rad, lv, ar) => { // its own bends, and the branches off it
      const n = lv > 1 ? 7 : 4, P = [[x, y, z, rad, ar]], up = lv > 1 ? .1 : .05, bow = (r() - .5) * .22; let a = ang;
      for (let i = 1; i <= n; i++) {
        a += bow + (r() - .5) * .34; a -= Math.sin(a) * up; // it leans back towards the sky
        x += Math.sin(a) * len / n; y += Math.cos(a) * len / n; z += (r() - .5) * .16 * len / n;
        const k = i / n, rr = Math.max(.014, rad * (1 - .72 * k)); P.push([x, y, z, rr, ar + k * len * .2]);
        if (lv > 0 && i > (lv > 1 ? 1 : 0)) {
          const sd = (i + (len * 10 | 0)) % 2 ? 1 : -1;
          branch(x, y, z, a + sd * (.5 + r() * .5), len * (.62 - .2 * k) * (.75 + r() * .5), rr * .68, lv - 1, ar + k * len * .2);
          if (lv === 1 && r() < .6) branch(x, y, z, a - sd * (.4 + r() * .6), len * .4, rr * .55, 0, ar + k * len * .2);
        }
      }
      if (lv < 2) tips.push([x, y, ar + len * .2]);
      tube(P);
    };
    // the trunk: stems grown together, so it is fluted like an old tree's
    for (let j = 0; j < 11; j++) {
      const f = -1 + 2 * j / 10, ph = r() * 9, top = 15.6 - Math.abs(f) * 3.4 - r() * 1.6, P = [];
      for (let y = -.7; y <= top; y += .4) {
        const w = hw(y), tw = f + .1 * Math.sin(y * .5 + ph);
        P.push([axis(y) + tw * w * .8, y, Math.sqrt(Math.max(0, 1 - tw * tw)) * w * .5 + .12 * Math.sin(y * .7 + ph * 2), w * (.3 + .05 * Math.sin(ph + y * .4)) * (1 - .8 * smooth(seg(y, top - 2.6, top))), y]);
      }
      tube(P, 1);
    }
    { const P = []; for (let y = -.6; y <= 15.8; y += .4) P.push([axis(y) + .7 * smooth(seg(y, 13, 15.8)), y, -.1 - .5 * seg(y, 13, 15.8), hw(y) * .84 * (1 - .9 * smooth(seg(y, 12, 15.8))), y]); tube(P, 1); } // the heart
    // the roots, gripping the rock
    for (let j = 0; j < 13; j++) {
      const f = -1 + 2 * j / 12 + (r() - .5) * .1, len = 1.6 + Math.abs(f) * 3 + r() * 1.5, dn = .55 + (1 - Math.abs(f)) * .9, ph = r() * 9, P = [], n = 12;
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = f * 1.9 + Math.sign(f || 1) * Math.abs(f) ** .6 * len * k + Math.sin(k * 7 + ph) * .16 * k * len * .4;
        P.push([x, 1.5 * (1 - k) ** 3 * (.5 + .5 * Math.abs(f)) - dn * k ** .9 + .1 * Math.sin(k * 9 + ph), hw(.3) * .5 * Math.sqrt(1 - Math.min(1, f * f)) + k * .9, mix(.56, .07, k ** .7), k * .9]);
      }
      tube(P);
    }
    // the boughs: [side, height on the trunk, reach, rise, thickness]
    let bi = -1;
    for (const [sd, hb, re, ri, th] of [[-1, 6.1, 7.6, 2.2, .6], [1, 7.3, 7.7, 2.4, .6], [-1, 8.9, 7.9, 3.7, .56], [1, 10.1, 7.4, 3.9, .54], [-1, 11.5, 6.2, 4.7, .48], [1, 12.6, 5.9, 4.7, .46], [-1, 13.8, 4.5, 4.7, .4], [1, 14.7, 4.2, 4.6, .38], [-1, 5, 4.6, .9, .34], [1, 5.6, 3.8, 1.3, .32]]) {
      bi++;
      const x0 = axis(hb) + sd * hw(hb) * .55, B = [[x0, hb - 1.6], [x0 + sd * 1.1, hb + .5], [sd * re * .62, hb + ri * .1], [sd * re, hb + ri]], P = [], n = 16, ph = r() * 9, zz = bi % 3 ? -.5 : .1;
      for (let i = 0; i <= n; i++) {
        const k = i / n, q = 1 - k, w = [q * q * q, 3 * q * q * k, 3 * q * k * k, k * k * k], at = (e) => w[0] * B[0][e] + w[1] * B[1][e] + w[2] * B[2][e] + w[3] * B[3][e];
        const x = at(0), y = at(1) + Math.sin(k * 8 + ph) * .26 * Math.sin(k * Math.PI), rr = th * (1 - .74 * k ** .8), ar = hb - .9 + k * re * .2;
        P.push([x, y, zz, rr, ar]);
        if (i > 4) { yield; const v = i % 2 ? 1 : -1, a = sd * (v > 0 ? .25 + r() * .5 : 1.35 + r() * .5); branch(x, y, zz + (r() - .5) * .3, a, (v > 0 ? 2.9 : 1.9) * (1.1 - .45 * k) * (.8 + r() * .4), rr * .6, v > 0 ? 2 : 1, ar); }
      }
      tube(P);
    }
    // the leaders at the top part and close again: the crown holds a clearing for the last name
    for (const [sd, w] of [[-1, 1.95], [1, 2.05]]) {
      const P = [], n = 14;
      for (let i = 0; i <= n; i++) {
        const k = i / n, y = 12.6 + 7.7 * k, x = axis(y) + sd * (.32 + w * smooth(c01(k * 1.6 - .1)) - .8 * smooth(seg(k, .7, 1))), rr = .74 * (1 - .87 * k ** .75), ar = 12.8 + 4.4 * k;
        P.push([x, y, -.2, rr, ar]);
        if (i > 6) { yield; branch(x, y, -.3, sd * (.2 + r() * .9), 2 * (1.15 - .5 * k), rr * .6, 1, ar); }
      }
      tube(P);
    }
    yield;
    // ---- where the leaves and the blossom sit: none in front of the names ----
    const clump = [], bloom = [];
    const clear = (x, y, q) => (y < 16.7 && Math.abs(x - axis(y)) < 2.05 + q) || (Math.abs(x) < 2.3 + q * .6 && Math.abs(y - YTOP) < .85 + q * .6);
    for (let i = tips.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [tips[i], tips[j]] = [tips[j], tips[i]]; }
    let n = 0;
    for (const [x, y, ar] of tips) {
      if (++n % 100 === 0) yield;
      const q = .62 + r() * .42; if (y < 4.2 || y > 20.7 || clump.some((e) => (e.x - x) ** 2 + (e.y - y) ** 2 < .38)) continue;
      clump.push({ x, y, q, ar: Math.min(17.3, ar + r() * .35), back: clear(x, y, q * .8) || r() < .36, v: r() * 6 | 0, a: r() * 1.2 - .6, ph: r() * TAU, tone: Math.hypot(x, (y - 13) * .7) / 8.6 + (r() - .5) * .3, sun: (-x * .5 + (y - 11.5) * .75) / 6 + (r() - .5) * .7 });
    }
    clump.sort((a, b) => a.y - b.y);
    clump.forEach((q) => {
      const e = Math.hypot(q.x, (q.y - YTOP) * 1.15); if (q.back || r() > 1.25 - e / 7) return;
      for (let i = 0; i < 4; i++) { const x = q.x + (r() - .5) * q.q * 2, y = q.y + (r() - .35) * q.q * 1.6; if (!clear(x, y, .2)) bloom.push({ x, y, q: .26 + r() * .24, d: e / 9 + r() * .15, v: r() * 4 | 0, a: r() * TAU }); }
    });
    BONES = { segs, clump, bloom };
  }
  function* carve(TS) { // the tree as a picture of TS pixels to the metre
    const { segs, clump, bloom } = BONES, fine = TS === 50;
    // ---- the depth buffer: the nearest surface, how far round the limb and how far along it each pixel lies ----
    const w = Math.round(TWm * TS), h = Math.round(THm * TS), n = w * h;
    const Z = new Float32Array(n).fill(-99); yield;
    const U = new Float32Array(n), V = new Float32Array(n), C = new Float32Array(n), A = new Float32Array(n), RR = new Float32Array(n); let work = 0;
    for (let i = 0; i < segs.length; i++) {
      const [a, b, s0, s1, trunk, uo] = segs[i], ax = (a[0] - TX0) * TS, ay = (TY1 - a[1]) * TS, bx = (b[0] - TX0) * TS, by = (TY1 - b[1]) * TS, ra = a[3] * TS, rb = b[3] * TS, rm = Math.max(ra, rb) + 1;
      const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, il = 1 / Math.sqrt(l2);
      const X0 = Math.max(0, Math.floor(Math.min(ax, bx) - rm)), X1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + rm)), YA = Math.max(0, Math.floor(Math.min(ay, by) - rm)), YB = Math.min(h - 1, Math.ceil(Math.max(ay, by) + rm));
      for (let y = YA; y <= YB; y++) { if ((work += X1 - X0 + 9) > 6000) { work = 0; yield; } for (let x = X0; x <= X1; x++) {
        const px = x - ax, py = y - ay, k = c01((px * dx + py * dy) / l2), ex = px - dx * k, ey = py - dy * k, d = Math.sqrt(ex * ex + ey * ey), rr = ra + (rb - ra) * k;
        if (d > rr + .5) continue;
        const o = y * w + x; let cov = Math.min(1, rr + .5 - d); if (!fine) cov *= Math.min(1, .25 + rr);
        if (trunk && y > (TY1 + .1) * TS) { const xm = TX0 + x / TS; cov *= c01((TY1 + .62 - .09 * xm * xm + .3 * vn(xm * 3, 4) - y / TS) * 7); if (!cov) continue; } // the foot goes into the rock
        const z = (a[2] + (b[2] - a[2]) * k) * TS + Math.sqrt(Math.max(0, rr * rr - d * d));
        if (cov > C[o]) C[o] = cov;
        if (z > Z[o]) { Z[o] = z; const sg = (ex * dy - ey * dx) * il; U[o] = Math.asin(Math.max(-1, Math.min(1, sg / Math.max(.6, rr)))) * rr / TS + uo; V[o] = trunk ? y / TS : s0 + (s1 - s0) * (px * dx + py * dy) / l2; A[o] = a[4] + (b[4] - a[4]) * k; RR[o] = rr / TS; }
      } }
    }
    yield;
    // ---- the bark: long plates and the fissures between them, pressed into the surface ----
    const FI = new Float32Array(n);
    for (let o = 0; o < n; o++) {
      if (o % 8000 === 0) yield;
      if (!C[o] || RR[o] < .05) continue;
      const u = U[o], v = V[o], am = Math.min(1, RR[o] * 1.7), wx = (vn(u * 1.1 + 9, v * .7) - .5) * .9;
      const a = Math.abs(2 * vn((u + wx) * 4.2, v * .62 + 31) - 1), b = Math.abs(2 * vn((u + wx) * 10, v * 1.9 + 7) - 1), g = vn(u * 26, v * 15);
      FI[o] = 1 - Math.min(1, a * 3.1) * (.55 + .45 * Math.min(1, b * 2.6)); // 1 in the depth of a fissure
      Z[o] += TS * am * (.13 * Math.min(1, a * 2.4) + .05 * Math.min(1, b * 2) + .022 * g);
    }
    yield;
    // ---- how much sky each point sees: its depth against the mean depth round it ----
    const R = 9, S0 = new Float64Array(w + 1), S1 = new Float64Array(w + 1), hz = new Float32Array(n), hc = new Float32Array(n), AO = new Float32Array(n);
    for (let y = 0; y < h; y++) {
      const o = y * w; if (y % 16 === 0) yield;
      for (let x = 0; x < w; x++) { const q = C[o + x] > 0 ? 1 : 0; S0[x + 1] = S0[x] + (q ? Z[o + x] : 0); S1[x + 1] = S1[x] + q; }
      for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1); hz[o + x] = S0[b] - S0[a]; hc[o + x] = S1[b] - S1[a]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0, q = 0; if (x % 12 === 0) yield;
      for (let y = -R; y < h; y++) {
        const i = (y + R) * w + x, j = (y - R - 1) * w + x, o = y * w + x;
        if (y + R < h) { s += hz[i]; q += hc[i]; }
        if (j >= 0) { s -= hz[j]; q -= hc[j]; }
        if (y >= 0 && C[o]) AO[o] = 1 / (1 + Math.max(0, s / q - Z[o] + 2) * (fine ? .13 : 6.5 / TS));
      }
    }
    yield;
    // ---- the light: the moon, with the limbs' shadows on each other; and, apart, the glow from within ----
    const cv = canvas(w, h), gl = canvas(w, h), g1 = cv.getContext('2d'), g2 = gl.getContext('2d'), I1 = g1.createImageData(w, h); yield;
    const I2 = g2.createImageData(w, h), D1 = I1.data, D2 = I2.data;
    const lx = MOON[0], ly = -MOON[1], lz = MOON[2], d = rand(5);
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const o = y * w + x; if (!C[o]) continue;
        const z = Z[o], at = (q) => (C[q] ? Math.max(z - 9, Math.min(z + 9, Z[q])) : z - 1.6);
        let nx = at(o - 1) - at(o + 1), ny = at(o - w) - at(o + w), nz = 2; const nl = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= nl; ny *= nl; nz *= nl;
        let sh = 1;
        if (RR[o] > .04) for (let i = 1, q = 3; i < 11; i++, q *= 1.42) { const sx = x + lx * q | 0, sy = y + ly * q | 0; if (sx < 0 || sy < 0 || sx >= w) break; const e = Z[sy * w + sx] - z - lz * q; if (e > 0 && e < 90) { sh = Math.min(sh, 1 - Math.min(1, e / 5)); if (sh < .05) break; } }
        const nd = Math.max(0, nx * lx + ny * ly + nz * lz) * sh, ao = AO[o], sky = .5 - .5 * ny, ym = TY1 - y / TS, gr = .45 + .55 * smooth(c01(ym / 3 + .3));
        const k = (.82 + .36 * vn(U[o] * 5, V[o] * 2.4 + 50)) * ao * gr * 1.35, dt = d() - .5, j = o * 4;
        D1[j] = 255 * (1 - Math.exp(-k * (.03 + .04 * sky + .56 * nd))) + dt; D1[j + 1] = 255 * (1 - Math.exp(-k * (.036 + .052 * sky + .6 * nd))) + dt; D1[j + 2] = 255 * (1 - Math.exp(-k * (.062 + .09 * sky + .72 * nd))) + dt; D1[j + 3] = 255 * C[o];
        // from within: hottest in the fissures and by the heart of the wood, fading outward along a bough
        const dv = Math.abs(TX0 + x / TS - axis(Math.max(0, ym))), near = Math.exp(-((dv / (.3 + hw(ym) * .62)) ** 2)), far = Math.exp(-dv / 5.2);
        const f = FI[o], pl = (.25 + .75 * nz) * ao * (.75 + .5 * nd), hot = (.35 + .65 * smooth(seg(ym, -.2, 1.6))) * f ** 1.5 * (.2 * far + 1.05 * near) + .16 * near * nz, wd = .12 + .2 * far + .3 * near; // dark plates, and the heat between them
        D2[j] = 255 * (1 - Math.exp(-wd * 1.35 * pl - hot * 2.5)); D2[j + 1] = 255 * (1 - Math.exp(-wd * .72 * pl - hot * 1.05)); D2[j + 2] = 255 * (1 - Math.exp(-wd * .36 * pl - hot * .2)); D2[j + 3] = 255 * C[o] * (.25 + .4 * far + .35 * near);
      }
      if (y % 6 === 5) yield;
    }
    yield* put(g1, I1); yield* put(g2, I2);
    // the arrival of the light, kept small: it changes slowly over the tree
    const Q = Math.max(1, Math.round(TS / 10)), mw = Math.floor(w / Q), mh = Math.floor(h / Q), arr = new Float32Array(mw * mh).fill(99);
    for (let y = 0; y < mh * Q; y++) { if (y % 40 === 0) yield; for (let x = 0; x < mw * Q; x++) { const o = y * w + x; if (C[o]) { const q = (y / Q | 0) * mw + (x / Q | 0); arr[q] = Math.min(arr[q], A[o]); } } }
    for (let pass = 0; pass < 2; pass++) { const s = arr.slice(); for (let q = mw + 1; q < arr.length - mw - 1; q++) if (s[q] === 99) arr[q] = Math.min(s[q - 1], s[q + 1], s[q - mw], s[q + mw]); }
    yield;
    TREE = { cv, gl, w, h, arr, mw, mh, clump, bloom };
  }

  // ---------------------------------------------------------------- the land and the sky
  // A height field marched front to back, one pixel column at a time. zs: the depths; hf(x, z): the height; paint(...)
  // fills `out` with one colour (3 numbers) for each picture in cvs. Pixels above the land stay clear.
  function* march({ X, hy, F, eye, q, y0, zs, hf, post, paint }, cvs) {
    const w = cvs[0].width, h = cvs[0].height, nz = zs.length, nc = w + 2, m = cvs.length, HH = new Float32Array(nc * nz), SH = new Float32Array(nc * nz);
    const xAt = (c, z) => ((c - .5) / q - X) * z / F, cAt = (x, z) => (x * F / z + X) * q + .5;
    for (let i = 0; i < nz; i++) { for (let c = 0; c < nc; c++) HH[i * nc + c] = hf(xAt(c, zs[i]), zs[i]); if (i % 3 === 2) yield; }
    if (post) yield* post(HH, nc, xAt, cAt);
    for (let i = 0; i < nz; i++) { // the moon's shadows, swept from the left
      if (i % 40 === 0) yield;
      const dx = zs[i] / F / q; let hor = -1e9;
      for (let c = 0; c < nc; c++) { const v = HH[i * nc + c]; hor = Math.max(hor - dx * .72, v); SH[i * nc + c] = 1 - c01((hor - v) / (dx * 4 + zs[i] * (zs[i] > 60 ? .03 : .006))); }
    }
    if (zs[0] < 60) { // near the eye a steep face stretches every difference between columns into a stripe
      for (let o = nc; o < HH.length - nc; o++) { if (o % 40000 === 0) yield; HH[o] = (HH[o - nc] + 2 * HH[o] + HH[o + nc]) / 4; }
      for (const F2 of [HH, SH]) for (let pass = 0; pass < 3; pass++) for (let i = 0; i < nz; i++) { if (i % 60 === 0) yield; let a = F2[i * nc]; for (let c = 1; c < nc - 1; c++) { const o = i * nc + c, b = F2[o]; F2[o] = (a + 2 * b + F2[o + 1]) / 4; a = b; } }
    }
    if (zs[0] > 60) for (const F2 of [HH, SH]) for (let pass = 0; pass < 2; pass++) for (let o = nc; o < F2.length - nc; o++) { if (o % 40000 === 0) yield; F2[o] = (F2[o - nc] + 2 * F2[o] + F2[o + nc]) / 4; } // far away a ridge can fall between two steps: even it out along the depth
    const G = cvs.map((cv) => cv.getContext('2d')), I = [], out = new Float32Array(m * 3), prev = new Float32Array(m * 3), d = rand(11);
    for (const g of G) { I.push(g.createImageData(w, h)); yield; }
    for (let c = 1; c <= w; c++) {
      let top = h, py = h + 1, first = true;
      for (let i = 1; i < nz - 1; i++) {
        const z = zs[i], a = i * nc + c, v = HH[a], y = (hy + (eye - v) * F / z - y0) * q;
        if (y >= top) { py = y; first = true; continue; }
        const gx = (HH[a + 1] - HH[a - 1]) * F * q / (2 * z), gz = (HH[a + nc] - HH[a - nc]) / (zs[i + 1] - zs[i - 1]), l = 1 / Math.sqrt(1 + gx * gx + gz * gz);
        paint(out, xAt(c, z), v, z, -gx * l, l, gz * l, SH[a]);
        if (first) { prev.set(out); first = false; }
        const ya = Math.max(0, Math.floor(y)), yb = Math.min(h, Math.ceil(top)), inv = 1 / Math.max(.5, py - y);
        for (let yy = ya; yy < yb; yy++) {
          const k = c01((yy + .5 - y) * inv), j = (yy * w + c - 1) * 4, cov = yy === ya ? 255 * (ya + 1 - y) : 255, dt = d() - .5;
          for (let e = 0; e < m; e++) { const D = I[e].data; if (D[j + 3] === 255) continue; const s = e * 3; D[j] = mix(out[s], prev[s], k) + dt; D[j + 1] = mix(out[s + 1], prev[s + 1], k) + dt; D[j + 2] = mix(out[s + 2], prev[s + 2], k) + dt; D[j + 3] = Math.max(D[j + 3], cov); }
        }
        top = y; py = y; prev.set(out);
      }
      if (c % 4 === 3) yield;
    }
    for (let e = 0; e < m; e++) yield* put(G[e], I[e]);
  }
  const NH = [27, 36, 66], DH = [226, 160, 112]; // the haze on the horizon, by night and at dawn
  let WORLD = null;
  function* paintWorld({ X, u, eye, hy, sunX, tall, key, W, H, d }, fine) {
    const dpr = fine ? d : .13;
    const F = u * ZT, r = rand(909), M = Math.max(W * .62, H * .7), warm = (sx) => Math.exp(-(((sx - sunX) / (W * .5)) ** 2));
    // ---- the sky, higher than the frame so the camera can rise ----
    const top = -.4 * H, bh = 1.45 * H, q = Math.min(dpr, Math.sqrt(1.7e6 / (W * bh))), night = canvas(W * q, bh * q), day = canvas(night.width, night.height), a = night.getContext('2d'), b = day.getContext('2d');
    [a, b].forEach((g) => g.setTransform(q, 0, 0, q, 0, -top * q));
    let g = a.createLinearGradient(0, top, 0, hy); g.addColorStop(0, '#03050f'); g.addColorStop(.45, '#070c1e'); g.addColorStop(.8, '#111a36'); g.addColorStop(1, rgb(NH)); a.fillStyle = g; a.fillRect(0, top, W, bh);
    g = b.createLinearGradient(0, top, 0, hy); g.addColorStop(0, '#0a1026'); g.addColorStop(.42, '#1a2346'); g.addColorStop(.68, '#46456a'); g.addColorStop(.86, '#9b6f74'); g.addColorStop(1, rgb(DH)); b.fillStyle = g; b.fillRect(0, top, W, bh);
    g = b.createRadialGradient(sunX, hy, 0, sunX, hy, Math.max(W * .55, H * .5)); g.addColorStop(0, 'rgba(255,226,162,.95)'); g.addColorStop(.25, 'rgba(255,192,122,.5)'); g.addColorStop(1, 'rgba(240,140,100,0)'); b.fillStyle = g; b.fillRect(0, top, W, bh);
    // the pale band of the sky, and long low clouds that the dawn catches
    const cw = fine ? 300 : 40, ch = Math.round(cw * bh / W), band = canvas(cw, ch), cloud = canvas(cw, ch), bg = band.getContext('2d'), cg = cloud.getContext('2d'), I = bg.createImageData(cw, ch), J = cg.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) { if (y % 6 === 0) yield; for (let x = 0; x < cw; x++) {
      const sx = x / cw * W, sy = top + y / ch * bh, nx = sx / M, ny = sy / M, o = (y * cw + x) * 4, bd = (nx * .62 + ny * .78 - .52) * 4.4;
      const f = vn(nx * 5, ny * 5) * .5 + vn(nx * 11 + 5, ny * 11) * .3 + vn(nx * 24, ny * 24 + 9) * .2;
      I.data[o] = 132; I.data[o + 1] = 146; I.data[o + 2] = 196; I.data[o + 3] = 255 * .24 * Math.exp(-bd * bd) * smooth(c01(f * 2.1 - .5)) * c01((hy - sy) / (H * .25));
      const e = (hy - sy) / H, c = vn(nx * 2.4 + 3, e * 26) * .6 + vn(nx * 7, e * 60 + 20) * .4, wm = warm(sx);
      J.data[o] = mix(120, 255, wm); J.data[o + 1] = mix(84, 186, wm); J.data[o + 2] = mix(104, 128, wm); J.data[o + 3] = 255 * .62 * smooth(c01((c - .5) * 4)) * smooth(seg(e, .015, .08)) * (1 - smooth(seg(e, .2, .42)));
    } }
    bg.putImageData(I, 0, 0); cg.putImageData(J, 0, 0); a.drawImage(band, 0, top, W, bh); b.drawImage(cloud, 0, top, W, bh); a.globalAlpha = .1; a.drawImage(cloud, 0, top, W, bh);
    const live = []; // the stars: most are painted in, the brightest are drawn live
    for (let i = 0, ns = Math.round(W * H / 430); i < ns; i++) {
      if (i % 80 === 79) yield;
      const x = r() * W; let y = top + r() * (hy - top);
      if (i % 5 < 2) { y = (.52 + (r() + r() + r() - 1.5) * .3 - x / M * .62) / .78 * M; if (y > hy || y < top) continue; }
      const words = !tall && x > W * .6 && y > -.06 * H && y < H * .5, mg = r() ** 3.2, fd = c01((hy - y) / (H * .22)) * (words ? .22 : 1); // a star between the letters reads as a dot of the script
      if (mg > .74 && !words) { live.push([x, y, mg, r(), fd]); continue; }
      const s = .55 + 1.1 * mg; a.globalAlpha = (.2 + .7 * mg) * fd; a.fillStyle = r() < .2 ? '#ffe6c4' : '#e4eaff'; a.fillRect(x, y, s, s);
    }
    a.globalAlpha = 1;
    yield;
    // ---- the far land: a dark valley with mist lying in it, and range behind range ----
    const far = [canvas(night.width, night.height), canvas(night.width, night.height)], zf = []; for (let z = 70; z < 5200; z *= fine ? 1.0065 : 1.03) zf.push(z);
    const crest = (n, e = .08) => 1 - Math.sqrt((2 * n - 1) ** 2 + e); // rounded, so no ridge is thinner than a step of the march
    yield* march({ X, hy, F, eye, q, y0: top, zs: zf,
      hf: (x, z) => {
        const wx = x * .0042 + 40, wz = z * .0042 + 12, wr = vn(wx * .8, wz * .8) * 1.6;
        const r1 = crest(vn(wx + wr, wz * .8 + wr)), r2 = crest(vn(wx * 2.7 + 9 + wr, wz * 2.7), .2), r3 = vn(wx * 8, wz * 8), r4 = vn(wx * 21, wz * 21);
        const big = crest(vn(x * .00105 + 7, z * .0011 + 3)) * .75 + crest(vn(x * .0026 + 2, z * .0024 + 8)) * .25;
        return -46 + 500 * big * big * smooth(seg(z, 1300, 3600)) + (16 + 150 * smooth(seg(z, 260, 1500)) + 60 * seg(z, 1500, 5000)) * (r1 * r1 * .62 + r2 * r1 * .28 * (1 - .7 * smooth(seg(z, 900, 3000))) + r3 * .1 * (1 - smooth(seg(z, 200, 800))) + r4 * .035 * (1 - smooth(seg(z, 130, 520)))) - 30 * smooth(seg(z, 120, 420)) * (1 - smooth(seg(z, 600, 1500)));
      },
      paint: (o, x, v, z, nx, ny, nz, sh) => {
        const nd = Math.max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2]) * sh, f0 = 1 - Math.exp(-z / 2500), ms = .62 * Math.exp(-Math.max(0, v + 62) / 17) * seg(z, 150, 600), f = c01(f0 + (1 - f0) * ms), am = .5 + .5 * ny;
        o[0] = mix(7 * am + 62 * nd, NH[0] * (1 + ms * .5), f); o[1] = mix(9 * am + 72 * nd, NH[1] * (1 + ms * .5), f); o[2] = mix(19 * am + 98 * nd, NH[2] * (1 + ms * .35), f);
        const sx = X + x * F / z, wm = warm(sx), dl = Math.max(0, -nz * .3 + ny * .45 + nx * .75 * Math.tanh((sunX - sx) / (W * .16))) * (.4 + wm);
        o[3] = mix(40 * am + 96 * dl, mix(150, 238, wm), f); o[4] = mix(34 * am + 58 * dl, mix(112, 166, wm), f); o[5] = mix(48 * am + 40 * dl, mix(116, 112, wm), f);
      } }, far);
    [[a, far[0]], [b, far[1]]].forEach(([c, f]) => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f, 0, 0); });
    yield;
    // ---- the rise the tree stands on: bare rock in ledges, boulders, thin soil ----
    const nt = Math.floor(hy - .02 * H), nh = 1.3 * H - nt, qn = Math.min(dpr, 1.6, Math.sqrt(1.1e6 / (W * nh))), near = [0, 1, 2].map(() => canvas(W * qn, nh * qn)), zn = []; for (let i = 0, n = fine ? 700 : 160; i < n; i++) zn.push(1 / mix(1 / 6.2, 1 / 32, i / (n - 1)));
    const xr = (W - X) / F * 20, xl = -X / F * 20, xb = Math.min(xr * .36, 6.4), rocks = [], stone = (x, z, rr, hh) => rocks.push([x, z, rr, hh, r() * 50]);
    for (let i = 0; i < 90; i++) { const z = 9 + r() * 20, x = mix(xl - 2, xr + 2, r()), s = .16 + r() ** 3 * .8; if (Math.hypot(x, z - ZT) > 3.6) stone(x, z, s, s * (.6 + r() * .5)); }
    [[xl * .74, 15.5, 1.9, 1.35], [xl * .5, 13.4, 1, .62], [xb, 23.5, 1.7, 1.5], [xb + 1.9, 22.4, 1.1, .8], [xr * .62, 17.5, 2.1, 1.25], [xr * .82, 20.5, 2.6, 2], [xr * .52, 13.2, .9, .6], [-4.9, 23.6, 1.3, 1.1]].forEach((e) => stone(...e));
    const rock = (x, z) => { // slabs of all sizes, tilted, with cracks between them
      const wx = x + (vn(x * .9, z * .9) - .5) * 1.3, wz = z + (vn(x * .9 + 40, z * .9) - .5) * 1.3, gx = wx * .62, gz = wz * .5, ix = Math.floor(gx), iz = Math.floor(gz); let a = 9, b = 9, id = 0, ux = 0, uz = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const h = ((iz + j & 255) << 8) + (ix + i & 255), dx = ix + i + LAT[h] - gx, dz = iz + j + LAT[h ^ 21845] - gz, e = Math.sqrt(dx * dx + dz * dz); if (e < a) { b = a; a = e; id = h; ux = dx; uz = dz; } else if (e < b) b = e; }
      const calm = 1 - .7 * Math.exp(-(x * x + (z - ZT) ** 2) / 12), slab = (.3 + LAT[id ^ 9999] * .4 + ux * (LAT[id ^ 777] - .5) * .7 + uz * (LAT[id ^ 4242] - .3) * .6) * smooth(c01((b - a) / .24)) - .3;
      return -.1 - ((x > 0 ? x * .8 : x) / 17) ** 2 * 1.5 - Math.max(0, z - 25) ** 2 * .05 - Math.max(0, 19 - z) * .05 + calm * (slab + vn(x * .33, z * .33) * .7 - .55 + vn(x * 3.1, z * 2.4) * .12 * (1 - .6 * seg(z, 15, 25)) + vn(x * 9, z * 7) * .05 * (1 - smooth(seg(z, 11, 18))));
    };
    yield* march({ X, hy, F, eye, q: qn, y0: nt, zs: zn,
      hf: rock,
      post: function* (HH, nc, xAt, cAt) { for (const [bx, bz, rr, hh, ph] of rocks) {
        let base = 1e9;
        const each = (fn) => zn.forEach((z, i) => { if (Math.abs(z - bz) > rr * 1.2) return; for (let c = Math.max(0, Math.ceil(cAt(bx - rr * 1.2, z))), e = Math.min(nc - 1, Math.floor(cAt(bx + rr * 1.2, z))); c <= e; c++) fn(i * nc + c, xAt(c, z), z); });
        each((o, x, z) => { if (Math.hypot(x - bx, z - bz) < rr * .3) base = Math.min(base, HH[o]); });
        yield;
        if (base < 1e9) each((o, x, z) => {
          const dx = (x - bx) / rr, dz = (z - bz) / rr, dd = (dx * dx + dz * dz) * (.8 + .4 * vn(dx * 1.6 + ph, dz * 1.6 + ph)); if (dd >= 1) return;
          const f = (1 - dd * dd) * (.8 + dx * (ph % 2 < 1 ? .2 : -.2) + .3 * Math.abs(2 * vn(dx * 1.9 + ph, dz * 1.9) - 1)) * hh + (vn(x * 5 + ph, z * 5) - .5) * .16 * hh;
          HH[o] = Math.max(HH[o], base - .1 + f);
        });
      } },
      paint: (o, x, v, z, nx, ny, nz, sh) => {
        const rz = z - ZT, al = x * .75 + rz * .66, pe = -x * .66 + rz * .75, ts = al > 0 ? 1 - .72 * smooth(c01((2.5 - Math.abs(pe)) / 1.1)) * Math.exp(-al / 16) : 1; // the trunk's shadow, away from the moon
        const ct = 1 - .62 * Math.exp(-(x * x + rz * rz) / 10), nd = Math.max(0, nx * MOON[0] + ny * MOON[1] + nz * MOON[2]) * sh * ts;
        const tx = .74 + .3 * vn(x * 2.2 + v, z * 2.2 + v * 2) + .24 * vn(x * 12 + v * 5, z * 12 + v * 11), k = tx * ct * (.35 + .65 * smooth(seg(z, 6.2, 13))), am = .45 + .55 * ny;
        o[0] = k * (10 * am + 64 * nd); o[1] = k * (12 * am + 71 * nd); o[2] = k * (22 * am + 94 * nd);
        const dl = Math.max(0, nx * .8 * Math.tanh((sunX - X - x * F / z) / (W * .16)) + ny * .3 - nz * .25);
        o[3] = k * (52 * am + 120 * dl); o[4] = k * (46 * am + 78 * dl); o[5] = k * (56 * am + 58 * dl);
        const px = -x, py = 2.6 - v, pz = z - (ZT - 3), d2 = px * px + py * py + pz * pz, li = Math.max(0, nx * px + ny * py + nz * pz) / Math.sqrt(d2) / (1 + d2 / 15) * tx * (.75 + .25 * ct); // the light of the tree on the rock
        o[6] = 235 * li; o[7] = 142 * li; o[8] = 58 * li;
      } }, near);
    // dry grass and thorn in the cracks, in the same three lights
    const G = near.map((cv) => { const e = cv.getContext('2d'); e.setTransform(qn, 0, 0, qn, 0, -nt * qn); e.lineCap = 'round'; return e; }), tufts = Array.from({ length: 150 }, () => [mix(xl, xr, r()), 8.5 + r() ** .8 * 15, .16 + r() * .3]).sort((e, f) => f[1] - e[1]);
    let k0 = 0;
    for (const [x, z, sz] of tufts) {
      if (++k0 % 4 === 0) yield;
      const sc = F / z, bx = X + x * sc, by = hy + (eye - rock(x, z) + .03) * sc, li = 1 / (1 + (x * x + (z - ZT + 2) ** 2) / 26), n = 9 + r() * 8 | 0; if (Math.abs(x) < 2.6 && z > 20) continue;
      for (let i = 0; i < n; i++) {
        const a = (i / (n - 1) - .5) * 1.7 + (r() - .5) * .3, l = sz * (.6 + r() * .6) * sc, x0 = bx + (i / n - .5) * sz * .5 * sc, k = .55 + .45 * r();
        [[46, 56, 68], [112, 88, 74], [150, 96, 40]].forEach((col, e) => { const g = G[e], v = k * (e === 2 ? li : a < 0 ? 1.15 : .7); g.strokeStyle = rgb([col[0] * v, col[1] * v, col[2] * v]); g.lineWidth = Math.max(.6, .016 * sc); g.beginPath(); g.moveTo(x0, by); g.quadraticCurveTo(x0 + Math.sin(a) * l * .3, by - l * .6, x0 + Math.sin(a) * l * .9, by - Math.cos(a) * l); g.stroke(); });
      }
    }
    WORLD = { key, night, day, top, bh, near, nt, nh, live };
  }

  // ---------------------------------------------------------------- leaves, blossom, soft lights
  const TONES = [[[8, 15, 19], [24, 40, 44]], [[10, 23, 25], [52, 80, 78]], [[16, 34, 32], [112, 146, 134]], [[18, 34, 28], [114, 142, 108]], [[26, 38, 24], [146, 154, 100]]]; // behind the limbs; far out in shade, and in the moon; between; by the heart
  const blob = (c, a) => sprite([[0, rgb(c, a)], [.5, rgb(c, a * .7)], [1, rgb(c, 0)]], 64);
  let ART = null;
  const soft = () => { // a soft round of its colour stands in for each leaf clump until it is painted
    ART = { leaf: TONES.map(([dk, lt]) => Array(6).fill(blob(lerp(dk, lt, .45), .9))), bloom: Array(4).fill(blob([244, 224, 200], .5)), haze: sprite([[0, 'rgba(255,196,120,.3)'], [.3, 'rgba(250,180,104,.19)'], [.65, 'rgba(236,150,84,.06)'], [1, 'rgba(230,140,80,0)']], 256),
      glow: sprite([[0, 'rgba(255,226,160,.62)'], [.18, 'rgba(255,200,116,.34)'], [.48, 'rgba(240,164,80,.1)'], [1, 'rgba(230,140,60,0)']], 256),
      soft: sprite([[0, 'rgba(255,246,224,1)'], [.25, 'rgba(255,226,166,.4)'], [1, 'rgba(255,200,120,0)']], 32) };
  };
  function* sprites() {
    const r = rand(321), leaf = TONES.map(() => []), bloom = [];
    for (let n = 0; n < 30; n++) {
      const [dk, lt] = TONES[n / 6 | 0];
      const c = canvas(170, 170), g = c.getContext('2d'), L = [], lob = Array.from({ length: 5 }, () => { const a = r() * TAU, d = r() * 30; return [Math.cos(a) * d, Math.sin(a) * d * .8, 26 + r() * 16]; });
      for (let i = 0; i < 290; i++) { const b = lob[i % 5], a = r() * TAU, d = Math.sqrt(r()); L.push([b[0] + Math.cos(a) * d * b[2], b[1] + Math.sin(a) * d * b[2] * .85, Math.sqrt(1 - d * d * .95) * (.4 + .6 * r()), a, -(Math.cos(a) * .55 + Math.sin(a) * .8) * d]); }
      L.sort((p, q) => p[2] - q[2]);
      let k = 0;
      for (const [x, y, z, a, n] of L) {
        if (++k % 40 === 0) yield;
        const s = (.42 + n * .55) * (.3 + .7 * z) + (r() - .5) * .26, l = 5 + r() * 4.4, w = l * .34;
        g.save(); g.translate(85 + x, 85 + y); g.rotate(a + (r() - .5) * 2.4 + .7); g.fillStyle = rgb(lerp(dk, lt, c01(s)));
        g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w * 1.7, l, 0); g.quadraticCurveTo(0, w * 1.7, -l, 0); g.fill(); g.restore();
      }
      leaf[n / 6 | 0].push(c);
    }
    for (let n = 0; n < 4; n++) {
      const c = canvas(120, 120), g = c.getContext('2d');
      for (let i = 0; i < 15; i++) {
        yield;
        const a = r() * TAU, d = Math.sqrt(r()) * 44, R = 6 + r() * 4, a0 = r() * TAU, sh = .72 + .28 * r();
        g.save(); g.translate(60 + Math.cos(a) * d, 60 + Math.sin(a) * d); g.rotate(a); g.scale(1, .5 + r() * .5);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, R * 1.2); q.addColorStop(0, rgb([236 * sh, 176 * sh, 120 * sh])); q.addColorStop(.5, rgb([255 * sh, 234 * sh, 208 * sh])); q.addColorStop(1, rgb([246 * sh, 214 * sh, 196 * sh])); g.fillStyle = q;
        for (let k = 0; k < 5; k++) { const e = a0 + k / 5 * TAU; g.beginPath(); g.ellipse(Math.cos(e) * R * .55, Math.sin(e) * R * .55, R * .52, R * .4, e, 0, TAU); g.fill(); }
        g.restore();
      }
      bloom.push(c);
    }
    ART.leaf = leaf; ART.bloom = bloom;
  }
  // the layout: the root low, the last name high; on a phone the tree takes what the caption leaves
  function layout(st) {
    const W = st.cv.clientWidth, H = st.cv.clientHeight, d = st.cv.width / W, tall = W < 820 || W < H * .8, capB = tall ? st.cap.offsetTop + st.cap.offsetHeight : 0;
    const yTop = tall ? capB + 78 : H * .195, root = tall ? Math.max(H - 80, yTop + 285) : H * .892, u = (root - yTop) / YTOP, X = tall ? W * .5 : Math.max(W * .315, u * 9.2), eye = tall ? 6.2 : 4.3;
    return { W, H, d, tall, capB, root, u, X, eye, hy: root - eye * u, sunX: tall ? W * .84 : W * .67, key: [W, H, d, Math.round(u * 20), Math.round(root)].join() };
  }

  // the jobs, in order. `small` ones a frame may finish on the spot; the fine ones only the pump runs
  const job = (g) => ({ g, done: false }), run = (j) => { if (j.g.next().done) j.done = true; return j.done; }, drain = (j) => { while (!j.done) run(j); };
  const chain = function* (...G) { for (const g of G) yield* g(); };
  const small = job(chain(growBones, () => carve(12))), fine = job(chain(sprites, () => carve(50)));
  let land = null, timer = 0, shown = null;
  const ask = (L) => { land = { key: L.key, small: job(paintWorld(L, false)), fine: job(paintWorld(L, true)) }; };
  const next = () => [small, land && land.small, fine, land && land.fine].find((j) => j && !j.done);
  function pump() {
    timer = 0;
    const t0 = performance.now(); let j = next();
    while (j && performance.now() - t0 < 4) { run(j); if (j.done) j = next(); }
    if (j) { timer = setTimeout(pump, 12); return; }
    const was = shown; setTimeout(() => { if (was && shown === was) S.nasab.frame(...was); }, 60); // a page that draws only one frame gets it again, fine
  }
  const wake = () => { if (!timer && next()) timer = setTimeout(pump, 12); };

  S.nasab = {
    init(el, st) {
      st.cv = el.querySelector('.cv'); st.ctx = st.cv.getContext('2d'); st.cap = el.querySelector('.ns-q');
      const r = rand(23); st.motes = Array.from({ length: 54 }, () => [r(), r(), r(), r()]);
      if (!ART) soft();
      wake();
      // the land waits for the faces: the caption's height sets where the tree stands on a phone. The still picture of
      // reduced motion is drawn once, perhaps before the bold face has arrived: draw it again with it
      const ready = () => { if (reduced) { if (st.cv.width > 1) S.nasab.frame(+el.dataset.rest, 0, el, st); } else if (!land && st.cv.clientWidth > 1 && st.cv.clientHeight > 1) { fit(st.cv); ask(layout(st)); wake(); } };
      if (document.fonts) Promise.all([400, 700].map((v) => document.fonts.load(`${v} 20px ${FONT.naskh}`, NASAB[N - 1]))).then(ready, ready); else ready();
    },
    frame(p, t, el, st) {
      const cv = st.cv; fit(cv);
      const W = cv.clientWidth, H = cv.clientHeight; if (W < 2 || H < 2) return;
      const L = layout(st), { d, tall, capB, root, u, X, hy } = L, c = st.ctx;
      shown = [p, t, el, st];
      if (!land || land.key !== L.key) ask(L);
      drain(small); drain(land.small);
      if (reduced) { drain(fine); drain(land.fine); }
      wake();
      const w = WORLD, T = TREE;

      const k = ease.io(c01((p - .1) / .78)), lit = mix(Y0, YTOP, k), on = smooth(seg(p, .08, .14)), dawn = smooth(seg(p, .76, .97)), flower = seg(p, .83, .965);
      // ---- the camera: the whole tree, then in to the root and up the trunk with the light, then the whole tree again ----
      const bz = smooth(seg(p, .06, .24)) * (1 - smooth(seg(p, .76, .95))), Z = 1 + bz * (tall ? .5 : .3), fy = root - lit * u, tgt = tall ? mix(capB + 40, H - 60, .55) : H * .56, dy = bz * (tgt - fy);
      const m = u * Z, SX = (x) => X + x * m, SY = (y) => fy + (root - y * u - fy) * Z + dy;
      const layer = (im, y0, h, z, oy, s) => { c.setTransform(d * z, 0, 0, d * z, d * X * (1 - z), d * (oy * (1 - z) + s)); c.drawImage(im, 0, y0, W, h); };
      const plain = () => { c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
      const farZ = 1 + (Z - 1) * .35 + .02 * smooth(c01(p));

      plain();
      layer(w.night, w.top, w.bh, farZ, hy, dy * .3);
      if (dawn > 0) { c.globalAlpha = dawn * .94; layer(w.day, w.top, w.bh, farZ, hy, dy * .3); }
      c.fillStyle = '#eef1ff';
      if (dawn < 1) w.live.forEach(([x, y, mg, q, fd]) => { const s = 1 + 1.1 * mg; c.globalAlpha = (1 - dawn) * fd * mg * (.72 + .28 * Math.sin(t * (1 + q * 2.4) + q * 60)); c.fillRect(x - s / 2, y - s / 2, s, s); c.globalAlpha *= .3; c.drawImage(ART.soft, x - s * 3, y - s * 3, s * 6, s * 6); });
      // the rise, and the tree's own light falling on it
      const rise = (im) => layer(im, w.nt, w.nh, Z, fy, dy);
      c.globalAlpha = 1; rise(w.near[0]);
      if (dawn > 0) { c.globalAlpha = dawn * .8; rise(w.near[1]); }
      if (on > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = on * (.85 + .15 * Math.min(1, k * 4)) * (.96 + .04 * Math.sin(t * 1.3)); rise(w.near[2]); }
      plain();

      // ---- the tree ----
      const glow = (im, x, y, rx, ry, a) => { c.globalAlpha = a; c.drawImage(im, x - rx, y - ry, rx * 2, ry * 2); };
      const clumps = (back) => {
        T.clump.forEach((q) => {
          if (q.back !== back) return;
          const gk = ease.out(seg(lit + k ** 8 - q.ar, -.15, 1.5)); if (gk <= .01) return;
          const R = q.q * m * 1.28 * (.25 + .75 * gk), x = SX(q.x) + Math.sin(t * .8 + q.ph) * m * .018, y = SY(q.y); if (x < -R || x > W + R || y < -R || y > H + R) return;
          const a = q.a + Math.sin(t * .6 + q.ph) * .02, cs = Math.cos(a) * d, sn = Math.sin(a) * d;
          c.setTransform(cs, sn, -sn, cs, x * d, y * d); c.globalAlpha = Math.min(1, gk * 2.2); c.drawImage(ART.leaf[back ? 0 : q.tone > .52 ? (q.sun > 0 ? 2 : 1) : q.tone > .36 ? 3 : 4][q.v], -R, -R, R * 2, R * 2);
        });
        plain();
      };
      c.globalCompositeOperation = 'lighter'; glow(ART.haze, SX(axis(lit)), SY(lit), m * 7.5, m * 7.5, .6 * on); if (flower > 0) glow(ART.haze, SX(0), SY(YTOP - 1), m * 13, m * 9, smooth(flower));
      plain(); clumps(true);
      const box = [SX(TX0), SY(TY1), TWm * m, THm * m];
      c.drawImage(T.cv, ...box);
      if (dawn > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 * dawn; c.drawImage(T.cv, ...box); plain(); }
      if (on > 0) { // the glow in the bark, let through where the light has arrived
        if (st.of !== T) { st.of = T; st.mk = canvas(T.mw, T.mh); st.mg = st.mk.getContext('2d'); st.mi = st.mg.createImageData(T.mw, T.mh); st.lay = canvas(T.w * .8, T.h * .8); st.lg = st.lay.getContext('2d'); st.at = -9; }
        const at = lit + .25 + k ** 8;
        if (Math.abs(st.at - at) > .004) {
          st.at = at; const D = st.mi.data, A = T.arr, g = st.lg, lw = st.lay.width, lh = st.lay.height;
          for (let i = 0; i < A.length; i++) { const e = at - A[i]; D[i * 4 + 3] = e <= -.5 ? 0 : 255 * Math.min(1, (e + .5) / 1.1) * (.62 + .38 * Math.exp(-Math.max(0, e) / 2.4)); }
          st.mg.putImageData(st.mi, 0, 0);
          g.globalCompositeOperation = 'copy'; g.drawImage(st.mk, 0, 0, lw, lh); g.globalCompositeOperation = 'source-in'; g.drawImage(T.gl, 0, 0, lw, lh);
        }
        c.globalAlpha = on; c.drawImage(st.lay, ...box); c.globalCompositeOperation = 'lighter'; c.globalAlpha = on * (.3 + .06 * Math.sin(t * 1.7)); c.drawImage(st.lay, ...box);
        glow(ART.glow, SX(axis(lit)), SY(lit - .4), m * 1.25, m * 2.1, .7 * on * (1 - smooth(seg(lit, 12.4, 14.6)))); // the front of the light: a long soft warmth in the wood, no point and no disc
        plain();
      }
      clumps(false);
      // ---- the blossom, from the last name outward ----
      if (flower > 0) T.bloom.forEach((q) => {
        const b = ease.out(seg(flower, q.d * .7, q.d * .7 + .34)); if (b <= 0) return;
        const R = q.q * m * (.3 + .7 * b), cs = Math.cos(q.a) * d, sn = Math.sin(q.a) * d;
        c.setTransform(cs, sn, -sn, cs, SX(q.x) * d, SY(q.y) * d); c.globalAlpha = Math.min(1, b * 2); c.drawImage(ART.bloom[q.v], -R, -R, R * 2, R * 2);
      });
      plain();
      if (flower > 0) { c.globalCompositeOperation = 'lighter'; glow(ART.haze, SX(0), SY(YTOP - .4), m * 8, m * 5.5, .5 * smooth(flower)); plain(); } // and the light among them
      if (on > 0) { // motes that rise from the lit wood
        c.globalCompositeOperation = 'lighter';
        st.motes.forEach(([a, b, e, f]) => { const age = (((a + t * (.02 + .03 * e) + p * 2) % 1) + 1) % 1, x = SX((b - .5) * (3 + age * 9)) + Math.sin(t * .6 + a * 30) * 6, y = SY(lit * f + age * 4), s = (1.6 + 2.6 * e) * (tall ? .8 : 1); c.globalAlpha = on * Math.sin(Math.PI * age) * .6; c.drawImage(ART.soft, x - s, y - s, s * 2, s * 2); });
        plain();
      }

      // ---- quiet behind the words, darker edges, a fine grain ----
      let g;
      c.globalAlpha = smooth(seg(p, .02, .08)); // it comes with them
      if (tall) { g = c.createLinearGradient(0, 0, 0, capB + 70); g.addColorStop(0, 'rgba(4,7,16,.9)'); g.addColorStop(Math.max(.1, (capB + 16) / (capB + 70)), 'rgba(4,7,16,.8)'); g.addColorStop(1, 'rgba(4,7,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, capB + 70); }
      else { g = c.createRadialGradient(W * .84, H * .2, 0, W * .84, H * .2, W * .44); g.addColorStop(0, 'rgba(4,7,16,.62)'); g.addColorStop(.5, 'rgba(4,7,16,.42)'); g.addColorStop(1, 'rgba(4,7,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      c.globalAlpha = 1; g = c.createRadialGradient(W * .45, H * .55, Math.max(W, H) * .34, W * .45, H * .55, Math.max(W, H) * .8); g.addColorStop(0, 'rgba(2,3,8,0)'); g.addColorStop(1, 'rgba(2,3,8,.55)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H); plain();

      // ---- the names on either side of the heart: silver in the moonlight, gold where the light has passed ----
      const fs = STEP * m * (tall ? .86 : .74); c.direction = 'rtl'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      for (let i = 0; i < N; i++) {
        const last = i === N - 1, yy = nameY(i), y = SY(yy), al = tall ? c01((y - capB - 48) / 22) : 1; if (al <= 0 || y < -60 || y > H + 60) continue; // on a phone a name never passes behind the caption
        const l = c01((lit - yy) / STEP + .6) * on, side = i % 2 === 0 ? 1 : -1, hot = Math.exp(-(((lit - yy) / 1.1) ** 2)) * on, sz = last ? fs * (1.75 + .75 * l) : fs, x = last ? SX(0) : SX(axis(yy) + side * .2);
        c.font = `${last ? 700 : 400} ${sz.toFixed(2)}px ${FONT.naskh}`; c.textAlign = last ? 'center' : side > 0 ? 'left' : 'right';
        c.strokeStyle = `rgba(8,6,10,${(.62 + .1 * l).toFixed(3)})`; c.lineWidth = sz * (last ? .16 : .3); c.globalAlpha = .55 * al; c.strokeText(NASAB[i], x, y); c.lineWidth = sz * (last ? .06 : .14); c.globalAlpha = al; c.strokeText(NASAB[i], x, y);
        c.fillStyle = rgb(last ? lerp([178, 188, 208], [255, 250, 236], l) : lerp(lerp([168, 178, 200], [250, 222, 156], l), [255, 248, 224], hot * .8)); c.fillText(NASAB[i], x, y);
      }
    },
  };
})();
