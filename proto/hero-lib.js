// The three heroes of the cover (proto/hero-1..3.html) share this file: the painting library of Ali Life's heroes
// (noise, the ink-wash window, the dry brush, the painted silhouettes), this site's own painters, and the window
// engine at the end. The veiled figures come from scenes/holy.js, loaded before it; no face is ever drawn.
const TAU = Math.PI * 2;
const c01 = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (t) => t * t * (3 - 2 * t);
const ss = (a, b, v) => smooth(c01((v - a) / (b - a)));
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hash = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const css = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
const mixc = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const C = { // the site palette (styles.css :root) as rgb
  ink: [5, 11, 12], night: [6, 11, 18], paper: [230, 220, 195], gold: [201, 165, 78], goldHi: [243, 217, 143], green: [47, 110, 82], greenHi: [143, 208, 174],
  pearl: [242, 237, 225], sand: [194, 165, 118], white: [255, 246, 222],
};
function mkc(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

// value noise on a 256 lattice, and fractal sums of it
function makeNoise(seed) {
  const R = rng(seed), N = 256, g = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) g[i] = R();
  const n = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, y0 = yi & 255, x1 = (x0 + 1) & 255, y1 = (y0 + 1) & 255;
    const a = g[y0 * N + x0], b = g[y0 * N + x1], c = g[y1 * N + x0], d = g[y1 * N + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
  n.fbm = (x, y, o) => { let s = 0, amp = .5, f = 1, nm = 0; for (let i = 0; i < o; i++) { s += amp * n(x * f + i * 17.3, y * f + i * 9.1); nm += amp; amp *= .5; f *= 2.03; } return s / nm; };
  return n;
}
function blurPass(s, d, w, h, r, horiz) {
  const iv = 1 / (2 * r + 1), L = horiz ? w : h, M = horiz ? h : w, st = horiz ? 1 : w, so = horiz ? w : 1;
  for (let m = 0; m < M; m++) {
    const o = m * so; let acc = 0;
    for (let k = -r; k <= r; k++) acc += s[o + Math.min(L - 1, Math.max(0, k)) * st];
    for (let k = 0; k < L; k++) { d[o + k * st] = acc * iv; acc += s[o + Math.min(L - 1, k + r + 1) * st] - s[o + Math.max(0, k - r) * st]; }
  }
}
function boxBlur(src, w, h, r) { // three box passes ≈ a gaussian
  r = Math.max(1, Math.round(r)); const a = Float32Array.from(src), b = new Float32Array(w * h);
  for (let p = 0; p < 3; p++) { blurPass(a, b, w, h, r, true); blurPass(b, a, w, h, r, false); }
  return a;
}

// glow sprites: one baked radial gradient per colour, drawn scaled
const SPR = {};
function sprite(rgb) {
  const k = rgb.join(); if (SPR[k]) return SPR[k];
  const s = mkc(128, 128), g = s.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  [[0, 1], [.12, .72], [.3, .3], [.55, .09], [.8, .02], [1, 0]].forEach(([o, a]) => q.addColorStop(o, css(rgb, a)));
  g.fillStyle = q; g.fillRect(0, 0, 128, 128); return (SPR[k] = s);
}
function glow(c, x, y, r, rgb, a, ry) { if (a <= 0 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(sprite(rgb), x - r, y - (ry || r), 2 * r, 2 * (ry || r)); c.globalAlpha = 1; }

// The five of the Kisa are veiled figures (scenes/holy.js, loaded before this script): the face is never drawn, a
// white veil hangs from under the turban, a flat gold disc stands behind the head. holy() draws one, with a soft warm
// bloom at the disc. Everyone else stays a faceless silhouette.
function holy(c, o, bloom = 1) {
  const hd = Holy.draw(c, { t: 0, amb: .6, ...o });
  if (hd && bloom > 0) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, hd.x, hd.y, hd.r * 5.5, C.goldHi, .3 * bloom * (o.alpha ?? 1)); c.restore(); }
  return hd;
}

