/* The three amigos: a lawn, a hydrangea and an evergreen. Drawn blade by blade on one canvas per scene. */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = s => { let x = s; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const back = t => { t = clamp(t); const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const INK = '#13210f';

function blade(c, x, y, a, len, w, bend) {
  const cx = Math.cos(a), sy = Math.sin(a), px = -sy * w, py = cx * w;
  const mx = x + cx * len * .55, my = y + sy * len * .55;
  const tx = x + Math.cos(a + bend) * len, ty = y + Math.sin(a + bend) * len;
  c.moveTo(x - px * .25, y - py * .25); c.quadraticCurveTo(mx - px * 1.5, my - py * 1.5, tx, ty);
  c.quadraticCurveTo(mx + px * 1.5, my + py * 1.5, x + px * .25, y + py * .25);
}
function boots(c, u, gap, legs, step) {
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * gap * u, 0); c.scale(s, 1);
    const lift = Math.max(0, Math.sin(step + (s > 0 ? 0 : Math.PI))) * .03 * u; c.translate(0, -lift);
    c.fillStyle = INK; c.fillRect(-.028 * u, -legs * u - .06 * u, .056 * u, legs * u);
    c.fillStyle = '#c98a3c'; c.beginPath();
    c.moveTo(-.05 * u, -.13 * u); c.lineTo(.045 * u, -.13 * u); c.lineTo(.05 * u, -.075 * u);
    c.quadraticCurveTo(.13 * u, -.07 * u, .135 * u, -.02 * u); c.lineTo(-.055 * u, -.02 * u); c.closePath(); c.fill();
    c.fillStyle = '#f3dfb4'; c.fillRect(-.056 * u, -.142 * u, .108 * u, .026 * u);
    c.fillStyle = INK; c.beginPath(); c.roundRect(-.062 * u, -.024 * u, .204 * u, .026 * u, .008 * u); c.fill();
    c.strokeStyle = '#f3dfb4'; c.lineWidth = .009 * u; c.lineCap = 'round'; c.beginPath();
    c.moveTo(.012 * u, -.098 * u); c.lineTo(.045 * u, -.088 * u); c.moveTo(.018 * u, -.076 * u); c.lineTo(.055 * u, -.066 * u); c.stroke();
    c.restore();
  }
}
function face(c, x, y, r, gap, look, lid, joy) {
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, y, r, r * 1.12, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(ex, y, r, r * 1.12, 0, 0, 7); c.clip();
    c.fillStyle = INK; c.beginPath(); c.arc(ex + look[0] * r * .42, y + look[1] * r * .42, r * .54, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + look[0] * r * .42 - r * .18, y + look[1] * r * .42 - r * .2, r * .16, 0, 7); c.fill();
    c.restore();
    if (lid > .02) { c.save(); c.beginPath(); c.ellipse(ex, y, r * 1.05, r * 1.17, 0, 0, 7); c.clip(); c.fillStyle = face.lid; c.fillRect(ex - r * 1.2, y - r * 1.3, r * 2.4, r * 2.6 * lid); c.fillStyle = INK; c.fillRect(ex - r * 1.2, y - r * 1.3 + r * 2.6 * lid - r * .1, r * 2.4, r * .12); c.restore(); }
  }
  const my = y + r * 1.75, w = r * mix(.55, 1.15, joy), d = r * mix(-.12, .95, joy);
  c.strokeStyle = INK; c.lineWidth = r * .2; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - w, my); c.quadraticCurveTo(x, my + d * 1.5, x + w, my);
  if (joy > .45) { c.closePath(); c.fillStyle = INK; c.fill(); c.stroke(); c.save(); c.clip(); c.fillStyle = '#f2688f'; c.beginPath(); c.ellipse(x, my + d * .95, w * .6, d * .45, 0, 0, 7); c.fill(); c.restore(); }
  else c.stroke();
}

