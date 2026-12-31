(() => {
// miraj: the Night Journey and the Ascension, by scroll. Five shots joined by dissolves that follow p:
//   H  night over al-Masjid al-Haram: the Kaaba in its court under the moon, the Prophet standing near it, the town and
//      its lamps, the hills; the camera cranes up into cloud;
//   M  the Isra: the land itself from a great height at night, the Hijaz ranges in raking moonlight, the Red Sea with
//      the moon's sheen, banks of cloud below, the curve of the horizon; a line of light runs from Mecca north to
//      Bayt al-Maqdis; the two ends are labelled;
//   Q  the hill of al-Aqsa at night: bare rock and old olive trees, the sacred rock in a soft glow, no building;
//      the camera looks up and rises;
//   S  the Mi'raj: seven heavens, each a painted sky between a floor and a vault of cloud with its own light; the eye
//      rises through the vault of one and comes out over the floor of the next;
//   T  above the seventh: the lote tree of the boundary, a vast tree of light; then pure light.
// The Prophet is drawn only with Holy.draw (veil, gold disc). No angel, prophet or mount is drawn: light only.
// The moon itself stays out of frame: only its light is painted.
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const cr1 = (a, b, c, d, u) => .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
const crv = (P, u) => { const n = P.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(u))), f = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; return b.map((_, j) => cr1(a[j], b[j], c[j], d[j], f)); };
const camKey = (K, p) => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; return crv(K.map((k) => k.slice(1)), i + smooth(c01((p - K[i][0]) / (K[i + 1][0] - K[i][0])))); };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const sprite = (stops, n = 64) => { const c = mk(n, n), g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([o, s]) => gr.addColorStop(o, s)); g.fillStyle = gr; g.fillRect(0, 0, n, n); return c; };
const bump = (p, a, b, c, d) => smooth(seg(p, a, b)) * (1 - smooth(seg(p, c, d)));
const D2R = Math.PI / 180;
// a generator with no lattice (core.js's rng is a plain LCG: a star field placed with it shows its rows)
const mul = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const ridged = (a, b) => 1 - Math.abs(Math.sin(a + Math.sin(b * .73) * 1.3) * Math.cos(b + Math.sin(a * .61) * 1.1));
// value noise; it tiles with periods P, Q (cells)
const NZ = (() => { const r = mul(9001), a = new Float32Array(65536); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
const vn = (x, y, P = 256, Q = P) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const i0 = ((xi % P) + P) % P, j0 = ((yi % Q) + Q) % Q, i1 = (i0 + 1) % P, j1 = (j0 + 1) % Q;
  const r0 = (j0 & 255) * 256, r1 = (j1 & 255) * 256, a = NZ[r0 + (i0 & 255)], b = NZ[r0 + (i1 & 255)], c = NZ[r1 + (i0 & 255)], d = NZ[r1 + (i1 & 255)];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, P = 256, o = 4, Q = P) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * vn(x * f, y * f, P * f, Q * f); f *= 2; a *= .5; } return s / (1 - .5 ** o); };
const puffs = (x, y, P, o) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * Math.min(1, Math.abs(2 * vn(x * f, y * f, P * f) - 1) * 1.6); f *= 2; a *= .5; } return s / (1 - .5 ** o); };
const ridge = (x, y, o) => { let s = 0, a = .5, f = 1, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(2 * vn(x * f + i * 7.3, y * f + i * 3.1) - 1); n *= n; s += a * n * w; w = c01(n * 1.8); f *= 2.07; a *= .52; } return s; };

// ---------- the timeline: shots and their spans (overlaps dissolve) ----------
const SH = { H: [-.06, .205], M: [.185, .44], Q: [.415, .53], S: [.505, .82], T: [.79, 1.06] };
const PLANE_P = [.535, .575, .615, .655, .695, .735, .775]; // p at which each heaven is entered
const HEAVEN = ['السماء الأولى', 'السماء الثانية', 'السماء الثالثة', 'السماء الرابعة', 'السماء الخامسة', 'السماء السادسة', 'السماء السابعة'];
const MOON = norm([-.78, .5, -.12]); // where the moonlight comes from in H and Q: the left of the frame, low

// ---------- a pinhole camera: eye, yaw, pitch; or, with a row given for eye level, a level camera with a shifted lens ----------
function camera(W, H, phone, eye, yaw, pitch, fmul = 1, row) {
  const yw = yaw * D2R, pt = pitch * D2R, cp = Math.cos(pt), sp = Math.sin(pt);
  const fw = [Math.sin(yw) * cp, sp, Math.cos(yw) * cp], rt = [Math.cos(yw), 0, -Math.sin(yw)], up = cross(fw, rt);
  const F = (phone ? W * 1.15 : Math.min(H * 1.3, W * .98)) * fmul, cx = phone ? W / 2 : W * .44, cy = row ?? H * (phone ? .64 : .52);
  const V = { E: eye, fw, rt, up, F, cx, cy, pt, cp, sp, yw, X: 0, Y: 0, Z: 0 };
  V.pj = (x, y, z) => { const dx = x - eye[0], dy = y - eye[1], dz = z - eye[2], zc = dx * fw[0] + dy * fw[1] + dz * fw[2]; if (zc < .3) return false; const iz = F / zc; V.X = cx + (dx * rt[0] + dz * rt[2]) * iz; V.Y = cy - (dx * up[0] + dy * up[1] + dz * up[2]) * iz; V.Z = zc; return true; };
  V.dir = (v) => { const zc = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2]; if (zc < .05) return false; V.X = cx + (v[0] * rt[0] + v[2] * rt[2]) * F / zc; V.Y = cy - (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) * F / zc; return true; };
  V.yAt = (e) => cy - F * Math.tan(Math.max(-1.5, Math.min(1.5, e - pt)));
  return V;
}

// ---------- the night sky: gradient by elevation, the Milky Way, stars ----------
function nightSky(c, W, H, V, st, t, sk, starA = 1) {
  const yH = V.yAt(0), yZ = Math.min(V.yAt(1.45), yH - 1), span = yH - yZ, at = (e) => c01((V.yAt(e) - yZ) / span);
  const g = c.createLinearGradient(0, yZ, 0, yH);
  g.addColorStop(0, rgb(sk[0])); g.addColorStop(at(.6), rgb(sk[0])); g.addColorStop(at(.22), rgb(sk[1])); g.addColorStop(at(.05), rgb(lerp(sk[1], sk[2], .65))); g.addColorStop(1, rgb(sk[2]));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (starA <= .01) return;
  c.globalCompositeOperation = 'lighter';
  st.milky.forEach(([x, y, z, s]) => { if (!V.dir([x, y, z])) return; const q = V.F * (.12 + .07 * s); c.globalAlpha = .1 * starA * c01(y * 4 + .15); c.drawImage(st.haze, V.X - q, V.Y - q * .55, q * 2, q * 1.1); });
  c.globalAlpha = 1;
  const bins = [[], [], [], [], [], []], sz = Math.max(1, H / 900);
  for (const s of st.stars) {
    if (!V.dir(s) || V.X < 0 || V.X > W || V.Y < 0 || V.Y > H) continue;
    const al = Math.min(1, s[3] * 1.25 * starA * (.74 + .26 * Math.sin(t * 1.3 + s[4] * 7)) * c01(s[1] * 5 + .05));
    if (s[3] > 1.5) { c.globalAlpha = al * .5; c.drawImage(st.haze, V.X - 7 * sz, V.Y - 7 * sz, 14 * sz, 14 * sz); }
    if (al > .04) bins[Math.min(5, al * 6 | 0)].push(V.X, V.Y, s[3] > 1.25 ? 2.1 * sz : s[3] > .6 ? 1.4 * sz : sz);
  }
  c.globalAlpha = 1;
  bins.forEach((b, k) => { if (!b.length) return; c.fillStyle = `rgba(238,234,222,${((k + .7) / 6).toFixed(3)})`; c.beginPath(); for (let i = 0; i < b.length; i += 3) c.rect(b[i], b[i + 1], b[i + 2], b[i + 2]); c.fill(); });
  c.globalCompositeOperation = 'source-over';
}

// ---------- land as depth bands (terrainRaster, core.js), lit by the night sky and point lights ----------
function land(c, W, H, V, st, hf, alb, L) {
  const NS = st.NS, NK = st.NK, NC = NK / 2 + 1, TX = st.TX, TY = st.TY, TC = st.TC, [E0, E1, E2] = V.E;
  const hfw = norm([V.fw[0], 0, V.fw[2]]), hr = [hfw[2], 0, -hfw[0]];
  const by = (H - V.cy) / V.F, dyb = V.sp - by * V.cp, dhb = V.cp + by * V.sp, gE = hf(E0, E2);
  const dMin = dyb < -.01 ? Math.max(.7, (E1 - gE) / -dyb * dhb * .45) : 2.5, dMax = L.dMax;
  const fogOf = (d) => Math.min(.95, 1 - Math.exp(-d / L.fogL));
  for (let i = 0; i < NS; i++) {
    const d = dMin * (dMax / dMin) ** (1 - i / (NS - 1)), zc0 = Math.max(.6, d * V.cp + Math.max(0, -V.sp) * (E1 + 40)), fogK = fogOf(d);
    for (let k = 0; k <= NK; k++) {
      const sx = -W * .1 + k * (W * 1.2 / NK), u = (sx - V.cx) / V.F * zc0;
      const x = E0 + hfw[0] * d + hr[0] * u, z = E2 + hfw[2] * d + hr[2] * u, h = hf(x, z), o = i * (NK + 1) + k;
      if (V.pj(x, h, z)) { TX[o] = V.X; TY[o] = Math.max(-H, Math.min(H * 3, V.Y)); } else { TX[o] = sx; TY[o] = H * 3; }
      if (k % 2) continue;
      const e = Math.max(.3, d * .004), hx = (hf(x + e, z) - h) / e, hz = (hf(x, z + e) - h) / e, nl = Math.hypot(hx, 1, hz), al = alb(x, z, h, hx, hz);
      const ln = Math.max(0, (-hx * L.dir[0] + L.dir[1] - hz * L.dir[2]) / nl) ** 1.3, sky = .5 + .5 / nl;
      let lr = L.amb[0] * sky * .7 + L.key[0] * ln, lg = L.amb[1] * sky * .7 + L.key[1] * ln, lb = L.amb[2] * sky * .7 + L.key[2] * ln;
      for (const P of L.pts) { const dd = (x - P[0]) ** 2 + (h - P[1]) ** 2 + (z - P[2]) ** 2, q = P[3] / (1 + dd / P[7]); if (q > .005) { lr += P[4] * q; lg += P[5] * q; lb += P[6] * q; } }
      const n = (i * NC + k / 2) * 3;
      TC[n] = mix(al[0] / 255 * lr, L.fog[0], fogK); TC[n + 1] = mix(al[1] / 255 * lg, L.fog[1], fogK); TC[n + 2] = mix(al[2] / 255 * lb, L.fog[2], fogK);
    }
  }
  terrainRaster(st, c, W, H, NS, NK, 2, TX, TY, TC, .14);
  return fogOf;
}
const quadPath = (c, q) => { c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); };
// a pool of light lying on the ground, seen at the camera's slant
const pool = (c, V, st, x, y, z, r, a, img = st.fire) => { if (a < .01 || !V.pj(x, y, z)) return; const s = r * V.F / V.Z, sq = Math.min(1, Math.max(.08, (V.E[1] - y) / V.Z)); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(img, V.X - s, V.Y - s * sq, s * 2, s * 2 * sq); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };

