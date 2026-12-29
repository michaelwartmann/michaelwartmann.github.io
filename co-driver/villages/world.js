/* Nobody at the wheel: 100 villages of 83 million people each, on the small Earth of ../climate/climate.js. Time in years, 0 = 2026.
   There is no controller. Every village looks at itself and its neighbours:
   - below the basics it grows, up to comfort it grows more slowly, above comfort it wants whatever is new, until that gets boring
   - it goes clean faster the cheaper clean is, the more neighbours have done it, and the more trouble it has had itself
   - trouble is local: heat, water, storms. It hurts what a village has; money and know-how let it adapt
   Tendencies (0 to 1) are not orders, only how strongly something happens by itself: see TEND.
   All rules and strengths are invented and plausible. Only the starting point is real. */
import { Earth } from "../climate/climate.js";
export const TEND = ["ai", "energy", "waste", "bored", "rich", "shade", "rock"];
/* place, villages, t CO2 a person (rough, by consumption), spread in degrees */
const AREAS = [
  [40, -95, 4, 15.5, 11], [21, -100, 2, 3.5, 5], [-8, -55, 3, 2.6, 8], [4, -74, 2, 2.2, 5], [-34, -64, 1, 4.5, 3],
  [50, 8, 5, 8, 8], [55, 40, 2, 11, 9], [46, 25, 2, 5, 5],
  [32, 48, 3, 7.5, 6], [28, 32, 2, 2.4, 3], [39, 62, 1, 6, 6],
  [9, 5, 5, 0.8, 6], [6, 36, 5, 0.4, 6], [-3, 22, 3, 0.3, 5], [-20, 28, 3, 2.2, 6], [13, -3, 2, 0.5, 5],
  [27, 78, 10, 2, 5], [16, 78, 7, 2.1, 4], [30, 69, 3, 1, 4], [24, 90, 3, 0.8, 2],
  [33, 114, 11, 8.6, 7], [27, 107, 6, 6.5, 5], [37, 134, 2, 10, 4],
  [15, 102, 4, 3.4, 5], [-6, 109, 4, 2.6, 5], [13, 122, 2, 1.7, 3], [-32, 147, 1, 14, 4], [36, 100, 2, 6, 6],
];
export const COMFORT = 6,
  BASIC = 2,
  N = 100;
const PEOPLE = 0.083 /* billion a village */,
  cl = (x, a, b) => Math.max(a, Math.min(b, x));
