/* The Overseas Highway, Key West (0) to Key Largo (106), with the shop at 51. One canvas. */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const hash = n => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const C = { sky: '#ff7a55', cloud: '#ff9470', sun: '#ffe1ab', far: '#e0513f', sea: '#1850c8', sea2: '#2b6be6', deep: '#0f3a9c', ink: '#0b1b4d', shop: '#1f63e0', road: '#22305f', sand: '#ffe9c9', bush: '#0c3f5a', bush2: '#125a70', palm: '#0a2f52', car: '#fff3dc', wood: '#b9652b', spark: '#ffd23e', green: '#0f7a4c' };
const BR = [[7, 8.2], [10.5, 12], [15, 16.5], [27.2, 28.6], [33, 34], [36.3, 38], [40, 47], [53, 53.6], [60.5, 61.4], [63, 65.6], [70.6, 72.2], [77, 78.4], [84, 84.8], [90.6, 91.4]];
const bridge = m => BR.some(b => m >= b[0] && m < b[1]);
class Drive {
  constructor(cv, opt = {}) {
    Object.assign(this, { cv, c: cv.getContext('2d'), m: 43, lift: 0, fix: 0, v: 0, hot: '', puffs: [], sparks: [], opt, dir: 1, start: 0 }, opt);
    new ResizeObserver(() => this.size()).observe(cv); this.size();
    new IntersectionObserver(e => { this.on = e[0].isIntersecting; this.run(); }).observe(cv);
    document.addEventListener('visibilitychange', () => this.run());
    document.fonts && document.fonts.ready.then(() => this.draw(0));
  }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || (w === this.w && h === this.h)) return; const d = Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(1.8e6 / (w * h)))); Object.assign(this, { w, h, d }); this.cv.width = w * d; this.cv.height = h * d; this.draw(performance.now() / 1000); }
  set(m) { this.trip = null; this.dir = m > 51 ? -1 : 1; this.goal = m; this.lift = 0; this.fix = 0; if (calm) { this.m = m; this.draw(1); } this.run(); }
  go(cb) { const now = performance.now() / 1000, d = Math.abs(51 - this.m); if (d) this.dir = this.m > 51 ? -1 : 1; this.goal = null; this.lift = 0; this.fix = 0;
    if (calm) { this.m = 51; this.lift = this.fix = 1; this.draw(1); cb && cb(); return; } this.trip = { t: now, from: this.m, dur: d ? clamp(2.4 + d / 16, 2.6, 6) : .1, cb }; this.run(); }
  park() { this.trip = this.goal = null; this.m = 51; this.dir = this.lift = this.fix = 1; this.draw(1); }
  run() { if (this.live || !this.on || document.hidden) return; if (calm) { this.draw(1); return; } this.live = true; const f = () => { if (!this.on || document.hidden) { this.live = false; return; } this.draw(performance.now() / 1000); requestAnimationFrame(f); }; requestAnimationFrame(f); }
  step(t) {
    const dt = Math.min(.05, t - (this.last || t)); this.last = t; const was = this.m;
    if (this.trip) { const p = this.trip, a = t - p.t, q = clamp(a / p.dur); this.m = mix(p.from, 51, ease(q)); this.onmile && this.onmile(this.m); this.lift = ease(clamp((a - p.dur - .35) / 1.5)); this.fix = clamp((a - p.dur - 1.9) / .5); if (this.fix >= 1) { this.trip = null; this.m = 51; p.cb && p.cb(); } }
    else if (this.goal != null) this.m += (this.goal - this.m) * Math.min(1, dt * 9);
    this.v = mix(this.v, (this.m - was) / (dt || 1), .3); return dt;
  }
  palm(x, y, h, s, col) { const c = this.c, lean = (hash(s) - .5) * h * .45; c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineWidth = h * .05; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * .2, y - h * .6, x + lean, y - h); c.stroke();
    const w = Math.sin((this.t || 0) * 1.1 + s) * .05; for (let i = 0; i < 8; i++) { const a = -2.95 + i * .4 + w + (hash(s + i) - .5) * .2, l = h * (.42 + hash(s + i * 3) * .14), ex = x + lean + Math.cos(a) * l, ey = y - h + Math.sin(a) * l * .55 + l * .34; const mx = x + lean + Math.cos(a) * l * .5, my = y - h + Math.sin(a) * l * .62 - l * .08; c.beginPath(); c.moveTo(x + lean, y - h); c.quadraticCurveTo(mx, my - h * .035, ex, ey); c.quadraticCurveTo(mx, my + h * .085, x + lean, y - h); c.fill(); } }
  wheel(x, y, r, rot) { const c = this.c; c.fillStyle = C.ink; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r * .66, 0, 7); c.fill(); c.fillStyle = '#b9c4dc'; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); c.strokeStyle = C.ink; c.lineWidth = r * .1; c.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * 1.2566; c.moveTo(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15); c.lineTo(x + Math.cos(a) * r * .46, y + Math.sin(a) * r * .46); } c.stroke(); }
  car(x, y, L, t) {
    const c = this.c, bad = 1 - this.fix, mov = clamp(Math.abs(this.v) / 3), j = bad * (Math.sin(t * 47) * .004 + Math.sin(t * 31) * .003) * (this.lift > .5 ? .5 : 1), rr = .092 * L, rot = this.m * 150 / rr * .5;
    c.save(); c.translate(x, y); c.scale(this.dir, 1); const g = k => this.hot === k;
    /* exhaust */
    c.save(); c.translate(-.02 * L, -.075 * L); c.strokeStyle = '#8d9ab8'; c.lineCap = 'round'; c.lineWidth = .02 * L; c.beginPath(); c.moveTo(.2 * L, 0); c.lineTo(-.02 * L, 0); c.stroke();
    c.rotate(-bad * (.1 + Math.abs(Math.sin(t * 19)) * .035)); c.beginPath(); c.moveTo(0, 0); c.lineTo(-.52 * L, 0); c.stroke(); c.fillStyle = g('muffler') ? C.spark : bad > .5 ? '#a08472' : '#eef3fb'; c.strokeStyle = C.ink; c.lineWidth = .008 * L; c.beginPath(); c.roundRect(-.2 * L, -.034 * L, .17 * L, .068 * L, .03 * L); c.fill(); c.stroke();
    if (bad > .5) { c.fillStyle = C.ink; c.beginPath(); c.ellipse(-.1 * L, .004 * L, .022 * L, .014 * L, .4, 0, 7); c.fill(); } c.restore();
    c.translate(0, j * L);
    /* load on the roof */
    c.strokeStyle = C.ink; c.lineWidth = .009 * L; c.beginPath(); c.moveTo(-.4 * L, -.475 * L); c.lineTo(.08 * L, -.475 * L); for (const k of [-.36, -.18, .04]) { c.moveTo(k * L, -.475 * L); c.lineTo(k * L, -.45 * L); } c.stroke();
    c.save(); c.translate(-.2 * L, -.48 * L); c.rotate(j * 4); c.fillStyle = '#e8402c'; c.fillRect(-.11 * L, -.095 * L, .19 * L, .095 * L); c.fillStyle = '#fff'; c.fillRect(-.12 * L, -.12 * L, .21 * L, .036 * L); c.restore();
    c.lineWidth = .007 * L; for (const k of [0, 1]) { c.beginPath(); c.moveTo(.12 * L, -.482 * L); c.quadraticCurveTo(-.2 * L, (-.5 - k * .02) * L, -.6 * L, (-.56 - k * .05 + Math.sin(t * 9 + k) * .012 * (mov + bad * .4)) * L); c.stroke(); }
    /* body */
    c.fillStyle = C.car; c.strokeStyle = C.ink; c.lineWidth = .011 * L; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-.5 * L, -.12 * L); c.lineTo(-.505 * L, -.27 * L); c.lineTo(-.45 * L, -.445 * L); c.quadraticCurveTo(-.44 * L, -.458 * L, -.42 * L, -.458 * L); c.lineTo(.06 * L, -.458 * L); c.quadraticCurveTo(.09 * L, -.458 * L, .11 * L, -.435 * L); c.lineTo(.22 * L, -.3 * L); c.lineTo(.45 * L, -.275 * L); c.quadraticCurveTo(.5 * L, -.265 * L, .505 * L, -.2 * L); c.lineTo(.505 * L, -.12 * L); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = C.wood; c.beginPath(); c.moveTo(-.49 * L, -.245 * L); c.lineTo(.44 * L, -.245 * L); c.lineTo(.47 * L, -.2 * L); c.lineTo(.46 * L, -.155 * L); c.lineTo(-.49 * L, -.155 * L); c.closePath(); c.fill(); c.strokeStyle = '#8d4718'; c.lineWidth = .004 * L; c.beginPath(); for (const k of [-.222, -.2, -.178]) { c.moveTo(-.485 * L, k * L); c.lineTo(.45 * L, k * L); } c.stroke();
    c.fillStyle = C.ink; for (const p of [[-.435, -.43, -.27, -.43, -.27, -.295, -.475, -.295], [-.245, -.43, -.095, -.43, -.095, -.295, -.245, -.295], [-.07, -.43, .055, -.43, .165, -.295, -.07, -.295]]) { c.beginPath(); c.moveTo(p[0] * L, p[1] * L); for (let i = 2; i < 8; i += 2) c.lineTo(p[i] * L, p[i + 1] * L); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(255,225,171,.5)'; for (const k of [-.4, -.2, -.02]) { c.beginPath(); c.moveTo(k * L, -.425 * L); c.lineTo((k + .045) * L, -.425 * L); c.lineTo((k + .01) * L, -.3 * L); c.lineTo((k - .035) * L, -.3 * L); c.closePath(); c.fill(); }
    c.strokeStyle = C.ink; c.lineWidth = .006 * L; c.beginPath(); for (const k of [-.257, -.083]) { c.moveTo(k * L, -.29 * L); c.lineTo(k * L, -.13 * L); } c.moveTo(.18 * L, -.29 * L); c.lineTo(.18 * L, -.13 * L); c.stroke(); c.lineWidth = .012 * L; c.beginPath(); c.moveTo(-.15 * L, -.27 * L); c.lineTo(-.11 * L, -.27 * L); c.moveTo(.09 * L, -.27 * L); c.lineTo(.13 * L, -.27 * L); c.stroke();
    if (g('else')) { c.fillStyle = C.spark; c.beginPath(); c.moveTo(.22 * L, -.3 * L); c.lineTo(.45 * L, -.275 * L); c.lineTo(.47 * L, -.25 * L); c.lineTo(.2 * L, -.25 * L); c.closePath(); c.fill(); }
    c.fillStyle = '#e8402c'; c.fillRect(-.507 * L, -.25 * L, .022 * L, .07 * L); c.fillStyle = C.sun; c.beginPath(); c.ellipse(.482 * L, -.215 * L, .02 * L, .03 * L, 0, 0, 7); c.fill(); c.strokeStyle = C.ink; c.lineWidth = .006 * L; c.stroke();
    c.fillStyle = '#dfe6f4'; for (const s of [-1, 1]) { c.beginPath(); c.roundRect((s < 0 ? -.535 : .43) * L, -.145 * L, .105 * L, .034 * L, .014 * L); c.fill(); c.stroke(); }
    c.fillStyle = C.ink; for (const k of [-.31, .31]) { c.beginPath(); c.arc(k * L, -.105 * L, .118 * L, Math.PI, 0); c.fill(); }
    c.translate(0, -j * L); for (const k of [-.31, .31]) { if (g('tires') || g('brakes')) { c.fillStyle = C.spark; c.beginPath(); c.arc(k * L, -rr, rr * 1.22, 0, 7); c.fill(); } this.wheel(k * L, -rr, rr, rot); if (g('brakes')) { c.fillStyle = '#e8402c'; c.beginPath(); c.arc(k * L, -rr, rr * .5, -.7, .7); c.lineTo(k * L, -rr); c.fill(); } }
    c.restore();
  }
  shop(x, y, L) { const c = this.c, W = 1.75 * L, H = 1.02 * L;
    c.fillStyle = '#fff'; c.fillRect(x - 1.75 * L, y - 1.28 * L, 1.02 * L, 1.28 * L); c.beginPath(); c.moveTo(x - 1.82 * L, y - 1.26 * L); c.lineTo(x - 1.24 * L, y - 1.62 * L); c.lineTo(x - .66 * L, y - 1.26 * L); c.closePath(); c.fill();
    c.strokeStyle = '#d3def3'; c.lineWidth = 1.5; c.beginPath(); for (let i = 1; i < 12; i++) { const px = x - 1.75 * L + i * .085 * L; c.moveTo(px, y); c.lineTo(px, y - 1.27 * L); } c.stroke();
    c.strokeStyle = C.shop; c.lineWidth = .035 * L; c.beginPath(); c.moveTo(x - 1.84 * L, y - 1.25 * L); c.lineTo(x - 1.24 * L, y - 1.62 * L); c.lineTo(x - .66 * L, y - 1.26 * L); c.stroke(); c.fillStyle = C.shop; c.fillRect(x - 1.75 * L, y - .8 * L, 1.02 * L, .07 * L);
    c.fillRect(x - 1.18 * L, y - .6 * L, .34 * L, .6 * L); c.fillStyle = '#fff'; c.fillRect(x - 1.145 * L, y - .565 * L, .27 * L, .565 * L); c.fillStyle = C.ink; c.fillRect(x - 1.1 * L, y - .52 * L, .18 * L, .2 * L); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 ${.042 * L}px Overpass, sans-serif`; c.fillText('OFFICE', x - 1.01 * L, y - .465 * L);
    c.fillStyle = C.ink; c.font = `900 ${.07 * L}px Overpass, sans-serif`; c.fillText('10455', x - 1.01 * L, y - .65 * L); c.fillRect(x - 1.66 * L, y - .56 * L, .34 * L, .26 * L); c.fillStyle = '#9db6ea'; c.fillRect(x - 1.5 * L, y - .56 * L, .02 * L, .26 * L);
    c.fillStyle = C.shop; c.fillRect(x - .75 * L, y - H - .16 * L, W, H + .16 * L); c.fillStyle = C.ink; c.fillRect(x - .68 * L, y - H + .1 * L, W - .14 * L, H - .1 * L);
    c.fillStyle = '#c9d5ee'; for (let i = 0; i < 4; i++) c.fillRect(x - .68 * L, y - H + (.02 + i * .032) * L, W - .14 * L, .022 * L);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `400 ${.1 * L}px Shrikhand, serif`; c.fillText('Better Buy Muffler', x + .125 * L, y - H - .045 * L);
    c.fillStyle = '#1b2f73'; for (let i = 0; i < 3; i++) c.fillRect(x + .62 * L, y - (.75 - i * .2) * L, .3 * L, .02 * L); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + (.67 + (i % 3) * .1) * L, y - (.81 - Math.floor(i / 3) * .2) * L, .045 * L, 0, 7); c.fill(); }
    c.fillStyle = '#e8402c'; c.fillRect(x + .64 * L, y - .17 * L, .22 * L, .17 * L); }
  sign(x, y, L) { const c = this.c, W = .42 * L, H = .56 * L, T = y - 1.06 * L; c.fillStyle = '#c9d5ee'; for (const s of [-.12, .12]) c.fillRect(x + (s - .015) * L, T, .03 * L, y - T); c.fillStyle = C.green; c.strokeStyle = '#fff'; c.lineWidth = .022 * L; c.beginPath(); c.roundRect(x - W / 2, T, W, H, .04 * L); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `900 ${.11 * L}px Overpass, sans-serif`; c.fillText('MILE', x, T + .16 * L); c.font = `900 ${.32 * L}px Overpass, sans-serif`; c.fillText('51', x, T + .45 * L); }
  post(x, y, L, front) { const c = this.c; for (const s of [-1, 1]) { const px = x + s * (front ? .66 : .58) * L; c.fillStyle = front ? '#2f78ff' : '#1a4fb8'; c.fillRect(px - .035 * L, y - .92 * L, .07 * L, .92 * L); c.fillStyle = front ? '#7fb0ff' : '#2a63d0'; c.fillRect(px - .035 * L, y - .92 * L, .018 * L, .92 * L); } }
  draw(t) {
    const { c, w, h, d } = this; if (!w) return; this.t = t; const dt = this.step(t); c.setTransform(d, 0, 0, d, 0, 0);
    const L = clamp(w * .21, Math.min(132, h * .3), Math.min(330, h * .42)), P = L * .95, cx = w * (w < 761 ? .52 : (this.opt.cx || .6)), hy = h * (w < 761 ? .66 : .6), ry = h * .87, sx = (m, p) => cx + (m - this.m) * P * p;
    c.fillStyle = C.sky; c.fillRect(0, 0, w, h); c.fillStyle = C.sun; c.beginPath(); const sr = Math.min(h * .36, w * .3); c.arc(w * (w < 761 ? .72 : .74), hy - sr * .42, sr, 0, 7); c.fill();
    c.fillStyle = C.cloud; for (let i = 0; i < 9; i++) { const cw = w * (.16 + hash(i) * .24), span = w + 700, x = ((hash(i + 9) * span + t * (4 + i) - this.m * 12) % span + span) % span - 350, y = h * (.08 + hash(i + 30) * .4); c.beginPath(); c.ellipse(x, y, cw * .5, h * .009 + hash(i + 4) * h * .012, 0, 0, 7); c.fill(); }
    /* far keys */
    c.fillStyle = C.far; for (let k = Math.floor(this.m * .12 * P / 260) - 8; k < this.m * .12 * P / 260 + 12; k++) { const x = cx + k * 260 - this.m * .12 * P, ww = 90 + hash(k) * 150; c.beginPath(); c.ellipse(x, hy + 2, ww, 7 + hash(k + 5) * 12, 0, Math.PI, 0); c.fill(); }
    c.fillStyle = C.sea; c.fillRect(0, hy, w, h - hy);
    for (let r = 0; r < 9; r++) { const y = hy + 6 + Math.pow(r / 9, 1.4) * (h - hy), p = .15 + r * .08, gap = 120 + r * 26, off = this.m * P * p + t * (6 + r * 2); for (let x = -(off % gap) - gap; x < w + gap; x += gap) { const id = Math.round((x + off) / gap) + r * 57, n = hash(id), px = x + n * gap * .7, near = Math.abs(px - w * .74) < sr * .8 && n > .25; c.fillStyle = near ? C.sun : C.sea2; c.fillRect(px, y, (18 + n * 44) * (.5 + r * .1), 2 + r * .35); } }
    const at = Math.abs(this.m - 51) < Math.max(4.4, cx / P + 1.2) || !!this.trip; if (at !== this.at) { this.at = at; this.onnear && this.onnear(at); }
    const a = this.m - cx / P - 1, b = this.m + (w - cx) / P + 1;
    /* the old bridge runs beside the Seven Mile Bridge */
    c.fillStyle = C.deep; const op = .45, ax = Math.max(-60, sx(40, op)), bx = Math.min(w + 60, sx(47, op)), oy = hy + (ry - hy) * .22, sp = P * .3; if (bx > ax) { c.fillRect(ax, oy, bx - ax, 6); for (let k = Math.ceil((ax - cx + this.m * P * op) / sp); ; k++) { const x = cx + k * sp - this.m * P * op; if (x > bx) break; c.beginPath(); c.moveTo(x - sp * .5, oy + 5); c.lineTo(x + sp * .5, oy + 5); c.lineTo(x + sp * .5, oy + 12); c.quadraticCurveTo(x + sp * .12, oy + 14, x + sp * .1, oy + 40); c.lineTo(x - sp * .1, oy + 40); c.quadraticCurveTo(x - sp * .12, oy + 14, x - sp * .5, oy + 12); c.fill(); } }
    /* land, palms, bridge */
    for (let k = Math.floor(a * 4); k <= Math.ceil(b * 4); k++) { const m = k / 4, x = sx(m, 1), s = P / 4 + 1; if (bridge(m)) { if (k % 2 === 0) { c.fillStyle = '#d9b99a'; c.fillRect(x - L * .035, ry, L * .07, h - ry); c.fillStyle = C.sand; c.fillRect(x - L * .09, ry + 8, L * .18, L * .05); } continue; }
      const home = m > 48.8 && m < 52.6; c.fillStyle = C.bush; if (!home) { c.beginPath(); c.ellipse(x + s / 2, ry, s * .72, L * (.12 + hash(k) * .16), 0, Math.PI, 0); c.fill(); c.fillStyle = C.bush2; c.beginPath(); c.ellipse(x + s * .3, ry, s * .4, L * (.06 + hash(k + 8) * .09), 0, Math.PI, 0); c.fill(); }
      if (!home && hash(k + 77) > .62) this.palm(x + s * hash(k), ry, L * (.42 + hash(k + 2) * .22), k, C.palm); }
    for (let k = Math.floor(a * 4); k <= Math.ceil(b * 4); k++) { const m = k / 4; if (!bridge(m)) { c.fillStyle = C.sand; c.fillRect(sx(m, 1), ry, P / 4 + 1, h - ry); } }
    const X51 = sx(51, 1), near = X51 > -3 * L && X51 < w + 3 * L; if (near) { if (!this.opt.clear) this.palm(X51 - 2.05 * L, ry, L * 1.35, 5, C.palm); this.palm(X51 + 1.72 * L, ry, L * 1.1, 11, C.palm); this.shop(X51, ry, L); this.sign(X51 + 1.23 * L, ry, L); this.post(X51, ry, L, false); }
    c.fillStyle = C.road; c.fillRect(0, ry, w, L * .1); c.fillStyle = C.sun; for (let k = Math.floor(a * 6); k <= b * 6; k++) c.fillRect(sx(k / 6, 1), ry + L * .045, P / 14, L * .012);
    /* mile markers */
    c.textAlign = 'center'; for (let m = Math.max(0, Math.ceil(a)); m <= Math.min(106, b); m++) { if (m > 47 && m < 53) continue; const x = sx(m, 1) + P * .5; c.fillStyle = '#c9d5ee'; c.fillRect(x - 2, ry - L * .3, 4, L * .3); c.fillStyle = C.green; c.beginPath(); c.roundRect(x - L * .075, ry - L * .5, L * .15, L * .24, 4); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.font = `900 ${L * .045}px Overpass, sans-serif`; c.fillText('MILE', x, ry - L * .43); c.font = `900 ${L * (m > 99 ? .085 : .11)}px Overpass, sans-serif`; c.fillText(m, x, ry - L * .315); }
    /* car on the lift */
    const up = this.lift * L * .42; if (near) { c.fillStyle = '#2f78ff'; c.fillRect(X51 - .66 * L, ry - up - .012 * L, 1.32 * L, .045 * L); c.fillStyle = '#1a4fb8'; c.fillRect(X51 - .66 * L, ry - up + .02 * L, 1.32 * L, .014 * L); }
    this.car(cx, ry - up - .01 * L, L, t); if (near) this.post(X51, ry + L * .03, L, true);
    /* smoke and sparks */
    if (this.fix < .5 && !calm) { const bx = cx - this.dir * .55 * L, by = ry - up - .02 * L; this.acc = (this.acc || 0) + dt * (8 + Math.min(10, Math.abs(this.v))); while (this.acc > 1) { this.acc--; this.puffs.push({ x: bx, y: by - .03 * L, r: L * .025, a: 1, s: Math.random() }); if (Math.abs(this.v) > .3 || Math.random() < .25) this.sparks.push({ x: bx + this.dir * .05 * L, y: by, vx: -this.dir * (60 + Math.random() * 160), vy: -40 - Math.random() * 130, a: 1 }); } }
    const drift = -this.v * P * dt; this.puffs = this.puffs.filter(p => (p.a -= dt * .7) > 0); for (const p of this.puffs) { p.x += drift * .75 - this.dir * 34 * dt; p.y -= (26 + p.s * 26) * dt; p.r += L * .075 * dt; c.globalAlpha = p.a * .8; c.fillStyle = p.s > .5 ? '#5a4668' : '#7a5570'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }
    this.sparks = this.sparks.filter(p => (p.a -= dt * 2.4) > 0); for (const p of this.sparks) { p.vy += 500 * dt; p.x += p.vx * dt + drift * .5; p.y = Math.min(ry + 4, p.y + p.vy * dt); c.globalAlpha = p.a; c.fillStyle = C.spark; c.fillRect(p.x, p.y, 5, 3); } c.globalAlpha = 1;
  }
}
window.Drive = Drive;

/* sounds, made on the spot and only after a tap */
let ac; const noise = a => { const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; };
window.Noise = { play(kind, len = 1.6) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); this.stop(); const a = ac, t = a.currentTime, out = a.createGain(); out.gain.setValueAtTime(0, t); out.connect(a.destination); const src = []; const osc = (type, f, to) => { const o = a.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); src.push(o); return o; };
  if (kind === 'roar' || kind === 'quiet') { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'roar' ? 620 : 130; const am = a.createGain(); am.gain.value = .55; const lg = a.createGain(); lg.gain.value = kind === 'roar' ? .45 : .12; osc('square', 19, lg); lg.connect(am.gain); osc('sawtooth', 58, am); osc('sawtooth', 87.5, am); const n = noise(a), ng = a.createGain(); ng.gain.value = kind === 'roar' ? .5 : .04; n.connect(ng); ng.connect(am); src.push(n); am.connect(lp); lp.connect(out); out.gain.linearRampToValueAtTime(kind === 'roar' ? .2 : .1, t + .15); }
  if (kind === 'squeal') { const o = osc('triangle', 2300, out), l = a.createGain(); l.gain.value = 70; osc('sine', 23, l); l.connect(o.frequency); o.frequency.linearRampToValueAtTime(2750, t + len); out.gain.linearRampToValueAtTime(.045, t + .08); }
  if (kind === 'thump') { out.gain.setValueAtTime(1, t); for (let i = 0; i < 5; i++) { const o = a.createOscillator(), g = a.createGain(), s = t + i * .3; o.frequency.setValueAtTime(120, s); o.frequency.exponentialRampToValueAtTime(45, s + .13); g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(.4, s); g.gain.exponentialRampToValueAtTime(.001, s + .2); o.connect(g); g.connect(out); src.push(o); } }
  src.forEach(s => { s.start(t); s.stop(t + len + .2); }); if (kind !== 'thump') { out.gain.setTargetAtTime(0, t + len - .3, .08); } this.cur = { out, src }; },
  stop() { if (this.cur) { const { out, src } = this.cur; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .03); src.forEach(s => { try { s.stop(ac.currentTime + .2); } catch (e) {} }); this.cur = null; } } };
})();