// ---------- H: the Haram at night. Metres: x east, y up, z north; the Kaaba at the origin ----------
const KA = { hw: 5.5, hd: 6, h: 12.6, b0: 8.1, b1: 9.05 };
const hMecca = (x, z) => {
  const r = Math.hypot(x, z), aq = Math.hypot((x - 330) / 170, (z - 40) / 260); // Abu Qubays rises to the east
  let h = .25 * Math.sin(x * .03) * Math.sin(z * .027) * c01(r / 60) + Math.max(0, r - 150) * .02;
  h += 165 * Math.exp(-(aq ** 2) * 1.1) * (.7 + .3 * ridged(x * .02, z * .02));
  const ring = smooth(c01((r - 330) / 420)); h += ring * (100 + 100 * ridged(x * .0045, z * .0041 + 1) + 46 * ridged(x * .014, z * .012) + 16 * ridged(x * .04, z * .037));
  return h;
};
const albMecca = (x, z, h, hx, hz) => { const rock = c01(Math.hypot(hx, hz) * 1.3 - .1), r = Math.hypot(x, z), mat = smooth(c01((26 - r) / 16)); return lerp(lerp([176, 160, 138], lerp([122, 108, 98], [74, 66, 62], c01(.5 + .5 * Math.sin(x * .05 + z * .04))), rock), [176, 158, 130], mat); };
const CAMH = [[-.06, -25, 1.75, -28, 44, 5], [.04, -24, 1.8, -27, 44, 4.4], [.09, -25, 4.4, -29, 43, -1.5], [.14, -44, 27, -47, 43, -20], [.205, -80, 120, -112, 38, -40]];
const lit3 = (alb, n, sky = 1) => { const m = Math.max(0, n[0] * MOON[0] + n[1] * MOON[1] + n[2] * MOON[2]); return [alb[0] / 255 * (30 * sky + 112 * m), alb[1] / 255 * (38 * sky + 128 * m), alb[2] / 255 * (66 * sky + 160 * m)]; };
function shotH(c, W, H, st, p, t, phone) {
  const [ex, ey, ez, yaw, pitch] = camKey(CAMH, p), up = smooth(seg(p, .06, .15));
  const V = camera(W, H, phone, [ex, ey + hMecca(ex, ez), ez], yaw - (phone ? 4 : 0), pitch - (phone ? 1 : 0), phone ? 1.22 : 1);
  nightSky(c, W, H, V, st, t, [[4, 7, 20], [11, 18, 42], [44, 56, 92]]);
  const prophet = [-10.5, 0, -1.5], F = V.F;
  const L = { dir: MOON, amb: [30, 38, 66], key: [146, 164, 202], fog: [40, 54, 92], fogL: 1700, dMax: 5200, pts: [[prophet[0], 1.7, prophet[2], .5, 255, 214, 150, 12]] };
  const fogOf = land(c, W, H, V, st, hMecca, albMecca, L);
  const P0 = (x, y, z) => (V.pj(x, y, z) ? [V.X, V.Y, V.Z] : null);
  // the round by the House, worn smooth: three soft rings
  [[21, .035], [19.5, .035], [18, .035], [14, .03], [12.5, .03]].forEach(([R, a]) => { const q = []; for (let i = 0; i < 48; i++) { const v = P0(Math.cos(i / 48 * TAU) * R, .02, Math.sin(i / 48 * TAU) * R); if (!v) return; q.push(v); } c.beginPath(); quadPath(c, q); c.fillStyle = `rgba(150,170,214,${a})`; c.fill(); });
  // stones and scuffs of the bare ground
  c.beginPath(); const hi = [];
  for (const [x, z, r] of st.grit) { if (!V.pj(x, hMecca(x, z), z) || V.Z > 90) continue; const s = r * F / V.Z; if (s < .5 || V.X < -9 || V.X > W + 9 || V.Y > H + 9) continue; c.moveTo(V.X + s * 1.7, V.Y); c.ellipse(V.X + s * .5, V.Y, s * 1.2, s * .42, 0, 0, TAU); if (s > .8) hi.push(V.X, V.Y, s); }
  c.fillStyle = 'rgba(5,7,16,.5)'; c.fill();
  c.beginPath(); for (let i = 0; i < hi.length; i += 3) { c.moveTo(hi[i] + hi[i + 2], hi[i + 1] - hi[i + 2] * .2); c.ellipse(hi[i], hi[i + 1] - hi[i + 2] * .22, hi[i + 2] * .9, hi[i + 2] * .45, 0, 0, TAU); } c.fillStyle = 'rgba(92,100,130,.75)'; c.fill();
  // what stands in view, and the shadows the moon throws from it (one pass, so they do not stack)
  const vis = [];
  for (const b of st.houses) { if (!V.pj(b.x, b.y0 + b.h / 2, b.z) || V.Z > (p > .18 ? 230 : 620) || V.Z < 3) continue; const m = 9 * F / V.Z; if (V.X < -m || V.X > W + m || V.Y > H + m) continue; vis.push([V.Z, b]); }
  c.beginPath();
  const cast = (pts) => { const q = []; for (const [x, z] of pts) { const v = P0(x, hMecca(x, z) + .02, z); if (!v) return; q.push(v); } quadPath(c, q); };
  vis.forEach(([z, b]) => { if (z < 260) cast(b.shadow); }); cast(st.kShadow);
  c.fillStyle = 'rgba(4,6,17,.62)'; c.fill();
  const items = vis.map(([z, b]) => [z, () => house(b, z)]);
  if (V.pj(0, 6, 0)) items.push([V.Z, kaaba]);
  if (V.pj(0, .5, 9)) items.push([V.Z, hijr]);
  // the Prophet: standing near the Kaaba, the disc glowing in the dark
  if (V.pj(prophet[0], 1.85, prophet[2])) {
    const hx = V.X, hy = V.Y;
    if (V.pj(prophet[0], 0, prophet[2])) {
      const z = V.Z, f = { x: V.X, y: V.Y, h: Math.max(6, Math.hypot(V.X - hx, V.Y - hy)) };
      items.push([z - .1, () => { pool(c, V, st, prophet[0], .02, prophet[2], 7, .4 * (1 - .4 * up), st.pale); Holy.draw(c, { who: 'prophet', pose: 'stand', x: f.x, y: f.y, h: f.h, t, amb: .3 }); }]);
    }
  }
  items.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f());

  function wall(b, ax, az, bx, bz, n, zc, fz) {
    if ((ex - ax) * n[0] + (ez - az) * n[2] <= 0) return;
    const y1 = b.y0 + b.h, q = [P0(ax, b.y0, az), P0(bx, b.y0, bz), P0(bx, y1, bz), P0(ax, y1, az)]; if (q.some((v) => !v)) return;
    const w = Math.abs(q[1][0] - q[0][0]), col = lerp(lit3(b.alb, n), L.fog, fz);
    c.beginPath(); quadPath(c, q);
    if (w > 22) { const g = c.createLinearGradient(0, Math.min(q[2][1], q[3][1]), 0, Math.max(q[0][1], q[1][1])); g.addColorStop(0, rgb(lerp(col, [150, 170, 214], .06))); g.addColorStop(1, rgb(lerp(col, [6, 7, 16], .42))); c.fillStyle = g; } else c.fillStyle = rgb(col);
    c.fill();
    if (w < 9) return;
    const at = (u, y) => [mix(mix(q[0][0], q[1][0], u), mix(q[3][0], q[2][0], u), y), mix(mix(q[0][1], q[1][1], u), mix(q[3][1], q[2][1], u), y)];
    const rect = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
    c.beginPath(); quadPath(c, rect(b.door, b.door + .15, 0, Math.min(.8, 2 / b.h))); c.fillStyle = rgb(lerp([9, 9, 17], L.fog, fz)); c.fill();
    if (w > 26) { c.beginPath(); b.beams.forEach((u) => quadPath(c, rect(u, u + .022, .84, .88))); c.fill(); } // the ends of the roof beams
    const side = n[0] ? 0 : 1, wu = b.win[side], v0 = .55, W4 = rect(wu, wu + .1, v0, v0 + .17);
    c.beginPath(); quadPath(c, W4);
    if (b.lamp[side] <= 0) { c.fill(); return; }
    const k = b.lamp[side] * (.86 + .14 * Math.sin(t * (2.3 + b.door * 3) + b.win[0] * 40)) * (1 - fz * .5), gs = Math.max(5, Math.min(60, 3.6 * F / zc)), mx = (W4[0][0] + W4[2][0]) / 2, my = (W4[0][1] + W4[2][1]) / 2;
    c.fillStyle = `rgba(255,200,118,${k.toFixed(3)})`; c.fill();
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * k; c.drawImage(st.fire, mx - gs, my - gs, gs * 2, gs * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function house(b, zc) {
    const { x0, x1, z0, z1 } = b, fz = fogOf(zc) * .92, y1 = b.y0 + b.h;
    wall(b, x1, z1, x0, z1, [0, 0, 1], zc, fz); wall(b, x1, z0, x1, z1, [1, 0, 0], zc, fz); wall(b, x0, z0, x1, z0, [0, 0, -1], zc, fz); wall(b, x0, z1, x0, z0, [-1, 0, 0], zc, fz);
    if (V.E[1] <= y1) return;
    const roof = (i, y) => [P0(x0 + i, y, z0 + i), P0(x1 - i, y, z0 + i), P0(x1 - i, y, z1 - i), P0(x0 + i, y, z1 - i)], q = roof(0, y1); if (q.some((v) => !v)) return;
    const top = lerp(lit3(b.alb, [0, 1, 0], 1.1), L.fog, fz);
    c.beginPath(); quadPath(c, q); c.fillStyle = rgb(lerp(top, [170, 190, 232], .12)); c.fill();
    if (F / zc < 2.6) return;
    const f = roof(.45, y1), s = [P0(x0 + .45, y1, z0 + .45), P0(x0 + 1.4, y1, z0 + .45), P0(x0 + 1.4, y1, z1 - .45), P0(x0 + .45, y1, z1 - .45)]; if (f.some((v) => !v) || s.some((v) => !v)) return;
    c.beginPath(); quadPath(c, f); c.fillStyle = rgb(lerp(top, [8, 10, 24], .24)); c.fill(); // the sunk floor of the roof inside its parapet
    c.beginPath(); quadPath(c, s); c.fillStyle = 'rgba(5,7,18,.5)'; c.fill(); // and the shadow the moon side throws on it
  }
  function kaaba() { // the House: black cloth in folds, the gold band, the stone course at its foot
    const { hw, hd, h, b0, b1 } = KA, zc0 = Math.hypot(ex, V.E[1] - 6, ez), foot = [[-hw - .5, -hd - .5], [hw + .5, -hd - .5], [hw + .5, hd + .5], [-hw - .5, hd + .5]].map(([x, z]) => P0(x, .02, z));
    if (!foot.some((v) => !v)) { c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = F / zc0; c.beginPath(); quadPath(c, foot); c.fillStyle = 'rgba(2,3,8,.6)'; c.fill(); c.restore(); }
    [[[hw, -hd], [hw, hd], [1, 0, 0]], [[hw, hd], [-hw, hd], [0, 0, 1]], [[-hw, -hd], [hw, -hd], [0, 0, -1]], [[-hw, hd], [-hw, -hd], [-1, 0, 0]]].forEach(([[ax, az], [bx, bz], n], fi) => {
      if ((ex - ax) * n[0] + (ez - az) * n[2] <= 0) return;
      const at = (u, y) => P0(mix(ax, bx, u), y, mix(az, bz, u)), quad = (u0, u1, y0, y1) => [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)];
      const P = quad(0, 1, 0, h); if (P.some((v) => !v)) return;
      const m = Math.max(0, n[0] * MOON[0] + n[2] * MOON[2]);
      c.beginPath(); quadPath(c, P); c.fillStyle = rgb([6 + 9 * m, 7 + 11 * m, 12 + 18 * m]); c.fill();
      const sh = c.createLinearGradient(P[0][0], 0, P[1][0], 0); sh.addColorStop(0, `rgba(176,196,246,${(.01 + .13 * m).toFixed(3)})`); sh.addColorStop(1, `rgba(176,196,246,${(.02 * m).toFixed(3)})`); c.fillStyle = sh; c.fill();
      const fl = st.folds[fi];
      [[0, .01, `rgba(200,214,255,${(.025 + .09 * m).toFixed(3)})`], [.01, .024, 'rgba(0,0,0,.3)']].forEach(([a, b, col]) => { c.beginPath(); fl.forEach((j, i) => { const u = (i + .2 + j * .6) / fl.length; quadPath(c, quad(u + a, u + b, .4, h)); }); c.fillStyle = col; c.fill(); });
      c.beginPath(); quadPath(c, quad(0, 1, 0, .4)); c.fillStyle = rgb(lit3([170, 156, 134], n)); c.fill();
      const B = quad(0, 1, b0, b1), bw = Math.abs(B[3][1] - B[0][1]), gk = .3 + .7 * m;
      c.beginPath(); quadPath(c, B); c.fillStyle = rgb([176 * gk, 138 * gk, 66 * gk]); c.fill();
      if (bw > 4) { const a = at(0, (b0 + b1) / 2), e = at(1, (b0 + b1) / 2); c.setLineDash([bw * .5, bw * .22, bw * .15, bw * .3]); c.strokeStyle = 'rgba(38,26,10,.55)'; c.lineWidth = bw * .42; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke(); c.setLineDash([]); }
      c.strokeStyle = `rgba(250,224,160,${(.2 + .5 * m).toFixed(3)})`; c.lineWidth = Math.max(.8, bw * .07); c.beginPath(); c.moveTo(B[3][0], B[3][1]); c.lineTo(B[2][0], B[2][1]); c.moveTo(B[0][0], B[0][1]); c.lineTo(B[1][0], B[1][1]); c.stroke();
      c.strokeStyle = `rgba(190,206,255,${(.2 + .5 * m).toFixed(3)})`; c.lineWidth = Math.max(1, .07 * F / zc0); c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(P[2][0], P[2][1]); c.stroke();
    });
    if (V.E[1] <= h) return;
    const q = [P0(-hw, h, -hd), P0(hw, h, -hd), P0(hw, h, hd), P0(-hw, h, hd)]; if (q.some((v) => !v)) return;
    c.beginPath(); quadPath(c, q); c.fillStyle = 'rgb(54,62,88)'; c.fill(); c.strokeStyle = 'rgba(170,188,236,.6)'; c.lineWidth = 1; c.stroke();
  }
  function hijr() { // the low curved wall on the north-west side
    const lo = [], hi2 = []; for (let a = 0; a <= 20; a++) { const an = Math.PI * a / 20, x = Math.cos(an) * 6.2, z = 7 + Math.sin(an) * 7, A = P0(x, 0, z), B = P0(x, 1.2, z); if (!A || !B) return; lo.push(A); hi2.push(B); }
    c.beginPath(); quadPath(c, lo.concat(hi2.slice().reverse())); c.fillStyle = 'rgb(36,41,60)'; c.fill();
    c.strokeStyle = 'rgba(78,88,122,.7)'; c.lineCap = 'butt'; c.lineWidth = Math.max(.8, .14 * F / V.Z); c.beginPath(); hi2.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.stroke();
  }
}