/* ---------- the lawn ---------- */
function Lawn() {
  const R = rnd(71), rows = [], W = .64, H = .78;
  for (let r = 0; r < 17; r++) {
    const v = r / 16, half = W * Math.pow(1 - Math.pow(1 - v * .97 - .03, 2.3), 1 / 2.3), n = Math.round(12 + half * 78), row = [];
    for (let i = 0; i < n; i++) { const n1 = (i + R()) / n * 2 - 1; row.push({ x: n1 * half, n: n1, y: -H * (1 - v) - .1 + (R() - .5) * .05, l: .15 + R() * .17, w: .011 + R() * .009, k: R(), s: Math.floor(R() * 3), ph: R() * 6 }); }
    rows.push({ v, row });
  }
  const fringe = []; for (let i = 0; i < 46; i++) { const n = (i + R()) / 46 * 2 - 1; fringe.push({ x: n * .34, l: .2 + R() * .16, s: Math.floor(R() * 3), ph: R() * 6, w: .013 + R() * .008 }); }
  const pal = [['#1f5a1c', '#2a6e22', '#36812a'], ['#3f9230', '#4fa638', '#67bb45'], ['#5cb03e', '#7cc94e', '#9bdc62']];
  return { w: 1.5, top: 1.04, verb: 'Mow me', done: 'Fresh cut!', lid: '#4fa638',
    draw(c, u, t, st) {
      boots(c, u, .2, .1, st.hop);
      c.save(); c.translate(0, -.06 * u);
      const front = st.p * 2.5 - 1.25;
      c.fillStyle = '#2a6e22'; c.beginPath(); c.ellipse(0, -.44 * u, W * .93 * u, .43 * u, 0, 0, 7); c.fill();
      for (const { v, row } of rows) for (let s = 0; s < 3; s++) {
        c.fillStyle = pal[v < .25 ? 2 : v < .62 ? 1 : v < .85 ? 1 : 0][s]; c.beginPath();
        for (const b of row) if (b.s === s) {
          const cut = clamp((front - b.n) * 6), sway = Math.sin(t * 1.5 + b.x * 5 + b.ph * .4) * .1 + st.wind * .5;
          const out = b.n * mix(1.15, .85, cut), a = -Math.PI / 2 + out + sway * (1 - cut * .7), len = b.l * mix(1.25, .38, cut);
          blade(c, b.x * u, b.y * u, a, len * u, b.w * u, mix(out * .9 + (b.k - .5) * 1.5, out * .2, cut) + sway);
        } c.fill();
      }
      face.lid = this.lid; face(c, 0, -.47 * u, .098 * u, .125 * u, st.look, st.lid, st.joy);
      for (let s = 0; s < 3; s++) { c.fillStyle = pal[2][s]; c.beginPath();
        for (const b of fringe) if (b.s === s) { const cut = clamp((front - b.x / .4) * 6); const sway = Math.sin(t * 1.5 + b.ph) * .08 + st.wind * .4;
          blade(c, b.x * u, (-.66 - .04 * Math.cos(b.x * 4)) * u, mix(Math.PI / 2 - b.x * .9, -Math.PI / 2 + b.x, cut) + sway, b.l * mix(1.05, .42, cut) * u, b.w * u, sway); } c.fill(); }
      if (st.p > 0 && st.p < 1) {
        const x = clamp(front, -1.1, 1.1), k = Math.min(1, Math.abs(x)), y = -(.1 + H * Math.pow(1 - Math.pow(k, 2.3), 1 / 2.3)) - .05;
        c.save(); c.translate(x * W * u, y * u); c.rotate(x * .75); mower(c, u * .62, t); c.restore();
        if (Math.random() < .8) st.bit(x * W, y - .06, pal[2][Math.floor(Math.random() * 3)], 'blade');
      }
      c.restore();
    } };
}
function mower(c, u, t) {
  const j = Math.sin(t * 60) * .006 * u; c.translate(0, j);
  c.strokeStyle = INK; c.lineWidth = .028 * u; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-.16 * u, -.12 * u); c.lineTo(-.42 * u, -.5 * u); c.lineTo(-.53 * u, -.5 * u); c.stroke();
  c.fillStyle = '#e8402c'; c.beginPath(); c.moveTo(-.25 * u, -.05 * u); c.lineTo(-.22 * u, -.17 * u); c.lineTo(.16 * u, -.17 * u); c.quadraticCurveTo(.28 * u, -.16 * u, .3 * u, -.05 * u); c.closePath(); c.fill();
  c.fillStyle = INK; c.beginPath(); c.roundRect(-.09 * u, -.27 * u, .2 * u, .11 * u, .02 * u); c.fill(); c.fillStyle = '#fff'; c.fillRect(-.05 * u, -.235 * u, .12 * u, .03 * u);
  for (const [x, r] of [[-.19, .085], [.21, .07]]) { c.fillStyle = INK; c.beginPath(); c.arc(x * u, -.05 * u, r * u, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x * u, -.05 * u, r * .42 * u, 0, 7); c.fill(); }
}