// Ink wash: a crisp silhouette (alpha) becomes a window with a roughened edge and a dissolving dry-brush halo.
// Returns {mask, rim}: mask = where the painting shows, rim = the dry-brush strokes outside the crisp edge.
function inkify(shape, o) {
  const w = shape.width, h = shape.height, d = shape.getContext('2d').getImageData(0, 0, w, h).data, n = w * h;
  const A = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = d[i * 4 + 3] / 255;
  const S = boxBlur(A, w, h, o.fine || 1), B = boxBlur(A, w, h, o.spread || 20), E = o.edge ? boxBlur(A, w, h, o.edge) : null;
  const N1 = makeNoise(o.seed || 1), N2 = makeNoise((o.seed || 1) + 7), N3 = makeNoise((o.seed || 1) + 13);
  const ca = Math.cos(o.angle || 0), sa = Math.sin(o.angle || 0);
  const mask = mkc(w, h), rim = mkc(w, h), mi = mask.getContext('2d').createImageData(w, h), ri = rim.getContext('2d').createImageData(w, h);
  const edge = E ? mkc(w, h) : null, ei = E ? edge.getContext('2d').createImageData(w, h) : null, ed = ei && ei.data;
  const md = mi.data, rd = ri.data, grain = o.grain || 2.4, rough = o.rough ?? .55, reach = o.reach ?? 1.75, sl = o.streakL || 70, sw = o.streakW || 1.7, bite = o.bite ?? 1.1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, b = B[i], s = S[i];
    if (b < .012 && s < .01) continue;
    const nf = N1.fbm(x / grain, y / grain, 2);
    const u = x * ca + y * sa, v = -x * sa + y * ca, ns = N2.fbm(u / sl, v / sw, 3);
    const lf = .55 + .9 * N3(x / 160, y / 160); // some edges sweep far, some stay crisp
    let core = ss(.38, .62, s + (nf - .5) * rough);
    core *= 1 - .92 * c01(((1 - b) * bite + ns - 1.22) / .07) * ss(0, .25, 1 - b);
    const halo = c01((b * reach * lf + ns - 1.06) / .1) * c01(b * 5);
    const m = Math.max(core, halo * .95), j = i * 4;
    md[j] = md[j + 1] = md[j + 2] = 255; md[j + 3] = m * 255;
    rd[j] = rd[j + 1] = rd[j + 2] = 255; rd[j + 3] = halo * (1 - core) * 255;
    if (E) { ed[j] = 22; ed[j + 1] = 14; ed[j + 2] = 10; ed[j + 3] = core * (1 - ss(.5, .97, E[i] + (nf - .5) * .25)) * 255; } // pigment pooled at the wet edge
  }
  mask.getContext('2d').putImageData(mi, 0, 0); rim.getContext('2d').putImageData(ri, 0, 0);
  if (E) edge.getContext('2d').putImageData(ei, 0, 0);
  return { mask, rim, edge, B, A, w, h };
}
// tint an alpha canvas with a colour
function tint(src, rgb, a = 1) { const t = mkc(src.width, src.height), g = t.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(rgb, a); g.fillRect(0, 0, t.width, t.height); return t; }

// Splatter: sprays of drops just outside the edge (gold) and flicks of dark ink inside it.
function splatter(c, ink, R, o) {
  const { B, A, w, h } = ink, drop = (x, y, r, col, a) => { c.fillStyle = css(col, a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  let tries = 0, sprays = 0;
  while (sprays < (o.sprays || 26) && tries++ < 20000) {
    const x = R() * w, y = R() * h, i = (y | 0) * w + (x | 0), b = B[i];
    if (!(b > .05 && b < .3 && A[i] < .5)) continue;
    sprays++;
    const ang = R() * TAU, n = 6 + (R() * 22 | 0), spread = 10 + R() * 50, big = .8 + R() * 2.6;
    const col = R() < .78 ? C.goldHi : C.paper;
    for (let k = 0; k < n; k++) {
      const d = Math.abs(R() + R() - 1) * spread * 1.6, a2 = ang + (R() - .5) * 1.1, r = Math.max(.35, big * Math.pow(R(), 2.6) * (1 - d / (spread * 2)));
      const px = x + Math.cos(a2) * d, py = y + Math.sin(a2) * d;
      drop(px, py, r, col, .45 + R() * .5);
      if (r > 1.6 && R() < .5) { c.strokeStyle = css(col, .5); c.lineWidth = r * .7; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a2) * r * 3, py + Math.sin(a2) * r * 3); c.stroke(); }
    }
  }
  for (let k = 0; k < (o.inside || 70); k++) { // dark flicks on the wash
    const x = R() * w, y = R() * h, i = (y | 0) * w + (x | 0);
    if (A[i] < .9) continue;
    const r = .5 + Math.pow(R(), 3) * 3.2; drop(x, y, r, [10, 9, 8], .35 + R() * .4);
  }
}

// watercolour blotches: a low-res noise field drawn as dark ink
function washTexture(w, h, seed, a = .32) {
  const sc = 4, tw = Math.ceil(w / sc), th = Math.ceil(h / sc), t = mkc(tw, th), g = t.getContext('2d'), id = g.createImageData(tw, th), N = makeNoise(seed);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const n = N.fbm(x / 22, y / 22, 4), m = N(x / 3 + 50, y / 3) * .25, k = c01((n - .48) * 2.6) + m * .3, j = (y * tw + x) * 4;
    id.data[j] = 14; id.data[j + 1] = 10; id.data[j + 2] = 8; id.data[j + 3] = k * a * 255;
  }
  g.putImageData(id, 0, 0); return t;
}
function grainTile(seed) {
  const t = mkc(192, 192), g = t.getContext('2d'), id = g.createImageData(192, 192), R = rng(seed);
  for (let i = 0; i < 192 * 192; i++) { const v = R() * 255; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 22; }
  g.putImageData(id, 0, 0); return t;
}

