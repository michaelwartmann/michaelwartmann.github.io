/* The shower. Only the page and the tests know this file; the controller never does. Time in seconds, flow in l/min, °C. */
export class Shower {
  constructor(seed = 1, old = false) {
    const H = (this.H = old === true ? OLD : old || { play: 0.35, hose: 0.42 });
    this.old = !!old;
    this.lit = 1;
    this.line = [[H.line || 0, 16]];
    this.lv = H.line || 0;
    this.kit = 0;
    this.kp = 0;
    this.kq = 0;
    this.kn = 20;
    this.s = seed >>> 0 || 1;
    this.t = 0;
    this.cmd = [22, 46];
    this.pos = [22, 46];
    this.Th = 57;
    this.Tc = 11;
    this.Ph = 3;
    this.Pc = 3;
    this.dTh = 0;
    this.lime = 1;
    this.flush = 0;
    this.tap = 0;
    this.cold = 0;
    this.swap = 0;
    this.w = [0, 0, 0];
    this.hose = [];
    this.vol = 0;
    this.f = 0;
    this.pipe = 20;
    this.sens = 20;
    this.fl = 0;
    this.quiet = false;
    for (let i = 0; i < 600; i++) this.step(0.1);
    this.t = 0;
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
    const c = Object.create(Shower.prototype);
    Object.assign(c, this, {
      cmd: [...this.cmd],
      pos: [...this.pos],
      w: [...this.w],
      hose: this.hose.map((x) => [...x]),
      line: this.line.map((x) => [...x]),
    });
    return c;
  }
  step(dt) {
    this.t += dt;
    const n = this.quiet ? 0 : Math.sqrt(dt);
    for (let i = 0; i < 3; i++)
      this.w[i] += (-this.w[i] * dt) / 40 + n * this.g() * 0.16; /* slow wander: boiler, both pressures */
    for (let i = 0; i < 2; i++) {
      const d = this.cmd[i] - this.pos[i];
      const H = this.H;
      if (Math.abs(d) > (this.old ? H.play : 0.7)) this.pos[i] = this.cmd[i] - Math.sign(d) * H.play;
    } /* sticky taps */
    this.flush = Math.max(0, this.flush - dt);
    this.tap = Math.max(0, this.tap - dt);
    if (this.cold) this.dTh += ((-13 - this.dTh) * dt) / 50;
    else this.dTh += ((0 - this.dTh) * dt) / 25;
    const ramp = (x, T) => Math.min(1, x / 3, (T - x) / 1.5 + 0.001),
      fl = this.flush ? ramp(this.flush, 25) : 0,
      tp = this.tap ? ramp(this.tap, 40) : 0;
    /* old house: somebody in the kitchen keeps opening the hot tap */
    if (this.old && !this.quiet) {
      this.kn -= dt;
      if (this.kn <= 0) {
        this.kit = 6 + this.rnd() * 16;
        this.kq = 0.3 + 0.7 * this.rnd();
        this.kn = this.kit + (10 + this.rnd() * 50) / (this.H.busy || 1e-3);
      }
    }
    this.kit = Math.max(0, this.kit - dt);
    if (this.old) this.kp += (((this.kit ? this.kq : 0) - this.kp) * dt) / 0.8;
    const ph = this.Ph + 0.06 * this.w[1] - 1.1 * tp - 0.9 * this.kp,
      pc = this.Pc + 0.06 * this.w[2] - 1.25 * fl,
      cv = (p) => 9.5 * Math.pow(Math.max(p, 0) / 100, 1.45),
      s = this.swap,
      a = cv(this.pos[s]) * this.lime,
      b = cv(this.pos[1 - s]);
    let lo = 0,
      hi = 4;
    for (let i = 0; i < 22; i++) {
      const P = (lo + hi) / 2,
        q = a * Math.sqrt(Math.max(0, ph - P)) + b * Math.sqrt(Math.max(0, pc - P));
      q > 9 * Math.sqrt(P) ? (lo = P) : (hi = P);
    }
    const qh = a * Math.sqrt(Math.max(0, ph - lo)),
      qc = b * Math.sqrt(Math.max(0, pc - lo)),
      F = qh + qc;
    this.f = F;
    let Th = this.Th + this.dTh + 1.2 * this.w[0];
    /* old house: a small gas heater (more hot water is colder water) that swings, at the far end of a 2 litre line */
    if (this.old) {
      const made =
          Math.min(Th, this.Tc + this.heat(qh + 4 * this.kp, dt) / Math.max(1, qh + 4 * this.kp)) +
          (this.quiet || !this.lit ? 0 : this.H.swing * Math.sin(this.t / this.H.per)),
        dv = (qh * dt) / 60;
      this.line.push([dv, made]);
      this.lv += dv;
      Th = this.line[0][1];
      while (this.line.length > 1 && this.lv - this.line[0][0] >= this.H.line) {
        this.lv -= this.line.shift()[0];
        Th = this.line[0][1];
      }
    }
    const Tm = F > 0.05 ? (qh * Th + qc * this.Tc) / F : 20;
    this.pipe += ((Tm - this.pipe) * dt) / 1.6;
    const dv = (F * dt) / 60;
    this.hose.push([dv, this.pipe]);
    this.vol += dv;
    let out = this.hose[0][1];
    while (this.hose.length > 1 && this.vol > this.H.hose) {
      const x = this.hose.shift();
      this.vol -= x[0];
      out = x[1];
    }
    this.out = out;
    this.sens += ((out - this.sens) * dt) / 1.5;
    this.fl += ((F - this.fl) * dt) / 0.4;
  }
  /* a heater that quits: below its minimum flow the flame goes out, and it needs a few seconds of good flow to light again */
  heat(q, dt) {
    const H = this.H;
    if (!H.quit) return H.heat;
    if (q < H.quit) this.lit = 0;
    else if (this.lit < 1 && q > H.quit * 1.1) this.lit = Math.min(1, this.lit + dt / 4);
    return this.lit == 1 ? H.heat : 0;
  }
  /* both taps shut, cold water standing in the pipes */
  close() {
    this.cmd = [0, 0];
    this.pos = [0, 0];
    this.line = this.H.line ? [[this.H.line, 16]] : [];
    this.lv = this.H.line || 0;
    this.hose = [[this.H.hose, 18]];
    this.vol = this.H.hose;
    this.pipe = this.sens = this.out = 18;
    this.f = this.fl = 0;
    this.lit = 0;
    return this;
  }
  read() {
    return this.quiet ? [this.sens, this.fl] : [this.sens + 0.12 * this.g(), this.fl + 0.07 * this.g()];
  }
  event(i) {
    if (i == 0) this.flush = 25;
    if (i == 1) this.tap = 40;
    if (i == 2) this.cold = 1;
    if (i == 3) this.lime = 0.6;
    if (i == 4) this.swap = 1 - this.swap;
    if (i == 9) {
      this.swap = 0;
      this.cold = 0;
      this.lime = 1;
      this.flush = 0;
      this.tap = 0;
    }
  }
}
/* play: half the dead travel of a tap; hose, line: litres; heat: 14.3 x kW, so 265 is about 18 kW; swing in °C, per in s/2pi; busy: how often the kitchen; quit: least hot flow */
export const OLD = { play: 5, hose: 0.9, line: 2, heat: 265, swing: 3.5, per: 5.5, busy: 1, quit: 0 };
/* any shower: a random house, from decent to awful */
export function house(seed) {
  let s = seed * 7919 + 13;
  const u = () => {
      s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 12), 0x297a2d39);
      t ^= t >>> 15;
      return (t >>> 0) / 4294967296;
    },
    m = (a, b) => a + (b - a) * u();
  for (let i = 0; i < 5; i++) u();
  return {
    play: u() < 0.25 ? 0.35 : m(1, 8),
    hose: m(0.3, 1),
    line: m(0.3, 4),
    heat: m(220, 420),
    swing: u() < 0.3 ? m(0, 0.5) : m(0.5, 6),
    per: m(3, 10),
    busy: u() < 0.3 ? 0 : m(0.2, 2),
    quit: u() < 0.35 ? m(1.5, 3) : 0,
  };
}
export const LIST = {
  mvs: [
    { lo: 0, hi: 100, speed: 6 },
    { lo: 0, hi: 100, speed: 6 },
  ],
  cvs: [
    { lo: 15, hi: 48, target: 38, tol: 1, max: 43 },
    { lo: 3, hi: 15, target: 9, tol: 0.7 },
  ],
};
