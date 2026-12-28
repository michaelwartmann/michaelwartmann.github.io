/* The plasma, in slow motion. Only the page and the tests know this file; the controller never does.
   Flat cross-section, no torus: one plasma current, eight magnets around it, all as straight wires. Lengths in m, readings in cm.
   - The edge is a real flux line of plasma + magnets, the one that encloses the area the plasma has at its present heat.
   - Sideways and up/down the plasma is pushed by the magnets and, outwards, by its own hoop force. A tall plasma is unstable up/down.
   - A fast loop (PID, 50 times a second, limited strength) holds it in the middle. The slower magnets should take the steady load off it.
   - Every magnet arrives late: power supply, then the metal wall that lets its field through slowly.
   Lost: the edge touches the wall for a second, or the flux line opens. */
export const NG = 8,
  NR = 64;
const EL = [0.95, 1.2],
  MG = [1.1, 1.36],
  ANG = Array.from({ length: NG }, (_, i) => (i * Math.PI) / 4) /* 0 = top, clockwise */,
  ell = (e, a) => 1 / Math.hypot(Math.sin(a) / e[0], Math.cos(a) / e[1]);
export const MAG = ANG.map((a) => [ell(MG, a) * Math.sin(a), ell(MG, a) * Math.cos(a)]),
  wall = (a) => ell(EL, a);
export const START = [10, 0, -12, 0, 10, 0, 6, 0];
const DIR = Array.from({ length: NR }, (_, i) => {
    const a = (i * 2 * Math.PI) / NR;
    return [Math.sin(a), Math.cos(a)];
  }),
  FULL = 1 /* a magnet at 100 carries this share of the plasma current */,
  FMAX = 0.55,
  DRAG = 0.3,
  WALL = [5, 3.5, 4, 3, 5, 3.5, 6, 3];