// A dry brush: bristles along a Catmull-Rom path through pts, breaking up at its flanks and toward its end.
function crPt(P, u) {
  const n = P.length - 1, i = Math.max(0, Math.min(n - 1, Math.floor(u))), f = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
  const k = (p0, p1, p2, p3) => .5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f);
  return [k(a[0], b[0], c[0], d[0]), k(a[1], b[1], c[1], d[1])];
}
function brush(c, pts, wd, rgb, a, seed, o = {}) {
  const R = rng(seed), N = makeNoise(seed), steps = o.steps || 90, n = o.n || Math.min(70, Math.max(12, Math.round(wd / 2.6))), P = [];
  for (let i = 0; i <= steps; i++) P.push(crPt(pts, i / steps * (pts.length - 1)));
  const nrm = P.map((p, i) => { const q = P[Math.min(steps, i + 1)], r = P[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (o.body) { // a wet body down the middle of a broad stroke, so only its flanks show bristles
    const half = (i, sd) => { const u = i / steps, press = .3 + .7 * Math.sin(Math.PI * Math.min(1, .04 + u * .98)); return [P[i][0] + nrm[i][0] * sd * .3 * wd * press, P[i][1] + nrm[i][1] * sd * .3 * wd * press]; };
    c.beginPath(); for (let i = 0; i <= steps * .8; i++) c.lineTo(...half(i, -1)); for (let i = Math.floor(steps * .8); i >= 0; i--) c.lineTo(...half(i, 1)); c.closePath();
    c.fillStyle = css(rgb, a * o.body); c.fill();
  }
  for (let j = 0; j < n; j++) {
    const off = j / (n - 1) - .5 + (R() - .5) / n, lw = wd / n * (1.4 + R() * 1.8), dry = o.dry ?? .7, lift = R() * .22;
    c.beginPath(); let on = false;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, press = o.taper === false ? 1 : .3 + .7 * Math.sin(Math.PI * Math.min(1, .04 + u * .98));
      const px = P[i][0] + nrm[i][0] * off * wd * press, py = P[i][1] + nrm[i][1] * off * wd * press;
      const inkv = N(j * 2.7 + 5, u * (o.gaps || 7)) + .55 - u * dry * .7 - Math.abs(off) * dry * .8 - lift;
      if (inkv > .5) { if (on) c.lineTo(px, py); else c.moveTo(px, py); on = true; } else on = false;
    }
    c.strokeStyle = css(rgb, a * (.45 + .55 * R()) * (1 - Math.abs(off) * .6)); c.lineWidth = lw; c.stroke();
  }
}

// ---------- painted silhouettes ----------
function vgrad(c, x, y, w, h, stops) { const g = c.createLinearGradient(0, y, 0, y + h); stops.forEach(([k, col]) => g.addColorStop(k, typeof col === 'string' ? col : css(col))); c.fillStyle = g; c.fillRect(x, y, w, h); }
function stars(c, x, y, w, h, n, R, a = 1) { for (let i = 0; i < n; i++) { const m = R(), s = .5 + m * m * 1.8; c.fillStyle = css([243, 234, 210], a * (.18 + .75 * m)); c.fillRect(x + R() * w, y + R() * h, s, s); } }
function clouds(c, x, y, w, h, R, rgb, n, a) { for (let i = 0; i < n; i++) { const r = (.12 + R() * .3) * w; glow(c, x + R() * w, y + R() * h, r, rgb, a * (.3 + R() * .7), r * (.18 + R() * .2)); } }
function ridge(c, x0, x1, y, amp, rgb, R, rough = .7) {
  c.fillStyle = css(rgb); c.beginPath(); c.moveTo(x0, y + amp * 3); let v = 0;
  const n = 40; for (let i = 0; i <= n; i++) { v = v * rough + (R() - .5) * amp; c.lineTo(x0 + (x1 - x0) * i / n, y - Math.abs(v) - amp * .4 * Math.sin(i * .45)); }
  c.lineTo(x1, y + amp * 3); c.closePath(); c.fill();
}
function palm(c, x, y, h, rgb, lean = 0) {
  const col = css(rgb); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
  c.lineWidth = Math.max(1, h * .035); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + h * (.08 + lean), y - h * .5, x + h * (.04 + lean * 1.4), y - h); c.stroke();
  const tx = x + h * (.04 + lean * 1.4), ty = y - h;
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .42; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * h * .3, ty + Math.sin(a) * h * .3 - h * .06, tx + Math.cos(a) * h * .46, ty + Math.sin(a) * h * .46 + h * .14); c.quadraticCurveTo(tx + Math.cos(a) * h * .24, ty + Math.sin(a) * h * .2, tx, ty + h * .02); c.fill(); }
}
// a dove, wings beating (flap 0..1 cycle)
function dove(c, x, y, s, flap, rgb, a = 1, dir = -1) {
  const w = Math.sin(flap * TAU), up = w * .9;
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.fillStyle = css(rgb, a);
  c.beginPath(); c.ellipse(0, 0, .5, .16, -.12, 0, TAU); c.fill();
  c.beginPath(); c.arc(-.48, -.1, .13, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(.4, .02); c.lineTo(.78, -.08); c.lineTo(.8, .12); c.closePath(); c.fill();
  [[1, 1], [-1, .55]].forEach(([sd, k]) => { c.beginPath(); c.moveTo(-.18, -.05); c.quadraticCurveTo(-.05, -.75 * up * k - .1, .45, -.95 * up * k * sd - .05); c.quadraticCurveTo(.2, -.3 * up * k, .2, .02); c.closePath(); c.fill(); });
  c.restore();
}
function ease(k) { return k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; }



// A vignette: painted once into its own canvas, its edge feathered by the ink-wash routine so neighbours bleed together.
function vignette(x0, y0, w, h, dpr, paint, seed, o = {}) {
  const m = Math.ceil(o.m || 12), cnv = mkc((w + m * 2) * dpr, (h + m * 2) * dpr), g = cnv.getContext('2d');
  g.scale(dpr, dpr); g.translate(m - x0, m - y0); paint(g, x0, y0, w, h, rng(seed * 31 + 7));
  const fe = mkc(w + m * 2, h + m * 2), fg = fe.getContext('2d'); fg.fillStyle = '#fff'; fg.beginPath();
  if (o.round) fg.ellipse(m + w / 2, m + h / 2, Math.max(1, w / 2 - m * .3), Math.max(1, h / 2 - m * .3), 0, 0, TAU);
  else for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, cs = Math.cos(a), sn = Math.sin(a), e = o.sq || .45; fg.lineTo(m + w / 2 + Math.sign(cs) * Math.abs(cs) ** e * (w / 2 - m * .4), m + h / 2 + Math.sign(sn) * Math.abs(sn) ** e * (h / 2 - m * .4)); }
  fg.fill();
  const fi = inkify(fe, { seed: 40 + seed, spread: m * .8, reach: 1.5, rough: .8, streakL: 26, angle: .4 });
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(fi.mask, 0, 0, cnv.width, cnv.height);
  return { cnv, x0, y0, w, h, m, live: o.live, drift: o.drift ?? 1, ph: seed * 1.7, mask: fi.mask };
}
// draw vignettes with a slow drift each (lg already scaled to CSS px)
function drawVignettes(lg, V, t) {
  V.forEach((v) => {
    const dx = Math.sin(t * .31 + v.ph) * 3.2 * v.drift, dy = Math.cos(t * .23 + v.ph * 1.3) * 2.2 * v.drift;
    lg.drawImage(v.cnv, v.x0 - v.m + dx, v.y0 - v.m + dy, v.w + v.m * 2, v.h + v.m * 2);
    if (v.live) { lg.save(); lg.beginPath(); lg.rect(v.x0 - v.m * .3 + dx, v.y0 - v.m * .3 + dy, v.w + v.m * .6, v.h + v.m * .6); lg.clip(); lg.translate(dx, dy); v.live(lg, t); lg.restore(); }
  });
}
// film grain and a soft vignette over the whole canvas (device px)
function finish(ctx, cv, grain, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const pat = ctx.createPattern(grain, 'repeat'), gx = (hash(Math.floor(t * 12)) * 192) | 0;
  ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = pat; ctx.translate(-gx, -gx * .7); ctx.fillRect(gx, gx * .7, cv.width, cv.height); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const vg = ctx.createRadialGradient(cv.width / 2, cv.height * .48, Math.min(cv.width, cv.height) * .35, cv.width / 2, cv.height * .5, Math.hypot(cv.width, cv.height) * .62);
  vg.addColorStop(0, 'rgba(3,8,10,0)'); vg.addColorStop(1, 'rgba(2,5,7,.7)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cv.width, cv.height);
}
// start once the fonts are in; loop seamlessly on time; reduced motion gets one still frame
function boot(fonts, build, frame, still = 7.3) {
  const start = async () => {
    await Promise.all(fonts.map(([f, txt]) => document.fonts.load(f, txt))).catch(() => {});
    // a hidden (display:none) iframe has a 0×0 viewport: wait until it is shown before painting
    if (!innerWidth || !innerHeight) await new Promise((r) => { const f = () => { if (innerWidth && innerHeight) { removeEventListener('resize', f); r(); } }; addEventListener('resize', f); });
    build();
    let n = 0, t0 = 0;
    const loop = (ms) => { frame(ms / 1000); if (!t0) t0 = ms; n++; if (ms - t0 > 1000) { window.__fps = Math.round(n * 1000 / (ms - t0)); n = 0; t0 = ms; } requestAnimationFrame(loop); };
    if (REDUCED) frame(still); else requestAnimationFrame(loop);
    window.__ready = true;
    let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { if (!innerWidth || !innerHeight) return; build(); if (REDUCED) frame(still); }, 180); });
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
}
function mabit(g, x, y, w, h, u, R) {
  vgrad(g, x, y, w, h, [[0, [8, 12, 30]], [.8, [30, 30, 56]], [1, [20, 18, 26]]]); stars(g, x + w * .5, y, w * .5, h * .5, 30, R, .9);
  // the house: a lit room on the left, its door on the right, the street beyond
  const rx = x + w * .04, rw = w * .5, ry = y + h * .16, rh = h * .74;
  g.fillStyle = '#2a2018'; g.fillRect(rx - 4 * u, ry - 4 * u, rw + 8 * u, rh + 8 * u);
  vgrad(g, rx, ry, rw, rh, [[0, [120, 74, 40]], [.6, [200, 130, 70]], [1, [90, 56, 32]]]);
  glow(g, rx + rw * .45, ry + rh * .62, rw * .6, [255, 200, 120], .45, rh * .5);
  g.fillStyle = '#3a2a1c'; g.fillRect(rx + rw * .12, ry + rh * .72, rw * .66, rh * .1); g.fillRect(rx + rw * .14, ry + rh * .82, 3 * u, rh * .18); g.fillRect(rx + rw * .74, ry + rh * .82, 3 * u, rh * .18); // the bed
  // the green cloak on the bed, hanging over its edge: Ali lies under it (drawn live)
  g.fillStyle = '#2e7558'; g.fillRect(rx + rw * .13, ry + rh * .695, rw * .64, rh * .03);
  g.beginPath(); g.moveTo(rx + rw * .13, ry + rh * .72); g.lineTo(rx + rw * .77, ry + rh * .72); g.lineTo(rx + rw * .77, ry + rh * .8);
  for (let k = 8; k >= 0; k--) g.lineTo(rx + rw * (.13 + .64 * k / 8), ry + rh * (.8 + .015 * Math.sin(k * 2.1))); g.closePath(); g.fill();
  g.fillStyle = 'rgba(121,201,162,.4)'; g.fillRect(rx + rw * .13, ry + rh * .695, rw * .64, Math.max(1, rh * .008));
  g.strokeStyle = 'rgba(20,50,38,.6)'; g.lineWidth = 1; g.beginPath(); for (let k = 1; k < 6; k++) { const fx = rx + rw * (.13 + .64 * k / 6); g.moveTo(fx, ry + rh * .725); g.lineTo(fx + 1, ry + rh * .795); } g.stroke();
  g.fillStyle = '#16100c'; g.fillRect(rx + rw, ry - 4 * u, 6 * u, rh + 8 * u); g.fillStyle = '#0c0908'; g.fillRect(rx + rw + 6 * u, y + h * .3, w * .06, h * .6); // the door
  // the street: men with drawn swords, waiting for the dawn
  vgrad(g, x + w * .6, y + h * .88, w * .4, h * .12, [[0, [30, 26, 30]], [1, [14, 12, 14]]]);
  glow(g, x + w * .8, y + h * .55, w * .26, [120, 140, 190], .4, h * .5);
  for (let i = 0; i < 5; i++) man(g, x + w * (.64 + i * .078), y + h * .9 + (i % 2) * 2 * u, h * (.62 + .08 * hash(i)), 'rgb(10,9,10)', R, i);
}
function mabitLive(g, x, y, w, h, u, t) {
  const rx = x + w * .04, rw = w * .5, ry = y + h * .16, rh = h * .74;
  // Ali asleep in the Prophet's bed, under his green cloak: the lie pose, the cloak in the Prophet's colours
  const P = Holy.PAL.ali, own = P.cloak; P.cloak = Holy.PAL.prophet.cloak;
  try { holy(g, { who: 'ali', pose: 'lie', x: rx + rw * .45, y: ry + rh * .72, h: rw * .66, t, amb: .6 }, .7); } finally { P.cloak = own; }
  // blades catching the moon
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const k = .5 + .5 * Math.sin(t * 1.6 + i * 1.9); const sx = x + w * (.64 + i * .078) + h * .14, sy = y + h * .9 - h * (.62 + .08 * hash(i)) * .78; glow(g, sx, sy, 6 * u * k, [220, 230, 255], .7 * k); }
  g.restore();
}
// a faceless standing man, robed, a drawn sword held up
function man(g, x, y, h, col, R, i = 0) {
  g.fillStyle = col; g.beginPath();
  g.moveTo(x - h * .16, y); g.lineTo(x - h * .1, y - h * .7); g.quadraticCurveTo(x, y - h * .78, x + h * .1, y - h * .7); g.lineTo(x + h * .17, y); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(x, y - h * .83, h * .075, h * .085, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(x + h * .06, y - h * .66); g.lineTo(x + h * .16, y - h * .5); g.lineTo(x + h * .13, y - h * .47); g.lineTo(x + h * .04, y - h * .58); g.fill();
  g.strokeStyle = 'rgba(190,196,210,.85)'; g.lineWidth = Math.max(1, h * .025); g.beginPath(); g.moveTo(x + h * .15, y - h * .49); g.quadraticCurveTo(x + h * .2, y - h * .7, x + h * .14, y - h * .92); g.stroke();
}

// ---------- Mohammad's Life: shared painters ----------
// The Kaaba as the site's scenes draw it: the black cube, its belt of gold, its door.
function kaabaPlain(g, cx, gy, s) {
  const fw = s * .95, sw = s * .4, sk = s * .1, x0 = cx - fw / 2, x1 = cx + fw / 2;
  g.fillStyle = '#0b0c0a'; g.fillRect(x0, gy - s, fw, s);
  g.fillStyle = '#211f18'; g.beginPath(); g.moveTo(x1, gy); g.lineTo(x1 + sw, gy - sk * .5); g.lineTo(x1 + sw, gy - s - sk); g.lineTo(x1, gy - s); g.closePath(); g.fill();
  const by = gy - s * .74, bh = s * .1, gold = g.createLinearGradient(x0, 0, x1 + sw, 0);
  gold.addColorStop(0, '#6e4f15'); gold.addColorStop(.4, '#e2b850'); gold.addColorStop(.7, '#f7df8e'); gold.addColorStop(1, '#8a6420');
  g.fillStyle = gold; g.fillRect(x0, by, fw, bh);
  g.beginPath(); g.moveTo(x1, by); g.lineTo(x1 + sw, by - sk * .74); g.lineTo(x1 + sw, by - sk * .74 + bh); g.lineTo(x1, by + bh); g.closePath(); g.fill();
  g.fillRect(cx + fw * .1, gy - s * .6, fw * .2, s * .42);
  g.strokeStyle = 'rgba(255,214,150,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, gy - s); g.lineTo(x1, gy - s); g.lineTo(x1 + sw, gy - s - sk); g.stroke();
}
// flat-roofed houses along a ground line, some with a lit window
function houses(g, x, y, w, n, R, U, lit = .7) {
  for (let i = 0; i < n; i++) {
    const hw = (16 + R() * 24) * U, hh = (9 + R() * 17) * U, hx = x + R() * (w - hw), k = R();
    g.fillStyle = css(mixc([20, 28, 28], [84, 78, 58], k)); g.fillRect(hx, y - hh, hw, hh);
    if (R() < lit) { g.fillStyle = 'rgba(255,205,130,.9)'; g.fillRect(hx + hw * (.2 + R() * .5), y - hh * (.45 + R() * .3), 2.4 * U, 3.2 * U); }
  }
}
// a dromedary, side on: (x, y) the ground under the body, s the body length, dir -1 faces left, ph the walk
function camel(g, x, y, s, col, dir = -1, ph = 0) {
  g.save(); g.translate(x, y); g.scale(dir * s, s); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
  g.lineWidth = .055;
  [[-.3, 0], [-.22, 1.6], [.24, 3.1], [.32, 4.4]].forEach(([lx, p]) => { const sw = Math.sin(ph + p) * .09; g.beginPath(); g.moveTo(lx, -.52); g.quadraticCurveTo(lx + sw * .4, -.26, lx + sw, 0); g.stroke(); });
  g.beginPath(); g.ellipse(0, -.62, .42, .17, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-.24, -.72); g.quadraticCurveTo(-.02, -1.1, .2, -.72); g.closePath(); g.fill();
  const nod = Math.sin(ph) * .015;
  g.beginPath(); g.moveTo(.3, -.7); g.quadraticCurveTo(.52, -.72, .6, -1.05 + nod); g.lineTo(.78, -1.12 + nod); g.quadraticCurveTo(.86, -1.03 + nod, .77, -.98 + nod); g.lineTo(.69, -.97 + nod); g.quadraticCurveTo(.62, -.6, .38, -.5); g.closePath(); g.fill();
  g.lineWidth = .025; g.beginPath(); g.moveTo(-.42, -.66); g.quadraticCurveTo(-.5, -.5, -.47, -.36); g.stroke();
  g.restore();
}
// a faceless man standing, no weapon; a seated one is the same cloak, lower
function person(g, x, y, h, col, seated) {
  const k = seated ? .58 : 1; g.fillStyle = col; g.beginPath();
  g.moveTo(x - h * .17 * (seated ? 1.3 : 1), y); g.lineTo(x - h * .1, y - h * .7 * k); g.quadraticCurveTo(x, y - h * .78 * k, x + h * .1, y - h * .7 * k); g.lineTo(x + h * .17 * (seated ? 1.3 : 1), y); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(x, y - h * (.83 * k + (seated ? .03 : 0)), h * .075, h * .085, 0, 0, TAU); g.fill();
}
function crescent(g, x, y, r, col) {
  g.save(); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, .25 * Math.PI, 1.75 * Math.PI); g.arc(x + r * .38, y, r * .78, 1.62 * Math.PI, .38 * Math.PI, true); g.closePath(); g.fill();
  g.fillRect(x - r * .08, y + r, r * .16, r * 1.3); g.restore();
}
// a column of light, wide at the foot: nine nested trapezoids, so it has feathered edges and a bright core
function beam(g, x, y0, y1, w0, w1, a) {
  g.save(); g.globalCompositeOperation = 'lighter';
  const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(243,217,143,0)'); q.addColorStop(1, `rgba(243,217,143,${a})`); g.fillStyle = q;
  for (let i = 0; i < 9; i++) { const k = 1 - i / 9; g.globalAlpha = .2; g.beginPath(); g.moveTo(x - w0 * k, y0); g.lineTo(x + w0 * k, y0); g.lineTo(x + w1 * k, y1); g.lineTo(x - w1 * k, y1); g.closePath(); g.fill(); }
  g.restore();
}
// gold dust rising through a box, each mote on its own slow loop
function motes(g, x, y, w, h, n, t, seed, a = 1) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const u = (hash(i, seed) + t * .02 * (.4 + hash(i, seed + 1))) % 1, px = x + hash(i, seed + 2) * w + Math.sin(t * .6 + i) * 6, py = y + h * (1 - u), al = Math.sin(Math.PI * u) * a * (.3 + .7 * hash(i, seed + 3)); glow(g, px, py, 1.6 + 3 * hash(i, seed + 4), [243, 217, 143], al); }
  g.restore();
}
// stars that twinkle, each on its own clock (the still ones are painted into the background once)
function twinkle(g, x, y, w, h, n, t, seed) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const a = .5 + .5 * Math.sin(t * (.6 + 1.6 * hash(i, seed)) + hash(i, seed + 1) * TAU); glow(g, x + hash(i, seed + 2) * w, y + hash(i, seed + 3) * h, 1.5 + 4 * hash(i, seed + 4) * a, [240, 232, 210], .15 + .7 * a); }
  g.restore();
}

