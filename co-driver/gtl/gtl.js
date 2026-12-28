/* A GTL-style reactor with recycle: gas to wax (Fischer-Tropsch), n CO + 2n H2 -> (CH2)n + n H2O. Only the page and the tests know this file.
   Pilot plant size. Time in minutes, gas in mol/min, reactor well mixed (a stand-in for a small tube reactor).
   - Fresh gas (H2 and CO, a little nitrogen) joins the recycled gas and goes through the reactor. Water and wax are condensed out, most of
     the rest goes back, a small purge leaves. What the reaction doesn't eat in the right proportion piles up in the loop.
   - The reaction is hot (165 kJ per mol CO). Boiling water around it takes the heat away; its temperature is the handle.
     Hotter means faster means hotter: the temperature shoots over before it settles, because a warm reactor first eats the gas stored in the loop.
     Too cold at high load, and the unused gas piles up until the pressure trips. Lost: 248 °C or 31 bar, then the crew has to start again.
   - Hotter also means lighter product: more methane, less wax. */
const HR = 165,
  R = 8.314e-3,
  VOL = 300 /* mol of gas in the loop at 20 bar */,
  REC = 60 /* recycle compressor, mol/min */,
  TREF = 498,
  KK = 0.2;
export const START = [25, 2.1, 203, 3.8]; /* fresh gas mol/min, its H2/CO, boiling water °C, purge mol/min */
export class Reactor {
  constructor(seed = 1) {
    this.s = seed >>> 0 || 1;
    this.reset();
  }
  reset(cmd = START) {
    this.t = 0;
    this.cmd = [...cmd];
    this.map = [0, 1, 2, 3];
    this.stick = [0, 0, 0, 0];
    this.pos = [...cmd];
    this.act = [...cmd];
    this.n = [48, 24, 10, 8]; /* loop: H2, CO, N2, light gas */
    this.T = cmd[2] + 8;
    this.wax = 0.89;
    this.make = 8;
    this.cat = 1;
    this.foul = 1;
    this.w = [0, 0, 0, 0];
    this.up = { lean: 0, comp: 0, nitro: 0 };
    this.lost = null;
    const q = this.quiet;
    this.quiet = this.start = true;
    this.run(2400);
    this.quiet = q || false;
    this.start = false;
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
    const c = Object.create(Reactor.prototype);
    Object.assign(c, this);
    for (const k of ["cmd", "map", "stick", "pos", "act", "n", "w"]) c[k] = [...this[k]];
    c.up = { ...this.up };
    return c;
  }
  run(min) {
    for (let n = Math.round(min / 0.05); n > 0; n--) this.step(0.05);
  }
  step(dt) {
    if (this.lost) return;
    this.t += dt;
    const { n, up } = this,
      z = this.quiet ? 0 : Math.sqrt((2 * dt) / 200);
    for (let i = 0; i < 4; i++) this.w[i] += (-this.w[i] * dt) / 200 + z * this.g();
    for (const k in up) up[k] = Math.max(0, up[k] - dt);
    for (let i = 0; i < 4; i++) {
      const j = this.map[i],
        a = LIST.mvs[i],
        b = LIST.mvs[j],
        c = a.lo + ((this.cmd[j] - b.lo) * (a.hi - a.lo)) / (b.hi - b.lo),
        s = this.stick[i];
      this.pos[i] = Math.max(c - s, Math.min(c + s, this.pos[i]));
      this.act[i] += ((this.pos[i] - this.act[i]) * dt) / [1.5, 3, 6, 1][i];
    }
    const Fr = this.act[0] * (1 + 0.012 * this.w[0]),
      h = this.act[1] * (1 + 0.006 * this.w[1] - (up.lean ? 0.04 : 0)),
      n2 = 0.015 + 0.002 * this.w[2] + (up.nitro ? 0.03 : 0),
      Tw = this.act[2] + 0.25 * this.w[3],
      tot = n[0] + n[1] + n[2] + n[3],
      rec = REC * (up.comp ? 0.75 : 1),
      p = (tot / VOL) * 20,
      flow = Fr + rec;
    /* what enters the reactor, and the exit partial pressures (well mixed, water stays in until it is condensed) */
    const inCO = (Fr * (1 - n2)) / (1 + h) + (rec * n[1]) / tot,
      inH = (Fr * (1 - n2) * h) / (1 + h) + (rec * n[0]) / tot;
    const k = KK * this.cat * Math.exp((-95 / R) * (1 / (this.T + 273.15) - 1 / TREF));
    let r = this.rate || 5;
    for (let it = 0; it < 2; it++) {
      const co = Math.max(0.01, inCO - r),
        hh = Math.max(0.01, inH - 2.05 * r),
        all = Math.max(5, flow - 2.05 * r),
        pc = (p * co) / all,
        ph = (p * hh) / all;
      const v = (12 * k * pc * ph) / (1 + 0.55 * pc) ** 2;
      r += 0.3 * (Math.min(v, inCO * 0.97, inH * 0.47) - r);
    }
    this.rate = Math.max(0, r);
    const ratio = Math.max(0.2, (inH - 2.05 * r) / Math.max(0.05, inCO - r)),
      alpha = Math.max(0.7, Math.min(0.96, 0.9 - 0.0022 * (this.T - 225) - 0.012 * (ratio - 1.8))),
      ch4 = Math.min(0.4, 0.06 + 0.004 * (this.T - 225) + 0.02 * (ratio - 1.8));
    /* loop gas; a pressure control on the purge would hide the pile-up, so the pressure is a reading */
    const pu = this.act[3];
    n[0] += dt * ((Fr * (1 - n2) * h) / (1 + h) - (2 + Math.max(0, ch4)) * r - (pu * n[0]) / tot);
    n[1] += dt * ((Fr * (1 - n2)) / (1 + h) - r - (pu * n[1]) / tot);
    n[2] += dt * (Fr * n2 - (pu * n[2]) / tot);
    n[3] += dt * (Math.max(0, ch4) * r - (pu * n[3]) / tot);
    for (let i = 0; i < 4; i++) n[i] = Math.max(0.2, n[i]);
    const ua = 50 * this.foul;
    this.T += (dt * (HR * r - ua * (this.T - Tw) - 0.03 * flow * (this.T - 180))) / 250;
    this.wax += ((alpha - this.wax) * dt) / 45;
    this.make += (((14 * r * (1 - ch4) * 60) / 1000 - this.make) * dt) / 8;
    this.now = { r, ratio, p, ch4, conv: (100 * r) / inCO, hot: this.T - Tw, x: n.map((v) => v / tot) };
    if (!this.start && (this.T > 248 || p > 31)) this.lost = this.T > 248 ? "runaway" : "pressure";
  }
  /* product kg/h, reactor °C, H2/CO in the loop, loop pressure bar, wax quality (chain growth in %) */
  read() {
    const y = [this.make, this.T, this.n[0] / this.n[1], this.now.p, 100 * this.wax],
      s = [0.04, 0.12, 0.015, 0.08, 0.05];
    return this.quiet ? y : y.map((v, i) => v + s[i] * this.g());
  }
  event(i) {
    if (i == 0) this.up.lean = 360;
    if (i == 1) this.up.comp = 360;
    if (i == 2) this.up.nitro = 360;
    if (i == 3) this.foul = 0.85;
    if (i == 4) this.cat = 0.75;
    if (i == 5) this.stick = [1, 0.01, 0.8, 0.3];
    if (i == 6) this.map = [3, 1, 2, 0];
    if (i == 9) {
      this.map = [0, 1, 2, 3];
      this.stick = [0, 0, 0, 0];
      this.foul = this.cat = 1;
      for (const k in this.up) this.up[k] = 0;
    }
  }
  /* after a loss: a new start at the usual settings, with whatever is broken still broken */
  again() {
    const k = [this.map, this.stick, this.foul, this.cat, this.t];
    this.reset();
    [this.map, this.stick, this.foul, this.cat, this.t] = k;
  }
}
export function settle(cmd) {
  const c = new Reactor(1);
  c.quiet = true;
  c.reset(cmd);
  return c;
}
/* the list for the controller: fresh gas mol/min, its H2/CO, boiling water °C, purge mol/min; readings as in read() */
export const LIST = {
  mvs: [
    { lo: 12, hi: 42, speed: 1 },
    { lo: 1.95, hi: 2.25, speed: 0.01 },
    { lo: 190, hi: 216, speed: 0.8 },
    { lo: 1, hi: 8, speed: 0.25 },
  ],
  cvs: [
    { lo: 1, hi: 11, target: 5.6, tol: 0.25 },
    { lo: 205, hi: 245, target: 224, tol: 1.2, max: 235 },
    { lo: 0.8, hi: 4.5, target: 2.3, tol: 0.2 },
    { lo: 6, hi: 31, target: 15, tol: 1, max: 26 },
    { lo: 85, hi: 93, target: 89, tol: 0.35 },
  ],
};
export const LOOK = 6; /* minutes between two looks */
export const RAMP = 35; /* looks: a new goal is approached slowly, load up or down */
export const LEN = 125;
export const TROUBLE = ["hydrogen-poor gas", "recycle compressor weak", "nitrogen slips in", "cooling fouls", "catalyst gets tired", "sticky valves", "fresh gas and purge swapped"];
export function goal(g) {
  for (;;) {
    const F = 26 + 5 * g(),
      u = [F, 2.1 + 0.012 * g(), 203 - 0.35 * (F - 26) + 1.5 * g(), 0.15 * F + 0.35 * g()];
    if (F < 17 || F > 36) continue;
    const c = settle(u),
      y = c.read();
    if (y[1] < 231 && y[2] > 1.7 && y[2] < 3 && y[3] > 11 && y[3] < 21) return y;
  }
}