export class World {
  constructor(seed = 1, tend = {}, land) {
    this.e = new Earth(seed, "simple");
    this.tend = Object.fromEntries(TEND.map((k) => [k, tend[k] || 0]));
    const r = () => this.e.rnd(),
      g = () => this.e.g();
    const v = (this.v = []);
    for (const [la, lo, n, use, sp] of AREAS)
      for (let i = 0; i < n; i++) {
        let a, b, k = 0;
        do {
          a = la + sp * 0.6 * g();
          b = lo + sp * 0.8 * g();
        } while (land && ++k < 60 && (!land(a, b) || v.some((q) => Math.hypot(q.la - a, q.lo - b) < 3)));
        v.push({ la: a, lo: b, use: use * Math.exp(0.8 * g()), clean: cl(0.18 + 0.05 * g(), 0.05, 0.35), adapt: 0, hurt: 0, new: 1, thrift: 0, open: 0.7 + 0.6 * r(), out: 0 });
      }
    /* today's 43.3 Gt: 38.2 from burning, the rest from land */
    const f = 38.2 / v.reduce((s, q) => s + q.use * PEOPLE, 0);
    for (const q of v) {
      q.use = (q.use * f) / (1 - q.clean);
      q.was = q.use;
      q.near = v.map((w, j) => [Math.hypot(w.la - q.la, w.lo - q.lo), j]).sort((x, y) => x[0] - y[0]).slice(1, 6).map((x) => x[1]);
      const d = Math.floor(r() * N);
      q.near.push(d);
      q.weak = cl(0.55 + 0.012 * (32 - Math.abs(q.la)), 0.3, 1);
    }
    this.cost = 1; /* clean against dirty; below 1 it is cheaper */
    this.done = v.reduce((s, q) => s + q.clean * q.use, 0);
    this.hard = 0; /* how far steel, cement, flying and fertiliser can go clean */
    this.nature = 0.85;
    this.used = 1.15; /* the warming nature is used to */
    this.rock = 0.002;
    this.shade = 0;
    this.gone = 0;
    this.t = 0;
    this.sum();
  }
  step(dt = 0.25) {
    const { v, tend: d, e } = this,
      T = e.T,
      now = e.mean(T),
      ramp = cl(this.t / 12, 0, 1) /* nothing starts at full strength */,
      ai = d.ai * ramp,
      en = d.energy * ramp;
    this.t += dt;
    /* clean gets cheaper with everything ever built, faster with machines that help and with new sources */
    const share = v.reduce((s, q) => s + q.clean * q.use, 0);
    this.built = (this.built || 1) + (dt * share) / this.done / 12;
    this.cost = Math.pow(this.built, -0.08 - 0.1 * ai - 0.12 * en - 0.05 * d.rich * ramp);
    this.hard = cl(this.hard + dt * (0.003 + 0.007 * ai + 0.011 * en + 0.004 * d.rich * ramp), 0, 1);
    const top = 0.78 + 0.21 * this.hard;
    for (const q of v) {
      const b = Math.abs(q.la) < 30 ? 1 : q.la > 0 ? 0 : 2,
        warm = 0.5 * T[b] + 0.5 * now,
        near = q.near.reduce((s, j) => s + v[j].clean, 0) / q.near.length,
        rich = cl(q.use / COMFORT, 0.1, 2);
      /* trouble */
      const storm = e.rnd() < dt * 0.05 * Math.max(0, warm) ? 0.5 + e.rnd() : 0,
        raw = q.weak * (0.35 * Math.max(0, warm - 1) ** 1.4 + storm * 0.6 * warm);
      q.hurt += dt * (0.8 * raw * (1 - q.adapt) - 0.5 * q.hurt);
      q.adapt += dt * (0.012 * rich + 0.02 * ai + 0.06 * Math.min(1, q.hurt)) * (0.85 - q.adapt);
      /* what it uses */
      const lift = 0.022 * (1 + 1.2 * ai + 0.6 * en) + 0.01 * d.rich * ramp;
      let grow = 0;
      if (q.use < COMFORT) grow = lift * q.use * (1 - q.use / (COMFORT * 1.1));
      else {
        /* luxury: always something new to try, more of it with cheap machines; it wears off as fast as people get bored */
        const extra = q.use - COMFORT;
        q.new += dt * (0.004 + 0.008 * ai - 0.05 * d.bored * ramp * q.new);
        q.new = cl(q.new, 0.05, 2);
        grow = 0.05 * (q.new * (q.was - COMFORT > 0 ? q.was - COMFORT : 0.5) - extra);
        if (q.was > 12) grow -= 0.04 * d.rich * ramp * extra;
      }
      q.use = Math.max(0.2, q.use + dt * (grow - 0.02 * Math.min(1.5, q.hurt) * Math.min(q.use, COMFORT)));
      /* waste: food thrown away, leaks, empty heated rooms. Spreads by copying */
      q.thrift += dt * d.waste * 0.35 * (0.05 + q.near.reduce((s, j) => s + v[j].thrift, 0) / q.near.length) * (1 - q.thrift);
      /* going clean: things are replaced when they are old, so there is a lag */
      const pull = cl(1.35 - this.cost + 0.25 * Math.min(1, q.hurt), 0, 1.6) * q.open * (0.6 + 0.4 * Math.min(1, rich)) * (1 + 0.5 * ai);
      q.clean += dt * 0.05 * pull * (0.35 * q.clean + 0.65 * near + 0.02) * Math.max(0, 1 - q.clean / top) * 1.6;
      q.out = q.use * (1 - 0.13 * q.thrift) * (1 - q.clean);
    }
    const pain = v.reduce((s, q) => s + Math.min(2, q.hurt), 0) / N;
    /* those who hurt most start the shade; it is pulled back when it hurts less */
    this.shade = cl(this.shade + dt * d.shade * (0.25 * (pain - 0.12) - 0.01), 0, 1.5);
    /* rock and storage: needs cheap energy and somebody who cares */
    this.rock += dt * d.rock * this.rock * (0.12 + 0.1 * en + 0.06 * ai) * (1 - this.rock / (4 + 8 * en));
    const land = 5.1 * (1 - 0.4 * cl(this.t / 50, 0, 1)) * (1 - 0.5 * d.waste * ramp),
      th = v.reduce((s, q) => s + q.thrift, 0) / N,
      eat = v.reduce((s, q) => s + Math.min(q.use, COMFORT), 0) / N / 3.6;
    e.cmd = [v.reduce((s, q) => s + q.out, 0) * PEOPLE + land - this.rock, cl(120 + 250 * (0.7 + 0.3 * eat) * (1 - 0.45 * th) * (1 - 0.35 * this.share), 80, 420), this.shade];
    e.run(dt);
    /* nature moves along, but only so fast */
    this.used += dt * cl(now - this.used, -0.012, 0.012);
    const strain = Math.max(0, now - this.used - 0.25);
    this.nature = cl(this.nature + dt * (0.006 * (1 - this.nature) * (0.6 + 0.6 * d.waste * ramp) - 0.02 * strain ** 1.3 - 0.0018), 0, 1);
    this.sum();
  }
  sum() {
    const { v } = this,
      net = (q) => q.use * (1 - 0.35 * Math.min(1, q.hurt)),
      o = v.map((q) => q.out || q.use * (1 - q.clean)).sort((a, b) => b - a),
      s = o.reduce((a, x) => a + x, 0),
      mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
    this.share = mean(v.map((q) => q.clean));
    this.basics = mean(v.map((q) => +(net(q) >= BASIC)));
    this.comfort = mean(v.map((q) => +(net(q) >= COMFORT * 0.75)));
    this.gt = this.e.cmd[0];
    this.top = o.slice(0, 10).reduce((a, x) => a + x, 0) / s;
    const by = [...v].sort((a, b) => b.was - a.was);
    this.hurtTop = mean(by.slice(0, 25).map((q) => q.hurt));
    this.hurtLow = mean(by.slice(-50).map((q) => q.hurt));
    this.warm = this.e.mean(this.e.T);
  }
}
