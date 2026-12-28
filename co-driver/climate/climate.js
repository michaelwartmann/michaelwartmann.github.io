/* A small Earth. Only the page and the tests know this file; the controller never does. Time in years, 0 = 2026.
   - Three bands (north of 30°N, tropics, south of 30°S), each a surface over a deep ocean, joined by heat transport.
   - CO2 piles up: four stores in the style of Joos et al. 2013, set so that today's emissions add 2.5 ppm a year. A fifth of every tonne stays for good, so CO2 is a tank that fills, not a flow that settles.
   - Methane comes and goes in about nine years.
   - Burning less also cleans the air, and dirty air cools. So cutting CO2 warms a little first: an inverse response.
   - Sunshade: droplets in the stratosphere, about a year late, and gone a year after nobody renews them. It cools, it dries, it leaves the CO2 where it is.
   - Every Earth gets its own climate sensitivity, because nobody knows ours exactly.
   Starting point: 427.7 ppm, 43.3 Gt CO2 a year (Global Carbon Budget 2026); 1.37 °C, 3.1 W/m2, 1.12 W/m2 imbalance (Forster et al. 2026). */
const A = [0.25, 0.5, 0.25],
  C = [5.5, 8, 11] /* surface heat capacity, W yr/m2/K */,
  CD = [80, 100, 140],
  LAM = [1.08, 1.72, 1.46],
  GAM = [0.75, 0.8, 1.7],
  EXCH = 0.5,
  MOIST = [0.55, -0.35, 0.15] /* a warmer world carries more heat out of the tropics, mostly north */,
  T0 = [1.95, 1.15, 1.2] /* today, K above 1850-1900 */,
  JA = [0.18, 0.15, 0.37, 0.3],
  JT = [1e9, 300, 30, 2.5],
  GT = 7.8 /* Gt CO2 per ppm */,
  SOIL = 220 /* natural methane, Mt a year */;
const mix = { n: [2.4, 0.7, 0.2], t: [0.6, 1.4, 0.6], s: [0.2, 0.7, 2.4], dirt: [2.2, 0.8, 0.2], ci: [1.6, 0.5, 1.4] };
const PAST = [[1750, 0.3], [1850, 2.9], [1900, 5.5], [1950, 11], [1960, 15], [1970, 20], [1980, 24], [1990, 28], [2000, 30], [2010, 39], [2020, 40], [2026, 43.3]];
const STORES = (() => {
  const b = [0, 0, 0, 0];
  for (let y = 1750; y < 2026; y += 0.25) {
    const i = PAST.findIndex((p) => p[0] > y),
      [a, e] = PAST[i - 1],
      [z, f] = PAST[i],
      E = e + ((f - e) * (y - a)) / (z - a);
    for (let k = 0; k < 4; k++) b[k] += 0.25 * ((JA[k] * E) / GT - b[k] / JT[k]);
  }
  const s = (427.7 - 278) / b.reduce((x, v) => x + v, 0);
  return b.map((v) => v * s);
})();
const range = (lo, hi, speed) => ({ lo, hi, speed });
/* the two lists. simple: 3 handles, 3 readings. hard: the shade in three places and thinner ice clouds, 6 handles, 6 readings */
const CO2 = range(-25, 45, 1.5),
  CH4 = range(80, 420, 10);
export const LISTS = {
  simple: {
    mvs: [CO2, CH4, range(0, 4, 0.15)],
    cvs: [
      { lo: 0, hi: 3, target: 1.5, tol: 0.12, max: 2 },
      { lo: 330, hi: 520, target: 420, tol: 4 },
      { lo: 900, hi: 2300, target: 1650, tol: 50 },
    ],
  },
  hard: {
    mvs: [CO2, CH4, range(0, 1.6, 0.08), range(0, 1.6, 0.08), range(0, 1.6, 0.08), range(0, 1.6, 0.08)],
    cvs: [
      { lo: 0, hi: 3, target: 1.5, tol: 0.12, max: 2 },
      { lo: 330, hi: 520, target: 420, tol: 4 },
      { lo: 900, hi: 2300, target: 1650, tol: 50 },
      { lo: -1, hi: 2.5, target: 0.7, tol: 0.15 },
      { lo: -1, hi: 1.8, target: 0.4, tol: 0.12 },
      { lo: -2, hi: 6, target: 2, tol: 0.4 },
    ],
  },
};
export const STARTS = { simple: [43.3, 370, 0], hard: [43.3, 370, 0, 0, 0, 0] };
export const LOOK = 0.5,
  RAMP = 50,
  LEN = 125,
  DT = 0.05;