/* ---------- the hydrangea ---------- */
function Flower() {
  const R = rnd(313), fl = [], N = 150;
  for (let i = 0; i < N; i++) { const q = Math.sqrt((i + .5) / N), a = i * 2.39996; fl.push({ x: Math.cos(a) * q, y: Math.sin(a) * q * .92, q, a: R() * 1.57, k: R(), s: .82 + R() * .3, ph: R() * 6 }); }
  fl.sort((a, b) => b.q - a.q);
  const open = ['#f0568f', '#f77fae', '#ffa9ca', '#e56fc0', '#b583ea'], shut = ['#a9bf6c', '#bccd7f', '#93ab58'];
  const leaf = (c, u, s, a) => { c.save(); c.scale(s, 1); c.rotate(a); c.fillStyle = '#2f7d34'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.1 * u, -.2 * u, .36 * u, -.2 * u, .5 * u, 0); c.bezierCurveTo(.34 * u, .13 * u, .12 * u, .12 * u, 0, 0); c.fill(); c.strokeStyle = '#7cc05a'; c.lineWidth = .012 * u; c.beginPath(); c.moveTo(.03 * u, 0); c.quadraticCurveTo(.25 * u, -.045 * u, .45 * u, -.005 * u); for (const k of [.14, .23, .32]) { c.moveTo(k * u, -.028 * u); c.lineTo((k + .055) * u, -.1 * u); c.moveTo(k * u, -.026 * u); c.lineTo((k + .06) * u, .045 * u); } c.stroke(); c.restore(); };
  return { w: 1.02, top: 1.42, verb: 'Water me', done: 'In bloom!', lid: '#f77fae',
    draw(c, u, t, st) {
      boots(c, u, .13, .08, st.hop);
      const droop = (1 - st.p) * .1, sw = Math.sin(t * 1.1) * .02 + st.wind * .12;
      c.save(); c.translate(0, -.46 * u); c.strokeStyle = '#2f7d34'; c.lineWidth = .055 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, .02 * u); c.quadraticCurveTo(droop * u, -.2 * u, (droop * 1.4 + sw) * u, -.4 * u); c.stroke();
      c.translate(droop * .5 * u, -.09 * u);
      leaf(c, u, 1, mix(.42, -.35, st.joy) + Math.sin(t * (st.joy > .5 ? 5 : 1.3)) * .1 * mix(.4, 1.3, st.joy)); leaf(c, u, -1, mix(.5, -.12, st.joy) + Math.sin(t * 1.2 + 1) * .05); c.restore();
      c.fillStyle = '#2a50d6'; c.beginPath(); c.moveTo(-.25 * u, -.42 * u); c.lineTo(.25 * u, -.42 * u); c.lineTo(.19 * u, -.1 * u); c.quadraticCurveTo(.18 * u, -.08 * u, .15 * u, -.08 * u); c.lineTo(-.15 * u, -.08 * u); c.quadraticCurveTo(-.18 * u, -.08 * u, -.19 * u, -.1 * u); c.closePath(); c.fill();
      c.fillStyle = '#1c3cae'; c.beginPath(); c.moveTo(.09 * u, -.42 * u); c.lineTo(.25 * u, -.42 * u); c.lineTo(.19 * u, -.1 * u); c.quadraticCurveTo(.18 * u, -.08 * u, .15 * u, -.08 * u); c.lineTo(.07 * u, -.08 * u); c.closePath(); c.fill();
      c.fillStyle = '#4169ee'; c.beginPath(); c.roundRect(-.285 * u, -.5 * u, .57 * u, .1 * u, .025 * u); c.fill();
      const hr = mix(.33, .43, back(st.p)), hx = (droop * 1.4 + sw) * u, hy = -(.86 + hr * .42 - droop * .5) * u;
      c.save(); c.translate(hx, hy); c.rotate(droop * 1.4 + sw);
      c.fillStyle = st.p > .5 ? '#c23a72' : '#6d8640'; c.beginPath(); c.ellipse(0, 0, hr * .96 * u, hr * .9 * u, 0, 0, 7); c.fill();
      for (const f of fl) {
        const o = back((st.p * 1.7 - (1 - f.q) * .5 - f.k * .2) / .55), r = mix(.036, .064, clamp(o, 0, 1.15)) * f.s * u, wob = Math.sin(t * 1.7 + f.ph) * .05;
        c.save(); c.translate(f.x * hr * u, f.y * hr * u); c.rotate(f.a + wob);
        c.fillStyle = o > .35 ? open[Math.min(4, Math.floor((f.k * .55 + (f.y + 1) * .24) * 5))] : shut[Math.floor(f.k * 3)];
        c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; c.moveTo(0, 0); c.ellipse(Math.cos(a) * r * .56, Math.sin(a) * r * .56, r * .56, r * .5, a, 0, 7); } c.fill();
        c.fillStyle = o > .35 ? '#fff3c4' : '#7d9549'; c.beginPath(); c.arc(0, 0, r * .17, 0, 7); c.fill(); c.restore();
      }
      face.lid = st.p > .5 ? '#f77fae' : '#a9bf6c'; face(c, 0, -.04 * u, .092 * u, .115 * u, st.look, st.lid, st.joy); c.restore();
      if (st.p > 0 && st.p < .8) for (let i = 0; i < 2; i++) st.bit((Math.random() - .5) * .8, -1.62, '#2a50d6', 'drop');
    } };
}

