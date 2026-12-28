/* The distillation column. Only the page and the tests know this file; the controller never does.
   Methanol and water, a small column like in a mini plant: total condenser with a drum, 10 stages, a boiler. Time in minutes, flows in mol/min.
   - Boiling points and vapour from Antoine and van Laar at the pressure of every stage; the same molar flow up the whole column.
   - Two basic loops hold the levels: what is not sent back as reflux leaves at the top, the rest leaves at the bottom.
   - The packing holds up liquid. Too much vapour and liquid together and it floods: the pressure drop jumps, the separation
     collapses, and it drains only when the load is taken back well below the point where it began. */
const N = 10,
  FEED = 6,
  LOW = 9 /* stages with a thermometer, counted from the top */,
  HIGH = 3,
  MS = 9,
  MD = 40,
  MB = 220,
  EFF = 0.65,
  LAM = 37.5 /* kJ/mol */;
const psat = (T, w) =>
  w ? 1.33322 * 10 ** (8.07131 - 1730.63 / (233.426 + T)) : 1.33322 * 10 ** (8.0724 - 1574.99 / (238.87 + T)); /* mbar */
const gam = (x) => {
  const a = 0.8041,
    b = 0.5619,
    d = a * x + b * (1 - x);
  return [Math.exp(a * ((b * (1 - x)) / d) ** 2), Math.exp(b * ((a * x) / d) ** 2)];
};
/* one Newton step or more towards the boiling point */
function boil(x, P, T, n = 1) {
  const [g, h] = gam(x);
  let m = 0;
  for (; n > 0; n--) {
    const f = (t) => x * g * psat(t, 0) + (1 - x) * h * psat(t, 1),
      v = f(T);
    T += Math.max(-5, Math.min(5, (P - v) / ((f(T + 0.01) - v) / 0.01)));
  }
  m = (x * g * psat(T, 0)) / P;
  return [T, Math.max(0, Math.min(1, m))];
}
export const START = [52, 4.9, 50]; /* reflux: share of the top flow sent back in %, heat kW, cooling % */
export const DT = 0.05;
export class Column {
  constructor(seed = 1) {
    this.s = seed >>> 0 || 1;
    this.reset();
  }
  reset(cmd = START) {
    this.t = 0;
    this.cmd = [...cmd];
    this.map = [0, 1, 2];
    this.stick = [0, 0, 0];
    this.pos = [...cmd];
    this.act = [...cmd];
    this.x = Array.from({ length: N + 2 }, (_, i) => 0.95 - (0.9 * i) / (N + 1)); /* drum, stages, boiler */
    this.T = this.x.map(() => 80);
    this.yy = this.x.map((v) => v);
    this.L = Array(N + 2).fill(0);
    this.P = 1000;
    this.flood = 0;
    this.cap = 1;
    this.w = [0, 0, 0, 0];
    this.up = { water: 0, pump: 0, warm: 0, cold: 0 };
    const q = this.quiet;
    this.quiet = true;
    this.T = this.x.map((v) => boil(v, 1000, 80, 12)[0]);
    this.run(2400);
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
    const c = Object.create(Column.prototype);
    Object.assign(c, this);
    for (const k of ["cmd", "map", "stick", "pos", "act", "x", "T", "yy", "L", "w"]) c[k] = [...this[k]];
    c.up = { ...this.up };
    return c;
  }
  run(min) {
    for (let n = Math.round(min / DT); n > 0; n--) this.step(DT);
  }
  step(dt) {
    this.t += dt;
    const { x, T, yy, L, up } = this,
      n = this.quiet ? 0 : Math.sqrt((2 * dt) / 240);
    for (let i = 0; i < 4; i++) this.w[i] += (-this.w[i] * dt) / 240 + n * this.g();
    for (const k in up) up[k] = Math.max(0, up[k] - dt);
    for (let i = 0; i < 3; i++) {
      const c = this.cmd[this.map[i]],
        z = this.map[i] == i ? c : LIST.mvs[i].lo + ((c - LIST.mvs[this.map[i]].lo) * (LIST.mvs[i].hi - LIST.mvs[i].lo)) / (LIST.mvs[this.map[i]].hi - LIST.mvs[this.map[i]].lo),
        s = this.stick[i];
      this.pos[i] = Math.max(z - s, Math.min(z + s, this.pos[i]));
      this.act[i] += ((this.pos[i] - this.act[i]) * dt) / [1, 4, 2][i];
    }
    const F = 6.7 * (1 + 0.02 * this.w[0] + (up.pump ? 0.2 : 0)),
      zf = 0.5 + 0.012 * this.w[1] - (up.water ? 0.1 : 0),
      loss = 0.5 + 0.03 * this.w[2] + (up.cold ? 0.45 : 0),
      V = Math.max(0.5, ((this.act[1] - loss) * 60) / LAM),
      R = (V * this.act[0]) / 100;
    /* pressure: what boils against what condenses; the cooler gets warmer water on a hot day */
    const Tw = 16 + 0.5 * this.w[3] + (up.warm ? 7 : 0),
      cond = (0.0029 * this.act[2] * (T[0] - Tw)) * (this.P / 1000);
    this.P = Math.max(500, Math.min(1500, this.P + (V - cond) * 22 * dt));
    /* flooding */
    const load = ((V / 9.6) * (1 + 0.03 * (L[N] - 9))) / this.cap;
    this.load = load;
    this.flood += dt * (load > 1 ? 0.02 + 0.4 * (load - 1) : this.flood > 0.08 && load > 0.86 ? 0.02 : -0.03);
    this.flood = Math.max(0, Math.min(1, this.flood));
    this.dp = 6 * (V / 7) ** 1.8 * (1 + 0.02 * (L[N] - 9)) + 16 * this.flood;
    const E = EFF * (1 - 0.8 * this.flood);
    /* reflux runs down the packing, half a minute per stage */
    let a = R;
    for (let i = 1; i <= N; i++) {
      const inn = a + (i == FEED ? F : 0);
      a = L[i];
      L[i] += ((inn - L[i]) * dt) / 0.5;
    }
    const B = Math.max(0.05, L[N] - V);
    this.flows = { D: V - R, B, V, R, F };
    for (let i = N + 1; i >= 0; i--) {
      const r = boil(x[i], this.P + (this.dp * i) / (N + 1), T[i]);
      T[i] = r[0];
      yy[i] = i == N + 1 ? r[1] : yy[i + 1] + E * (r[1] - yy[i + 1]);
    }
    let over = x[0];
    const xd = x[0],
      Lp = [R, ...L.slice(1)];
    x[0] += (dt * V * (yy[1] - x[0])) / MD;
    over = xd;
    for (let i = 1; i <= N; i++) {
      const o = x[i],
        l = Lp[i - 1];
      x[i] += (dt * (l * (over - o) + (i == FEED ? F * (zf - o) : 0) + V * (yy[i + 1] - yy[i]))) / MS;
      over = o;
    }
    x[N + 1] += (dt * (Lp[N] * (over - x[N + 1]) - V * (yy[N + 1] - x[N + 1]))) / MB;
    for (let i = 0; i < N + 2; i++) x[i] = Math.max(1e-5, Math.min(0.99999, x[i]));
  }
  /* two temperatures in °C, pressure at the top and pressure drop in mbar */
  read() {
    const y = [this.T[HIGH], this.T[LOW], this.P, this.dp],
      s = [0.08, 0.08, 1.2, 0.12];
    return this.quiet ? y : y.map((v, i) => v + s[i] * this.g());
  }
  /* what nobody tells the controller: share of water in the top product and of methanol in the bottom one, mol-% */
  lab() {
    return [100 * (1 - this.x[0]), 100 * this.x[N + 1]];
  }
  event(i) {
    if (i == 0) this.up.water = 600;
    if (i == 1) this.up.pump = 480;
    if (i == 2) this.up.warm = 600;
    if (i == 3) this.up.cold = 600;
    if (i == 4) this.stick = [2, 0.18, 4];
    if (i == 5) this.cap = 0.84;
    if (i == 6) this.map = [1, 0, 2];
    if (i == 9) {
      this.map = [0, 1, 2];
      this.stick = [0, 0, 0];
      this.cap = 1;
      for (const k in this.up) this.up[k] = 0;
    }
  }
}
/* where the column ends up with these handles, everything quiet */
export function settle(cmd) {
  const c = new Column(1);
  c.quiet = true;
  c.reset(cmd);
  return c;
}
/* the list for the controller: reflux %, heat kW, cooling %; two temperatures °C, pressure mbar, pressure drop mbar */
export const LIST = {
  mvs: [
    { lo: 30, hi: 75, speed: 2 },
    { lo: 3, hi: 7, speed: 0.16 },
    { lo: 30, hi: 80, speed: 2 },
  ],
  cvs: [
    { lo: 60, hi: 80, target: 66.7, tol: 0.5 },
    { lo: 65, hi: 100, target: 77, tol: 1.5 },
    { lo: 850, hi: 1150, target: 1000, tol: 10 },
    { lo: 0, hi: 20, target: 6.5, tol: 1, max: 9.5 },
  ],
};
export const LOOK = 8; /* minutes between two looks */
export const TROUBLE = ["water in the feed", "feed pump surges", "warm cooling water", "cold draught", "sticky valves", "fouled packing", "reflux and heat swapped"];
/* a goal that can be reached: where the column settles with some sensible handles. g: normal random numbers */
export function goal(g) {
  for (;;) {
    const u = [54 + 4 * g(), 5 + 0.25 * g(), 51 + 1.5 * g()],
      c = settle(u),
      y = c.read();
    if (Math.abs(y[2] - 1000) < 40 && y[1] > 73 && y[1] < 90 && y[0] < 71 && y[3] < 8) return y;
  }
}