// ---------- rock and olive, painted once: a cold picture in moonlight, and the light the sacred rock throws on it ----------
function paintRock(w, h, seed, flat, warm = [.5, .1, .86]) {
  const R = mul(seed), ox = R() * 200, oy = R() * 200, z = new Float32Array(w * h), asp = w / h;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x / w * 2 - 1) * 1.12, v = (y / h * 2 - 1) * 1.12, a = Math.atan2(v, u), rim = .82 + .6 * (fbm(ox + Math.cos(a) * 1.3 + 9, oy + Math.sin(a) * 1.3 + 9, 256, 4) - .5);
    const r = Math.hypot(u, v) / rim; if (r >= 1 || v > .26 + .34 * (fbm(ox + u * 3, oy + 50, 256, 3) - .5) - .3 * u * u) { z[y * w + x] = -1; continue; }
    const e = fbm(ox + u * .8 * asp, oy + v * 1.6, 256, 3) * 6, step = (Math.floor(e) + smooth(c01((e - Math.floor(e)) * 2.2))) / 6; // broken ledges
    z[y * w + x] = Math.sqrt(Math.min(1, (1 - r ** flat) * 1.4)) * .9 + step * .55 + ridge(ox + u * asp, oy + v * 1.9, 5) * .34;
  }
  return [norm([-.62, .62, .48]), norm(warm)].map((N, k) => {
    const cv = mk(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h), D = im.data, s = h * .32;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, o = i * 4, q = z[i]; if (q < 0) continue;
      const nb = [i - 1, i + 1, i - w, i + w].map((j) => (z[j] < 0 ? q - .05 : z[j])), rim = [i - 1, i + 1, i - w, i + w].some((j) => z[j] < 0);
      const nx = (nb[0] - nb[1]) * s, ny = (nb[3] - nb[2]) * s, d = Math.max(0, (nx * N[0] + ny * N[1] + N[2]) / Math.hypot(nx, ny, 1)), gr = .8 + .4 * vn(x * .7, y * .7), ao = .55 + .45 * c01(1.25 - y / h), m = d ** 1.6;
      const c3 = k ? [250 * d * d, 196 * d * d, 122 * d * d] : [(17 + 98 * m) * ao, (21 + 108 * m) * ao, (38 + 132 * m) * ao];
      D[o] = c3[0] * gr; D[o + 1] = c3[1] * gr; D[o + 2] = c3[2] * gr; D[o + 3] = rim ? 128 : 255;
    }
    g.putImageData(im, 0, 0); return cv;
  });
}
function paintOlive(seed) { // an old olive: a split, twisted trunk and a crown of small leaves, the moon on its left
  const n = 420, cv = mk(n, n), g = cv.getContext('2d'), wc = mk(n, n), w = wc.getContext('2d'), vc = mk(n, n), v = vc.getContext('2d'), R = mul(seed), tips = [];
  const limb = (x, y, a, len, wd, d) => {
    let px = x, py = y, an = a; const Q = [[x, y]];
    for (let i = 0; i < 7; i++) { an += (R() - .5) * .5; px += Math.sin(an) * len / 7; py -= Math.cos(an) * len / 7; Q.push([px, py]); }
    [[g, 0, 1, '#0d0f1a'], [g, -.2, .62, '#2c3348'], [g, -.36, .16, '#8090b8'], [w, 0, 1, '#1c120a'], [w, .1, .6, '#8a5e34'], [w, .3, .16, '#f2c078'], [v, 0, 1, '#1c120a'], [v, -.1, .6, '#8a5e34'], [v, -.3, .16, '#f2c078']].forEach(([gg, off, m, col]) => { gg.strokeStyle = col; gg.lineCap = gg.lineJoin = 'round'; gg.lineWidth = Math.max(.6, wd * .8 * m); gg.beginPath(); Q.forEach(([X, Y], i) => (i ? gg.lineTo(X + off * wd * .8, Y) : gg.moveTo(X + off * wd * .8, Y))); gg.stroke(); });
    if (d <= 2) tips.push([px, py]);
    if (d === 0) return;
    const m = d === 3 ? 3 : 2; for (let i = 0; i < m; i++) limb(px, py, an + (i - (m - 1) / 2) * (.75 + R() * .3) + (R() - .5) * .3, len * (.66 + R() * .16), wd * .58, d - 1);
  };
  for (let i = 0; i < 4; i++) limb(n * .5 + (i - 1.5) * n * .035, n * .97, (i - 1.5) * .16 + (R() - .5) * .1, n * .185, n * .06, 3 - (i % 2));
  const cx = tips.reduce((a, q) => a + q[0], 0) / tips.length, cy = tips.reduce((a, q) => a + q[1], 0) / tips.length, leaves = [];
  tips.forEach(([x, y]) => { const rr = n * (.07 + R() * .045); for (let i = 0; i < 95; i++) { const a = R() * TAU, q = Math.sqrt(R()) * rr; leaves.push([x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * .85, (-Math.cos(a) * .55 - Math.sin(a) * .8) * q / rr, a]); } });
  leaves.sort((a, b) => a[2] - b[2]).forEach(([x, y, l, a]) => {
    const k = c01(.42 + .4 * l + .34 * ((cx - x) * .6 + (cy - y) * .8) / (n * .3) + (R() - .5) * .3), q = (R() - .5) * .3, warm = (s) => lerp([22, 20, 12], [236, 196, 120], c01(.35 + .5 * (s * (x - cx) * .8 + (y - cy) * .6) / (n * .3) + q) ** 1.5), ln = 3.4 + R() * 3;
    [[g, lerp([10, 15, 20], [106, 124, 128], k ** 1.7)], [w, warm(1)], [v, warm(-1)]].forEach(([gg, col]) => { gg.fillStyle = rgb(col); gg.beginPath(); gg.ellipse(x, y, ln, 1.5, a * 3, 0, TAU); gg.fill(); });
  });
  return [cv, wc, vc]; // cold; warm from the right; warm from the left
}