export class Earth {
  constructor(seed = 1, kind = "simple") {
    this.s = seed >>> 0 || 1;
    this.kind = kind;
    this.reset();
  }
  reset() {
    const u = STARTS[this.kind];
    this.t = 0;
    this.cmd = [...u];
    this.map = u.map((_, i) => i);
    this.act = [...u];
    this.b = [...STORES];
    this.m = 1936;
    this.sens = 0.88 + 0.26 * this.rnd();
    this.T = [...T0];
    this.w = [0, 0, 0];
    this.up = { fire: 0 };
    this.ash = 0;
    this.ice = 0;
    this.lazy = 1;
    this.grounded = false;
    this.lost = null;
    this.force();
    /* the deep ocean is where it has to be for the bands to warm by 0.027 K a year today */
    const mean = this.mean(this.T);
    this.D = this.T.map((T, i) => T - (this.F[i] - this.lam(i) * T - EXCH * (T - mean) + MOIST[i] * mean - 0.027 * C[i]) / GAM[i]);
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
    const c = Object.create(Earth.prototype);
    Object.assign(c, this);
    for (const k of ["cmd", "map", "act", "b", "T", "D", "w"]) c[k] = [...this[k]];
    c.up = { ...this.up };
    return c;
  }
  mean(v) {
    return A[0] * v[0] + A[1] * v[1] + A[2] * v[2];
  }
  lam(i) {
    return LAM[i] * this.sens - (i == 1 ? 0 : 0.25 * this.ice);
  }
  ppm() {
    return 278 + this.b[0] + this.b[1] + this.b[2] + this.b[3];
  }
  force() {
    const a = this.act,
      fc = 5.67 * Math.log(this.ppm() / 278),
      fm = 0.036 * (Math.sqrt(this.m) - 27),
      dirt = (0.5 * Math.max(0, a[0])) / 43.3,
      sh = this.kind == "simple" ? [a[2] / 3, a[2] / 3, a[2] / 3, 0] : a.slice(2);
    this.shade = sh[0] + sh[1] + sh[2];
    this.F = A.map((_, i) => fc + fm + 0.62 - dirt * mix.dirt[i] - sh[0] * mix.n[i] - sh[1] * mix.t[i] - sh[2] * mix.s[i] - sh[3] * mix.ci[i] - this.ash * mix.t[i]);
    this.wet = -0.6 * (fc - sh[3]);
  }
  run(y) {
    for (let n = Math.round(y / DT); n > 0; n--) this.step(DT);
  }
  step(dt) {
    this.t += dt;
    const L = LISTS[this.kind].mvs,
      z = this.quiet ? 0 : Math.sqrt(2 * dt);
    for (let i = 0; i < 3; i++) this.w[i] += (-this.w[i] * dt) / [1, 8, 5][i] + (z * this.g()) / Math.sqrt([1, 8, 5][i]);
    for (const k in this.up) this.up[k] = Math.max(0, this.up[k] - dt);
    this.ash *= Math.exp(-dt / 1.1);
    this.cmd.forEach((_, i) => {
      const j = this.map[i],
        a = L[i],
        b = L[j];
      let c = a.lo + ((this.cmd[j] - b.lo) * (a.hi - a.lo)) / (b.hi - b.lo);
      if (i == 0 && this.lazy < 1) c = 43.3 + (c - 43.3) * this.lazy;
      if (i > 1 && this.grounded) c = 0;
      this.act[i] += ((c - this.act[i]) * dt) / (i < 2 ? 0.7 : 1);
    });
    const T = this.mean(this.T),
      E = this.act[0] + 1.2 * this.w[1] + 1.5 * (T - 1.37) + (this.up.fire ? 12 : 0);
    for (let k = 0; k < 4; k++) this.b[k] += dt * ((JA[k] * E) / GT - this.b[k] / JT[k]);
    this.m += dt * ((this.act[1] + SOIL + 5 * this.w[2]) / 2.75 - this.m / 9.1);
    this.force();
    const q = this.T.map((t, i) => (this.F[i] - this.lam(i) * t - EXCH * (t - T) + MOIST[i] * T - GAM[i] * (t - this.D[i])) / C[i]);
    for (let i = 0; i < 3; i++) {
      this.D[i] += (dt * GAM[i] * (this.T[i] - this.D[i])) / CD[i];
      this.T[i] += dt * q[i];
    }
  }
  /* °C above 1850-1900, CO2 ppm, methane ppb | north minus south °C, poles minus tropics °C, rain % */
  read() {
    const n = this.quiet ? () => 0 : () => this.g(),
      nino = 0.07 * this.w[0],
      T = this.mean(this.T),
      y = [T + nino + 0.015 * n(), this.ppm() + 0.15 * n(), this.m + 2 * n()];
    if (this.kind == "simple") return y;
    return [...y, this.T[0] - this.T[2] + 0.04 * n(), (this.T[0] + this.T[2]) / 2 - this.T[1] - 0.5 * nino + 0.03 * n(), 2.5 * (T + nino) + this.wet + 0.12 * n()];
  }
  imbalance() {
    return A.reduce((s, a, i) => s + a * (this.F[i] - this.lam(i) * this.T[i]), 0);
  }
  /* trouble: 0 big volcano, 1 forests burn for ten years, 2 ice melts and the planet gets darker, 3 a third of the CO2 plan is not done,
     4 the shade fleet is grounded, 5 two handles swapped, 9 repair */
  event(i) {
    if (i == 0) this.ash = 4;
    if (i == 1) this.up.fire = 10;
    if (i == 2) this.ice = 1;
    if (i == 3) this.lazy = 0.67;
    if (i == 4) this.grounded = true;
    if (i == 5) this.map = this.cmd.map((_, k) => (k == 1 ? 2 : k == 2 ? 1 : k));
    if (i == 9) {
      this.map = this.cmd.map((_, k) => k);
      this.up.fire = this.ice = this.ash = 0;
      this.lazy = 1;
      this.grounded = false;
    }
  }
}
/* What the controller is told. CO2 is a tank, and a tank never settles, so it gets how fast the level rises (ppm a year)
   instead of the level, and the target for that follows from how far the level is from its goal. Everything else goes through as it is. */
export class Tank {
  constructor() {
    this.p = [];
  }
  list(l, y) {
    const c = structuredClone(l),
      v = c.cvs[1];
    c.cvs[1] = { lo: -6, hi: 6, target: Math.max(-3, Math.min(2.5, (v.target - y[1]) / PULL)), tol: 0.35 };
    return c;
  }
  read(y) {
    this.p.push(y[1]);
    if (this.p.length > 3) this.p.shift();
    const n = this.p.length - 1,
      z = [...y];
    z[1] = n ? (this.p[n] - this.p[0]) / n / LOOK : 2.5;
    return z;
  }
}
export const PULL = 8; /* years in which a gap in CO2 should close */
