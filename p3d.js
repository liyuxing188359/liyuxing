// Tiny star-particle 3D renderer for the decoration previews.
const C = { PINK:[243,196,251], WHITE:[255,255,255], LILAC:[195,174,214], TEAL:[127,219,218], GOLD:[214,166,78], RG:[200,140,52], ROSE:[236,150,214], CREAM:[255,240,214] };
const TAU = Math.PI * 2;
// phones: render at a lower pixel ratio and with fewer stars so it stays smooth
const LOW = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 760;
const DPR_CAP = LOW ? 1.5 : 2;
const rgbOf = c => c.s || (c.s = `rgb(${c[0]},${c[1]},${c[2]})`);
const rnd = (a, b) => a + Math.random() * (b - a);
function pick() { const r = Math.random(); return r < .6 ? C.PINK : r < .85 ? C.WHITE : r < .95 ? C.LILAC : C.TEAL; }

class Model {
  constructor() { this.pts = []; this.bodies = []; this.flame = null; }
  // n = outward normal, used to tell visible from hidden stars
  add(x, y, z, nx, ny, nz, size, col, bright) { this.pts.push({ x, y, z, nx, ny, nz, size, col, b: bright ? 1 : 0, tw: Math.random() * 7 }); }
  /* ---------- cake pieces ---------- */
  tier(r, y0, h, nSide, nTop) {
    for (let i = 0; i < nSide; i++) { const a = Math.random() * TAU; this.add(r * Math.cos(a), y0 + Math.random() * h, r * Math.sin(a), Math.cos(a), 0, Math.sin(a), rnd(.8, 2), pick()); }
    for (let i = 0; i < nTop; i++) { const a = Math.random() * TAU, rr = r * Math.sqrt(Math.random()); this.add(rr * Math.cos(a), y0 + h, rr * Math.sin(a), 0, 1, 0, rnd(.7, 1.7), pick()); }
    this.bodies.push({ type: 'cyl', r, y0, h });
  }
  ring(r, y, n, size, col, up) { for (let i = 0; i < n; i++) { const a = i / n * TAU; this.add(r * Math.cos(a), y, r * Math.sin(a), Math.cos(a), up ? .6 : 0, Math.sin(a), size, col, 1); } }
  pearls(r, y, n, size) { for (let i = 0; i < n; i++) { const a = i / n * TAU; for (let k = 0; k < 3; k++) this.add((r + .01) * Math.cos(a) + rnd(-.004, .004), y + rnd(-.006, .006), (r + .01) * Math.sin(a) + rnd(-.004, .004), Math.cos(a), .3, Math.sin(a), size * (k ? .6 : 1), k ? C.PINK : C.WHITE, 1); } }
  swags(r, yTop, n, depth, col) {
    for (let s = 0; s < n; s++) {
      const a0 = s / n * TAU, a1 = (s + 1) / n * TAU;
      for (let i = 0; i <= 34; i++) { const t = i / 34, a = a0 + (a1 - a0) * t, y = yTop - depth * Math.sin(Math.PI * t);
        this.add((r + .012) * Math.cos(a), y, (r + .012) * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1.5, col, 1); }
      // small pearl drop hanging from each join
      for (let i = 0; i < 5; i++) this.add((r + .015) * Math.cos(a0), yTop - i * .022, (r + .015) * Math.sin(a0), Math.cos(a0), 0, Math.sin(a0), i === 4 ? 2.8 : 1.4, i === 4 ? C.WHITE : C.PINK, 1);
    }
  }
  lace(r, yTop, k, depth) {      // scalloped lace edge with a dotted inner line
    for (let i = 0; i < 520; i++) { const a = i / 520 * TAU, y = yTop - depth * Math.abs(Math.sin(k * a / 2));
      this.add((r + .012) * Math.cos(a), y, (r + .012) * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1.4, C.WHITE, 1);
      if (i % 4 === 0) this.add((r + .012) * Math.cos(a), y - .035, (r + .012) * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1, C.PINK, 1); }
  }
  ruffle(r, y, rows, amp) {      // wavy frill around the cake
    for (let row = 0; row < rows; row++) for (let i = 0; i < 420; i++) { const a = i / 420 * TAU;
      const rr = r + .03 + .025 * Math.sin(a * 36 + row), yy = y + row * .028 + .02 * Math.sin(a * 36 + row * 1.3);
      this.add(rr * Math.cos(a), yy, rr * Math.sin(a), Math.cos(a), .2, Math.sin(a), 1.3, row % 2 ? C.PINK : C.WHITE, 1); }
  }
  piping(r, y0, h, n) { for (let s = 0; s < n; s++) { const a = s / n * TAU; for (let i = 0; i < 18; i++) this.add((r + .01) * Math.cos(a), y0 + .04 + i / 17 * (h - .1), (r + .01) * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1.3, C.WHITE, 1); } }
  // a shape drawn on the cylinder's side, in the plane touching it at angle a
  onSide(r, a, yc, pts2d, size, col) {
    const tx = -Math.sin(a), tz = Math.cos(a), nx = Math.cos(a), nz = Math.sin(a);
    for (const [u, v] of pts2d) this.add((r + .015) * nx + u * tx, yc + v, (r + .015) * nz + u * tz, nx, 0, nz, size, col, 1);
  }
  flower(r, a, yc, s, petal, center) {
    const p = []; for (let k = 0; k < 5; k++) { const pa = k / 5 * TAU; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; p.push([Math.cos(pa) * s + Math.cos(q) * s * .55, Math.sin(pa) * s + Math.sin(q) * s * .55]); } }
    this.onSide(r, a, yc, p, 1.4, petal); this.onSide(r, a, yc, [[0, 0], [.006, .004], [-.005, .003]], 2.4, center);
  }
  topFlower(x, z, y, s, petal, center) {
    for (let k = 0; k < 5; k++) { const pa = k / 5 * TAU; for (let i = 0; i < 9; i++) { const q = i / 9 * TAU;
      this.add(x + Math.cos(pa) * s + Math.cos(q) * s * .55, y + .01, z + Math.sin(pa) * s + Math.sin(q) * s * .55, 0, 1, 0, 1.4, petal, 1); } }
    this.add(x, y + .015, z, 0, 1, 0, 2.6, center, 1);
  }
  star2d(s) { const p = []; for (let k = 0; k < 10; k++) { const a0 = -Math.PI / 2 + k * Math.PI / 5, a1 = -Math.PI / 2 + (k + 1) * Math.PI / 5;
    const r0 = k % 2 ? s * .45 : s, r1 = k % 2 ? s : s * .45;
    for (let i = 0; i < 5; i++) { const t = i / 5; p.push([(Math.cos(a0) * r0) * (1 - t) + Math.cos(a1) * r1 * t, -((Math.sin(a0) * r0) * (1 - t) + Math.sin(a1) * r1 * t)]); } } return p; }
  heart2d(s) { const p = []; for (let i = 0; i < 40; i++) { const t = i / 40 * TAU; p.push([s * .06 * 16 * Math.sin(t) ** 3, s * .06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); } return p; }
  candle(y0, h) {
    for (let k = 0; k < 200; k++) { const a = Math.random() * TAU, t = Math.random(); this.add(.045 * Math.cos(a), y0 + t * h, .045 * Math.sin(a), Math.cos(a), 0, Math.sin(a), 1.2, ((t * h + a * .0764) % .12) < .06 ? C.PINK : C.WHITE, 1); }
    this.flame = [0, y0 + h + .06, 0];
  }
  /* ---------- box pieces ---------- */
  boxFaces(b, y0, y1, n, glitter, topToo) {
    const faces = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
    for (const [nx, , nz] of faces) for (let i = 0; i < n; i++) {
      const u = rnd(-b, b), y = rnd(y0, y1), x = nx ? nx * b : u, z = nz ? nz * b : u;
      const g = Math.random() < glitter; this.add(x, y, z, nx, 0, nz, g ? rnd(1.2, 2.4) : rnd(.8, 1.8), g ? C.GOLD : (Math.random() < .75 ? C.PINK : C.WHITE), g);
    }
    for (let i = 0; i < n * .7; i++) { const g = Math.random() < glitter; this.add(rnd(-b, b), y0, rnd(-b, b), 0, -1, 0, g ? rnd(1.2, 2.4) : rnd(.8, 1.7), g ? C.GOLD : (Math.random() < .75 ? C.PINK : C.WHITE), g); }
    if (topToo) for (let i = 0; i < n; i++) { const g = Math.random() < glitter; this.add(rnd(-b, b), y1, rnd(-b, b), 0, 1, 0, g ? rnd(1.2, 2.4) : rnd(.8, 1.7), g ? C.GOLD : (Math.random() < .75 ? C.PINK : C.WHITE), g); }
    // bright edges
    for (let i = 0; i < 60; i++) { const u = -b + 2 * b * i / 59;
      for (const [x, z, nx, nz] of [[u, b, 0, 1], [u, -b, 0, -1], [b, u, 1, 0], [-b, u, -1, 0]]) { this.add(x, y1, z, nx, .5, nz, 1.6, C.WHITE, 1); this.add(x, y0, z, nx, 0, nz, 1.4, C.PINK, 1); } }
    for (const [x, z] of [[b, b], [b, -b], [-b, b], [-b, -b]]) for (let i = 0; i < 30; i++) this.add(x, y0 + (y1 - y0) * i / 29, z, Math.sign(x), 0, Math.sign(z), 1.4, C.WHITE, 1);
    this.bodies.push({ type: 'box', b, y0, y1 });
  }
  ribbon(b, y0, y1, lidB, lidY1, w) {
    for (const [ax, sgn] of [['x', 1], ['x', -1], ['z', 1], ['z', -1]]) for (let i = 0; i < 170; i++) {
      const u = rnd(-w, w), y = rnd(y0, y1), bb = y > lidY1 - (lidY1 - y1) - .001 && y >= y1 ? lidB : b;
      if (ax === 'x') this.add(sgn * (b + .012), y, u, sgn, 0, 0, 1.3, C.RG, 1); else this.add(u, y, sgn * (b + .012), 0, 0, sgn, 1.3, C.RG, 1);
    }
    for (const sgn of [1, -1]) for (let i = 0; i < 100; i++) { const u = rnd(-w, w); this.add(sgn * (lidB + .012), rnd(y1, lidY1), u, sgn, 0, 0, 1.6, C.RG, 1); this.add(u, rnd(y1, lidY1), sgn * (lidB + .012), 0, 0, sgn, 1.6, C.RG, 1); }
    for (let i = 0; i < 260; i++) { const u = rnd(-lidB, lidB), v = rnd(-w, w); this.add(u, lidY1 + .005, v, 0, 1, 0, 1.3, C.RG, 1); this.add(v, lidY1 + .005, u, 0, 1, 0, 1.3, C.RG, 1); }
  }
  bow(y, s) {
    for (const side of [1, -1]) for (let i = 0; i < 170; i++) {      // two loops leaning outwards
      const t = i / 260 * TAU, lx = side * (s * .55 + s * .5 * Math.cos(t)), ly = s * .35 * Math.sin(t) * .9 + s * .3 * (1 + Math.cos(t)) * .5;
      const th = rnd(-.03, .03);
      this.add(lx * .72 + th, y + Math.abs(ly) + .02, lx * .72 - th, 0, 1, 0, 1.7, i % 3 ? C.RG : C.CREAM, 1);
    }
    for (let i = 0; i < 40; i++) this.add(rnd(-.04, .04), y + rnd(.02, .08), rnd(-.04, .04), 0, 1, 0, 2.2, C.CREAM, 1);
    for (const side of [1, -1]) for (let i = 0; i < 50; i++) { const t = i / 50; this.add(side * (.05 + t * s * .5), y + .01, side * -(t * s * .6), 0, 1, 0, 1.5, C.RG, 1); }
  }
  curlFeet(b, y0) {               // little gold feet at each corner, curling up and out
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let i = 0; i < 90; i++) {
      const t = i / 89, a = t * 4.2, rr = .11 * (1 - t * .75);
      const out = .02 + rr * Math.sin(a), y = y0 - .02 - .1 * Math.sin(t * Math.PI) * .9 + rr * (1 - Math.cos(a)) * .5 - .03;
      const x = sx * (b - .05 + out), z = sz * (b - .05 + out);
      this.add(x + rnd(-.008, .008), y, z + rnd(-.008, .008), sx, 0, sz, 1.6, i % 4 ? C.GOLD : C.CREAM, 1);
    }
  }
  flaredBase(b, y0) {             // a thin plinth whose edges sweep up at the corners
    for (let i = 0; i < 1500; i++) { const u = rnd(-1, 1), v = rnd(-1, 1), m = Math.max(Math.abs(u), Math.abs(v)); if (m < .78) continue;
      const lift = Math.pow(Math.abs(u * v), 2) * .14 + (m - .78) * .08, bb = b + .14;
      this.add(u * bb, y0 - .05 + lift, v * bb, u, .5, v, 1.4, Math.random() < .3 ? C.GOLD : C.PINK, Math.random() < .3); }
    for (let i = 0; i < 260; i++) { const t = i / 260 * 4, side = Math.floor(t), f = t - side, bb = b + .14;
      const [u, v] = [[f * 2 - 1, 1], [1, 1 - f * 2], [1 - f * 2, -1], [-1, f * 2 - 1]][side];
      this.add(u * bb, y0 - .05 + Math.pow(Math.abs(u * v), 2) * .14 + .02, v * bb, u, .5, v, 1.8, C.GOLD, 1); }
  }
}