// ---------- Q: the hill of Bayt al-Maqdis at night; bare rock, olives, the sacred rock in a soft glow ----------
const hQuds = (x, z) => {
  const hill = 34 * Math.exp(-((x / 120) ** 2 + (z / 150) ** 2)), olives = 70 * smooth(c01((x - 180) / 260)) * (.8 + .2 * ridged(x * .01, z * .012));
  const valley = -26 * Math.exp(-(((x - 150) / 45) ** 2)), far = smooth(c01((Math.hypot(x, z) - 420) / 800)) * (50 + 70 * ridged(x * .004, z * .004 + 2) + 24 * ridged(x * .013, z * .011));
  return hill + Math.max(olives, 0) + valley + far + 1.4 * Math.sin(x * .07 + z * .05) * Math.sin(z * .09) + (ridged(x * .08, z * .08) - .5) * 1.4 + .35 * ridged(x * .31, z * .27);
};
const albQuds = (x, z, h, hx, hz) => { const rock = c01(Math.hypot(hx, hz) * 1.2 - .1); return lerp([176, 168, 148], [104, 98, 96], rock * .5 + .5 * c01(.5 + .5 * Math.sin(x * .09 + z * .07) * Math.sin(z * .05 - x * .03) + .2)); };
const ROCK = [0, 0, 6];
const CAMQ = [[.415, -17, 4.5, -30, 30, -4], [.47, -13, 3.2, -22, 31, 1.5], [.505, -12, 3.6, -20, 30, 34], [.53, -11, 4, -19, 28, 58]];
const PAINT = { // the pictures made once
  stones: () => [0, 1, 2, 3].map((k) => paintRock(300, 204, 40 + k, 2.6)), bigRock: () => paintRock(760, 260, 77, 3.4, [.1, .75, .6]), trees: () => [0, 1, 2].map((k) => paintOlive(300 + k * 17)),
  banks: () => cloudTile(3), heap: () => cloudTile(0), swell: () => cloudTile(1), streak: () => cloudTile(2), aurora: () => paintAurora(), rayT: () => paintRays([255, 246, 220]),
};
const art = (st, k) => (st[k] = st[k] || PAINT[k]());
function shotQ(c, W, H, st, p, t, phone) {
  const stones = art(st, 'stones'), big = art(st, 'bigRock'), trees = art(st, 'trees'), [ex, ey, ez, yaw, pitch] = camKey(CAMQ, p);
  const V = camera(W, H, phone, [ex - (phone ? 4 : 0), ey + hQuds(ex, ez) + (phone ? 1.5 : 0), ez - (phone ? 6 : 0)], yaw - (phone ? 2 : 0), pitch, phone ? 1.3 : 1);
  nightSky(c, W, H, V, st, t, [[4, 7, 21], [12, 19, 45], [48, 60, 98]]);
  const glow = smooth(seg(p, .42, .47)), ry = hQuds(ROCK[0], ROCK[2]), add = (a, f) => { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; f(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
  if (V.yAt(.12) < H + 40) {
    const L = { dir: MOON, amb: [28, 36, 62], key: [104, 118, 150], fog: [38, 49, 82], fogL: 900, dMax: 3600, pts: [[ROCK[0], ry + 3, ROCK[2], .55 * glow, 255, 206, 136, 40]] };
    const fogOf = land(c, W, H, V, st, hQuds, albQuds, L), items = [], tufts = [], big2 = [], rockX = V.pj(ROCK[0], ry, ROCK[2]) ? V.X : 0;
    // stones and dry tufts on the bare ground, each with the shadow it throws
    c.beginPath();
    st.qgrit.forEach(([x, z, r, k, low = 1]) => {
      if (!V.pj(x, hQuds(x, z), z) || V.Z > 95 || V.Z < 1.6 || (r > .5 && V.Z < 12)) return; const s = r * V.F / V.Z, X = V.X, Y = V.Y; if (s < .8 || X < -80 || X > W + 80 || Y > H + 60) return;
      if (k < .3) { tufts.push([X, Y, Math.min(26, s * 1.5), k]); return; }
      c.moveTo(X + s * 2.4, Y); if (s < 9) c.ellipse(X + s * .9, Y, s * 1.5, s * .34 * low, 0, 0, TAU); else big2.push([X + s * .8, Y, s * 2, s * .5 * low]); if (s < 2.5) return;
      items.push([V.Z, () => { const q = Math.hypot(x - ROCK[0], z - ROCK[2]), im = stones[(k * 97 | 0) % 4], ww = s * 1.35, hh = s * .95 * low, dr = (g) => c.drawImage(g, X - ww, Y - hh * 1.18, ww * 2, hh * 2); dr(im[0]); if (glow > 0 && q < 34) add(.6 * glow * (1 - q / 34), () => dr(im[1])); }]);
    });
    c.fillStyle = 'rgba(4,6,15,.55)'; c.fill(); big2.forEach(([X, Y, a, b]) => c.drawImage(st.shade, X - a, Y - b, a * 2, b * 2));
    c.beginPath(); tufts.forEach(([X, Y, s, k]) => { for (let j = -3; j <= 3; j++) { const a = j * .3 + Math.sin(k * 90 + j * 4) * .16, l = s * (.8 + .4 * Math.sin(k * 50 + j * 2)); c.moveTo(X + j * s * .06, Y); c.quadraticCurveTo(X + Math.sin(a) * l * .4, Y - l * .6, X + Math.sin(a) * l, Y - Math.cos(a) * l); } }); c.strokeStyle = 'rgba(70,80,104,.7)'; c.lineWidth = Math.max(.8, H / 900); c.stroke();
    st.olives.forEach(([x, z, r, k]) => {
      if (!V.pj(x, hQuds(x, z) - .15, z) || V.Z < 9 || V.Z > 420) return; const X = V.X, Y = V.Y, S2 = r * 2.6 * V.F / V.Z, Z = V.Z, fz = fogOf(Z); if (S2 < 4 || X < -S2 || X > W + S2) return;
      { const y = hQuds(x, z) + r * 1.6; for (let j = 1; j < 10; j++) { const u = j / 10; if (hQuds(mix(ex, x, u), mix(ez, z, u)) > mix(V.E[1], y, u)) return; } } // behind the brow of the hill
      items.push([Z, () => {
        const warm = glow * c01(1 - Math.hypot(x - ROCK[0], z - ROCK[2]) / 62), im = trees[k * 3 | 0], dr = (g) => c.drawImage(g, X - S2 / 2, Y - S2 * .97, S2, S2);
        if (S2 > 24) { c.drawImage(st.shade, X - S2 * .4, Y - S2 * .12, S2 * 1.7, S2 * .22); }
        c.globalAlpha = 1 - fz * .75; dr(im[0]); c.globalAlpha = 1; if (warm > .02) add(warm * .8, () => dr(im[X < rockX ? 1 : 2]));
      }]);
    });
    // the sacred rock: a broad low outcrop of pale stone at the top of the hill, lit from within its own glow
    if (V.pj(ROCK[0], ry - .4, ROCK[2])) {
      const X = V.X, Y = V.Y, s = V.F / V.Z, ww = 21 * s, hh = 8.4 * s, dr = (g) => c.drawImage(g, X - ww / 2, Y - hh * .6, ww, hh);
      items.push([V.Z, () => { c.drawImage(st.shade, X - ww * .56, Y - hh * .2, ww * 1.3, hh * .44); pool(c, V, st, ROCK[0], ry, ROCK[2] - 3, 26, .3 * glow, st.pale); dr(big[0]); if (glow > 0) add(.5 * glow, () => dr(big[1])); }]);
    }
    items.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f());
  }
  // the glow over the rock, and a broad soft light going up from it into the sky
  if (glow > 0 && V.pj(ROCK[0], ry + 1.5, ROCK[2])) {
    const X = V.X, Y = V.Y, s = V.F / V.Z, lift = smooth(seg(p, .47, .53)), q = s * 26 * (1 + 3 * lift);
    add(.32 * glow, () => c.drawImage(st.pale, X - s * 20, Y - s * 8, s * 40, s * 16));
    add(1, () => { c.save(); c.translate(X, Y); c.scale(1, 3.2); const g = c.createRadialGradient(0, -q * .3, 0, 0, -q * .3, q); g.addColorStop(0, `rgba(255,236,196,${(.2 * glow * (1 - .7 * lift)).toFixed(3)})`); g.addColorStop(.4, `rgba(255,232,190,${(.07 * glow * (1 - .7 * lift)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,236,196,0)'); c.fillStyle = g; c.fillRect(-q, -q * 1.3, q * 2, q * 2); c.restore(); });
  }
}

// ---------- the column marcher (M and S): every column of a small buffer walks away from the eye over a height map ----------
// Rows are filled near to far, so what stands in front hides what lies behind; the buffer is then scaled up.
function buffer(st, key, W, H, area) {
  const q = Math.min(.9, Math.sqrt(area / (W * H))), BW = Math.ceil(W * q), BH = Math.ceil(H * q);
  let T = st[key];
  if (!T || T.BW !== BW || T.BH !== BH) { const cv = mk(BW, BH), g = cv.getContext('2d'), img = g.createImageData(BW, BH); T = st[key] = { cv, g, img, BW, BH, px: new Uint32Array(img.data.buffer), top: new Float64Array(BW), py: new Float64Array(BW), pc: new Float32Array(BW * 4), acc: new Float64Array(BW * 4), fog: new Float32Array(BW * 3) }; }
  T.q = q; return T;
}
const flush = (T, c) => { T.g.putImageData(T.img, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(T.cv, 0, 0, T.BW / T.q, T.BH / T.q); };
const depths = (n, a, b, e = .5) => Array.from({ length: n + 1 }, (_, i) => (a ** -e + (b ** -e - a ** -e) * i / n) ** (-1 / e)); // near to far; e sets how the steps widen with distance

// Lays one stretch of a column, from the near edge a to the far edge e, colour 1 running into colour 0. A pixel the
// stretch covers only in part keeps its share in acc until the next stretch fills the rest, so every crest and every
// thin lit rim is weighted by the area it covers and no edge falls into steps. A vault is laid mirrored, top row first.
// Its numbers come in through RG (passed as arguments they would each be boxed): a, e, colour 0, colour 1. Colours
// come in at 255 or less; the dither adds less than 1.
const RG = new Float64Array(10);
let PX = null, AC = null, LW = 0, LH = 0; // the buffer being laid
const layInto = (T) => { PX = T.px; AC = T.acc; LW = T.BW; LH = T.BH; AC.fill(0); };
function lay(b, up) {
  const px = PX, acc = AC, j = b << 2, R = RG[2], G = RG[3], B = RG[4], A = RG[5]; let a = RG[0], e = RG[1];
  if (up) { a = LH - a; e = LH - e; }
  if (a <= 0) return;
  const e0 = e > 0 ? e : 0, r = Math.ceil(a) - 1;
  if (e0 > r) { const w = a - e0; acc[j] += R * w; acc[j + 1] += G * w; acc[j + 2] += B * w; acc[j + 3] += A * w; return; }
  const R1 = RG[6], G1 = RG[7], B1 = RG[8], A1 = RG[9], w = a - r, end = Math.ceil(e0), st = up ? LW : -LW;
  let y = up ? LH - 1 - r : r, n = y * LW + b;
  px[n] = ((acc[j + 3] + A1 * w + .01) << 24) | ((acc[j + 2] + B1 * w) << 16) | ((acc[j + 1] + G1 * w) << 8) | (acc[j] + R1 * w);
  if (r > end) {
    const il = 1 / (a - e), dR = (R - R1) * il, dG = (G - G1) * il, dB = (B - B1) * il, dA = (A - A1) * il, dy = up ? 1 : -1, bx = b & 3, z = w + .5;
    let r0 = R1 + dR * z, g0 = G1 + dG * z, b0 = B1 + dB * z, a0 = A1 + dA * z + .01;
    for (let k = r - 1; k >= end; k--) { y += dy; n += st; const dt = BAYER[((y & 3) << 2) + bx]; px[n] = (a0 << 24) | (b0 + dt << 16) | (g0 + dt << 8) | r0 + dt; r0 += dR; g0 += dG; b0 += dB; a0 += dA; }
  }
  const v = end - e0; acc[j] = R * v; acc[j + 1] = G * v; acc[j + 2] = B * v; acc[j + 3] = A * v;
}

// ---------- M: the land from a great height. Kilometres, Mecca at the origin, x east, z north ----------
const KX = 99.6, KZ = 110.6, MLON = 39.826, MLAT = 21.423;
const geo = (lat, lon) => [(lon - MLON) * KX, (lat - MLAT) * KZ];
const JER = geo(31.778, 35.235);
const MAP = { lon0: 27, lat1: 37.4, w: 1320, h: 1360, ts: 1.5 }, RE = 6371, HX = 12; // the map's corner, its size, km per texel; the earth's radius; how far the relief is raised
const COAST = {
  red: [[12, 43.4], [13, 43.2], [14, 42.95], [15, 42.75], [16, 42.75], [16.5, 42.8], [17.5, 42.3], [18.5, 41.6], [19.5, 41], [20, 40.6], [20.5, 40.2], [21, 39.6], [21.49, 39.17], [22, 39.05], [22.5, 39], [23, 38.8], [23.5, 38.5], [24, 38.1], [24.5, 37.6], [25, 37.2], [25.5, 36.9], [26, 36.6], [26.5, 36.3], [27, 35.8], [27.5, 35.5], [28, 35.2], [28.5, 34.85], [29, 34.82], [29.53, 35.0],
    [29.4, 34.88], [29, 34.68], [28.5, 34.5], [28, 34.4], [27.73, 34.25], [27.9, 33.9], [28.5, 33.3], [29, 32.95], [29.95, 32.55], [29.9, 32.45], [29, 32.65], [28.2, 33.2], [27.5, 33.7], [27, 33.95], [26, 34.3], [25, 34.9], [24, 35.5], [23, 35.65], [22, 36.8], [21, 37.15], [20, 37.25], [19, 37.4], [18, 38.2], [17, 38.9], [16, 39.3], [15, 39.8], [14, 40.6], [13, 41.6], [12, 42.5]],
  med: [[31.0, 26], [31.2, 28], [31.0, 29.2], [31.3, 29.8], [31.45, 30], [31.5, 30.6], [31.45, 31.2], [31.55, 31.9], [31.27, 32.3], [31.13, 32.6], [31.08, 33.1], [31.18, 33.6], [31.33, 34.2], [31.5, 34.47], [31.67, 34.57], [32.05, 34.75], [32.5, 34.9], [32.82, 34.98], [33.1, 35.12], [33.5, 35.4], [34, 35.65], [34.5, 35.9], [35, 35.9], [35.5, 35.85], [36, 35.95], [36.6, 36.1], [36.9, 35.8], [36.7, 35.0], [36.6, 34.2], [36.4, 33], [36.2, 32], [37.6, 31], [37.6, 26]],
  dead: [[31.76, 35.52], [31.6, 35.47], [31.4, 35.4], [31.2, 35.38], [31.05, 35.42], [31.12, 35.5], [31.4, 35.56], [31.62, 35.58]],
  gal: [[32.88, 35.57], [32.8, 35.52], [32.72, 35.57], [32.8, 35.65]],
};
// towns and oases: faint lamps on the land, not named (the two ends are named by the labels)
const TOWNS = [[21.27, 40.42], [24.47, 39.61], [25.7, 39.29], [27.63, 38.55], [28.38, 36.57], [29.53, 35.01], [30.32, 35.44], [31.5, 34.47], [31.53, 35.1], [30.6, 32.3], [33.5, 36.3], [32.6, 36.1], [26.6, 37.9], [22.8, 39.2], [32.0, 35.8]];
// built in slices of a few rows, so that it can be spread over idle time
function* buildMap() {
  const { lon0, lat1, w: Wt, h: Ht, ts } = MAP, cv = mk(Wt, Ht), g = cv.getContext('2d', { willReadFrequently: true });
  const P = (lat, lon) => [(lon - lon0) * KX / ts, (lat1 - lat) * KZ / ts];
  g.fillStyle = '#fff'; g.fillRect(0, 0, Wt, Ht); g.fillStyle = '#000';
  const R = mul(77), frac = (a, b, n) => { if (!n) return [b]; const dx = b[0] - a[0], dy = b[1] - a[1], k = (R() - .5) * .34, m = [(a[0] + b[0]) / 2 - dy * k, (a[1] + b[1]) / 2 + dx * k]; return [...frac(a, m, n - 1), ...frac(m, b, n - 1)]; }; // the shore broken into capes and inlets
  ['red', 'med', 'dead', 'gal'].forEach((k) => { const Q = COAST[k].map(([la, lo]) => P(la, lo)); g.beginPath(); g.moveTo(Q[0][0], Q[0][1]); for (let i = 1; i < Q.length; i++) frac(Q[i - 1], Q[i], 5).forEach((v) => g.lineTo(v[0], v[1])); g.closePath(); g.fill(); });
  const mask = g.getImageData(0, 0, Wt, Ht).data;
  const sm = mk(Wt >> 4, Ht >> 4), sg = sm.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(cv, 0, 0, sm.width, sm.height); g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, Wt, Ht); // a soft copy: shrink, then stretch
  const soft = g.getImageData(0, 0, Wt, Ht).data;
  yield;
  const red = COAST.red, coastLon = (lat) => { for (let i = 0; i < 29; i++) if (lat >= red[i][0] && lat <= red[i + 1][0]) return mix(red[i][1], red[i + 1][1], (lat - red[i][0]) / (red[i + 1][0] - red[i][0])); return 35; };
  const hg = new Float32Array(Wt * Ht), kd = new Float32Array(Wt * Ht * 2), G = (v, s) => Math.exp(-((v / s) ** 2));
  for (let y = 0; y < Ht; y++) {
    const lat = lat1 - y * ts / KZ, cl = coastLon(Math.min(29.5, Math.max(12.1, lat)));
    for (let x = 0; x < Wt; x++) {
      const i = y * Wt + x, lon = lon0 + x * ts / KX, d = lon - cl, wx = fbm(x * .008, y * .008, 256, 2) * 2.2, a = ridge(x * .026 + wx, y * .026 - wx, 6), b = fbm(x * .02 + 40, y * .02, 256, 4);
      const scarp = (d < .55 ? G(d - .55, .42) : G(d - .55, 1.5)) * (1 - smooth(c01(lat - 29.4))) * (d > -.4 ? 1 : 0); // steep to the sea, falling slowly east
      const egypt = lon < 36.5 && lat < 29 && d < -1 ? G(lon - (35.6 - (lat - 23) * .37), .75) : 0;
      const sinai = G(lat - 28.6, .6) * G(lon - 33.9, .5), jud = G(lat - 31.7, 1) * G(lon - 35.12, .22), edom = G(lat - 30.6, 1.7) * G(lon - 35.8, .38), leb = G(lat - 34, 1.1) * G(lon - 36 - (lat - 34) * .3, .3);
      const rift = G(lon - 35.47 - (lat - 31) * .05, .09) * smooth(c01((lat - 29.4) / .6)) * (1 - smooth(c01((lat - 33) / .8)));
      const mt = scarp * 1.15 + egypt * .8 + sinai * 1.2 + jud * .55 + edom * .8 + leb * 1.1;
      const lava = Math.max(G(lat - 23.4, .9) * G(lon - 40.2, .4), G(lat - 25.8, .55) * G(lon - 40.1, .5), G(lat - 27.6, .4) * G(lon - 37.4, .5), G(lat - 32.3, .7) * G(lon - 37.4, .75)) * c01((b - .3) * 3.4);
      const sand = Math.max(G(lat - 28.4, .9) * G(lon - 41, 1.3), G(lat - 20.5, 1.6) * G(lon - 46, 2) * .8);
      const land = smooth(c01((soft[i * 4] / 255 - .42) * 2.4)) * (mask[i * 4] / 255), edge = smooth(c01(Math.min(x, y, Wt - 1 - x, Ht - 1 - y) / 90));
      hg[i] = Math.max(0, mt * (.2 + .8 * a) + .13 * a + .08 * b + lava * .04 * a - rift * .35) * land * edge;
      kd[i * 2] = lava; kd[i * 2 + 1] = sand;
    }
    if (y % 24 === 23) yield;
  }
  // moonlight from the north-west, low: the shadow of the relief is swept along with the rows
  soften(hg, Wt, Ht, 1);
  const sh = new Float32Array(hg);
  for (let y = 1; y < Ht; y++) for (let x = 1; x < Wt; x++) { const i = y * Wt + x, u = (sh[i - 1] + sh[i - Wt - 1]) / 2 - .011; if (u > sh[i]) sh[i] = u; }
  yield;
  // the light on each slope, its edges a few kilometres wide: narrower than the steps of the marcher they would draw a comb
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wt; x++) {
    const i = y * Wt + x, nx = -(hg[i + (x < Wt - 1 ? 1 : 0)] - hg[i - (x ? 1 : 0)]) * 20, nz = -(hg[i + (y < Ht - 1 ? Wt : 0)] - hg[i - (y ? Wt : 0)]) * 20;
    sh[i] = Math.max(0, (nx * -.7 + .42 + nz * -.4) / Math.hypot(nx, 1, nz)) * (1 - .7 * c01((sh[i] - hg[i]) * 16));
  }
  soften(sh, Wt, Ht, 2); yield;
  const shore = new Float32Array(Wt * Ht); for (let i = 0; i < shore.length; i++) shore[i] = mask[i * 4] / 255;
  soften(shore, Wt, Ht, 2); yield;
  const C0 = new Uint8Array(Wt * Ht * 4);
  for (let y = 0; y < Ht; y++) {
    for (let x = 0; x < Wt; x++) {
      const i = y * Wt + x, o = i * 4, h = hg[i], m = shore[i], sf = soft[o] / 255;
      const d = sh[i], lava = kd[i * 2] * .85, sand = kd[i * 2 + 1] * .6, n = fbm(x * .06, y * .06, 256, 3), hk = c01(h * 1.1), kk = (.93 + .14 * NZ[(x * 7 + y * 131) & 65535]) * (.78 + .44 * n) / 255;
      const alb = (lo, hi, lv, sd) => mix(mix(mix(lo, hi, hk), lv, lava), sd, sand) * kk, shal = Math.max(0, sf - .06) * (1 - m); // shallows along the shore
      C0[o] = mix(6 + 7 * n + 10 * shal, alb(168, 134, 70, 200) * (28 + 236 * d), m); C0[o + 1] = mix(13 + 10 * n + 26 * shal, alb(146, 118, 64, 172) * (35 + 256 * d), m); C0[o + 2] = mix(32 + 17 * n + 16 * shal, alb(116, 104, 66, 132) * (60 + 304 * d), m); C0[o + 3] = 255 * (1 - m);
    }
    if (y % 48 === 47) yield;
  }
  const lv = [{ w: Wt, h: Ht, H: hg, C: C0 }];
  for (let j = 1; j < 4; j++) { // smaller copies for the far land
    const A = lv[j - 1], w = A.w >> 1, h = A.h >> 1, Hh = new Float32Array(w * h), C = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = y * 2 * A.w + x * 2, o = (y * w + x) * 4; Hh[y * w + x] = (A.H[a] + A.H[a + 1] + A.H[a + A.w] + A.H[a + A.w + 1]) / 4; for (let e = 0; e < 4; e++) C[o + e] = (A.C[a * 4 + e] + A.C[a * 4 + 4 + e] + A.C[(a + A.w) * 4 + e] + A.C[(a + A.w) * 4 + 4 + e]) / 4; }
    lv.push({ w, h, H: Hh, C }); yield;
  }
  return { lv, X0: (lon0 - MLON) * KX, Z0: (lat1 - MLAT) * KZ };
}
const soften = (a, w, h, n) => { for (; n; n--) { let v = a[0]; for (let i = 1; i < a.length - 1; i++) { const c = a[i]; a[i] = (v + 2 * c + a[i + 1]) / 4; v = c; } for (let x = 0; x < w; x++) { let u = a[x]; for (let i = x + w; i < a.length - w; i += w) { const c = a[i]; a[i] = (u + 2 * c + a[i + w]) / 4; u = c; } } } return a; };
const drain = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
// the line of light: a gentle arc from Mecca bowing east of the straight line, to Bayt al-Maqdis
const ARC = (u) => { const [jx, jz] = JER, bx = 120, bz = 560; const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; return [b * bx + d * jx, b * bz + d * jz]; };
// p, distance flown along the way from Mecca to al-Quds (km), aside (km), height (km), the horizon's row, focal
const CAMM = [[.185, -600, 90, 430, .19, 1.06], [.24, -520, 100, 360, .2, 1.06], [.3, -380, 120, 330, .2, 1.06], [.345, 60, 120, 310, .2, 1.08], [.385, 650, 60, 270, .19, 1.12], [.41, 840, 20, 230, .16, 1.16], [.44, 940, 0, 180, .1, 1.24]];
const WAY = norm([JER[0], 0, JER[1]]);
function shotM(c, W, H, st, p, t, phone) {
  if (!st.map) st.map = drain(st.mapGen || buildMap());
  const [s, aside, ey, row, fm] = camKey(CAMM, p), yaw = Math.atan2(WAY[0], WAY[2]) / D2R + (phone ? 0 : 3);
  const yH = H * (phone ? row * .5 + .3 : row), F0 = (phone ? H * .62 / (W * 1.15) : 1) * fm, dip = Math.sqrt(2 * ey / RE), off = aside * (phone ? .3 : 1), eye = [WAY[0] * s + WAY[2] * off, ey, WAY[2] * s - WAY[0] * off];
  const V = camera(W, H, phone, eye, yaw, 0, F0, yH - (phone ? W * 1.15 : Math.min(H * 1.3, W * .98)) * F0 * dip), F = V.F;
  nightSky(c, W, H, camera(W, H, phone, eye, yaw, 0, F0, yH + H * .015), st, t, [[2, 4, 13], [6, 11, 30], [26, 48, 78]]);
  { // the air at the edge of the earth: the horizon's arc is close to a circle of this radius
    const rc = F / dip, ag = c.createRadialGradient(V.cx, yH + rc, rc - H * .012, V.cx, yH + rc, rc + H * .085);
    ag.addColorStop(0, 'rgba(150,196,232,.6)'); ag.addColorStop(.16, 'rgba(96,150,206,.36)'); ag.addColorStop(.5, 'rgba(50,92,160,.12)'); ag.addColorStop(1, 'rgba(30,60,120,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = ag; c.fillRect(0, 0, W, yH + H * .2); c.globalCompositeOperation = 'source-over';
  }
  marchLand(st, c, W, H, V, phone);
  const at = (x, z, up) => { if (!V.pj(x, up, z)) return false; const dx = x - eye[0], dz = z - eye[2]; V.Y += (dx * dx + dz * dz) / (2 * RE) * F / V.Z; return true; };
  c.globalCompositeOperation = 'lighter';
  TOWNS.forEach(([la, lo], i) => { const [x, z] = geo(la, lo); if (!at(x, z, 4)) return; const q = Math.max(2, Math.min(11, F * 5 / V.Z)); c.globalAlpha = .7 * (.85 + .15 * Math.sin(t * 2 + i)) * c01(1.4 - V.Z / 1300); c.drawImage(st.fire, V.X - q, V.Y - q, q * 2, q * 2); });
  c.globalAlpha = 1;
  // the line of light, and the light it lays on the land beneath it
  const run = smooth(seg(p, .265, .385)), pts = [];
  if (run > 0) for (let i = 0; i <= 120; i++) { const u = i / 120 * run, [x, z] = ARC(u); if (at(x, z, 12 + 60 * Math.sin(Math.PI * u))) pts.push([V.X, V.Y]); }
  if (pts.length > 1) {
    const e = pts[pts.length - 1], g = c.createLinearGradient(pts[0][0], pts[0][1], e[0], e[1] + .1), lw = Math.max(1, H / 900), pa = new Path2D();
    g.addColorStop(0, 'rgba(255,214,140,.35)'); g.addColorStop(.7, 'rgba(255,224,160,.75)'); g.addColorStop(1, 'rgba(255,248,226,1)');
    pts.forEach((v, i) => (i ? pa.lineTo(v[0], v[1]) : pa.moveTo(v[0], v[1]))); c.strokeStyle = g; c.lineCap = 'round'; c.lineJoin = 'round';
    [[34, .035], [20, .05], [11, .08], [5, .2], [1.8, .95]].forEach(([w, a]) => { c.lineWidth = w * lw; c.globalAlpha = a; c.stroke(pa); });
    const q = 46 * lw * (1 - .6 * smooth(seg(p, .38, .4))); c.globalAlpha = .9; c.drawImage(st.pale, e[0] - q, e[1] - q, q * 2, q * 2); c.globalAlpha = 1;
  }
  // the two ends: a soft glow at each, and their names
  [[0, 0, 'المسجد الحرام', bump(p, .225, .25, 2, 3)], [JER[0], JER[1], 'المسجد الأقصى', smooth(seg(p, .37, .395))]].forEach(([x, z, name, a]) => {
    if (a <= 0 || !at(x, z, 6)) return; const X = V.X, Y = V.Y, q = Math.max(18, Math.min(64, F * 26 / V.Z));
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .9; c.drawImage(st.pale, X - q, Y - q * .8, q * 2, q * 1.6); c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = `rgba(255,240,200,${a})`; c.beginPath(); c.arc(X, Y, 2.6, 0, TAU); c.fill();
    const fs = Math.round(Math.max(15, Math.min(22, W / 70))); c.font = `500 ${fs}px ${FONT.kufi}`; c.textAlign = 'center'; c.direction = 'rtl';
    c.shadowColor = 'rgba(0,0,0,.95)'; c.shadowBlur = 10; c.fillStyle = `rgba(243,217,143,${a})`; c.fillText(name, X, Y - fs * 1.2); c.shadowBlur = 0;
  });
  c.globalCompositeOperation = 'source-over';
}
function marchLand(st, c, W, H, V, phone) {
  const T = buffer(st, 'bm', W, H, phone ? 2e5 : 22e4), { px, top, py, pc, BW, BH, q } = T, NM = st.two ? 125 : 210, M = st.map, CT = art(st, 'banks'), [E0, E1, E2] = V.E, F = V.F, CS = 1.9;
  const D = depths(NM, Math.max(60, E1 * F / (H - V.cy) * .82), 2500, .7), [sx, , cz] = V.fw, [rx, , rz] = V.rt, moonX = W * (phone ? .2 : .16), sheen = new Float32Array(BW), fr = new Float32Array(BW);
  px.fill(0); top.fill(BH); layInto(T);
  for (let b = 0; b < BW; b++) { const u = (b / q - moonX) / W; sheen[b] = Math.exp(-((u / .2) ** 2)); fr[b] = Math.exp(-((u / .55) ** 2)); }
  for (let i = 0; i <= NM; i++) {
    const d = D[i], dd = i ? d - D[i - 1] : d * .02, k = Math.min(3, Math.max(0, Math.round(Math.log2(Math.max(d / (F * q), dd * .3) / MAP.ts)))), { w, h, H: hm, C } = M.lv[k], its = 1 / (MAP.ts * (1 << k));
    const fog = 1 - Math.exp(-((d / 1350) ** 1.7)), iz = F / d * q, kap = Math.max(0, 1 - 30 / E1), lx0 = (.5 / q - V.cx) / F * d, dl = d / (F * q);
    let u = (E0 + sx * d + rx * lx0 - M.X0) * its, v = (M.Z0 - E2 - cz * d - rz * lx0) * its; const du = rx * dl * its, dv = -rz * dl * its;
    let cu = (E0 + (sx * d + rx * lx0) * kap) / CS + 8192 + 120, cv = (E2 + (cz * d + rz * lx0) * kap) / CS + 8192 + 60; const dcu = rx * dl * kap / CS, dcv = rz * dl * kap / CS;
    const dz2 = d * d / (2 * RE), she = .85 * Math.exp(-(((d - 900) / 900) ** 2));
    for (let b = 0, lx = lx0; b < BW; b++, u += du, v += dv, cu += dcu, cv += dcv, lx += dl) {
      const x = u < 0 ? 0 : u > w - 2 ? w - 2 : u, y = v < 0 ? 0 : v > h - 2 ? h - 2 : v, xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, n = yi * w + xi, m = n + w;
      const w11 = fx * fy, w10 = fy - w11, w01 = fx - w11, w00 = 1 - fx - w10;
      const Y = V.cy * q - ((hm[n] * w00 + hm[n + 1] * w01 + hm[m] * w10 + hm[m + 1] * w11) * HX - dz2 - lx * lx / (2 * RE) - E1) * iz, j = b * 4, yb = top[b];
      if (i && Y >= yb) { py[b] = Y; continue; }
      const n4 = n * 4, m4 = m * 4; let R = C[n4] * w00 + C[n4 + 4] * w01 + C[m4] * w10 + C[m4 + 4] * w11, G = C[n4 + 1] * w00 + C[n4 + 5] * w01 + C[m4 + 1] * w10 + C[m4 + 5] * w11, B = C[n4 + 2] * w00 + C[n4 + 6] * w01 + C[m4 + 2] * w10 + C[m4 + 6] * w11;
      const sea = C[n4 + 3] * w00 + C[n4 + 7] * w01 + C[m4 + 3] * w10 + C[m4 + 7] * w11;
      if (sea > 2) { const s = sea / 255 * she * sheen[b] * c01((B - 32) * .055 + .12) * 1.3; R += 118 * s; G += 146 * s; B += 186 * s; }
      { // cloud banks between the eye and the land
        const a = cu | 0, e = cv | 0, f = cu - a, g = cv - e, o = (e & 511) * 512, o2 = ((e + 1) & 511) * 512, a0 = a & 511, a1 = (a + 1) & 511;
        const den = (CT.d[o + a0] * (1 - f) + CT.d[o + a1] * f) * (1 - g) + (CT.d[o2 + a0] * (1 - f) + CT.d[o2 + a1] * f) * g;
        if (den > .01) { const l = (CT.l[o + a0] * (1 - f) + CT.l[o + a1] * f) * (1 - g) + (CT.l[o2 + a0] * (1 - f) + CT.l[o2 + a1] * f) * g, al = den * .94; R += (30 + 150 * l - R) * al; G += (38 + 164 * l - G) * al; B += (66 + 180 * l - B) * al; }
      }
      const k2 = fr[b]; R += (52 + 40 * k2 - R) * fog; G += (80 + 48 * k2 - G) * fog; B += (124 + 48 * k2 - B) * fog;
      if (R > 255) R = 255; if (G > 255) G = 255; if (B > 255) B = 255;
      if (!i) { py[b] = BH + 1; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; }
      if (py[b] !== yb) { pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; } // what rises from behind a crest keeps its own colour
      if (Y > 0 && Y > Math.ceil(yb) - 1) { const w = yb - Y; AC[j] += R * w; AC[j + 1] += G * w; AC[j + 2] += B * w; AC[j + 3] += 255 * w; top[b] = py[b] = Y; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; continue; } // inside one row: added up on the spot
      RG[0] = yb; RG[1] = Y; RG[2] = R; RG[3] = G; RG[4] = B; RG[5] = 255; RG[6] = pc[j]; RG[7] = pc[j + 1]; RG[8] = pc[j + 2]; RG[9] = 255; lay(b, false);
      top[b] = py[b] = Y; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B;
    }
  }
  for (let b = 0; b < BW; b++) { const y = Math.ceil(top[b]) - 1, j = b * 4, q = T.acc[j + 3] / 255; if (y >= 0 && q > 0) px[y * BW + b] = (q * 255 << 24) | (T.acc[j + 2] / q << 16) | (T.acc[j + 1] / q << 8) | T.acc[j] / q; } // the skyline covers only part of its last pixel
  flush(T, c);
}

// ---------- S: the seven heavens ----------
// cloud painted once as a tile of 512: h its height, l its light (from ahead and to the left), d its density.
// form 0 heaped cloud, 1 long swells, 2 streaks, 3 scattered banks (for M)
function cloudTile(form) {
  const N = 512, h = new Float32Array(N * N), out = { h, l: new Float32Array(N * N), d: new Float32Array(N * N) }, P = 5, sc = P / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const wx = fbm(x * sc + 3, y * sc, P, 3) - .5, wy = fbm(x * sc, y * sc + 8, P, 3) - .5, u = x * sc + wx * .9, v = y * sc + wy * .9; let q;
    if (form === 0) q = .5 * smooth(c01((fbm(u, v, P, 3) - .28) / .46)) + .5 * puffs(u * 2, v * 2, P * 2, 5);
    else if (form === 1) q = .62 * fbm(u, v * 2, P, 4, P * 2) + .38 * puffs(u * 2, v * 2, P * 2, 4);
    else if (form === 2) q = .55 * fbm(u * 3, v, P * 3, 4, P) + .45 * fbm(x * sc * 6 + wx * 6, y * sc * 2, P * 6, 4, P * 2);
    else q = smooth(c01((fbm(u, v, P, 5) - .54) / .24)) * (.3 + .7 * fbm(u * 5, v * 5, P * 5, 5));
    h[y * N + x] = q;
  }
  let lo = 9, hi = -9; for (const q of h) { lo = Math.min(lo, q); hi = Math.max(hi, q); }
  for (let i = 0; i < h.length; i++) h[i] = (h[i] - lo) / (hi - lo);
  const sh = new Float32Array(h); // the shadow swept from the light's side, twice round so that it tiles
  for (let pass = 0; pass < 2; pass++) for (let y = N - 1; y >= 0; y--) for (let x = 0; x < N; x++) { const i = y * N + x, a = ((y + 1) & 511) * N, u = (sh[a + ((x - 1) & 511)] + sh[a + x]) / 2 - .009; if (u > sh[i]) sh[i] = u; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, k = form === 3 ? 8 : 13, nx = -(h[y * N + ((x + 2) & 511)] - h[y * N + ((x - 2) & 511)]) * k, nz = -(h[((y + 2) & 511) * N + x] - h[((y - 2) & 511) * N + x]) * k;
    const d = Math.max(0, (nx * -.5 + .52 + nz * .69) / Math.hypot(nx, 1, nz)), s = 1 - .7 * c01((sh[i] - h[i]) * 7);
    out.l[i] = c01(.1 + .62 * d * s + .34 * h[i] ** 1.5); out.d[i] = c01((h[i] - .1) * 2.6);
  }
  // cloud has no hard edge: the light is softened a little, the height (whose steep sides would smear down the screen) a good deal
  const blur = (a, n) => { for (; n; n--) { const b = Float32Array.from(a); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = ((y - 1) & 511) * N, m = y * N, d = ((y + 1) & 511) * N, l = (x - 1) & 511, r = (x + 1) & 511; a[m + x] = (b[m + x] * 4 + (b[u + x] + b[d + x] + b[m + l] + b[m + r]) * 2 + b[u + l] + b[u + r] + b[d + l] + b[d + r]) / 16; } } };
  blur(out.l, 2); blur(h, form === 3 ? 0 : 26);
  return out;
}
// each heaven: its deep shade, its body, its lit crest, its haze, the light at its far end; the cloud of its floor (f) and
// of the vault under it (v), how wide the cloud is (s), how high it heaps (a), how far that vault is broken (gap), where
// its light stands (lx, share of the width), how strong its shafts are (ray). The last is the sky of the lote tree.
const HV = [
  { c: [[12, 9, 36], [66, 54, 132], [206, 198, 252], [58, 48, 118], [178, 170, 240]], f: 'heap', v: 'streak', s: 7, a: 210, gap: .62, lx: .3, ray: .1 },
  { c: [[3, 20, 28], [16, 84, 86], [150, 238, 208], [18, 84, 84], [120, 236, 190]], f: 'swell', v: 'streak', s: 10, a: 130, gap: .7, lx: .46, ray: 0 },
  { c: [[52, 62, 104], [140, 156, 200], [250, 251, 255], [152, 168, 208], [244, 248, 255]], f: 'heap', v: 'heap', s: 10, a: 250, gap: .66, lx: .3, ray: .5, dim: .5 },
  { c: [[4, 30, 25], [24, 104, 72], [214, 232, 160], [30, 104, 74], [250, 234, 156]], f: 'swell', v: 'heap', s: 7, a: 190, gap: .34, lx: .4, ray: .75 },
  { c: [[70, 20, 48], [190, 82, 84], [255, 208, 146], [208, 104, 82], [255, 220, 150]], f: 'streak', v: 'streak', s: 12, a: 170, gap: .46, lx: .5, ray: .3 },
  { c: [[6, 18, 66], [36, 88, 188], [200, 230, 255], [50, 104, 198], [214, 238, 255]], f: 'heap', v: 'swell', s: 13, a: 330, gap: .42, lx: .34, ray: .4 },
  { c: [[140, 84, 36], [232, 172, 98], [255, 247, 222], [252, 208, 140], [255, 250, 230]], f: 'swell', v: 'streak', s: 11, a: 170, gap: .6, lx: .36, ray: .8, dim: .6 },
  { c: [[70, 44, 40], [200, 150, 96], [255, 244, 214], [240, 196, 130], [255, 248, 226]], f: 'streak', v: 'streak', s: 9, a: 160, gap: .8, lx: .36, ray: 0 },
];
const ramp = (a, m, b) => { const L = new Float32Array(768); for (let i = 0; i < 256; i++) { const u = i / 255; L.set(u < .5 ? lerp(a, m, smooth(u * 2)) : lerp(m, b, ((u - .5) * 2) ** 1.25), i * 3); } return L; };
// one layer of cloud into the buffer. dy: the layer's height over the eye; up: a vault seen from below, else a floor
function marchCloud(T, H, V, o) {
  const { top, py, pc, BW, BH, q, fog: fc } = T, F = V.F, up = o.up, N = o.n, D = depths(N, Math.max(90, Math.max(20, Math.abs(o.dy) - o.amp * .8) * F / Math.max(up ? V.cy : H - V.cy, H * .15) * .7), 14000, .1), { h, l } = o.tile, d2 = o.fine, L = o.L, is = 1 / o.s, is2 = is * 3.71, fl = o.flip ? -1 : 1, Ez = V.E[2];
  const reach = up ? 6000 : mix(4000, 6000, c01((Math.abs(o.dy) - 200) / 300)); // how far cloud keeps its height: less when the eye skims a floor, where far crests are too fine for the steps
  top.fill(up ? 0 : BH); layInto(T);
  for (let i = 0; i <= N; i++) {
    const d = D[i], fog = i === N ? 1 : 1 - Math.exp(-((d / 5200) ** 1.15)), iz = i === N ? 0 : F / d * q, dl = d / (F * q) * fl, lx0 = (.5 / q - V.cx) / F * d * fl, k2 = .34 * Math.exp(-d / 1500), near = d < 6000, sm = c01(1.25 - d / 14000), clear = c01((1 - fog) * 3.2), lift = c01(1.35 - d / reach);
    let u = lx0 * is + 81920 + o.off, u2 = lx0 * is2 + 81920; const v = (Ez + d) * is + 8192, vi = v | 0, fv = v - vi, r0 = (vi & 511) * 512, r1 = ((vi + 1) & 511) * 512, r2 = (((Ez + d) * is2 | 0) & 511) * 512, du = dl * is, du2 = dl * is2;
    for (let b = 0; b < BW; b++, u += du, u2 += du2) {
      const ui = u | 0, fu = u - ui, a0 = ui & 511, a1 = (ui + 1) & 511, w11 = fu * fv, w10 = fv - w11, w01 = fu - w11, w00 = 1 - fu - w10, n0 = r0 + a0, n1 = r0 + a1, n2 = r1 + a0, n3 = r1 + a1;
      const hh = mix(.45, h[n0] * w00 + h[n1] * w01 + h[n2] * w10 + h[n3] * w11, lift), Y = V.cy * q - (o.dy + (up ? -1 : 1) * hh * o.amp) * iz, j = b * 4, lim = top[b];
      if (i && (up ? Y <= lim : Y >= lim)) { py[b] = Y; continue; }
      let li = mix(.5, l[n0] * w00 + l[n1] * w01 + l[n2] * w10 + l[n3] * w11, sm), A = 255;
      if (near) li += (d2.l[r2 + ((u2 | 0) & 511)] - .5) * k2;
      if (up) { li = li * .72 + .5 * c01(.62 - hh); A = 255 * smooth(c01((hh - o.gap + .16) * 4.2)); }
      const e = (li <= 0 ? 0 : li >= 1 ? 255 : li * 255 | 0) * 3, e3 = b * 3; let R = L[e], G = L[e + 1], B = L[e + 2];
      R += (fc[e3] - R) * fog; G += (fc[e3 + 1] - G) * fog; B += (fc[e3 + 2] - B) * fog;
      A *= clear; // far cloud melts into the light behind it
      if (!i) { py[b] = up ? -1 : BH + 1; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; pc[j + 3] = A; }
      if (py[b] !== lim) { pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; pc[j + 3] = A; } // what comes out from behind a bank keeps its own colour
      if (up ? Y < Math.floor(lim) + 1 && Y < BH : Y > Math.ceil(lim) - 1 && Y > 0) { const w = up ? Y - lim : lim - Y; AC[j] += R * w; AC[j + 1] += G * w; AC[j + 2] += B * w; AC[j + 3] += A * w; top[b] = py[b] = Y; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; pc[j + 3] = A; continue; }
      RG[0] = lim; RG[1] = Y; RG[2] = R; RG[3] = G; RG[4] = B; RG[5] = A; RG[6] = pc[j]; RG[7] = pc[j + 1]; RG[8] = pc[j + 2]; RG[9] = pc[j + 3]; lay(b, up);
      top[b] = py[b] = Y; pc[j] = R; pc[j + 1] = G; pc[j + 2] = B; pc[j + 3] = A;
    }
  }
}
// shafts of light from a point at the top middle: one soft picture, the light uneven by angle, no edges
function paintRays(col) {
  const n = 320, cv = mk(n, n), g = cv.getContext('2d'), im = g.createImageData(n, n), D = im.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x - n / 2) / n, dy = (y + 6) / n, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy), o = (y * n + x) * 4; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255 * smooth(c01((fbm(a * 5 + 30, 4, 256, 3) - .34) * 2.3)) * (1 - smooth(c01((Math.abs(a) - .55) / .75))) * smooth(c01(1 - r / .98)) * c01(r * 9); }
  g.putImageData(im, 0, 0); return cv;
}
function paintAurora() { // three folded curtains of light, each with a sharp lower hem and a long soft rise
  const w = 760, h = 360, cv = mk(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h), D = im.data;
  for (let x = 0; x < w; x++) {
    const u = x / w, ed = smooth(c01(Math.min(u, 1 - u) * 6)), J = [0, 1, 2].map((j) => { const f = fbm(u * 3.2 + j * 11, j * 5 + 1, 256, 3) - .5, ray = .35 + .65 * fbm(u * 46 + f * 14 + j * 40, 2.5, 256, 3), body = smooth(c01((fbm(u * 5 + j * 23, 9, 256, 2) - .25) * 2.6)); return [h * (.92 - j * .16 + f * .55), ray * body * (1 - j * .22), h * (.5 + .3 * fbm(u * 7 + j * 9, 3))]; });
    for (let y = 0; y < h; y++) { let s = 0, up = 0; for (const [y0, k, len] of J) { const d = y0 - y; if (d < -7) continue; const v = d < 0 ? 1 + d / 7 : Math.exp(-d / len * 2.6); s += v * k; up += v * k * c01(d / len); } const o = (y * w + x) * 4, q = lerp([110, 255, 178], [104, 120, 236], c01(up / (s + .001) * 1.5)); D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 235 * c01(s * .95) * ed * smooth(c01(y / 60)) * smooth(c01((h - y) / 70)); }
  }
  g.putImageData(im, 0, 0); return cv;
}
const raysOf = (st, k) => { st.rays = st.rays || []; return (st.rays[k] = st.rays[k] || paintRays(lerp(HV[k].c[4], [255, 255, 255], .2))); };
function shotS(c, W, H, st, p, t, phone) {
  // height of the eye: the planes stand 1000 apart; the eye rests a little inside each heaven, passes each plane at PLANE_P
  const KP = [[.505, -900], ...PLANE_P.map((q, i) => [q, (i + 1) * 1000]), [.82, 7700]];
  let Ey = KP[0][1]; for (let i = 0; i < KP.length - 1; i++) if (p >= KP[i][0]) { const u = c01((p - KP[i][0]) / (KP[i + 1][0] - KP[i][0])); Ey = mix(KP[i][1], KP[i + 1][1], i && i < 7 ? u + .72 * Math.sin(TAU * u) / TAU : smooth(u)); }
  const k = Math.max(-1, Math.min(6, Math.floor(Ey / 1000) - 1)); // the heaven the eye is in (-1: under the first)
  const A = HV[Math.max(0, k)], B = HV[k + 1], look = 1 - smooth(seg(p, .505, .55)), lx = W * (phone ? mix(A.lx, .5, .6) : A.lx), big = Math.max(W, H), [deep, body, , haze, glow] = A.c;
  const row = H * ((phone ? .66 : .6) + .035 * Math.sin(p * 40) + 1.1 * look), V = camera(W, H, phone, [0, Ey, p * 15000], 0, 0, phone ? 1.5 : .86, row);
  const far = (r, a0, s1, a1) => { const a = a0 * (A.dim || 1); const g = c.createRadialGradient(lx, row, 0, lx, row, r); g.addColorStop(0, rgb(glow, a)); g.addColorStop(s1, rgb(glow, a * a1)); g.addColorStop(.45, rgb(glow, a * .1)); g.addColorStop(1, rgb(glow, 0)); c.fillStyle = g; c.fillRect(lx - r, row - r, r * 2, r * 2); };
  if (k < 0) nightSky(c, W, H, V, st, t, [[4, 6, 18], [10, 14, 34], [40, 38, 84]], 1);
  else {
    const g = c.createLinearGradient(0, 0, 0, row), b = B.c;
    g.addColorStop(0, rgb(lerp(lerp(b[0], b[1], .4), b[4], .12))); g.addColorStop(.55, rgb(lerp(deep, body, .75))); g.addColorStop(.86, rgb(haze)); g.addColorStop(1, rgb(lerp(haze, glow, .2)));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  if (k === 0) { // the nearest heaven: stars through the broken vault
    c.fillStyle = 'rgba(240,236,255,.9)'; c.beginPath(); for (const s of st.stars) if (s[3] > .42 && V.dir(s) && V.X > 0 && V.X < W && V.Y > 0 && V.Y < row * .8) { const q = Math.min(2.6, s[3] * 1.5); c.rect(V.X, V.Y, q, q); } c.fill();
  }
  c.globalCompositeOperation = 'lighter';
  if (k === 1) { // green curtains hanging in the depth of the second
    const im = art(st, 'aurora'), w = Math.max(W, H * 1.2) * 1.25, sw = Math.sin(t * .12) * W * .01;
    c.globalAlpha = .55; c.drawImage(im, W * .5 - w * .62 + sw, row - H * .46, w * .8, H * .44); c.globalAlpha = .95; c.drawImage(im, W * .4 - w * .42 - sw + (p - .595) * W * 2, row - H * .72, w, H * .68); c.globalAlpha = 1;
  }
  far(big * .62, k < 0 ? .25 * (1 - look) : .5, .1, .5);
  c.globalCompositeOperation = 'source-over';
  // the floor of this heaven, and its vault, which is the floor of the next seen from below: that light comes through where it is thin
  const T = buffer(st, 'bs', W, H, phone ? 18e4 : 195e3), wide = Math.max(W, H * .8) * .3;
  T.px.fill(0);
  for (let b = 0; b < T.BW; b++) { const q = .1 + .62 * (A.dim || 1) * Math.exp(-(((b / T.q - lx) / wide) ** 2)); for (let j = 0; j < 3; j++) T.fog[b * 3 + j] = mix(haze[j], glow[j], q); }
  st.ramps = st.ramps || HV.map((n, i) => { const m = HV[Math.max(0, i - 1)]; return [ramp(n.c[0], n.c[1], n.c[2]), ramp(lerp(m.c[0], n.c[0], .3), lerp(m.c[1], n.c[1], .45), lerp(m.c[4], n.c[2], .6))]; });
  const fine = art(st, 'heap'), n = st.two ? 115 : 205;
  marchCloud(T, H, V, { n, fine, up: true, dy: (k + 2) * 1000 - Ey, amp: Math.min(B.a, 260), s: B.s * .9, tile: art(st, B.v), L: st.ramps[k + 1][1], gap: B.gap, off: k * 137 + 300, flip: k % 2 === 0 });
  if (k >= 0) marchCloud(T, H, V, { n, fine, dy: (k + 1) * 1000 - Ey - A.a * .35, amp: A.a, s: A.s, tile: art(st, A.f), L: st.ramps[k][0], off: k * 91, flip: k % 2 });
  flush(T, c);
  c.globalCompositeOperation = 'lighter';
  if (k >= 0) { // the light at the far end spills over the cloud; shafts come down through the vault
    { const g = c.createLinearGradient(0, row - H * .1, 0, row + H * .07); g.addColorStop(0, rgb(haze, 0)); g.addColorStop(.58, rgb(lerp(haze, glow, .2), .34 * (A.dim || 1))); g.addColorStop(1, rgb(haze, 0)); c.fillStyle = g; c.fillRect(0, row - H * .1, W, H * .17); }
    far(big * .34, .2, .3, .4);
    if (A.ray) { const w = big * 1.5; c.globalAlpha = A.ray * .5; c.drawImage(raysOf(st, k), lx - w / 2 + Math.sin(t * .1) * 6, -H * .12, w, H * 1.25); c.globalAlpha = 1; }
  }
  // motes of light falling past as the eye rises
  for (let i = 0; i < 90; i++) { const x = ((i * 7919) % 1000 - 500) * .9, z = V.E[2] + 80 + ((i * 3571) % 1000) * 1.1, y = Ey + ((((i * 131 + 1) % 1000) * 1.9 - Ey) % 1900 + 1900) % 1900 - 950; if (!V.pj(x, y, z)) continue; const s = Math.max(1.6, Math.min(8, V.F * 2 / V.Z)); c.globalAlpha = .3 + .3 * ((i * 17) % 10) / 10; c.drawImage(st.pale, V.X - s, V.Y - s, s * 2, s * 2); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  PLANE_P.forEach((q, j) => {
    const n = HV[j].c, go = (p - q) / .0105, a = smooth(c01((1 - Math.abs(go)) * 1.5));
    if (a > 0) { // passing through the vault: the cloud itself closes over the eye, bright with the light above it, and parts again
      const gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, rgb(lerp(n[1], n[4], .55), a * .94)); gg.addColorStop(1, rgb(lerp(n[0], n[1], .75), a * .94)); c.fillStyle = gg; c.fillRect(0, 0, W, H);
      wisps(c, W, H, mistOf(st, j, n), st, a, go * .5);
      if (!phone && q < .65) { const x = W * .84, y = H * .13, r = W * .34, sg = c.createRadialGradient(x, y, 0, x, y, r), dk = lerp(n[0], [0, 0, 0], .6); sg.addColorStop(0, rgb(dk, .66 * a)); sg.addColorStop(.5, rgb(dk, .4 * a)); sg.addColorStop(1, rgb(dk, 0)); c.fillStyle = sg; c.fillRect(x - r, 0, r * 2, y + r); } // the words stand over this cloud: it is darker behind them
    }
    // the name of each heaven as it is passed, on a soft shade of its own
    const b = bump(p, q - .008, q + .004, q + .026, q + .034); if (b <= 0) return;
    const fs = Math.round(Math.max(20, Math.min(34, W / 42))), x = phone ? W / 2 : W * .38, y = H * (phone ? .76 : .8), dk = lerp(n[0], [0, 0, 0], .45);
    c.save(); c.translate(x, y - fs * .2); c.scale(1, .42); const sg = c.createRadialGradient(0, 0, 0, 0, 0, fs * 6.5); sg.addColorStop(0, rgb(dk, .6 * b)); sg.addColorStop(.5, rgb(dk, .26 * b)); sg.addColorStop(1, rgb(dk, 0)); c.fillStyle = sg; c.fillRect(-fs * 7, -fs * 7, fs * 14, fs * 14); c.restore();
    c.font = `500 ${fs}px ${FONT.kufi}`; c.textAlign = 'center'; c.direction = 'rtl';
    c.shadowColor = rgb(dk, .95); c.shadowBlur = 16; c.fillStyle = `rgba(255,243,208,${b})`; c.fillText(HEAVEN[j], x, y); c.shadowBlur = 0;
    c.strokeStyle = `rgba(243,217,143,${.6 * b})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x - fs * 2.4, y + fs * .55); c.lineTo(x + fs * 2.4, y + fs * .55); c.stroke();
  });
}

// ---------- T: the lote tree of the boundary, then pure light ----------
function growTree(R) {
  const seg2 = [], leaves = [], clusters = [];
  // the root flare
  const grow = (x, y, ang, len, w, depth) => {
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len, bend = (R() - .5) * .6;
    const mx = (x + x2) / 2 + Math.cos(ang) * len * bend * .25, my = (y + y2) / 2 + Math.sin(ang) * len * bend * .25;
    seg2.push([x, y, mx, my, x2, y2, w, depth]);
    if (depth <= 1) {
      clusters.push([x2, y2, .05 + depth * .02]);
      const n = 7 + (R() * 6 | 0); for (let i = 0; i < n; i++) { const a = R() * TAU, r = (.01 + R() * .05) * (1 + depth * .4); leaves.push([x2 + Math.cos(a) * r * 1.4, y2 + Math.sin(a) * r * .8, .5 + R() * 1, R() * TAU]); }
    }
    if (depth === 0) return;
    const n = depth === 7 ? 5 : depth === 6 ? 2 + (R() < .5 ? 1 : 0) : 2 + (R() < .4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const spread = depth === 7 ? 2.5 : depth === 6 ? 1.1 : .95, a0 = ang + spread * (n === 1 ? 0 : i / (n - 1) - .5) + (R() - .5) * .5;
      const a1 = a0 + (Math.abs(a0) > .95 ? -Math.sign(a0) * .18 : 0); // the outer limbs level out: a wide, flat crown
      grow(x2, y2, a1, len * (depth === 7 ? .95 : .7 + R() * .14), w * (depth === 7 ? .5 : .66), depth - 1);
    }
  };
  grow(0, 0, (R() - .5) * .08, .3, .095, 7);
  return { seg: seg2, leaves, clusters };
}
function shotT(c, W, H, st, p, t, phone) {
  if (!st.tree) st.tree = growTree(rng(5151));
  const T = st.tree, rise = smooth(seg(p, .79, .885)), light = bump(p, .87, .905, .925, .965), rest = smooth(seg(p, .93, .97));
  // the sky above the seventh: gold below, deep above; the horizon of the heaven under the tree
  const hy = H * mix(.55, .86, rise);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b0a1c'); g.addColorStop(c01(hy / H - .3), '#2a1f3a'); g.addColorStop(c01(hy / H - .04), '#9a6a3a'); g.addColorStop(c01(hy / H), '#ffe3a8'); g.addColorStop(c01(hy / H + .02), '#c88a3e'); g.addColorStop(1, '#3a2410');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // the floor of the seventh heaven: streams of gold light running to the horizon
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const u = (i / 25 - .5) * 2.4, x0 = W * (phone ? .5 : .4) + u * W * .1, x1 = W * (phone ? .5 : .4) + u * W * 1.6; const gg = c.createLinearGradient(0, hy, 0, H); gg.addColorStop(0, 'rgba(255,220,150,.0)'); gg.addColorStop(.2, `rgba(255,214,140,${(.05 + .04 * Math.sin(i * 2.7 + t * .6)).toFixed(3)})`); gg.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(x0 - 2, hy); c.lineTo(x0 + 2, hy); c.lineTo(x1 + W * .02, H); c.lineTo(x1 - W * .02, H); c.closePath(); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  // the tree: trunk on the horizon of the heaven, crown spread wide; the camera rises along it
  const S = phone ? W * .58 : H * .6, ox = phone ? W * .5 : W * .37, oy = hy + H * mix(.62, .02, rise);
  const X = (x) => ox + x * S, Y = (y) => oy + y * S * .95;
  const sh = .8 + .2 * Math.sin(t * .7);
  c.globalCompositeOperation = 'lighter';
  // halo behind the crown
  const crown = c.createRadialGradient(X(0), Y(-1.05), 0, X(0), Y(-1.05), S * 1.3);
  crown.addColorStop(0, `rgba(255,236,190,${(.26 * sh).toFixed(3)})`); crown.addColorStop(.45, 'rgba(240,200,130,.1)'); crown.addColorStop(1, 'rgba(240,190,120,0)');
  c.fillStyle = crown; c.fillRect(0, 0, W, H);
  // limbs: a wide soft glow, then a bright core
  for (let dd = 7; dd >= 0; dd--) { // one path per depth, three strokes: a wide soft glow, then a bright core
    const segs = T.seg.filter((q) => q[7] === dd); if (!segs.length) continue;
    const pa = new Path2D(); segs.forEach(([x, y, mx, my, x2, y2]) => { pa.moveTo(X(x), Y(y)); pa.quadraticCurveTo(X(mx), Y(my), X(x2), Y(y2)); });
    const w = segs[0][6]; c.lineCap = 'round';
    (dd >= 4 ? [[2.6, .05], [1.2, .12], [dd === 7 ? .75 : .42, .7]] : [[1.1, .08], [.42, .5]]).forEach(([wk, a]) => { c.strokeStyle = `rgba(255,232,180,${a})`; c.lineWidth = Math.max(.6, w * S * wk * .9); c.stroke(pa); });
  }
  // the leaves: small lights, clustered, trembling
  const sz = Math.max(1.2, S / 420);
  c.globalAlpha = .1; T.clusters.forEach(([x, y, r], i) => { const q = r * S * 1.5; if (i % 3) return; c.drawImage(st.green, X(x) - q, Y(y) - q * .7, q * 2, q * 1.4); }); c.globalAlpha = 1;
  const bins = [[], [], [], []];
  T.leaves.forEach(([x, y, m, ph]) => { const tw = .55 + .45 * Math.sin(t * 1.6 + ph * 3 + p * 30); bins[Math.min(3, (tw * m * 2.2) | 0)].push(X(x + Math.sin(t * .9 + ph) * .002), Y(y), sz * (m > 1.2 ? 1.6 : 1)); });
  bins.forEach((b, k) => { c.fillStyle = ['rgba(70,170,120,.3)', 'rgba(130,214,166,.42)', 'rgba(236,220,160,.55)', 'rgba(255,248,226,.85)'][k]; c.beginPath(); for (let i = 0; i < b.length; i += 3) c.rect(b[i] - b[i + 2] / 2, b[i + 1] - b[i + 2] / 2, b[i + 2], b[i + 2]); c.fill(); });
  // what covers it: veils of coloured light drifting over the crown
  const veil = smooth(seg(p, .8, .86));
  [[-.5, -1.2, [120, 220, 170]], [.45, -1.0, [250, 200, 120]], [0, -1.45, [200, 200, 255]], [-.2, -.85, [255, 180, 140]]].forEach(([vx, vy, col], i) => {
    const q = S * (.55 + .1 * Math.sin(t * .4 + i)), x = X(vx + .12 * Math.sin(p * 14 + i * 2 + t * .15)), y = Y(vy + .06 * Math.cos(p * 11 + i));
    const gg = c.createRadialGradient(x, y, 0, x, y, q); gg.addColorStop(0, rgb(col, .16 * veil)); gg.addColorStop(1, rgb(col, 0)); c.fillStyle = gg; c.fillRect(x - q, y - q, q * 2, q * 2);
  });
  // motes of light drifting down through the branches
  c.fillStyle = 'rgba(255,240,200,.85)'; c.beginPath();
  for (let i = 0; i < 220; i++) { const x = ((i * 7919) % 1000 / 1000 - .5) * 2.6, y0 = -1.9 + ((i * 3571) % 1000) / 1000 * 2, y = y0 + ((p * 2 + t * .01 + i * .37) % 1) * .4; c.rect(X(x), Y(y), sz, sz); }
  c.fill();
  // pure light: from beyond the crown, filling the left and centre, held off the words on the right
  const L = Math.max(light, rest * .55);
  if (L > 0) {
    const lx = phone ? W * .5 : W * .36, ly = phone ? H * .3 : -H * .05, R0 = Math.hypot(W, H) * (.5 + .4 * L);
    const lg = c.createRadialGradient(lx, ly, 0, lx, ly, R0); lg.addColorStop(0, `rgba(255,252,240,${(.95 * L).toFixed(3)})`); lg.addColorStop(.35, `rgba(255,240,210,${(.55 * L).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,230,190,0)');
    c.fillStyle = lg; c.fillRect(0, 0, W, H);
    const w = R0 * 2.4; c.globalAlpha = .3 * L; c.drawImage(art(st, 'rayT'), lx - w / 2, ly, w, R0 * 1.25); c.globalAlpha = 1; // broad soft rays falling from it
  }
  c.globalCompositeOperation = 'source-over';
  // keep the words readable: a shade over the right-hand column on desktop, over the top on phones
  const sc = c.createLinearGradient(phone ? 0 : W, 0, phone ? 0 : W * .55, phone ? H * .4 : 0);
  sc.addColorStop(0, `rgba(10,8,18,${(.55 + .2 * L).toFixed(3)})`); sc.addColorStop(1, 'rgba(10,8,18,0)'); c.fillStyle = sc; c.fillRect(0, 0, W, H);
}

// ---------- cloud close to the eye: torn banks of it, blown past as the eye rises (over Mecca, and between the heavens) ----------
function paintMist(tile, dark, lite) {
  const n = 512, cv = mk(n, n), g = cv.getContext('2d'), im = g.createImageData(n, n), D = im.data;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, o = i * 4, r = Math.hypot(x / n * 2 - 1, y / n * 2 - 1), q = lerp(dark, lite, c01(tile.l[i] * .5 + tile.h[i] * .75 - .1)); D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255 * smooth(c01((1 - r) * 1.5)) * smooth(c01((tile.h[i] - .26) * 2)); }
  g.putImageData(im, 0, 0); return cv;
}
const mistOf = (st, k, n) => { st.mist = st.mist || []; return (st.mist[k] = st.mist[k] || paintMist(art(st, 'heap'), lerp(n[0], n[1], .62), lerp(n[2], n[4], .3))); };
function wisps(c, W, H, im, st, a, go) {
  const big = Math.max(W, H);
  for (let i = 0; i < 7; i++) { const R = st.cl[i], s = big * (.5 + .1 * i), x = (R[0] * 1.2 - .1) * W, y = (((R[1] + go * (.5 + i * .12) + 3) % 1.5) - .25) * H; c.globalAlpha = a * (.5 + .4 * R[3]); c.save(); c.translate(x, y); c.scale(i % 2 ? 1 : -1, 1); c.drawImage(im, -s, -s * .62, s * 2, s * 1.24); c.restore(); }
  c.globalAlpha = 1;
}
function clouds(c, W, H, st, p) {
  const a = bump(p, .15, .188, .198, .235); if (a <= 0) return;
  const rise = seg(p, .14, .25), g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(86,100,142,${(.86 * a * a).toFixed(3)})`); g.addColorStop(1, `rgba(38,48,80,${(.86 * a * a).toFixed(3)})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  wisps(c, W, H, mistOf(st, 8, [[20, 27, 52], [66, 80, 122], [150, 166, 208], 0, [170, 186, 226]]), st, a, rise * 1.4);
}

S.miraj = {
  init(el, st) {
    st.cv = el.querySelector('canvas'); st.ctx = st.cv.getContext('2d');
    st.alt = mk(1, 1); st.ac = st.alt.getContext('2d');
    const R = mul(1717);
    st.fire = sprite([[0, 'rgba(255,224,170,1)'], [.25, 'rgba(255,170,80,.5)'], [.6, 'rgba(225,110,40,.12)'], [1, 'rgba(200,80,20,0)']], 64);
    st.pale = sprite([[0, 'rgba(255,246,222,1)'], [.2, 'rgba(255,236,196,.5)'], [.55, 'rgba(240,214,160,.12)'], [1, 'rgba(240,214,160,0)']], 96);
    st.haze = sprite([[0, 'rgba(214,224,255,1)'], [.25, 'rgba(196,208,246,.45)'], [.6, 'rgba(180,196,240,.1)'], [1, 'rgba(180,196,240,0)']], 96);
    st.green = sprite([[0, 'rgba(200,255,220,1)'], [.3, 'rgba(120,220,170,.45)'], [1, 'rgba(90,200,150,0)']], 64);
    st.shade = sprite([[0, 'rgba(3,5,14,.8)'], [.55, 'rgba(3,5,14,.55)'], [1, 'rgba(3,5,14,0)']], 64);
    st.cl = Array.from({ length: 9 }, () => [R(), R(), R(), R()]);
    st.NS = 66; st.NK = 84;
    st.TX = new Float32Array(st.NS * (st.NK + 1)); st.TY = new Float32Array(st.NS * (st.NK + 1)); st.TC = new Float32Array(st.NS * (st.NK / 2 + 1) * 3);
    // two stars in five gather along the Milky Way
    st.stars = Array.from({ length: 3600 }, (_, i) => { const m = .2 + R() ** 3.4 * 1.8, a = R() * TAU, e = Math.asin(R() * .98), n = (R() + R() + R() - 1.5) * .34; return [...(i % 5 < 2 ? norm([Math.cos(a) * .9, Math.sin(a) * .62 + .1 + n * .8, Math.sin(a) * .78 - n * .6]) : [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]), m, R() * 9]; }).filter((s) => s[1] > 0);
    st.milky = Array.from({ length: 70 }, (_, i) => { const a = i / 70 * TAU, v = [Math.cos(a) * .9, Math.sin(a) * .62 + .1, Math.sin(a) * .78]; return [...norm(v), .4 + R() * .9 * (.5 + .5 * Math.sin(a * 3))]; }).filter((m) => m[1] > -.05);
    // the shadow of a box on the ground: the moon stands to the west and a little south
    const drop = (x0, x1, z0, z1, h) => { const ox = -MOON[0] / MOON[1] * h, oz = -MOON[2] / MOON[1] * h; return [[x0, z0], [x1, z0], [x1 + ox, z0 + oz], [x1 + ox, z1 + oz], [x0 + ox, z1 + oz], [x0, z1]]; };
    st.kShadow = drop(-KA.hw, KA.hw, -KA.hd, KA.hd, KA.h);
    st.folds = [0, 1, 2, 3].map(() => Array.from({ length: 11 }, () => R()));
    // the houses packed close round the bare ground of the Kaaba, lanes running out between the blocks
    st.houses = []; const CELL = 9.4;
    for (let gx = -30; gx <= 30; gx++) for (let gz = -30; gz <= 34; gz++) {
      const x = gx * CELL + (R() - .5) * 2.4, z = gz * CELL + (R() - .5) * 2.4, r = Math.hypot(x, z);
      if (r < 36 || r > 235 + 50 * Math.sin(Math.atan2(z, x) * 3) || hMecca(x, z) > 9) continue;
      if (((gx + 400) % 5 === 0 && Math.abs(gz) > 3) || ((gz + 400) % 6 === 0 && Math.abs(gx) > 3) || R() < .07) continue; // lanes and yards
      if (Math.hypot(x + 28, z + 33) < 17) continue; // where the eye stands first
      const w = CELL - .6 - R() * 2.6, d = CELL - .6 - R() * 2.6, h = 3.1 + R() * 2.6 + (R() < .22 ? 2.8 : 0), k = .74 + R() * .26, lamp = () => (R() < .2 ? .7 + R() * .3 : 0);
      const b = { x, z, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: hMecca(x, z) - .3, h, alb: [190 * k, 164 * k, 134 * k], door: .2 + R() * .5, win: [.12 + R() * .66, .12 + R() * .66], lamp: [lamp(), lamp()], beams: [.12, .29, .46, .63, .8] };
      b.shadow = drop(b.x0, b.x1, b.z0, b.z1, h * .8); st.houses.push(b);
    }
    st.grit = Array.from({ length: 2600 }, () => { const a = R() * TAU, r = 9 + R() * 38; return [Math.cos(a) * r, Math.sin(a) * r, .015 + R() ** 4 * .1]; });
    // the hill of al-Quds: olive trees on its slopes; stones and tufts on the bare top
    st.olives = [[-9, 24, 3.1, .1], [15, 16, 2.7, .5], [-24, 12, 2.9, .8], [-11.4, -1.4, 2.1, .4], [12, -5.5, 2.3, .9], [21, 2, 2.6, .2]]; for (let i = 0; i < 210; i++) { const x = (R() - .5) * 360, z = -20 + R() * 320; if (Math.hypot(x - ROCK[0], z - ROCK[2]) < 24 || Math.hypot(x + 20, z + 34) < 30) continue; st.olives.push([x, z, 1.8 + R() * 1.4, R()]); }
    st.qgrit = Array.from({ length: 1700 }, () => [-50 + R() * 90, -40 + R() * 80, .04 + R() ** 5 * .9, R()]);
    for (let i = 0; i < 420; i++) { const d = 4 + R() * 13, l = (R() - .5) * d * 1.3; st.qgrit.push([-13 + d * .515 + l * .857, -22 + d * .857 - l * .515, .03 + R() ** 3 * .3, R(), .8]); } // the ground at the eye's feet
    for (let i = 0; i < 24; i++) st.qgrit.push([-50 + R() * 90, -36 + R() * 70, .7 + R() * 1.3, .3 + R() * .69, .42]); // low shelves of bedrock
    if (reduced) return; // a still frame at rest never needs the big pictures
    // they are painted in idle time, a slice at a time; a frame that needs one sooner paints it itself
    st.mapGen = buildMap();
    const jobs = [...Object.keys(PAINT).map((k) => () => art(st, k)), ...HV.map((q, k) => () => q.ray && raysOf(st, k)), ...HV.slice(0, 7).map((q, k) => () => mistOf(st, k, q.c))], idle = window.requestIdleCallback || ((f) => setTimeout(f, 60));
    const next = () => idle(() => { if (!st.map) { const r = st.mapGen.next(); if (r.value) st.map = r.value; } else if (jobs.length) jobs.shift()(); else return; next(); }, { timeout: 1500 });
    next();
  },

  frame(p, t, el, st) {
    fit(st.cv);
    const { ctx: c, cv } = st;
    const dpr = cv.width / Math.max(1, cv.clientWidth), W = cv.clientWidth, H = cv.clientHeight, phone = W < H * .8;
    const draw = { H: shotH, M: shotM, Q: shotQ, S: shotS, T: shotT };
    const on = Object.keys(SH).filter((k) => p >= SH[k][0] && p <= SH[k][1]);
    if (!on.length) on.push(p < 0 ? 'H' : 'T');
    const mixK = on.length > 1 ? smooth(seg(p, SH[on[1]][0], SH[on[0]][1])) : 0;
    st.two = mixK > .5; // two shots at once: the fainter one marches in fewer steps
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    draw[on[0]](c, W, H, st, p, t, phone);
    if (on.length > 1) {
      const a = st.alt, g = st.ac;
      if (a.width !== cv.width || a.height !== cv.height) { a.width = cv.width; a.height = cv.height; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; st.two = mixK <= .5;
      draw[on[1]](g, W, H, st, p, t, phone);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = mixK; c.drawImage(a, 0, 0); c.globalAlpha = 1;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    clouds(c, W, H, st, p);
    // a gentle vignette, and a fine grain that keeps the dark gradients from banding
    const vg = c.createRadialGradient(W * .45, H * .55, Math.min(W, H) * .36, W * .45, H * .55, Math.hypot(W, H) * .62);
    vg.addColorStop(0, 'rgba(3,4,10,0)'); vg.addColorStop(1, 'rgba(3,4,10,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
    st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
    c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  },
};
})();
