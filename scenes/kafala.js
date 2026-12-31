// اليُتم والكفالة: the orphan child and his shelter, one moonlit land the camera crosses from right to left with him.
// Yathrib: a grave among the palms, his father's name over it; the desert at al-Abwa', a grave alone on a rise under
// the moon, his mother's name; the valley of Mecca, the dark bulk of the Kaaba, his grandfather seated, then his place
// empty; the house of Abu Talib, its lit doorway spilling the scene's one warm light over the ground, taking him in.
// The child Prophet is drawn only by Holy.draw; the grandfather and Abu Talib are faceless cloaked figures; the father
// and the mother are a grave and a name. The places, the walk and its timing are those of the first version.
// Units are metres: x to the right, y up, z away from the eye; the eye looks along +z and never turns. The land is baked
// once in rows of equal z (heights, normals, colours) and lit each frame, so a frame only reads and projects it. To hold
// the places apart, the land beyond the path runs past faster than it would (run(z)): the journey is longer than it looks.
// The moon is composed for the picture, not surveyed: ahead and to the left, sinking, so shadows fall towards us.
// Everything follows from p; t moves only the palms' crowns, stars, flames and cloth.
(() => {
  const D2R = Math.PI / 180;
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const sprite = (stops, n = 128) => { const c = mk(n, n), g = c.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([o, s]) => q.addColorStop(o, s)); g.fillStyle = q; g.fillRect(0, 0, n, n); return c; };
  // core.js's rng is a plain LCG and lays scattered points on a lattice: this scene has its own generator
  const rand = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const h2 = (i, j) => { let q = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; q = Math.imul(q ^ q >>> 13, 1274126177); return ((q ^ q >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return mix(mix(h2(i, j), h2(i + 1, j), u), mix(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
  const fbm = (x, y, n = 4) => { let s = 0, a = .5, w = 0; for (let k = 0; k < n; k++) { s += a * noise(x, y); w += a; a *= .5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / w; };
  const crag = (x, y, n = 4) => { let s = 0, a = .5, w = 0; for (let k = 0; k < n; k++) { s += a * (1 - Math.abs(noise(x, y) * 2 - 1)) ** 1.6; w += a; a *= .48; x = x * 2.1 + 5.3; y = y * 2.1 + 31.7; } return s / w; };

  // His grandfather as a faceless seated figure; false leaves the mat and the name without the figure.
  const SHOW_GRANDFATHER = true;

  // ---------- the four places and the walk ----------
  const SX = [0, -40, -80, -118], ZC = 8; // the places along x; the depth of the path
  const SEAT = -81.4, DOOR = -118.6, ZW = 9.9; // where he sits; the lit doorway and the wall it stands in
  const GZ = [9.7, 10.4], GX = [[-2.5, -2.05], [-43.1, -42.35]]; // the graves: depth; x on a wide screen and on a phone
  // the child's x through the scene: [p, x]; he walks between the keys whose x differ and stands where they agree
  const KX = [[-.06, 6.5], [.07, 0], [.19, 0], [.3, -40.2], [.44, -40.2], [.53, -79.8], [.71, -79.8], [.81, -116.6], [.845, -116.6], [.885, DOOR]];
  function childAt(p) {
    if (p <= KX[0][0]) return { x: KX[0][1], walk: false, d: 0 };
    let d = 0;
    for (let i = 1; i < KX.length; i++) {
      const [p0, x0] = KX[i - 1], [p1, x1] = KX[i];
      if (p < p1) { const k = (p - p0) / (p1 - p0), e = x0 === x1 ? 0 : k < .12 ? k * k / .24 : k > .88 ? 1 - (1 - k) ** 2 / .24 : (k - .06) / .88; return { x: mix(x0, x1, e), walk: x0 !== x1 && k > .01 && k < .99, d: d + Math.abs(x1 - x0) * e }; }
      d += Math.abs(x1 - x0);
    }
    return { x: KX[KX.length - 1][1], walk: false, d };
  }
  const run = (z) => 1 + 2.6 * smooth(seg(z, 12, 55)) + 2.6 * smooth(seg(z, 56, 82)), RUN = run(99);
  // the night at each place: sky top, sky middle, horizon, haze, the sky's own light on things
  const PALS = [
    [[4, 13, 27], [12, 36, 56], [58, 94, 112], [46, 76, 94], [31, 50, 68]],
    [[7, 11, 32], [23, 34, 74], [98, 110, 150], [84, 96, 136], [38, 48, 80]],
    [[7, 9, 25], [21, 25, 53], [76, 76, 108], [62, 64, 94], [38, 41, 66]],
    [[4, 6, 17], [13, 16, 37], [44, 44, 68], [36, 38, 60], [36, 40, 66]],
  ];

  // ---------- the land ----------
  function height(s, z) { // s: the land's own x at this depth (x times run(z))
    const u = -s / (40 * run(z)), wY = 1 - smooth(seg(u, .4, .66)), wM = smooth(seg(u, 1.5, 1.78)), wA = 1 - wY - wM;
    let h = .16 * (fbm(s * .22, z * .3, 3) - .5) + .05 * (noise(s * 1.4, z * 1.7) - .5);
    if (z < 22) h += 1.35 * Math.exp(-((s + 43) ** 2) / 26 - ((z - 11) ** 2) / 11); // the rise at al-Abwa'
    if (z > 15) h += wA * smooth(seg(z, 15, 60)) * 3.4 * (fbm(s * .021 + 3, z * .034) - .42);
    if (z > 55) {
      h += wY * smooth(seg(z, 120, 300)) * (6 + 34 * crag(s * .008, z * .009));
      h += wA * smooth(seg(z, 130, 330)) * (4 + 40 * crag(s * .0062 + 7, z * .007)) * (.4 + .6 * smooth(seg(Math.abs(s + 40 * RUN + z * .5) / z, .1, .5)));
      const ds = s + 80 * RUN; // Mecca lies in its valley: mountains close behind, a gap where the moon goes down
      h += wM * smooth(seg(z, 66, 150)) * (7 + 62 * crag(s * .011 + 2, z * .012)) * (.42 + .58 * smooth(seg(Math.abs(ds + z * .5) / z, .06, .34)));
      h += smooth(seg(z, 420, 900)) * (22 + 120 * crag(s * .0021 + 1, z * .002));
    }
    return h;
  }
  function soil(s, z, h) {
    const u = -s / (40 * run(z)), wY = 1 - smooth(seg(u, .4, .66)), wM = smooth(seg(u, 1.5, 1.78)), n = fbm(s * .35 + 4, z * .5, 3), n2 = fbm(s * .06, z * .09 + 5, 3);
    let a = mixc([.62, .6, .54], [.82, .77, .68], n * .7 + n2 * .5 - .1);
    a = mixc(a, mixc([.3, .36, .28], [.56, .54, .42], c01(n2 * 1.6 - .3 + (n - .5) * .5)), wY);
    a = mixc(a, mixc([.42, .39, .38], [.68, .62, .56], c01(n * .6 + n2 * .6 - .1)), wM);
    if (h > 5) a = mixc(a, mixc([.3, .28, .3], [.5, .46, .44], crag(s * .05, h * .09)), c01((h - 5) / 9));
    const d = (z - ZC - .35 * (noise(s * .13, 3) - .5)) / .85; // the worn path
    if (Math.abs(d) < 2.4) a = mixc(a, a.map((v) => v * 1.18 + .05), Math.exp(-d * d) * (.55 + .45 * n));
    return a;
  }

  // the light of the doorway on the ground d metres in front of it, x metres to its side: the lamp's own fan and the room's wide glow
  const WARM = [2.7, 1.28, .36];
  const spill = (x, d) => { const w = DW / 2 * (1 + d / 2.4), e = .22 + .2 * d; return .95 * smooth(c01((w + e - Math.abs(x)) / (2 * e))) / (1 + .1 * d) ** 2 + .8 * Math.exp(-((x / (1 + 1.05 * d)) ** 2)) / (1 + .3 * d) ** 1.5; };

  // ---------- things painted once ----------
  const ML = (() => { const a = 34 * D2R, e = 21 * D2R; return [-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; })(); // the moon for the painted things
  // A small relief (a grave, a boulder) lit point by point and seen from a little above: x right, y away, in metres.
  function relief(w, d, ppm, hf, alb, tilt = .25) {
    const X = Math.ceil(w * ppm), HM = .95, base = Math.ceil((d * tilt + HM) * ppm), cv = mk(X, base), g = cv.getContext('2d'), id = g.createImageData(X, base), px = id.data, st = .5 / ppm / tilt, e = .012;
    for (let i = 0; i < X; i++) {
      const x = i / ppm - w / 2; let top = base;
      for (let v = 0; v < d; v += st) {
        const y = v - d / 2, h = hf(x, y); if (h < .006) continue;
        const Y = Math.round(base - 1 - (v * tilt + h) * ppm); if (top === base) top = Math.min(base, Math.round(base - v * tilt * ppm)); if (Y >= top) continue;
        const nx = -(hf(x + e, y) - h) / e, nz = -(hf(x, y + e) - hf(x, y - e)) / 2 / e, l = Math.hypot(nx, 1, nz), lam = Math.max(0, (nx * ML[0] + ML[1] + nz * ML[2]) / l), up = 1 / l, a = alb(x, y, h), oc = .72 + .28 * c01(h / .16), gr = .92 + .16 * h2(i, Y);
        for (let yy = Math.max(0, Y); yy < top; yy++) {
          const n = (yy * X + i) * 4;
          for (let j = 0; j < 3; j++) px[n + j] = 255 * (1 - Math.exp(-a[j] * gr * ([.27, .34, .5][j] * (.5 + .7 * up) * oc + [1.2, 1.36, 1.66][j] * lam)));
          px[n + 3] = 255 * c01((h - .006) / .02);
        }
        top = Math.max(0, Y);
      }
    }
    g.putImageData(id, 0, 0);
    return { cv, ppm, ax: X / 2, ay: base - 1 - d / 2 * tilt * ppm };
  }
  function graveRelief(sd) {
    const r = rand(sd), ring = Array.from({ length: 19 }, (_, i) => { const a = (i + r() * .7) / 19 * TAU; return [Math.cos(a) * 1.08 + (r() - .5) * .1, Math.sin(a) * .54 + (r() - .5) * .1, .05 + r() ** 2 * .11]; }).filter(() => r() > .25);
    const slabs = [[-1.0, .74, .115], [.98, .56, .13]].map(([x, h, w]) => [x, h, w, r() * .12, r() * 9]);
    const hf = (x, y) => {
      const q = 1 - (Math.abs(x) / 1.05) ** 2.6 - (y / .5) ** 2;
      let h = q > 0 ? .36 * q ** .6 * (.88 + .24 * fbm(x * 5 + sd, y * 5)) + .012 * noise(x * 17, y * 17) : 0;
      for (const [a, b, R] of ring) { const d2 = ((x - a) ** 2 + (y - b) ** 2) / R / R; if (d2 < 1) h = Math.max(h, R * .85 * Math.sqrt(1 - d2)); }
      for (const [a, H, w, s, n] of slabs) { const dx = Math.abs(x - a), wy = .21 - .05 * noise(y * 9, n); if (dx < w && Math.abs(y) < wy) h = Math.max(h, H * (1 - .3 * (Math.abs(y) / wy) ** 3 - .3 * (dx / w) ** 3) - s * (x - a) * 2 - .03 * noise(x * 16, y * 16 + n)); }
      return h;
    };
    return relief(2.7, 1.5, 150, hf, (x, y, h) => (h > .4 || Math.abs(x) > 1.06 ? [.5, .49, .5] : mixc([.62, .57, .5], [.88, .82, .72], fbm(x * 6, y * 9, 3))));
  }
  function boulder(sd) { // a block of rock: the space under a handful of planes, a little rough
    const r = rand(sd), P = Array.from({ length: 9 }, (_, i) => { const a = (i + r() * .7) / 9 * TAU, k = 1.1 + r() * 2.4; return [Math.cos(a) * k, Math.sin(a) * k, k * (.4 + r() * .1)]; }); P.push([(r() - .5) * .5, (r() - .5) * .4, .34 + r() * .14]);
    return relief(1.1, 1, 110, (x, y) => { let h = 9; for (const [a, b, c] of P) h = Math.min(h, c - a * x - b * y); return h <= 0 ? 0 : h * (.9 + .2 * fbm(x * 5 + sd, y * 5, 2)); }, (x, y) => mixc([.36, .34, .35], [.62, .57, .53], fbm(x * 6 + sd, y * 6, 3)));
  }
  function tuft(sd) { // a clump of dry grass, its tips in the moon
    const r = rand(sd), cv = mk(120, 90), g = cv.getContext('2d'); g.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const a = (r() - .5) * 2.3, L = 34 + r() * 46, o = (r() - .5) * 2, x = 60 + o * 12, y0 = 88 - 5 * r() * (1 - o * o * .2) - 3 * Math.abs(o), ex = x + Math.sin(a) * L * .8, ey = y0 - Math.cos(a) * L, q = g.createLinearGradient(x, y0, ex, ey), k = .3 + .7 * r() * (ex < 70 ? 1 : .6); q.addColorStop(0, 'rgba(24,30,42,.25)'); q.addColorStop(.25, 'rgba(26,34,44,.9)'); q.addColorStop(1, rgb(mixc([40, 52, 62], [158, 172, 176], k), .95)); g.strokeStyle = q; g.lineWidth = 1 + r() * .9; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + Math.sin(a) * L * .25, y0 - L * .62, ex, ey); g.stroke(); }
    return cv;
  }
  // a date palm: a ringed trunk and a crown of drooping feathered fronds, the moon behind it and to its left
  function palm(seed, k2, fog, fk) {
    const r = rand(seed), cv = mk(440 * k2, 640 * k2), g = cv.getContext('2d'), x0 = 220, tx = 220 + (r() - .5) * 60, ty = 190, bend = (r() - .5) * 60; g.scale(k2, k2);
    const at = (k) => [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (x0 + bend) + k * k * tx, 640 + (ty - 640) * k];
    const N = 86; for (let i = 0; i < N; i++) {
      const k = i / N, [x, y] = at(k), w = 11.5 - 3.6 * k + (i % 2) * .45 + 5 * Math.max(0, .06 - k) * 10, q = g.createLinearGradient(x - w, 0, x + w, 0), sh = r() * .3;
      q.addColorStop(0, rgb([150 - 40 * sh, 172 - 40 * sh, 186 - 40 * sh])); q.addColorStop(.2, rgb([74, 84, 92])); q.addColorStop(.46, rgb([36, 40, 46])); q.addColorStop(1, '#10151b');
      g.fillStyle = q; g.beginPath(); g.moveTo(x - w * .9, y + 4.6); g.lineTo(x - w, y - 3.6); g.lineTo(x + w, y - 4); g.lineTo(x + w * .9, y + 4.6); g.fill();
    }
    for (let i = 0; i < 40; i++) {
      const z = i / 40, a = (-240 + 300 * ((i * .618) % 1) + r() * 8) * D2R, L = 122 + r() * 72, dr = 20 + 76 * Math.abs(Math.cos(a)) * (Math.sin(a) < .2 ? 1 : .35) + r() * 26;
      const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .94, mx = tx + Math.cos(a) * L * .55, my = ty + Math.sin(a) * L * .9 - 34;
      const q = (k) => [(1 - k) * (1 - k) * tx + 2 * k * (1 - k) * mx + k * k * ex, (1 - k) * (1 - k) * ty + 2 * k * (1 - k) * my + k * k * (ey + dr * .62)];
      const li = c01(.24 - .5 * Math.cos(a) - .34 * Math.sin(a)) * (.25 + .75 * z), col = mixc([13, 27, 29], [128, 166, 160], li);
      g.strokeStyle = rgb(mixc(col, [8, 16, 20], .25)); g.lineWidth = 1.35; g.beginPath();
      for (let j = 2; j < 44; j++) { const k = j / 44, [x, y] = q(k), [x2, y2] = q(Math.min(1, k + .03)), an = Math.atan2(y2 - y, x2 - x), l = 34 * Math.sin(Math.PI * (.16 + .8 * k)) ** .8 * (.8 + r() * .35); [-1, 1].forEach((s) => { const b = an + s * .72; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l + l * .26); }); }
      g.stroke();
      g.strokeStyle = rgb(mixc(col, [206, 226, 226], .4 * li)); g.lineWidth = 1.8; g.beginPath(); for (let j = 0; j <= 14; j++) { const v = q(j / 14); j ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); } g.stroke();
    }
    if (fk) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(fog, fk); g.fillRect(0, 0, 440, 640); }
    return cv;
  }
  function crownShadow(seed) { // a palm's crown as its shadow lies on the ground
    const r = rand(seed), cv = mk(256, 256), g = cv.getContext('2d'); g.translate(128, 128); g.strokeStyle = 'rgba(3,7,18,.75)'; g.lineCap = 'round'; g.fillStyle = 'rgba(3,7,18,.7)'; g.beginPath(); g.arc(0, 0, 15, 0, TAU); g.fill();
    for (let i = 0; i < 24; i++) {
      const a = (i + r() * .8) / 24 * TAU, L = 78 + r() * 44, bw = (r() - .5) * 40, q = (k) => [Math.cos(a) * L * k - Math.sin(a) * bw * k * k, Math.sin(a) * L * k + Math.cos(a) * bw * k * k];
      g.lineWidth = 2.2; g.beginPath(); for (let j = 3; j < 34; j++) { const k = j / 34, [x, y] = q(k), [x2, y2] = q(k + .03), an = Math.atan2(y2 - y, x2 - x), l = 20 * Math.sin(Math.PI * (.12 + .82 * k)) * (.8 + .4 * r()); [-.62, .62].forEach((d) => { g.moveTo(x, y); g.lineTo(x + Math.cos(an + d) * l, y + Math.sin(an + d) * l); }); } g.stroke();
    }
    return cv;
  }
  // the grandfather: an old man seated on his mat, cloaked, his head cloth pale, a staff by him; no face
  function elder() {
    const cv = mk(420, 420), g = cv.getContext('2d'); g.translate(200, 400); g.scale(250, 250);
    const body = new Path2D('M-.62 0 Q-.64 -.26 -.36 -.4 Q-.38 -.78 -.21 -.95 Q-.13 -1.04 -.05 -1.05 L.1 -1.04 Q.27 -.99 .31 -.78 Q.38 -.45 .6 -.2 Q.68 0 .5 .01 Q0 .05 -.62 0Z');
    let q = g.createLinearGradient(-.6, 0, .6, 0); q.addColorStop(0, '#6f7a90'); q.addColorStop(.22, '#3d4355'); q.addColorStop(.6, '#232532'); q.addColorStop(1, '#171823'); g.fillStyle = q; g.fill(body);
    g.save(); g.clip(body);
    g.fillStyle = 'rgba(168,164,158,.34)'; g.beginPath(); g.moveTo(-.02, -1.03); g.quadraticCurveTo(.12, -.7, .07, -.36); g.lineTo(-.05, -.36); g.quadraticCurveTo(-.04, -.7, -.05, -1.03); g.fill(); // the robe under the cloak
    [[-.24, -.86, -.32, -.6, -.2, -.36], [-.1, -.98, -.2, -.6, -.1, -.38], [.16, -.95, .22, -.6, .14, -.34], [-.52, -.14, -.2, -.36, .1, -.2], [.5, -.12, .24, -.36, -.06, -.16], [-.3, -.03, 0, -.14, .34, -.03]].forEach(([a, b, c, d, e, f], i) => { g.strokeStyle = 'rgba(6,8,16,.5)'; g.lineWidth = .022; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); g.strokeStyle = `rgba(160,176,210,${i < 4 ? .22 : .1})`; g.lineWidth = .01; g.beginPath(); g.moveTo(a - .02, b); g.quadraticCurveTo(c - .02, d, e - .02, f); g.stroke(); });
    q = g.createLinearGradient(0, -.42, 0, 0); q.addColorStop(0, 'rgba(6,8,16,.4)'); q.addColorStop(.3, 'rgba(6,8,16,0)'); q.addColorStop(1, 'rgba(6,8,16,.45)'); g.fillStyle = q; g.fillRect(-.7, -.42, 1.4, .44);
    g.restore();
    q = g.createLinearGradient(-.18, 0, .18, 0); q.addColorStop(0, '#b9c0d0'); q.addColorStop(.4, '#737889'); q.addColorStop(1, '#383a48'); g.fillStyle = q; // the head cloth: over the crown and down on the shoulders, turned a little to the child
    g.beginPath(); g.moveTo(-.2, -.9); g.quadraticCurveTo(-.16, -1.08, -.12, -1.2); g.bezierCurveTo(-.13, -1.44, .17, -1.44, .17, -1.2); g.quadraticCurveTo(.19, -1.08, .25, -.93); g.quadraticCurveTo(.02, -.8, -.2, -.9); g.fill();
    g.strokeStyle = 'rgba(40,44,60,.45)'; g.lineWidth = .016; g.beginPath(); g.moveTo(-.05, -1.24); g.quadraticCurveTo(-.03, -1.08, -.1, -.92); g.moveTo(.07, -1.24); g.quadraticCurveTo(.06, -1.08, .13, -.93); g.stroke(); // its folds; nothing of a face is drawn
    g.strokeStyle = 'rgba(24,26,38,.8)'; g.lineWidth = .03; g.beginPath(); g.moveTo(-.125, -1.27); g.quadraticCurveTo(.03, -1.33, .165, -1.27); g.stroke();
    g.strokeStyle = 'rgba(206,218,246,.75)'; g.lineWidth = .013; g.stroke(new Path2D('M-.62 -.05 Q-.62 -.26 -.37 -.4 Q-.385 -.78 -.21 -.94 Q-.165 -1.06 -.125 -1.2 C-.13 -1.4 .02 -1.42 .06 -1.39'));
    g.lineCap = 'round'; g.strokeStyle = '#1d1a1c'; g.lineWidth = .042; g.beginPath(); g.moveTo(.47, 0); g.lineTo(.56, -1.42); g.stroke(); g.strokeStyle = 'rgba(180,192,220,.5)'; g.lineWidth = .012; g.beginPath(); g.moveTo(.452, 0); g.lineTo(.543, -1.42); g.stroke();
    g.strokeStyle = '#2b2e3c'; g.lineWidth = .11; g.beginPath(); g.moveTo(.26, -.84); g.quadraticCurveTo(.4, -.68, .5, -.62); g.stroke(); // his sleeve on the staff
    return cv;
  }
  // the front of Abu Talib's house: mud plaster worn to the brick, beam ends, a lintel of palm trunk; once by night, once by its own light
  const HW = 7.4, HH = 3.7, HL = 5.92, DW = 1.16, DH = 2.06, PM = 165; // width, height, wall left of the door's middle; the door; px per metre
  function facade() {
    const r = rand(88), W = HW * PM | 0, H = HH * PM | 0, cv = mk(W, H), g = cv.getContext('2d'), sw = W >> 2, sh = H >> 2, n = mk(sw, sh), ng = n.getContext('2d'), id = ng.createImageData(sw, sh);
    for (let y = 0, i = 0; y < sh; y++) for (let x = 0; x < sw; x++, i += 4) { // blotches, streaks of rain, the foot worn dark
      const v = .62 + .34 * (fbm(x * .03, y * .04, 4) - .5) + .26 * (fbm(x * .13 + 9, y * .012, 3) - .5) + .12 * (noise(x * .4, y * .4) - .5), f = 1 - .4 * smooth(seg(y / sh, .78, 1)) - .12 * (1 - seg(y / sh, 0, .1));
      id.data[i] = 214 * v * f; id.data[i + 1] = 176 * v * f; id.data[i + 2] = 132 * v * f; id.data[i + 3] = 255;
    }
    ng.putImageData(id, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(n, 0, 0, W, H);
    for (let y = 8, j = 0; y < H; y += 20, j++) for (let x = (j % 2) * 24 - 24; x < W; x += 48) { // where the plaster has gone the bricks show
      const k = fbm(x * .006 + 3, y * .009 + 8, 3) + .16 * (y / H) - .1 * r(); if (k < .56) continue; const a = c01((k - .56) * 9);
      g.fillStyle = rgb(mixc([116, 86, 60], [176, 136, 96], r()), .75 * a); g.fillRect(x + 1, y + 1, 45, 17); g.fillStyle = `rgba(255,228,184,${.22 * a})`; g.fillRect(x + 1, y + 1, 45, 1.6); g.fillStyle = `rgba(30,16,10,${.55 * a})`; g.fillRect(x + 1, y + 17, 46, 2.6); g.fillRect(x + 45, y + 1, 2.4, 17);
    }
    for (let i = 0; i < 1500; i++) { g.strokeStyle = r() < .5 ? 'rgba(250,222,170,.24)' : 'rgba(50,30,18,.26)'; g.lineWidth = .8 + r(); const x = r() * W, y = r() * H, a = r() * TAU, l = 3 + r() * 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } // straw in the mud
    g.strokeStyle = 'rgba(40,22,14,.5)'; for (let i = 0; i < 9; i++) { let x = r() * W, y = r() * H * .7; g.lineWidth = .8 + r() * 1.3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += (r() - .5) * 20, y += 8 + r() * 13); g.stroke(); }
    for (let i = 0; i < 9; i++) { const x = (i + .5) * W / 9 + (r() - .5) * 8, y = .56 * PM; g.fillStyle = 'rgba(24,12,8,.4)'; g.beginPath(); g.ellipse(x + 7, y + 17, 13, 24, -.3, 0, TAU); g.fill(); const q = g.createRadialGradient(x - 4, y - 4, 1, x, y, 13); q.addColorStop(0, '#a47c54'); q.addColorStop(.7, '#6b4a30'); q.addColorStop(1, '#2c1b12'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 12.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(30,16,10,.6)'; g.lineWidth = 1.2; [4, 7.6].forEach((R) => { g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); }); } // the ends of the roof beams
    const dx = HL * PM, ly = H - DH * PM, lw = (DW / 2 + .3) * PM;
    const wood = (x, y, w, h, v) => { const q = v ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, '#9a734c'); q.addColorStop(.4, '#6d4c31'); q.addColorStop(1, '#2e1d13'); g.fillStyle = q; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(30,16,8,.5)'; g.lineWidth = 1; for (let k = 0; k < 7; k++) { const o = r(); g.beginPath(); if (v) { g.moveTo(x + w * o, y); g.lineTo(x + w * (o + (r() - .5) * .2), y + h); } else { g.moveTo(x, y + h * o); g.quadraticCurveTo(x + w / 2, y + h * (o + (r() - .5) * .3), x + w, y + h * o); } g.stroke(); } };
    g.fillStyle = 'rgba(24,12,8,.45)'; g.fillRect(dx - lw + 4, ly + 2, lw * 2 + 4, 12);
    wood(dx - DW / 2 * PM - 15, ly, 15, H - ly, 1); wood(dx + DW / 2 * PM, ly, 15, H - ly, 1); wood(dx - lw, ly - 38, lw * 2, 38);
    const wx = 1.55 * PM, wy = 1.32 * PM, ww = .62 * PM, wh = .6 * PM; // a small latticed window
    { wood(wx - 10, wy - 14, ww + 20, 14); g.fillStyle = 'rgba(24,12,8,.6)'; g.fillRect(wx - 5, wy, ww + 10, wh + 6); const q = g.createLinearGradient(0, wy, 0, wy + wh); q.addColorStop(0, '#e89a4c'); q.addColorStop(1, '#ffc47a'); g.fillStyle = q; g.fillRect(wx, wy, ww, wh); g.fillStyle = '#2c1a10'; for (let k = 1; k < 5; k++) g.fillRect(wx + ww * k / 5 - 3, wy, 6, wh); for (let k = 1; k < 4; k++) g.fillRect(wx, wy + wh * k / 4 - 2.5, ww, 5); }
    const warm = mk(W, H), w2 = warm.getContext('2d'); w2.drawImage(cv, 0, 0);
    w2.globalCompositeOperation = 'multiply'; w2.fillStyle = 'rgb(255,190,122)'; w2.fillRect(0, 0, W, H);
    w2.globalCompositeOperation = 'destination-in'; const q = w2.createRadialGradient(dx, H * .74, PM * .3, dx, H * .8, PM * 3.9); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.3, 'rgba(0,0,0,.66)'); q.addColorStop(.65, 'rgba(0,0,0,.24)'); q.addColorStop(1, 'rgba(0,0,0,0)'); w2.fillStyle = q; w2.fillRect(0, 0, W, H);
    const cool = mk(W, H), c2 = cool.getContext('2d'); c2.drawImage(cv, 0, 0); c2.globalCompositeOperation = 'multiply'; c2.fillStyle = 'rgb(66,74,108)'; c2.fillRect(0, 0, W, H);
    c2.globalCompositeOperation = 'source-over'; c2.drawImage(cv, wx, wy, ww, wh, wx, wy, ww, wh);
    return { cool, warm };
  }

  S.kafala = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      st.names = [...el.querySelectorAll('.kf-names li')];
      const r = rand(661);
      st.soft = sprite([[0, 'rgba(226,234,255,1)'], [.2, 'rgba(214,224,255,.42)'], [.5, 'rgba(200,214,250,.1)'], [1, 'rgba(190,206,246,0)']], 256);
      st.warm = sprite([[0, 'rgba(255,206,138,1)'], [.25, 'rgba(255,176,98,.42)'], [.6, 'rgba(255,150,72,.1)'], [1, 'rgba(255,140,60,0)']], 256);
      st.dark = sprite([[0, 'rgba(3,5,12,1)'], [.45, 'rgba(3,5,12,.5)'], [1, 'rgba(3,5,12,0)']], 64);
      // the land in rows, far to near: depth, run, first x, step, count and, for each point, height, normal, colour
      st.NS = 66; st.NK = 132;
      const NC = st.NK / 2 + 1; st.TX = new Float32Array(st.NS * (st.NK + 1)); st.TY = new Float32Array(st.NS * (st.NK + 1)); st.TC = new Float32Array(st.NS * NC * 3);
      st.rows = Array.from({ length: st.NS }, (_, i) => { const z = 2.6 * (1250 / 2.6) ** (1 - i / (st.NS - 1)), M = run(z), ds = Math.max(.15, z * .013), s0 = -122 * M - 1.4 * (z + 6), n = Math.ceil((9 * M + 1.4 * (z + 6) - s0) / ds), D = new Float32Array(n * 7); for (let k = 0; k < n; k++) D[k * 7] = height(s0 + k * ds, z); return { z, M, s0, ds, n, D }; });
      st.rows.forEach(({ z, M, s0, ds, n, D }, i) => {
        const B = st.rows[Math.max(0, i - 1)], dz = Math.max(.01, B.z - z);
        for (let k = 0; k < n; k++) {
          const s = s0 + k * ds, h = D[k * 7], hx = (D[Math.min(n - 1, k + 1) * 7] - D[Math.max(0, k - 1) * 7]) / (2 * ds), hz = i ? (height(s * B.M / M, B.z) - h) / dz : 0, l = Math.hypot(hx, 1, hz), a = soil(s, z, h);
          D[k * 7 + 1] = -hx / l; D[k * 7 + 2] = 1 / l; D[k * 7 + 3] = -hz / l; D[k * 7 + 4] = a[0]; D[k * 7 + 5] = a[1]; D[k * 7 + 6] = a[2];
        }
      });
      // the palms of Yathrib: [dx from the place, z, height, kind, sway, 1 = on wide screens only]; the way to the moon is left clear on both screens
      const FOG = PALS[0][3];
      st.big = [3, 8].map((s) => palm(s, 2, FOG, 0));
      st.crown = [crownShadow(4), crownShadow(9)];
      st.pal = [.04, .2, .4, .62].map((f) => [21, 34, 47].map((s) => palm(s, f < .3 ? 1 : .5, FOG, f)));
      st.palms = [[-3.3, 6.3, 9.4, 0, 1, 1], [-3.3, 20, 9.4, 1, 2.2, 1], [5.4, 12.5, 9.8, 1, 2], [-12.4, 15, 9, 1, 4], [11, 7.6, 10, 0, 3], [16.5, 11, 9, 1, 5], [-14, 12, 9.6, 0, 7]];
      for (let i = 0; i < 3000 && st.palms.length < 58; i++) { const z = 16 + r() ** 1.2 * 36, dx = -38 + r() * 84, v = (dx - .85) / z; if ((dx < -20 && z < 30) || (z < 40 && v > -.2 && v < -.02) || (v > (z < 34 ? -.74 : -.6) && v < (z < 34 ? -.3 : -.44)) || (z < 40 && dx + .9 > -.3 * z && dx + .9 < -.03 * z) || st.palms.some((q) => Math.hypot(q[0] - dx, q[1] - z) < 4.4)) continue; st.palms.push([dx, z, 7.4 + r() * 3.4, (r() * 3) | 0, r() * 9]); }
      for (let i = 0; i < 100; i++) { const z = 56 + r() * 70; st.palms.push([-95 + r() * 200, z, 7.5 + r() * 4, (r() * 3) | 0, r() * 9]); }
      st.palms.sort((a, b) => b[1] - a[1]);
      // stones and dry grass along the way: [x, z, size, kind]
      st.rocks = [1, 2, 3, 4, 5].map((s) => boulder(s * 13)); st.tufts = [1, 2, 3, 4].map((s) => tuft(s * 7));
      const clear = (x, z) => !(Math.abs(z - ZC) < .8 || GX.some(([a, b], i) => x > a - 1.9 && x < b + 1.9 && Math.abs(z - GZ[i]) < 1.7) || (Math.abs(x - SEAT) < 1.8 && z < 11) || (x > DOOR - 9 && x < DOOR + 3.2));
      st.stuff = [];
      for (let i = 0; i < 330; i++) { const x = -129 + r() * 146, z = 4.7 + r() ** 1.7 * 21, rk = r() < (x > -22 ? .25 : .6); if (clear(x, z)) st.stuff.push([x, z, rk ? .16 + r() ** 3 * 1.05 : .3 + r() * .5, rk ? (r() * 5) | 0 : 5 + ((r() * 4) | 0)]); }
      [[1.7, 5.5, .62, 5], [-5.1, 6.9, .5, 6], [5.4, 6.2, .7, 1], [-36.5, 5.7, .95, 2], [-35.6, 6.1, .5, 7], [-46.5, 6.6, .8, 0], [-78.1, 6, .85, 3], [-85.5, 6.3, .7, 4], [-114.7, 6.3, .8, 2], [-113.9, 6.8, .5, 8], [-112.4, 9.6, 1.1, 0]].forEach((q) => st.stuff.push(q));
      st.stuff.sort((a, b) => b[1] - a[1]);
      st.pebble = Array.from({ length: 2600 }, () => { const z = 4.4 + r() ** 1.6 * 15; const x = -130 + r() * 148, m = run(z); return [x, z, .012 + r() ** 3 * .05, m, height(x * m, z)]; });
      st.rip = []; // ripples of sand, in patches: [x, z, half length, bend, run, height]
      for (let i = 0; i < 150; i++) { const x = -125 + r() * 105, z = 4.8 + r() ** 1.3 * 17, n = 4 + r() * 8, sp = .13 + z * .008, l = .5 + r() * .9; for (let j = 0; j < n; j++) { const zz = z + j * sp, m = run(zz), xx = x + (r() - .5) * .35 + .2 * Math.sin(j * .5 + i); st.rip.push([xx, zz, l * Math.sin(Math.PI * (j + .7) / (n + .6)) * (.7 + r() * .5), .1 * Math.sin(i) + (r() - .5) * .05, m, height(xx * m, zz)]); } }
      st.grave = [graveRelief(5), graveRelief(12)]; st.elder = elder(); st.fac = facade();
      // the houses: [place, dx, z, w, d, h, seed]. Mecca round the bare ground of the House; the lane by Abu Talib's
      st.homes = []; const put = (k, dx, z, w, d, h) => st.homes.push([k, dx, z, w, d, h, r()]);
      for (let i = 0; i < 1500 && st.homes.length < 30; i++) { const z = 30 + r() * 42, dx = (r() * 2 - 1) * z * .95, w = 6 + r() * 5, d = 5 + r() * 4; if ((Math.abs(dx - 5) < 19 && z < 56) || (dx / z > -.62 && dx / z < -.3 && z < 48) || st.homes.some((q) => Math.abs(q[1] - dx) < (q[3] + w) / 2 + .8 && Math.abs(q[2] - z) < (q[4] + d) / 2 + 1.5)) continue; put(2, dx, z, w, d, 3 + r() * 2.6 + (r() < .25 ? 2.4 : 0)); }
      [[8.6, 15.5, 6, 6, 3.5], [15.6, 17, 6.4, 6, 4.4], [6.8, 24.5, 5, 6, 4.9], [13.6, 27, 6.5, 6, 3.4], [22, 26, 7, 7, 4.2], [30, 22, 7, 6, 3.6], [9.6, 35, 7, 6, 5.6], [19, 38, 7, 6, 4.4], [30, 38, 8, 7, 5.4], [1.5, 34, 6, 6, 4.6], [-10, 28, 9, 7, 6], [-18, 22, 7, 6, 4], [40, 34, 8, 6, 4.4], [1, 46, 8, 6, 6.4], [13, 49, 9, 6, 5], [26, 50, 8, 6, 6.4]].forEach((q) => put(3, ...q));
      st.homes.sort((a, b) => b[2] - a[2]);
      st.stars = Array.from({ length: 900 }, (_, i) => { const u = r(), bd = i % 3 === 0; return [u, bd ? .62 - .5 * u + (r() + r() + r() - 1.5) * .16 : r(), r() ** 3, r()]; });
      st.motes = Array.from({ length: 34 }, () => [r(), r(), r(), r()]);
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, cv = st.cv, dpr = cv.width / Math.max(1, cv.clientWidth), W = cv.clientWidth, H = cv.clientHeight, W2 = W / 2, tall = W < H * .8;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const pp = Math.min(1.05, Math.max(-.05, p));

      // ---- the child and the eye: it holds each place, and between them draws back and up, and travels with him ----
      const ch = childAt(pp), inDoor = smooth(seg(pp, .845, .885)), czc = mix(ZC, 9.62, inDoor), ph = tall ? 1 : 0;
      const F = H * (tall ? .95 : 1.02), aim = (tall ? 0 : -.1) * W / F * ZC;
      let camX = ch.x - aim;
      [[SX[0] - (tall ? .9 : .4), .07, .19], [SX[1] - (tall ? 1.1 : 1), .3, .44], [SX[2] - (tall ? .75 : .6), .53, .71], [DOOR + (tall ? mix(1.1, .2, smooth(seg(pp, .845, .89))) : .9), .81, 1.2]].forEach(([x, a, b]) => { camX = mix(camX, x - aim, smooth(seg(pp, a - .03, a + .02)) * (1 - smooth(seg(pp, b - .01, b + .04)))); });
      const leg = (a, b) => smooth(seg(pp, a, a + (b - a) * .4)) * (1 - smooth(seg(pp, b - (b - a) * .42, b + .01)));
      const far = Math.max(.55 * (1 - smooth(seg(pp, -.05, .09))), leg(.185, .3), leg(.435, .53), leg(.7, .81));
      const back = 5.5 * far - .5 * smooth(seg(pp, .84, 1)), eye = mix(2.4 - .35 * smooth(seg(pp, .24, .31)) * (1 - smooth(seg(pp, .43, .5))), 4.7, far), hy = H * ((tall ? .53 : .5) - .05 * far);
      const PX = (vx, z) => W2 + vx * F / (z + back), PY = (y, z) => hy - (y - eye) * F / (z + back);
      const VX = (k, dx, z) => dx + (SX[k] - camX) * run(z); // where a thing of place k stands, right of the eye
      let u = 0; for (let i = 0; i < 3; i++) if (camX < SX[i]) u = i + c01((SX[i] - camX) / (SX[i] - SX[i + 1]));
      const pi = Math.min(2, Math.floor(u)), pk = smooth(c01((u - pi - .2) / .6)), [skT, skM, skH, haze, amb] = PALS[pi].map((q, j) => mixc(q, PALS[pi + 1][j], pk));
      const warmK = smooth(seg(pp, .8, .95)), fl = .95 + .05 * Math.sin(t * 5.1) * Math.sin(t * 3.3);

      // ---- the moon: ahead to the left, sinking towards the hills of Mecca and gone before the door ----
      const az = (tall ? 9.5 : 28) * D2R, me = mix(mix(tall ? 14.5 : 15.5, 12, smooth(seg(pp, .08, .37))), -4, smooth(seg(pp, .44, .84))) * D2R;
      const moonK = mix(1, .16, smooth(seg(pp, .62, .82))), mx = W2 - Math.tan(az) * F, my = hy - Math.tan(me) * F;
      const le = Math.max(me, 9 * D2R), L3 = [-Math.sin(az) * Math.cos(le), Math.sin(le), Math.cos(az) * Math.cos(le)];
      const cot = Math.min(2.3, 1 / Math.tan(le)), shx = Math.sin(az) * cot, shz = -Math.cos(az) * cot; // where a metre of height throws its shadow
      const MOON = [250 * moonK, 292 * moonK, 372 * moonK];
      const fogOf = (z) => (1 - Math.exp(-(z + back) / 330)) * .94, fg = (col, z) => mixc(col, haze, fogOf(z));
      const lit = (al, nx, ny, nz) => { const d = Math.max(0, nx * L3[0] + ny * L3[1] + nz * L3[2]), a = 1.35 * (.62 + .38 * ny); return [al[0] * (amb[0] * a + MOON[0] * d), al[1] * (amb[1] * a + MOON[1] * d), al[2] * (amb[2] * a + MOON[2] * d)]; };

      // ---- sky ----
      { const g = c.createLinearGradient(0, 0, 0, hy); g.addColorStop(0, rgb(skT)); g.addColorStop(.55, rgb(skM)); g.addColorStop(1, rgb(skH)); c.fillStyle = g; c.fillRect(0, 0, W, hy + 40); }
      if (st.W !== W || st.H !== H) { // the star field, painted when the size changes
        st.W = W; st.H = H; const w = Math.round(W * 1.25), h = Math.round(H * .56), k = Math.min(2, dpr); st.sky = mk(w * k, h * k); const g = st.sky.getContext('2d'); g.scale(k, k);
        for (let i = 0; i < 90; i++) { const a = i / 90, x = a * w, y = (.62 - .5 * a) * h, R = (.09 + .1 * h2(i, 5)) * h * 1.3; g.globalAlpha = .035 + .05 * h2(i, 9); g.drawImage(st.soft, x - R * 1.6, y + (h2(i, 3) - .5) * .16 * h - R, R * 3.2, R * 2); }
        st.stars.forEach(([a, b, m, q]) => { const x = a * w, y = b * h, s = .7 + 1.3 * m; if (y < 0) return; g.globalAlpha = (.22 + .7 * m) * (1 - .8 * smooth(seg(b, .7, 1))); g.fillStyle = q < .2 ? '#ffe9cf' : q > .8 ? '#d4e2ff' : '#f4f3ee'; g.fillRect(x, y, s, s); if (m > .72) { g.globalAlpha *= .5; g.drawImage(st.soft, x - 4, y - 4, 8 + s, 8 + s); } });
      }
      { const o = c01((14 - camX) / 150) * W * .2; c.globalAlpha = mix(.75, 1, smooth(seg(pp, .5, .85))); c.drawImage(st.sky, -W * .2 + o, hy - H * .54, W * 1.25, H * .56);
        c.fillStyle = '#fff'; st.stars.forEach(([a, b, m, q], i) => { if (m < .45) return; const x = a * W * 1.25 - W * .2 + o, y = b * H * .56 + hy - H * .54; c.globalAlpha = .55 * m * c01(1 - b) * c01(Math.sin(t * (1 + q * 2) + i)); c.fillRect(x, y, 1.9, 1.9); }); c.globalAlpha = 1; }
      const mr = Math.min(W, H) * (tall ? .036 : .026), mA = c01((me / D2R + 3) / 5);
      if (mA > 0) {
        c.globalCompositeOperation = 'lighter';
        let R = Math.max(W * .55, H * .6); c.globalAlpha = .2 * mA; c.drawImage(st.soft, mx - R, my - R, R * 2, R * 2); R = mr * 9; c.globalAlpha = .55 * mA; c.drawImage(st.soft, mx - R, my - R, R * 2, R * 2);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        const g = c.createRadialGradient(mx - mr * .3, my - mr * .3, 0, mx, my, mr); g.addColorStop(0, '#fffdf4'); g.addColorStop(1, '#f4f0e2'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
        c.fillStyle = 'rgba(160,164,172,.15)'; [[-.3, -.25, .3], [.2, -.4, .2], [.3, .2, .34], [-.25, .35, .22]].forEach(([a, b, k]) => { c.beginPath(); c.arc(mx + a * mr, my + b * mr, k * mr, 0, TAU); c.fill(); });
      }

      // ---- the land ----
      const warmL = pp > .68 ? (.55 + .45 * warmK) * fl : 0;
      { const { NS, NK, TX, TY, TC } = st, NC = NK / 2 + 1;
        for (let i = 0; i < NS; i++) {
          const R = st.rows[i], D = R.D, zr = R.z + back, o = i * (NK + 1), f = (1 - Math.exp(-zr / 330)) * .94, q = F / zr, s1 = camX * R.M - R.s0;
          for (let k = 0; k <= NK; k++) {
            const sx = -W * .04 + k * W * 1.08 / NK, v = Math.min(R.n - 1.001, Math.max(0, (s1 + (sx - W2) / q) / R.ds)), j = v | 0, w = v - j, a = j * 7, b = a + 7;
            TX[o + k] = sx; TY[o + k] = Math.min(H * 3, hy - (D[a] + (D[b] - D[a]) * w - eye) * q);
            if (k & 1) continue;
            const m = (x) => D[a + x] + (D[b + x] - D[a + x]) * w, ny = m(2), d = Math.max(0, m(1) * L3[0] + ny * L3[1] + m(3) * L3[2]), am = 1.35 * (.3 + .7 * ny);
            const wl = warmL && R.z < ZW ? spill((sx - W2) / q - (DOOR - camX), ZW - R.z) * warmL : 0;
            const gl = 1 + .75 * Math.exp(-(((sx - mx) / (W * (tall ? .6 : .3))) ** 2)) * ny; // the ground shines most under the moon
            for (let y = 0, n = (i * NC + k / 2) * 3; y < 3; y++, n++) TC[n] = mix(m(4 + y) * (amb[y] * am + MOON[y] * d * gl), haze[y], f) + (wl ? 255 * (1 - Math.exp(-m(4 + y) * WARM[y] * wl)) : 0);
          }
        }
        terrainRaster(st, c, W, H, NS, NK, 2, TX, TY, TC, .13);
      }

      // ---- shadows of the moon on the ground: one path, so they do not stack ----
      const gp = (vx, z) => { const zz = Math.max(3.2 - back, z); return [PX(vx, zz), PY(0, zz)]; };
      const quadTo = (P) => { P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
      const palmsOn = camX > -60;
      for (const [w, a] of [[1.35, .2], [1, .28]]) {
        c.beginPath();
        if (palmsOn) st.palms.forEach(([dx, z, h, , , wide]) => {
          if (z > 50 || (tall && wide)) return; const v = VX(0, dx, z), tr = h * .7, ex = v + shx * tr, ez = z + shz * tr; if (PX(v, z) > W * 1.7 || PX(v, z) < -W * 1.3) return;
          quadTo([gp(v - .2 * w, z), gp(ex - .13 * w, ez), gp(ex + .13 * w, ez), gp(v + .2 * w, z)]);
        });
        const cast = (x, z, h, r2) => { const v = x - camX; quadTo([[-r2, 0], [-r2 * .85, .75], [-r2 * .45, .96], [0, 1], [r2 * .45, .96], [r2 * .85, .75], [r2, 0]].map(([a, k]) => { const vx = v + a * w + shx * h * k, zz = Math.max(3.2 - back, z + shz * h * k); return [PX(vx, zz), PY(height(vx + camX, zz), zz)]; })); };
        [0, 1].forEach((i) => { const x = GX[i][ph]; if (Math.abs(x - camX) > 12) return; cast(x - 1, GZ[i], .6, .13); cast(x + 1, GZ[i], .45, .13); cast(x, GZ[i] - .3, .3, .95); });
        st.stuff.forEach(([x, z, s, k]) => { if (k < 5 && s > .2 && z < 13 && Math.abs(x - camX) < (z + back) * W2 / F + 2) cast(x, z, s * .4, s * .42); });
        st.homes.forEach(([k, dx, z, bw, d, h]) => { const v = VX(k, dx, z); if (Math.abs(v) > (z + back) * W2 / F + 14) return; const x0 = v - bw / 2, x1 = v + bw / 2, zf = z - d / 2, ox = shx * h, oz = shz * h; quadTo([gp(x0, zf), gp(x0 + ox, zf + oz), gp(x1 + ox, zf + oz), gp(x1 + ox, zf + d + oz), gp(x1, zf + d), gp(x1, zf)]); });
        c.fillStyle = `rgba(3,7,18,${(a * moonK).toFixed(3)})`; c.fill();
        for (const [x, z, h, r2, k] of [[SEAT, 8.6, 1.2, .45, SHOW_GRANDFATHER && Math.abs(SEAT - camX) < 14 ? 1 - smooth(seg(pp, .625, .67)) : 0], [ch.x, czc, 1.05, .15, 1 - inDoor]]) if (k > 0) { c.beginPath(); cast(x, z, h, r2); c.fillStyle = `rgba(3,7,18,${(a * moonK * k).toFixed(3)})`; c.fill(); }
      }
      // ripples in the sand: a lit crest, its shade in front
      { const a = new Path2D(), b = new Path2D(); st.rip.forEach(([x, z, l, k, m, y]) => { const v = (x - camX) * m, q = F / (z + back), X = PX(v, z), w = l * q; if (z + back < 4 || X < -w || X > W + w) return; const Y = PY(y, z), e = .022 * q; for (const [o, P] of [[0, a], [e, b]]) { P.moveTo(X - w, Y + o); P.bezierCurveTo(X - w * .4, Y + o - e - k * w * .4, X + w * .4, Y + o + e + k * w * .1, X + w, Y + o + k * w * .3); } }); c.lineWidth = Math.max(.7, F / 1000); c.strokeStyle = `rgba(206,218,250,${(.03 + .17 * moonK).toFixed(3)})`; c.stroke(a); c.strokeStyle = 'rgba(5,9,24,.24)'; c.stroke(b); }
      if (palmsOn) st.palms.forEach(([dx, z, h, k, s, wide]) => { // the crowns' shadows, soft-edged
        if (z > 50 || (tall && wide)) return; const tr = h * .7, ex = VX(0, dx, z) + shx * tr, ez = z + shz * tr, zr = ez + back, q = F / zr, X = PX(ex, ez); if (zr < 3.6 || X < -4 * q || X > W + 4 * q) return;
        c.save(); c.translate(X, PY(0, ez)); c.transform(q * 3.3, 0, 0, eye * q / zr * 4.2, 0, 0); c.rotate(s * 3); c.globalAlpha = .5 * moonK * c01((zr - 3.6) / 1.4); c.drawImage(st.crown[k % 2], -1, -1, 2, 2); c.restore();
      });
      // pebbles, each a dark speck with a lit edge
      { const a = new Path2D(), b = new Path2D(); st.pebble.forEach(([x, z, s, m, y]) => { const X = PX((x - camX) * m, z); if (X < 0 || X > W || z + back < 4) return; const q = F / (z + back), w = s * q, Y = PY(y, z); a.moveTo(X + w, Y); a.ellipse(X, Y, w, w * .5, 0, 0, TAU); b.moveTo(X + w * .5, Y - w * .32); b.ellipse(X - w * .2, Y - w * .32, w * .7, w * .24, 0, 0, TAU); }); c.fillStyle = 'rgba(4,8,18,.4)'; c.fill(a); c.fillStyle = `rgba(206,220,250,${(.05 + .24 * moonK).toFixed(3)})`; c.fill(b); }
      // his steps behind him
      c.fillStyle = 'rgba(3,6,16,.5)';
      for (let k = 1; k < 30; k++) { const x = ch.x + k * .36; if (ch.d < k * .36 + .1 || x > KX[0][1]) break; const z = ZC + (k % 2 ? .1 : -.1), q = F / (z + back); c.globalAlpha = (1 - k / 30) * (1 - inDoor); c.beginPath(); c.ellipse(PX(x - camX, z), PY(height(x, z), z), .085 * q, .034 * q, 0, 0, TAU); c.fill(); }
      c.globalAlpha = 1;

      // ---- everything that stands, far to near ----
      const items = [], labels = [], halfAt = (z) => (z + back) * W2 / F;
      if (palmsOn) st.palms.forEach(([dx, z, h, k, s, wide]) => {
        const v = VX(0, dx, z); if (z + back < 2 || (tall && wide) || Math.abs(v) > halfAt(z) + h * .45) return;
        items.push([z, () => { const q = h * F / (z + back), w = q * 440 / 640, im = z < 13 ? st.big[k % 2] : st.pal[z < 24 ? 0 : z < 40 ? 1 : z < 80 ? 2 : 3][k], X = PX(v, z), Y = PY(z < 60 ? 0 : height(v + camX * run(z), z), z) + 2, sh = .008 * Math.sin(t * .7 + s); c.save(); c.transform(1, 0, sh, 1, X, Y); c.drawImage(im, -w / 2, -q, w, q); c.restore(); }]);
      });
      st.homes.forEach((b) => { const v = VX(b[0], b[1], b[2]); if (Math.abs(v) < halfAt(b[2] + b[4]) + b[3]) items.push([b[2] - b[4] / 2, () => home(b, v)]); });
      { const kx = tall ? 3.4 : 7.4, kz = tall ? 47 : 37, v = VX(2, kx, kz); if (Math.abs(v) < halfAt(kz) + 10) items.push([kz, () => kaaba(v, kz)]); }
      st.stuff.forEach(([x, z, s, k]) => {
        const v = (x - camX) * run(z); if (z > 12 && Math.abs(x + 42) < 9) return; if (z + back < 3.4 || Math.abs(v) > halfAt(z) + s) return;
        items.push([z, () => { const q = F / (z + back), X = PX(v, z), Y = PY(height(x * run(z), z), z); if (k < 5) stamp(st.rocks[k], X, Y, s * q); else { const w = s * q * 1.3; c.globalAlpha = .5; c.drawImage(st.dark, X - w * .3, Y - w * .1, w * .6, w * .17); c.globalAlpha = 1; c.drawImage(st.tufts[k - 5], X - w / 2, Y - w * .74, w, w * .75); } }]);
      });
      [0, 1].forEach((i) => { const x = GX[i][ph], z = GZ[i], v = x - camX; if (Math.abs(v) > halfAt(z) + 2) return; items.push([z, () => { const q = F / (z + back), X = PX(v, z), Y = PY(height(x, z), z); c.globalAlpha = .75; c.drawImage(st.dark, X - 1.6 * q, Y - .4 * q, 3.2 * q, .85 * q); c.globalAlpha = 1; stamp(st.grave[i], X, Y, q); labels[i] = [X, Y - .98 * q]; }]); });
      if (Math.abs(SEAT - camX) < halfAt(9) + 2) items.push([8.62, seat]);
      if (Math.abs(DOOR - camX) < halfAt(ZW) + 8) { items.push([ZW, abode]); if (pp >= .7) items.push([mix(9.72, 9.7, inDoor), uncle]); }
      items.push([czc, child]);
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      // ---- names over the graves and over his place ----
      const vis = [smooth(seg(p, .09, .13)) * (1 - smooth(seg(p, .2, .24))), smooth(seg(p, .31, .35)) * (1 - smooth(seg(p, .44, .48))), smooth(seg(p, .55, .59)) * (1 - smooth(seg(p, .71, .75)))];
      st.names.forEach((li, i) => { const q = labels[i], a = q ? vis[i] : 0; li.style.opacity = a.toFixed(3); if (a > 0) li.style.transform = `translate(${q[0].toFixed(1)}px, ${q[1].toFixed(1)}px) translate(-50%, -100%)`; });

      // ---- the frame: the edges close in, a deeper sky behind the words, a fine grain ----
      const vg = c.createRadialGradient(W * (tall ? .5 : .42), H * .58, (tall ? H * .4 : H * .45), W2, H * .56, Math.hypot(W, H) * .64);
      vg.addColorStop(0, 'rgba(3,5,12,0)'); vg.addColorStop(1, 'rgba(3,5,12,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      const cap = Math.max(1 - seg(pp, .215, .245), seg(pp, .3, .34) * (1 - seg(pp, .445, .475)), seg(pp, .77, .81));
      if (cap > 0) {
        if (tall) { const g = c.createLinearGradient(0, 0, 0, H * .29); g.addColorStop(0, `rgba(4,7,16,${.66 * cap})`); g.addColorStop(.55, `rgba(4,7,16,${.42 * cap})`); g.addColorStop(1, 'rgba(4,7,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .29); }
        else { c.save(); c.translate(W * .84, H * .14); c.scale(W * .34, H * .32); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(4,7,16,${.62 * cap})`); g.addColorStop(.55, `rgba(4,7,16,${.36 * cap})`); g.addColorStop(1, 'rgba(4,7,16,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
      }
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ================= painters =================
      function stamp(o, X, Y, q) { // a painted relief set on the ground; it darkens as the moon goes
        const k = q / o.ppm; c.drawImage(o.cv, X - o.ax * k, Y - o.ay * k, o.cv.width * k, o.cv.height * k);
        if (moonK < .95) { c.globalAlpha = .6 * (1 - moonK); c.drawImage(st.dark, X - q * .8, Y - q * .6, q * 1.6, q * .9); c.globalAlpha = 1; }
      }
      function face(P, style) { c.beginPath(); quadTo(P); c.fillStyle = style; c.fill(); }

      // a flat-roofed house of mud brick: its front, the side we see, the roof from above, a parapet, a door, perhaps a lamp
      function home([, , z, w, d, h, s], v) {
        const z0 = z - d / 2, z1 = z + d / 2, q = F / (z0 + back), al = mixc([.62, .52, .43], [.82, .7, .57], s), x0 = v - w / 2, x1 = v + w / 2, g0 = height(v + camX * run(z), z) - .15;
        const P = (x, y, zz) => [PX(x, zz), PY(y, zz)], A = P(x0, g0, z0), B = P(x1, h, z0), wd = B[0] - A[0], ht = A[1] - B[1];
        const fr = fg(lit(al, 0, .12, -1), z0), g = c.createLinearGradient(0, B[1], 0, A[1]); g.addColorStop(0, rgb(mixc(fr, haze, .1))); g.addColorStop(.6, rgb(fr)); g.addColorStop(1, rgb(fr.map((y) => y * .6)));
        if (x0 > 0) face([P(x0, g0, z0), P(x0, g0, z1), P(x0, h, z1), P(x0, h, z0)], rgb(fg(lit(al, -1, .1, 0), z)));
        if (x1 < 0) face([P(x1, g0, z0), P(x1, g0, z1), P(x1, h, z1), P(x1, h, z0)], rgb(fg(lit(al, 1, 0, 0).map((y) => y * .8), z)));
        c.fillStyle = g; c.fillRect(A[0], B[1], wd, ht);
        c.fillStyle = rgb(fr.map((y) => y * .66), .35); for (let j = 0; j < 5; j++) { const a = h2(j, s * 999 | 0); c.fillRect(A[0] + wd * a, B[1] + ht * .1, wd * .03 * (1 + j % 3), ht * (.2 + .5 * h2(s * 999 | 0, j))); } // streaks of rain
        if (eye > h) face([P(x0, h, z0), P(x1, h, z0), P(x1, h, z1), P(x0, h, z1)], rgb(fg(lit(al, 0, 1, 0), z)));
        c.fillStyle = rgb(fr.map((y) => y * .45)); for (let j = 0; j < Math.floor(w / 1.1); j++) c.fillRect(A[0] + (j + .5) * 1.1 * q, B[1] + .42 * q, .16 * q, .16 * q);
        c.fillStyle = rgb(fg(lit(al, -.3, .9, .3), z0), .9); c.fillRect(A[0] - .06 * q, B[1] - .05 * q, wd + .12 * q, Math.max(1, .1 * q)); // the moon along the parapet
        const dx = A[0] + wd * (.2 + .45 * s); c.fillStyle = rgb(fr.map((y) => y * .3)); c.fillRect(dx, A[1] - 2 * q, .95 * q, 2 * q); c.fillStyle = rgb(fr.map((y) => y * .5)); c.fillRect(dx - .15 * q, A[1] - 2.2 * q, 1.25 * q, .2 * q);
        if (s > .62) { const lx = A[0] + wd * (.12 + (s * 7 % 1) * .2), ly = B[1] + ht * .4, a = .27 * (.85 + .15 * Math.sin(t * 3 + s * 40)), R = 2 * q; c.fillStyle = `rgba(255,190,118,${(a * 1.5).toFixed(3)})`; c.fillRect(lx - .16 * q, ly - .24 * q, .32 * q, .46 * q); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .45; c.drawImage(st.warm, lx - R, ly - R, R * 2, R * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      }

      // the Kaaba: a dark cube turned a little, its cloth in folds, the moon on one side and along its upper edge
      function kaaba(v, z) {
        const a = 33 * D2R, ca = Math.cos(a), sa = Math.sin(a), hw = 5.6, hd = 5, hh = 11.8, g0 = height(v + camX * run(z), z);
        const R = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([x, y]) => [v + x * ca - y * sa, z + x * sa + y * ca]);
        { const q = F / (z + back), X = PX(v, z), Y = PY(g0, z - 3); c.globalAlpha = .8; c.drawImage(st.dark, X - 12 * q, Y - 2.2 * q, 24 * q, 4.4 * q); c.globalAlpha = 1; }
        [0, 1, 2, 3].forEach((i) => {
          const A = R[i], B = R[(i + 1) % 4], n = [(B[1] - A[1]), -(B[0] - A[0])], l = Math.hypot(...n), nx = n[0] / l, nz = n[1] / l; if (A[0] * nx + (A[1] + back) * nz >= 0) return;
          const at = (k, y) => { const x = mix(A[0], B[0], k), zz = mix(A[1], B[1], k); return [PX(x, zz), PY(g0 + y, zz)]; }, Q = (k0, k1, y0, y1) => [at(k0, y0), at(k1, y0), at(k1, y1), at(k0, y1)];
          const col = fg(lit([.13, .125, .14], nx, .12, nz), z), P = Q(0, 1, 0, hh), g = c.createLinearGradient(0, P[3][1], 0, P[0][1]); g.addColorStop(0, rgb(mixc(col, haze, .16))); g.addColorStop(.7, rgb(col)); g.addColorStop(1, rgb(col.map((y) => y * .6)));
          face(P, g);
          for (let j = 0; j < 9; j++) { const k = (j + .1 + .8 * h2(j, i + 40)) / 9; c.beginPath(); quadTo(Q(k, k + .012, .5, hh)); c.fillStyle = `rgba(190,206,246,${(.025 + .07 * moonK * Math.max(0, -nx)).toFixed(3)})`; c.fill(); c.beginPath(); quadTo(Q(k + .012, k + .035, .5, hh)); c.fillStyle = 'rgba(0,0,6,.2)'; c.fill(); }
          face(Q(-.004, 1.004, 0, .5), rgb(fg(lit([.42, .4, .4], nx, .3, nz), z))); // the course of stone at its foot
          c.strokeStyle = `rgba(200,216,252,${(.16 + .5 * moonK * (nx < 0 ? 1 : .5)).toFixed(3)})`; c.lineWidth = Math.max(1, .09 * F / (z + back)); c.beginPath(); c.moveTo(...P[3]); c.lineTo(...P[2]); c.stroke();
        });
      }

      function seat() { // his mat, and the old man on it until his place falls empty
        const v = SEAT - camX, z = 8.6, q = F / (z + back), g0 = height(SEAT, z), P = (x, zz) => [PX(v + x, zz), PY(g0 + .02, zz)], gone = smooth(seg(pp, .625, .67));
        face([P(-.98, 8.02), P(1.0, 8.0), P(1.0, 9.12), P(-.96, 9.14)], 'rgba(3,6,14,.5)');
        face([P(-.95, 8.06), P(.95, 8.06), P(.95, 9.12), P(-.95, 9.12)], rgb(mixc([60, 34, 46], [84, 48, 58], moonK)));
        [[-.86, -.78], [-.62, -.5], [-.4, -.34], [-.06, .06], [.34, .4], [.5, .62], [.78, .86]].forEach(([a, b], i) => face([P(a, 8.06), P(b, 8.06), P(b, 9.12), P(a, 9.12)], i % 2 ? 'rgba(156,146,146,.5)' : 'rgba(26,28,50,.7)'));
        c.strokeStyle = 'rgba(190,190,196,.5)'; c.lineWidth = Math.max(.7, .012 * q); c.beginPath(); for (let j = 0; j <= 22; j++) [-1, 1].forEach((s) => { const zz = 8.06 + j / 22 * 1.06, a = P(s * .95, zz), b = P(s * 1.03, zz - .02); c.moveTo(...a); c.lineTo(...b); }); c.stroke(); // its fringe
        const X = PX(v, z), Y = PY(g0, z), k = q / 250;
        if (gone > 0) { c.globalAlpha = .3 * gone; c.drawImage(st.dark, X - .5 * q, Y - .16 * q, q, .26 * q); c.globalAlpha = 1; } // the hollow he leaves
        if (SHOW_GRANDFATHER && gone < 1) { c.globalAlpha = .6 * (1 - gone); c.drawImage(st.dark, X - .8 * q, Y - .16 * q, 1.6 * q, .32 * q); c.globalAlpha = 1 - gone; c.drawImage(st.elder, X - 200 * k, Y - 400 * k, 420 * k, 420 * k); c.globalAlpha = 1; }
        labels[2] = [X, Y - 1.62 * q];
      }

      function abode() { // the house of Abu Talib: the wall, the lit doorway and the room behind it, the light on the ground
        const v = DOOR - camX, q = F / (ZW + back), x0 = PX(v - HL, ZW), xr = v - HL + HW, X1 = PX(xr, ZW), Yg = PY(0, ZW), Yt = PY(HH, ZW), w = X1 - x0, L = (.5 + .5 * warmK) * fl;
        if (xr < 0) face([[X1, Yg], [PX(xr, 16), PY(0, 16)], [PX(xr, 16), PY(HH, 16)], [X1, Yt]], rgb(lit([.6, .5, .4], 1, 0, 0)));
        if (eye > HH) face([[x0, Yt], [X1, Yt], [PX(xr, 16), PY(HH, 16)], [PX(v - HL, 16), PY(HH, 16)]], rgb(lit([.7, .6, .5], 0, 1, 0)));
        c.drawImage(st.fac.cool, x0, Yt, w, Yg - Yt);
        c.globalAlpha = c01(.28 + .72 * warmK) * fl; c.drawImage(st.fac.warm, x0, Yt, w, Yg - Yt); c.globalAlpha = 1;
        c.fillStyle = rgb(lit([.74, .64, .54], -.3, .9, .3)); c.beginPath(); c.moveTo(x0, Yt + 2); for (let j = 0; j <= 40; j++) c.lineTo(x0 + w * j / 40 + (j === 40 ? .05 * q : 0), Yt - (.07 + .05 * h2(j, 77)) * q); c.lineTo(X1 + .05 * q, Yt + 2); c.fill(); // the rough edge of the roof
        const Yd = PY(DH, ZW), dl = PX(v - DW / 2, ZW), dr = PX(v + DW / 2, ZW), zi = ZW + .5, zb = 13.4, il = PX(v - DW / 2, zi), ir = PX(v + DW / 2, zi), yi = PY(DH, zi), gi = PY(0, zi);
        c.save(); c.beginPath(); c.rect(dl, Yd, dr - dl, Yg - Yd); c.clip();
        let g = c.createLinearGradient(dl, 0, dr, 0); g.addColorStop(0, 'rgb(214,134,66)'); g.addColorStop(1, 'rgb(184,106,50)'); c.fillStyle = g; c.fillRect(dl, Yd, dr - dl, Yg - Yd); // the thickness of the wall, lit from within
        face([[dl, Yg], [dr, Yg], [ir, gi], [il, gi]], 'rgb(236,164,92)');
        c.beginPath(); c.rect(il, yi, ir - il, gi - yi); c.clip();
        const bx = PX(v - .5, zb), by = PY(1.5, zb), qb = F / (zb + back); g = c.createRadialGradient(bx, by, 0, bx, by, 2.4 * qb); g.addColorStop(0, '#fff0c4'); g.addColorStop(.22, '#ffd68c'); g.addColorStop(.6, '#f3a453'); g.addColorStop(1, '#b96a30'); c.fillStyle = g; c.fillRect(il, yi, ir - il, gi - yi);
        const Yb = PY(0, zb); g = c.createLinearGradient(0, Yb, 0, gi); g.addColorStop(0, '#d98a43'); g.addColorStop(1, '#ffc67c'); c.fillStyle = g; c.fillRect(il, Yb, ir - il, gi - Yb); // the floor of the room
        c.fillStyle = 'rgba(120,48,30,.55)'; c.fillRect(il, Yb + (gi - Yb) * .25, ir - il, (gi - Yb) * .3);
        c.fillStyle = 'rgba(150,84,36,.5)'; c.fillRect(bx - .22 * qb, by - .3 * qb, .44 * qb, .62 * qb); c.beginPath(); c.arc(bx, by - .3 * qb, .22 * qb, Math.PI, TAU); c.fill(); // a niche with its lamp
        c.globalCompositeOperation = 'lighter'; const R = .8 * qb; c.globalAlpha = .9 * L; c.drawImage(st.warm, bx - R, by + .1 * qb - R, R * 2, R * 2); c.restore();
        c.strokeStyle = 'rgba(255,214,150,.5)'; c.lineWidth = Math.max(1, .02 * q); c.beginPath(); c.moveTo(dl, Yg); c.lineTo(dl, Yd); c.lineTo(dr, Yd); c.lineTo(dr, Yg); c.stroke();
        throwShadows(L);
        c.globalCompositeOperation = 'lighter'; const R2 = (2 + 1.4 * warmK) * q; c.globalAlpha = (.2 + .2 * warmK) * fl; c.drawImage(st.warm, PX(v, ZW) - R2, Yg - 1.1 * q - R2, R2 * 2, R2 * 2);
        c.fillStyle = '#ffdca0'; st.motes.forEach(([a, b, d, e]) => { const k = (t * (.02 + .03 * d) + a) % 1, z = ZW - .2 - 3.4 * e, X = PX(v + (b - .5) * (1.2 + 2.6 * e), z), Y = PY(.2 + k * 2, z); c.globalAlpha = .5 * warmK * Math.sin(Math.PI * k) * (.3 + .7 * d); c.fillRect(X, Y, 1.6, 1.6); });
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
      function uncleX() { return DOOR - .1 - .55 * smooth(seg(pp, .8, .84)) + .26 * inDoor; }
      function throwShadows(L) { // the lamp in the room throws their shadows out towards us, softer the farther they fall
        const men = [[uncleX(), 9.7, .25, 1]]; if (pp > .8) men.push([ch.x, czc, .2, smooth(seg(pp, .8, .84))]);
        const lx = DOOR - .1, lz = 12.8, ex = 3.4 - back, Y1 = PY(0, ex);
        for (let j = 0; j < 6; j++) men.forEach(([x, z, r2, o]) => {
          const k = (ex - z) / (z - lz), v = x - camX, fx = v + (x - lx) * k, Y0 = PY(0, z), w = r2 * (1 + k * (.55 + .13 * j)), n = r2 * (.8 + .05 * j), g = c.createLinearGradient(0, Y0, 0, Y1);
          g.addColorStop(0, `rgba(14,7,12,${(.17 * L * o).toFixed(3)})`); g.addColorStop(.45, `rgba(14,7,12,${(.085 * L * o).toFixed(3)})`); g.addColorStop(1, 'rgba(14,7,12,0)');
          face([[PX(v - n, z), Y0], [PX(v + n, z), Y0], [PX(fx + w, ex), Y1], [PX(fx - w, ex), Y1]], g);
        });
      }

      // Abu Talib: a tall cloaked man at his door, no face; he steps out, reaches for the child, and his arm stays round him
      function uncle() {
        const x = uncleX(), z = 9.7, q = F / (z + back) * 1.86, X = PX(x - camX, z), Y = PY(0, z), rch = smooth(seg(pp, .82, .855));
        c.save(); c.globalAlpha = .8; c.drawImage(st.dark, X - .3 * q, Y - .05 * q, .6 * q, .1 * q); c.globalAlpha = 1; c.translate(X, Y); c.scale(q, q);
        const lean = .025 * rch, sway = .004 * Math.sin(t * .8); c.transform(1, 0, -lean, 1, 0, 0);
        const body = new Path2D(`M-.04 -.86 Q-.12 -.85 -.135 -.77 C-.15 -.5 ${-.17 + sway} -.22 ${-.185 + sway} 0 Q0 .022 ${.19 + sway} 0 C${.17 + sway} -.22 .15 -.5 .135 -.77 Q.12 -.85 .04 -.86Z`);
        const g = c.createLinearGradient(-.18, 0, .18, 0); g.addColorStop(0, '#3a2c2c'); g.addColorStop(.35, '#1f181d'); g.addColorStop(.75, '#241a1c'); g.addColorStop(1, '#4a3126'); c.fillStyle = g; c.fill(body);
        c.save(); c.clip(body); c.fillStyle = 'rgba(150,112,82,.3)'; c.beginPath(); c.moveTo(-.02, -.84); c.lineTo(.045, -.84); c.quadraticCurveTo(.05, -.4, .075, .02); c.lineTo(-.035, .02); c.quadraticCurveTo(-.015, -.4, -.02, -.84); c.fill();
        c.strokeStyle = 'rgba(4,2,6,.5)'; c.lineWidth = .01; c.beginPath(); [[-.09, -.7, -.13], [-.05, -.62, -.075], [.085, -.66, .115], [.12, -.6, .15]].forEach(([a, b, d]) => { c.moveTo(a, b); c.quadraticCurveTo(a * 1.05, -.3, d, .01); }); c.stroke(); c.restore();
        const rm = (k) => { const g2 = c.createLinearGradient(-.17, 0, .17, 0); g2.addColorStop(0, `rgba(255,186,112,${(.22 * k).toFixed(3)})`); g2.addColorStop(.5, `rgba(255,186,112,${(.3 * k).toFixed(3)})`); g2.addColorStop(1, `rgba(255,206,140,${(.95 * k).toFixed(3)})`); return g2; }, rk = .55 + .45 * warmK;
        c.strokeStyle = rm(rk); c.lineWidth = .008; c.stroke(body);
        // his sleeves: one at his side, one towards the child
        const tx = (ch.x - x) * F / (z + back) / q, sl = (x0, y0, mx2, my2, x1, y1, w0, w1) => { const a = Math.atan2(y1 - my2, x1 - mx2), a0 = Math.atan2(my2 - y0, mx2 - x0), n = (b, w) => [-Math.sin(b) * w, Math.cos(b) * w], A = n(a0, w0), B = n(a, w1); c.beginPath(); c.moveTo(x0 + A[0], y0 + A[1]); c.quadraticCurveTo(mx2 + A[0], my2 + A[1], x1 + B[0], y1 + B[1]); c.lineTo(x1 - B[0], y1 - B[1]); c.quadraticCurveTo(mx2 - A[0], my2 - A[1], x0 - A[0], y0 - A[1]); c.closePath(); c.fillStyle = '#2a1e20'; c.fill(); c.strokeStyle = rm(rk * .8); c.lineWidth = .006; c.stroke(); };
        sl(-.1, -.79, -.165, -.62, -.15, -.44, .03, .042);
        const hx = mix(.15, Math.min(.27, tx - .04), rch), hyy = mix(-.44, -.47, rch); sl(.1, -.79, mix(.17, .16, rch), mix(-.62, -.58, rch), hx, hyy, .036, mix(.04, .031, rch));
        // the head: a cloth over the crown that falls on the shoulders, a band round it
        const hg = c.createLinearGradient(-.07, 0, .07, 0); hg.addColorStop(0, '#6d5a50'); hg.addColorStop(.5, '#40342f'); hg.addColorStop(1, '#8a6344');
        c.fillStyle = hg; c.beginPath(); c.moveTo(-.105, -.79); c.quadraticCurveTo(-.066, -.85, -.062, -.93); c.bezierCurveTo(-.06, -1.02, .064, -1.02, .066, -.93); c.quadraticCurveTo(.07, -.85, .108, -.79); c.quadraticCurveTo(0, -.73, -.105, -.79); c.fill(); c.strokeStyle = rm(rk); c.lineWidth = .007; c.stroke();
        c.strokeStyle = 'rgba(14,8,10,.7)'; c.lineWidth = .014; c.beginPath(); c.moveTo(-.064, -.948); c.quadraticCurveTo(0, -.925, .066, -.948); c.stroke(); c.strokeStyle = 'rgba(14,8,10,.4)'; c.lineWidth = .006; c.beginPath(); c.moveTo(-.03, -.92); c.quadraticCurveTo(-.045, -.84, -.05, -.77); c.moveTo(.035, -.92); c.quadraticCurveTo(.05, -.84, .05, -.77); c.stroke();
        c.restore();
      }

      function child() { // drawn only by Holy.draw; his small light lies on the ground round him first
        const z = czc, q = F / (z + back), X = PX(ch.x - camX, z), Y = PY(height(ch.x, z) * (1 - inDoor), z), h = 1.12 * q;
        c.globalAlpha = .7; c.drawImage(st.dark, X - .26 * q, Y - .06 * q, .52 * q, .12 * q);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2 * (1 - .6 * inDoor); c.drawImage(st.warm, X - 1.5 * q, Y - .42 * q, 3 * q, .84 * q); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        Holy.draw(c, { who: 'prophet', child: true, pose: ch.walk ? 'walk' : 'stand', phase: ch.d / 1.1, x: X, y: Y, h, t, amb: .34 + .25 * c01((ch.x - DOOR - 3) / -3) * warmK, flip: true, glow: .55 });
      }
    },
  };
})();