function runScene(canvas, model, opt = {}) {
  const ctx = canvas.getContext('2d'), pitch = opt.pitch ?? .6, tz = opt.tilt || 0, cT = Math.cos(tz), sT = Math.sin(tz), cosP = Math.cos(pitch), sinP = Math.sin(pitch), D = 4.2;
  const bcv = document.createElement('canvas'), bctx = bcv.getContext('2d'), BL = 8;
  let W, H, S, CX, CY, rot = opt.rot0 || 0;
  function size() { const d = Math.min(devicePixelRatio || 1, DPR_CAP); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); S = Math.min(W, H) * (opt.scale || .36); CX = W / 2; CY = H * (opt.cy || .56);
    bcv.width = Math.ceil(W / BL); bcv.height = Math.ceil(H / BL); }
  size(); addEventListener('resize', size);
  const proj = (x, y, z, ca, sa) => { const xr = x * ca + z * sa, z1 = -x * sa + z * ca, x1 = xr * cT - y * sT, yt = xr * sT + y * cT, y2 = yt * cosP + z1 * sinP, z2 = -yt * sinP + z1 * cosP, k = D / Math.max(1.2, D + z2);
    return { sx: CX + x1 * S * k, sy: CY - y2 * S * k, k, z: z2 }; };
  const dot = (x, y, r, c, a) => { if (!(r > 0) || !(a > 0)) return; ctx.globalAlpha = a; ctx.fillStyle = rgbOf(c); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  function bodies(ca, sa) {
    bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, bcv.width, bcv.height); bctx.setTransform(1 / BL, 0, 0, 1 / BL, 0, 0);
    for (const b of model.bodies) {
      const poly = []; let top = [];
      if (b.type === 'cyl') { const M = 40, T = [], B = [];
        for (let i = 0; i < M; i++) { const a = i / M * TAU; T.push(proj(b.r * Math.cos(a), b.y0 + b.h, b.r * Math.sin(a), ca, sa)); B.push(proj(b.r * Math.cos(a), b.y0, b.r * Math.sin(a), ca, sa)); }
        for (let i = 0; i < M; i++) { const j = (i + 1) % M; poly.push([T[i], T[j], B[j], B[i]]); } top = T;
      } else { const L = b.lid ? model.lift || 0 : 0, c = (x, y, z) => proj(x, y + L, z, ca, sa), q = b.b;
        const T = [c(q, b.y1, q), c(q, b.y1, -q), c(-q, b.y1, -q), c(-q, b.y1, q)], B = [c(q, b.y0, q), c(q, b.y0, -q), c(-q, b.y0, -q), c(-q, b.y0, q)];
        for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; poly.push([T[i], T[j], B[j], B[i]]); } poly.push(B); top = T; }
      bctx.fillStyle = b.type === 'box' ? 'rgba(214,120,196,.88)' : 'rgba(160,100,180,.6)'; 
      for (const p of poly) { bctx.beginPath(); p.forEach((v, i) => i ? bctx.lineTo(v.sx, v.sy) : bctx.moveTo(v.sx, v.sy)); bctx.closePath(); bctx.fill(); }
      bctx.fillStyle = b.type === 'box' ? 'rgba(246,176,228,.88)' : 'rgba(225,175,236,.6)'; bctx.beginPath(); top.forEach((v, i) => i ? bctx.lineTo(v.sx, v.sy) : bctx.moveTo(v.sx, v.sy)); bctx.closePath(); bctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(bcv, 0, 0, W, H);
  }
  function frame(t) {
    if (model.stopped) return;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H);
    rot += .0045; const ca = Math.cos(rot), sa = Math.sin(rot);
    ctx.globalCompositeOperation = 'lighter'; glow(CX, CY - S * .1, S * 1.3, '243,196,251', .14);
    const front = [];
    for (const p of model.pts) {
      const q = proj(p.x, p.y + (p.lid ? model.lift || 0 : 0), p.z, ca, sa);
      const nxr = p.nx * ca + p.nz * sa, nz1 = -p.nx * sa + p.nz * ca, nyt = nxr * sT + p.ny * cT, nz2 = -nyt * sinP + nz1 * cosP;    // facing the viewer?
      const tw = .55 + .45 * Math.sin(t * .004 + p.tw);
      if (nz2 < .05) front.push([p, q, tw]); else dot(q.sx, q.sy, p.size * 1.3 * q.k, p.col, .1 * tw);
    }
    bodies(ca, sa);
    ctx.globalCompositeOperation = 'lighter';
    for (const [p, q, tw] of front) dot(q.sx, q.sy, p.size * 1.3 * q.k, p.col, (p.b ? 1 : (opt.baseA || .85)) * tw);
    if (model.flame) { const q = proj(...model.flame, ca, sa), fl = 1 + .15 * Math.sin(t * .02);
      glow(q.sx, q.sy, S * .34 * q.k * fl, '255,214,170', .45); glow(q.sx, q.sy, S * .14 * q.k * fl, '255,240,210', .9);
      ctx.globalAlpha = .95; ctx.fillStyle = '#fff8e8'; const h = S * .12 * q.k * fl, w = h * .32;
      ctx.beginPath(); ctx.moveTo(q.sx, q.sy + h * .45); ctx.bezierCurveTo(q.sx - w, q.sy + h * .1, q.sx - w * .6, q.sy - h * .35, q.sx, q.sy - h * .6);
      ctx.bezierCurveTo(q.sx + w * .6, q.sy - h * .35, q.sx + w, q.sy + h * .1, q.sx, q.sy + h * .45); ctx.fill(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- the variants ---------- */
const T1 = [1.0, -0.62, 0.55], T2 = [0.66, -0.07, 0.42];
function baseCake(m, dens = 1) { m.tier(...T1, 2400 * dens, 1100 * dens); m.tier(...T2, 1400 * dens, 600 * dens); m.ring(1.22, -0.66, 160, 1.3, C.LILAC); m.candle(.35, .48); }
const VARIANTS = {
  lace() { const m = new Model(); baseCake(m);
    m.pearls(1.0, -.07, 90, 2.6); m.pearls(1.0, -.61, 96, 2.8); m.pearls(.66, .35, 64, 2.4); m.pearls(.66, -.06, 64, 2.2);
    m.swags(1.0, -.13, 12, .16, C.WHITE); m.lace(.66, .3, 16, .08);
    m.pearls(.4, .36, 36, 1.8); return m; },
  flowers() { const m = new Model(); baseCake(m);
    m.ruffle(1.0, -.62, 3, .02); m.ruffle(.66, -.07, 2, .02); m.ring(1.0, -.07, 200, 1.6, C.WHITE, 1); m.ring(.66, .35, 150, 1.6, C.WHITE, 1);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; m.topFlower(.82 * Math.cos(a), .82 * Math.sin(a), -.07, .045, i % 2 ? C.ROSE : C.PINK, C.GOLD); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3; m.topFlower(.5 * Math.cos(a), .5 * Math.sin(a), .35, .038, i % 2 ? C.PINK : C.LILAC, C.CREAM); }
    for (let i = 0; i < 7; i++) m.flower(1.0, .4 + i * .32, -.25 - (i % 2) * .12, .05, i % 2 ? C.ROSE : C.PINK, C.GOLD);
    for (let i = 0; i < 6; i++) m.flower(.66, 1.2 + i * .5, .15, .042, i % 2 ? C.PINK : C.ROSE, C.CREAM); return m; },
  hearts() { const m = new Model(); baseCake(m);
    m.piping(1.0, -.62, .55, 28); m.pearls(1.0, -.07, 90, 2.4); m.pearls(1.0, -.61, 90, 2.4); m.pearls(.66, .35, 60, 2.2);
    for (let i = 0; i < 12; i++) m.onSide(1.0, i / 12 * TAU + .13, -.34, m.star2d(.06), 1.5, i % 2 ? C.GOLD : C.WHITE);
    for (let i = 0; i < 8; i++) m.onSide(.66, i / 8 * TAU, .14, m.heart2d(.09), 1.5, C.ROSE);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const h = m.heart2d(.07);
      for (const [u, v] of h) m.add(.62 * Math.cos(a) - u * Math.sin(a), .35 + .07 + v, .62 * Math.sin(a) + u * Math.cos(a), Math.cos(a), .3, Math.sin(a), 1.4, C.PINK, 1); }
    return m; },
  boxClosed() { const m = new Model(); const b = .6;
    m.boxFaces(b, -.5, .25, 1100, .14, false); m.boxFaces(b + .06, .25, .42, 600, .18, true);
    m.ribbon(b, -.5, .25, b + .06, .42, .07); m.bow(.42, .42); return m; },
  boxAjar() { const m = new Model(); const b = .6;      // lid floating a little above, light spilling out
    m.boxFaces(b, -.55, .2, 1100, .14, false); m.boxFaces(b + .06, .36, .53, 600, .18, true);
    m.ribbon(b, -.55, .2, b + .06, .53, .07); m.bow(.53, .42);
    for (let i = 0; i < 260; i++) m.add(rnd(-b, b) * .9, rnd(.2, .36), rnd(-b, b) * .9, 0, 1, 0, rnd(1, 2.2), Math.random() < .5 ? C.GOLD : C.CREAM, 1);
    for (const p of m.pts) if (p.y >= .355) p.lid = 1;          // lid can be lifted when the gift opens
    for (const b of m.bodies) if (b.y0 >= .355) b.lid = 1;
    return m; },
};