/* ---------- the evergreen ---------- */
function Tree() {
  const R = rnd(977), tiers = [], T = 11;
  for (let k = 0; k < T; k++) { const v = k / (T - 1), half = mix(.055, .47, Math.pow(v, .9)), n = Math.round(14 + half * 84), row = [];
    for (let i = 0; i < n; i++) { const n1 = (i + R()) / n * 2 - 1; row.push({ x: n1 * half * .86, n: n1, y: -1.98 + v * 1.46 + (R() - .5) * .05 - (1 - n1 * n1) * .03, l: .15 + v * .13 + R() * .05, k: R(), wild: R() > .86 ? 1.1 + R() * 1.1 : R() * .3, s: Math.floor(R() * 3), w: .013 + R() * .009, ph: R() * 6 }); }
    tiers.push({ v, row }); }
  const pal = [['#0f4a3c', '#155a47', '#1c6b52'], ['#1d7258', '#278565', '#369a74']], dead = '#a8672c';
  return { w: 1.16, top: 2.24, verb: 'Trim me', done: 'Looking sharp!', lid: '#278565',
    draw(c, u, t, st) {
      boots(c, u, .1, .1, st.hop); c.fillStyle = '#6b4428'; c.beginPath(); c.moveTo(-.09 * u, -.6 * u); c.lineTo(.09 * u, -.6 * u); c.lineTo(.13 * u, -.13 * u); c.lineTo(-.13 * u, -.13 * u); c.closePath(); c.fill();
      const lean = Math.sin(t * .8) * .012 + st.wind * .05, front = st.p * 1.3 - .15;
      c.fillStyle = '#0f4a3c'; c.beginPath(); c.moveTo(lean * 2 * u, -2.02 * u); c.lineTo(.4 * u, -.46 * u); c.lineTo(-.4 * u, -.46 * u); c.closePath(); c.fill();
      for (const { v, row } of tiers) for (const layer of [0, 1]) for (let s = 0; s < 4; s++) {
        c.fillStyle = s === 3 ? dead : pal[layer][s]; c.beginPath();
        for (const b of row) { const cut = clamp((front - v) * 7), bad = b.wild > 1 && b.k > .45 && cut < .5; if ((b.k > .5) !== !!layer || (bad ? 3 : b.s) !== s) continue;
          const sw = Math.sin(t * 1.1 + b.ph + v * 3) * .05 + st.wind * .25, a = Math.PI / 2 - b.n * mix(1.25, .8, cut) - (cut < .5 && b.wild > 1 ? b.n * .7 : 0) + sw;
          const len = b.l * (1 + mix(b.wild, 0, cut)) * mix(1, .88, cut);
          blade(c, (b.x + lean * (1 - v) * 2) * u, (b.y - layer * .035) * u, a, len * u, b.w * u, mix(b.n * .5 + (b.k - .5) * .7, b.n * .25, cut)); }
        c.fill(); }
      face.lid = this.lid; face(c, lean * u, -.98 * u, .088 * u, .11 * u, st.look, st.lid, st.joy);
      if (st.p > 0 && st.p < 1) { const y = -1.98 + clamp(front) * 1.46, hw = mix(.12, .56, clamp(front));
        for (const s of [-1, 1]) { shears(c, s * hw * u, y * u, s, u * .5, t); if (Math.random() < .5) st.bit(s * hw * .9, y, Math.random() < .4 ? dead : pal[1][1], 'blade'); } }
    } };
}
function shears(c, x, y, s, u, t) {
  const o = .16 + Math.abs(Math.sin(t * 13)) * .32; c.save(); c.translate(x, y); c.scale(s, 1); c.rotate(-.5);
  for (const k of [-1, 1]) { c.save(); c.rotate(k * o); c.fillStyle = '#eef1f4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-.42 * u, k * -.02 * u); c.lineTo(-.4 * u, k * .05 * u); c.lineTo(0, k * .06 * u); c.closePath(); c.fill(); c.strokeStyle = '#e8402c'; c.lineWidth = .06 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(.06 * u, 0); c.lineTo(.4 * u, k * .03 * u); c.stroke(); c.restore(); }
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, .035 * u, 0, 7); c.fill(); c.restore();
}