export class Plasma {
  constructor(seed = 1) {
    this.s = seed >>> 0 || 1;
    this.reset();
  }
  reset() {
    this.t = 0;
    this.cmd = [...START];
    this.sup = [...START];
    this.I = START.map((x) => x / 100);
    this.gain = Array(NG).fill(1);
    this.map = ANG.map((_, i) => i);
    this.heat = 0;
    this.burst = 0;
    this.dust = 0;
    this.w = [0, 0, 0];
    this.x = [0, 0];
    this.v = [0, 0];
    this.f = [0, 0];
    this.in = [0, 0];
    this.r = Array(NR).fill(0.74);
    this.touch = 0;
    this.lost = null;
    const q = this.quiet;
    this.quiet = true;
    for (let i = 0; i < 400; i++) this.step(0.1);
    this.quiet = q || false;
    this.t = 0;
    return this;
  }
  rnd() {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  g() {
    return Math.sqrt(-2 * Math.log(1 - this.rnd())) * Math.cos(6.2832 * this.rnd());
  }
  copy() {
    const c = Object.create(Plasma.prototype);
    Object.assign(c, this);
    for (const k of ["cmd", "sup", "I", "gain", "map", "w", "x", "v", "f", "in", "r"]) c[k] = [...this[k]];
    return c;
  }
  /* pull on the plasma current at its middle: magnets, plus the hoop force to the right */
  force() {
    let a = 0.25 * (1 + this.heat + 0.05 * this.w[0]),
      b = 0;
    for (let j = 0; j < NG; j++) {
      const dx = MAG[j][0] - this.x[0],
        dy = MAG[j][1] - this.x[1],
        q = (FULL * this.I[j]) / (dx * dx + dy * dy);
      a += q * dx;
      b += q * dy;
    }
    return [a, b + 0.012 * this.w[1]];
  }
  step(dt) {
    if (this.lost) return;
    this.t += dt;
    const n = this.quiet ? 0 : Math.sqrt(dt);
    for (let i = 0; i < 3; i++) this.w[i] += (-this.w[i] * dt) / 40 + n * this.g() * 0.2;
    this.burst = Math.max(0, this.burst - dt);
    this.dust = Math.max(0, this.dust - dt);
    this.heat += (((this.burst ? 0.5 : 0) - (this.dust ? 0.4 : 0) - this.heat) * dt) / 4;
    for (let i = 0; i < NG; i++) {
      this.sup[i] += ((this.cmd[this.map[i]] * this.gain[i] - this.sup[i]) * dt) / 0.8;
      this.I[i] += ((this.sup[i] / 100 - this.I[i]) * dt) / WALL[i];
    }
    /* the fast loop, five times per 0.1 s */
    const h = 0.02;
    for (let k = Math.round(dt / h); k > 0; k--) {
      const F = this.force();
      for (let c = 0; c < 2; c++) {
        const want = -(4 * this.x[c] + this.in[c] + 0.5 * this.v[c]),
          lim = Math.max(-FMAX, Math.min(FMAX, want));
        if (want == lim) this.in[c] += 5 * this.x[c] * h;
        this.f[c] += ((lim - this.f[c]) * h) / 0.05;
        this.v[c] = (F[c] + this.f[c]) / DRAG;
        this.x[c] += this.v[c] * h;
      }
      if (Math.hypot(...this.x) > 0.5) return this.lose("drift");
    }
    this.edge();
    if (this.lost) return;
    const g = Math.min(...this.gaps());
    this.touch = g < 0 ? this.touch + dt : 0;
    if (this.touch > 1) this.lose("wall");
  }
  lose(why) {
    this.lost = why;
  }
  /* move the edge onto the flux line that encloses the right area (Newton, starting from the last edge) */
  edge() {
    const A = Math.PI * 0.74 ** 2 * (1 + 0.22 * this.heat + 0.012 * this.w[2]);
    const B = [0, 0];
    for (let j = 0; j < NG; j++) {
      const dx = MAG[j][0] - this.x[0],
        dy = MAG[j][1] - this.x[1],
        q = (FULL * this.I[j]) / (dx * dx + dy * dy);
      B[0] -= q * dx;
      B[1] -= q * dy;
    }
    for (let it = 0; it < 2; it++) {
      let s0 = 0,
        s1 = 0,
        area = 0;
      const ps = [],
        dp = [];
      for (let k = 0; k < NR; k++) {
        const r = this.r[k],
          [ex, ey] = DIR[k],
          X = this.x[0] + r * ex,
          Y = this.x[1] + r * ey;
        let p = -Math.log(r),
          d = -1 / r;
        for (let j = 0; j < NG; j++) {
          const dx = X - MAG[j][0],
            dy = Y - MAG[j][1],
            q = dx * dx + dy * dy,
            I = FULL * this.I[j];
          p -= 0.5 * I * Math.log(q);
          d -= (I * (dx * ex + dy * ey)) / q;
        }
        /* the fast loop's field, and the hoop force seen as a field, are the same everywhere: together they cancel the push at the middle */
        p += r * (B[0] * ex + B[1] * ey);
        d += B[0] * ex + B[1] * ey;
        if (d > -0.25) return this.lose("open");
        ps.push(p);
        dp.push(d);
        area += r * r;
        s0 += (r * p) / d;
        s1 += r / d;
      }
      const w = Math.PI / NR;
      area *= w;
      const c = ((A - area) / (2 * w) + s0) / s1;
      for (let k = 0; k < NR; k++)
        this.r[k] = Math.max(0.1, this.r[k] + Math.max(-0.05, Math.min(0.05, (c - ps[k]) / dp[k])));
    }
  }
  gaps() {
    return ANG.map((a, i) => {
      const k = (i * NR) / NG;
      return 100 * (wall(a) - this.r[k] - this.x[0] * DIR[k][0] - this.x[1] * DIR[k][1]);
    });
  }
  /* eight distances to the wall in cm, then the load of the fast loop sideways and up/down in % */
  read() {
    const y = [...this.gaps(), (100 * this.f[0]) / FMAX, (100 * this.f[1]) / FMAX];
    return this.quiet ? y : y.map((v, i) => v + (i < NG ? 0.15 : 1.2) * this.g());
  }
  outline() {
    return this.r.map((r, k) => [this.x[0] + r * DIR[k][0], this.x[1] + r * DIR[k][1]]);
  }
  event(i, a = 0) {
    if (i == 0) this.burst = 40;
    if (i == 1) this.dust = 25;
    if (i == 2) this.x[1] += 0.1;
    if (i == 3) this.gain[a] = 0;
    if (i == 4) [this.map[0], this.map[2]] = [this.map[2], this.map[0]];
    if (i == 9) {
      this.gain.fill(1);
      this.map = ANG.map((_, i) => i);
      this.burst = this.dust = 0;
    }
  }
}
/* gaps the plasma really has with these magnet settings, everything settled and quiet: used to make targets that can be reached */
export function settle(cmd) {
  const p = new Plasma(1);
  p.quiet = true;
  p.cmd = [...cmd];
  for (let i = 0; i < 600; i++) p.step(0.1);
  return p;
}
/* a target that can be reached: these settings, corrected until the fast loop has nothing left to do */
export function shape(cmd) {
  const u = [...cmd];
  let p;
  for (let k = 0; k < 6; k++) {
    p = settle(u);
    if (p.lost) return null;
    const [a, b] = p.read().slice(NG);
    if (Math.hypot(a, b) < 0.5) break;
    u[2] += a * 0.3;
    u[6] -= a * 0.3;
    u[0] += b * 0.37;
    u[4] -= b * 0.37;
  }
  return { cmd: u, gaps: p.gaps(), low: Math.min(...p.gaps()), line: p.outline() };
}
/* the list for the controller. Magnets in % (plus pulls, minus pushes), distances to the wall in cm (as far as anyone should let them go), load of the fast loop in %. */
export const LIST = {
  mvs: Array.from({ length: NG }, () => ({ lo: -30, hi: 30, speed: 2 })),
  cvs: [
    ...[42, 30, 26, 30, 42, 32, 23, 32].map((g) => ({ lo: g - 10, hi: g + 10, target: g, tol: 1.5 })),
    { lo: -100, hi: 100, target: 0, tol: 15 },
    { lo: -100, hi: 100, target: 0, tol: 15 },
  ],
};