// ---------- the window engine ----------
// One hero = one shaped ink-wash window on the night of Hira, kept to the left of the screen (below the title on a
// phone) because the cover's own title block stays in the page that embeds it. A page calls heroWindow(con):
//   shape(g, B, U)                 the window's silhouette, filled white
//   paint(g, B, R, U)              the painting behind it, once
//   scenes(B, U, vig)              optional: vig(x, y, w, h, paint, live, drift, o) adds a feathered scene inside it
//   live(g, B, U, t)               optional: what moves inside the window
//   back(b, B, U, W, H)            optional: brush work behind the window, once
//   under / over(g, B, U, t, W, H) optional: what moves behind / in front of the window
// B is the art's box in CSS px {x, y, w, h, x1, y1, cx, cy, port}; U is one design unit (B.h / 680).
function heroWindow(con) {
  const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), hero = document.getElementById('hero'), ayah = document.getElementById('ayah');
  let S = null;
  function build() {
    const W = hero.clientWidth, H = hero.clientHeight, dpr = Math.min(2, devicePixelRatio || 1), port = W / H < .85;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    let B;
    // the box keeps near a square: a short phone narrows it, a narrow desktop shortens it, so nothing is drawn squashed
    if (port) { const y = H * .43, room = H - 100 - y, cap = room >= 250, h = room - (cap ? 70 : 0), w = Math.min(W * .9, h * 1.35); B = { x: (W - w) / 2, y, w, h, cap }; }
    else { const w = Math.min(W * .52, W * .86 - Math.min(576, W * .5)), h = Math.min(H * .79, w * 1.12); B = { x: W * .045, y: H * .06 + (H * .79 - h) / 2, w, h, cap: true }; }
    B.x1 = B.x + B.w; B.y1 = B.y + B.h; B.cx = B.x + B.w / 2; B.cy = B.y + B.h / 2; B.port = port;
    const U = B.h / 680, spread = Math.max(6, B.w * .024), pad = Math.ceil(spread * 3.2);
    const ox = Math.floor(B.x - pad), oy = Math.floor(B.y - pad), mw = Math.ceil(B.w + pad * 2), mh = Math.ceil(B.h + pad * 2);
    const shape = mkc(mw, mh), sg = shape.getContext('2d'); sg.translate(-ox, -oy); sg.fillStyle = '#fff'; sg.strokeStyle = '#fff'; con.shape(sg, B, U);
    const ink = inkify(shape, { seed: con.seed, spread, angle: con.angle ?? -.12, streakL: B.w * .09, reach: 1.75, rough: .6, edge: spread * .45 });
    const base = mkc(mw * dpr, mh * dpr), bg0 = base.getContext('2d'); bg0.scale(dpr, dpr); bg0.translate(-ox, -oy); con.paint(bg0, B, rng(5), U);
    const V = [], vig = (x, y, w, h, paint, live, drift = .5, o = {}) => V.push(vignette(x, y, w, h, dpr, paint, V.length + 1, { m: Math.max(5, spread * .6), live, drift, ...o }));
    con.scenes?.(B, U, vig);
    const lay = mkc(mw * dpr, mh * dpr), lg = lay.getContext('2d');
    const rimGold = tint(ink.rim, [214, 170, 92], 1);
    const spl = mkc(mw * dpr, mh * dpr), sp = spl.getContext('2d'); sp.scale(dpr, dpr); splatter(sp, ink, rng(9), { sprays: port ? 30 : 50, inside: 120 });
    const bg = mkc(W * dpr, H * dpr), b = bg.getContext('2d'); b.scale(dpr, dpr);
    vgrad(b, 0, 0, W, H, [[0, [2, 6, 10]], [.55, [6, 16, 20]], [1, [12, 26, 28]]]);
    glow(b, B.cx, B.cy, Math.max(B.w, B.h) * .8, con.bloom, .42, Math.max(B.w, B.h) * .6);
    b.globalAlpha = .6; b.drawImage(washTexture(W, H, 21, .5), 0, 0, W, H); b.globalAlpha = 1;
    stars(b, 0, 0, W, H * .82, port ? 110 : 190, rng(2), .5);
    brush(b, [[B.x - B.w * .12, B.cy + B.h * .42], [B.cx - B.w * .1, B.cy + B.h * .06], [B.cx + B.w * .3, B.cy - B.h * .26], [B.x1 + B.w * .2, B.y - B.h * .04]], B.h * .5, [14, 46, 42], .5, 3, { dry: .55, body: .5 });
    brush(b, [[B.x - B.w * .08, B.y1 + B.h * .03], [B.cx, B.y1 + B.h * .015], [B.x1 + B.w * .1, B.y1 - B.h * .01]], B.h * .05, [150, 112, 56], .45, 8, { dry: .9 });
    con.back?.(b, B, U, W, H);
    if (ayah) { ayah.hidden = !B.cap; ayah.style.cssText = `left:${B.x}px;top:${B.y1 + (port ? 12 : H * .028)}px;width:${B.w}px;--fs:${port ? Math.min(21, W * .054) : Math.min(31, B.w * .046)}px`; }
    S = { W, H, dpr, B, U, ox, oy, mw, mh, base, V, lay, lg, wash: washTexture(mw, mh, 3, .24), ink, rimGold, spl, bg, grain: grainTile(4) };
  }
  function frame(t) {
    const s = S; if (!s) return;
    const { W, H, dpr, ox, oy, mw, mh, B, U, lay, lg } = s;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(s.bg, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); con.under?.(ctx, B, U, t, W, H);
    // the painting and what moves in it, through the window
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.clearRect(0, 0, lay.width, lay.height);
    lg.drawImage(s.base, 0, 0);
    lg.setTransform(dpr, 0, 0, dpr, -ox * dpr, -oy * dpr);
    drawVignettes(lg, s.V, t); con.live?.(lg, B, U, t);
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1;
    lg.drawImage(s.wash, 0, 0, lay.width, lay.height);
    lg.globalAlpha = .75; lg.drawImage(s.ink.edge, 0, 0, lay.width, lay.height); lg.globalAlpha = 1;
    lg.globalCompositeOperation = 'destination-in'; lg.drawImage(s.ink.mask, 0, 0, lay.width, lay.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(lay, ox * dpr, oy * dpr);
    // gold pigment where the brush ran dry, breathing a little
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .4 + .06 * Math.sin(t * .7); ctx.drawImage(s.rimGold, ox * dpr, oy * dpr, mw * dpr, mh * dpr); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(s.spl, ox * dpr, oy * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); con.over?.(ctx, B, U, t, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    finish(ctx, cv, s.grain, t);
  }
  boot([], build, frame, con.still);
}