const make = { lawn: Lawn, flower: Flower, tree: Tree };
class Scene {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.box = cv.parentElement; this.bits = []; this.mx = null; this.wind = 0;
    this.cast = cv.dataset.cast.split(' ').map((k, i) => ({ k, m: make[k](), st: { p: 0, joy: 0, lid: 0, look: [0, 0], hop: 0, wind: 0 }, from: 0, to: 0, t0: 0, jump: -9, blink: 1.5 + i * 1.3 }));
    if (cv.dataset.neat !== undefined) this.cast.forEach(a => { a.st.p = a.to = 1; a.st.joy = 1; });
    new ResizeObserver(() => this.size()).observe(this.box); this.size();
    new IntersectionObserver(e => { this.on = e[0].isIntersecting; if (this.on) this.run(); }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.on) this.run(); });
    addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left; this.wind = clamp(this.wind + (e.movementX || 0) * .004, -.6, .6); this.mx = x; this.my = e.clientY - r.top; }, { passive: true });
  }
  size() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(1.8e6 / (w * h || 1)))); if (!w || (w === this.w && h === this.h)) return;
    this.w = w; this.h = h; this.cv.width = w * d; this.cv.height = h * d; this.d = d;
    const L = JSON.parse(this.cv.dataset[w < 761 ? 'phone' : 'wide'] || this.cv.dataset.wide), gy = +(this.cv.dataset.ground || 0) * (w < 761 ? .6 : 1);
    this.cast.forEach((a, i) => { const [x, frac, wide] = L[i]; a.u = Math.min(frac * h / a.m.top, wide * w / a.m.w); a.x = x * w; a.y = h - gy; if (a.btn) a.btn.style.cssText = `left:${a.x - a.m.w * a.u / 2}px;top:${a.y - a.m.top * a.u}px;width:${a.m.w * a.u}px;height:${a.m.top * a.u}px`; });
    this.draw(performance.now() / 1000);
  }
  tidy(k, to = 1) { const a = this.cast.find(a => a.k === k); if (!a) return; const now = performance.now() / 1000;
    a.from = to ? 0 : a.st.p; a.to = to; a.t0 = now; a.dur = calm ? .01 : to ? 2.2 : 1.2; a.st.p = a.from; if (calm) { a.st.p = to; a.st.joy = to; this.draw(now); } this.run(); }
  hop(k) { const a = this.cast.find(a => a.k === k); if (a) { a.jump = performance.now() / 1000; this.run(); } }
  run() { if (this.live || calm) { if (calm) this.draw(1); return; } this.live = true; const f = () => { if (!this.on || document.hidden) { this.live = false; return; } const t = performance.now() / 1000, busy = this.bits.length || this.cast.some(a => a.t0 || t - a.jump < 1.2); if (busy || (this.odd = !this.odd)) this.draw(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  draw(t) {
    const c = this.c; c.setTransform(this.d, 0, 0, this.d, 0, 0); c.clearRect(0, 0, this.w, this.h); this.wind *= .95;
    for (const a of this.cast) {
      const st = a.st; if (a.t0) { const q = clamp((t - a.t0) / a.dur); st.p = mix(a.from, a.to, a.to ? q : ease(q)); if (q >= 1) { a.t0 = 0; if (a.to) { a.jump = t; a.cb && a.cb(); } } }
      st.joy += ((st.p > .97 || a.want ? 1 : 0) - st.joy) * .12;
      const age = t - a.blink; if (age > .16) { a.blink = t + 1.8 + Math.random() * 3.5; st.lid = 0; } else st.lid = age > 0 ? Math.sin(age / .16 * Math.PI) : 0;
      const ey = a.y - a.m.top * a.u * .55, dx = this.mx == null ? Math.sin(t * .5 + a.x) * 120 : this.mx - a.x, dy = this.mx == null ? 10 : this.my - ey, m = Math.hypot(dx, dy) || 1, f = Math.min(1, m / 160);
      st.look[0] += (dx / m * f - st.look[0]) * .12; st.look[1] += (dy / m * f - st.look[1]) * .12; st.wind = this.wind;
      const j = t - a.jump, up = j < .9 && j > 0 ? Math.abs(Math.sin(j / .45 * Math.PI)) * (j < .45 ? .13 : .05) : 0, sq = j > 0 && j < 1.1 ? Math.sin(j * 14) * .05 * (1.1 - j) : Math.sin(t * 1.6 + a.x) * .006;
      st.bit = (x, y, col, kind) => this.bits.length < 160 && this.bits.push({ x: a.x + x * a.u, y: a.y + y * a.u, vx: (Math.random() - .5) * a.u * 1.1, vy: kind === 'drop' ? a.u * .4 : -Math.random() * a.u * 1.1, col, kind, s: a.u * .05, r: Math.random() * 6, f: a.y });
      c.fillStyle = 'rgba(10,40,12,.28)'; c.beginPath(); c.ellipse(a.x, a.y, a.m.w * a.u * .4 * (1 - up), a.u * .035, 0, 0, 7); c.fill();
      c.save(); c.translate(a.x, a.y - up * a.u); c.scale(1 + sq, 1 - sq); a.m.draw(c, a.u, t, st); c.restore();
    }
    const dt = Math.min(.05, t - (this.last || t)); this.last = t;
    this.bits = this.bits.filter(b => b.y < b.f + 4);
    for (const b of this.bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 6; c.save(); c.translate(b.x, b.y); c.fillStyle = b.col; c.beginPath(); if (b.kind === 'drop') { c.moveTo(0, -b.s * .9); c.quadraticCurveTo(b.s * .5, 0, 0, b.s * .25); c.quadraticCurveTo(-b.s * .5, 0, 0, -b.s * .9); } else { c.rotate(b.r); blade(c, 0, 0, 0, b.s * 1.5, b.s * .2, .5); } c.fill(); c.restore(); }
  }
}
window.Amigos = Scene;
})();
