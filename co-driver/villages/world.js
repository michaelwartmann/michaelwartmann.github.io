/* Nobody at the wheel: 100 villages of 83 million people each, on the small Earth of ../climate/climate.js. Time in years, 0 = 2026.
   There is no controller. Every village looks at itself and its neighbours:
   - below the basics it grows, up to comfort it grows more slowly, above comfort it wants whatever is new, until that gets boring
   - it goes clean faster the cheaper clean is, the more neighbours have done it, and the more trouble it has had itself
   - trouble is local: heat, water, storms. It hurts what a village has; money and know-how let it adapt
   Tendencies (0 to 1) are not orders, only how strongly something happens by itself: see TEND.
   - it splits its effort: into itself, or into projects somebody near or far has proposed. Nobody plans them and there is no pot:
     a project starts when enough has been pledged, until then the pledges are stuck. A unit of effort does as much there as at home.
     How much a village pledges follows what it has seen others pledge, and falls when it is hurt.
   AI multiplies whatever a village is doing anyway: growing, luxury, digging up coal cheaply, going clean, protecting itself, projects.
   All rules and strengths are invented and plausible. Only the starting point is real. */
import { Earth } from "../climate/climate.js";
export const TEND = ["ai", "energy", "waste", "bored", "rich", "shade", "rock", "give"];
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
        v.push({ la: a, lo: b, use: use * Math.exp(0.8 * g()), clean: cl(0.18 + 0.05 * g(), 0.05, 0.35), adapt: 0, hurt: 0, new: 1, thrift: 0, open: 0.7 + 0.6 * r(), out: 0, ego: r(), give: 0, given: 0 });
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
    this.table = this.stage = true; /* need is seen from everywhere; those who give share their know-how. Off only for comparison */
    this.plans = [];
    this.built2 = [];
    this.plants = 0;
    this.count = { well: 0, wall: 0, lab: 0, rock: 0 };
    this.sum();
  }
  step(dt = 0.25) {
    const { v, tend: d, e } = this,
      T = e.T,
      now = e.mean(T),
      ramp = cl(this.t / 12, 0, 1) /* nothing starts at full strength */,
      ai = d.ai * ramp,
      en = d.energy * ramp,
      A = 1 + ai,
      bad = this.waves && Math.floor(this.t) % 12 == 7 ? 6 : this.waves ? 0.55 : 1 /* the same storms, but all at once */;
    this.t += dt;
    /* clean gets cheaper with everything ever built, faster with machines that help and with new sources */
    const share = v.reduce((s, q) => s + q.clean * q.use, 0);
    this.built = (this.built || 1) + (dt * share) / this.done / 12;
    this.cost = Math.pow(this.built, -0.08 - 0.05 * ai - 0.12 * en - 0.05 * d.rich * ramp) * (1 - 0.15 * ai) / (1 - 0.3 * ai) /* coal gets cheap with machines too, even more so */;
    this.projects(dt, A, d.give * ramp);
    this.hard = cl(this.hard + dt * (0.003 + 0.004 * ai + 0.011 * en + 0.004 * d.rich * ramp), 0, 1);
    /* open stage: villages that give also share what they know instead of charging for it; whoever has little learns faster */
    const open = this.stage ? cl((8 * v.reduce((s, q) => s + q.give * q.use, 0)) / v.reduce((s, q) => s + q.use, 0), 0, 1) : 0;
    this.openness = open;
    const top = 0.78 + 0.21 * this.hard;
    for (const q of v) {
      const b = Math.abs(q.la) < 30 ? 1 : q.la > 0 ? 0 : 2,
        warm = 0.5 * T[b] + 0.5 * now,
        near = q.near.reduce((s, j) => s + v[j].clean, 0) / q.near.length,
        rich = cl(q.use / COMFORT, 0.1, 2);
      /* trouble */
      const storm = e.rnd() < dt * 0.05 * bad * Math.max(0, warm) ? 0.5 + e.rnd() : 0,
        raw = q.weak * (0.35 * Math.max(0, warm - 1) ** 1.4 + storm * 0.6 * warm);
      q.hurt += dt * (0.8 * raw * (1 - q.adapt) - 0.5 * q.hurt);
      q.adapt += dt * A * (1 - q.give) * (0.012 * rich + 0.06 * Math.min(1, q.hurt)) * (0.85 - q.adapt);
      /* what it uses */
      const lift = (0.022 * (A + 0.6 * en) * (1 + 0.5 * open * (1 - Math.min(1, rich))) + 0.01 * d.rich * ramp) * (1 - q.give);
      let grow = 0;
      if (q.use < COMFORT) grow = lift * q.use * (1 - q.use / (COMFORT * 1.1));
      else {
        /* luxury: always something new to try, more of it with cheap machines; it wears off as fast as people get bored */
        const extra = q.use - COMFORT;
        q.new += dt * ((0.004 + 0.012 * ai) * (1 - q.give) - 0.05 * d.bored * ramp * q.new);
        q.new = cl(q.new, 0.05, 2.5);
        grow = 0.05 * (q.new * (q.was - COMFORT > 0 ? q.was - COMFORT : 0.5) - extra);
        if (q.was > 12) grow -= 0.04 * d.rich * ramp * extra;
      }
      q.use = Math.max(0.2, q.use + dt * (grow - 0.02 * Math.min(1.5, q.hurt) * Math.min(q.use, COMFORT)));
      /* waste: food thrown away, leaks, empty heated rooms. Spreads by copying */
      q.thrift += dt * d.waste * 0.35 * (0.05 + q.near.reduce((s, j) => s + v[j].thrift, 0) / q.near.length) * (1 - q.thrift);
      /* going clean: things are replaced when they are old, so there is a lag */
      const pull = cl(1.35 - this.cost + 0.25 * Math.min(1, q.hurt), 0, 1.6) * q.open * (0.6 + 0.4 * Math.min(1, rich + open)) * (1 + 0.5 * ai) * (1 - q.give);
      q.clean += dt * 0.05 * pull * (0.35 * q.clean + 0.65 * near + 0.02) * Math.max(0, 1 - q.clean / top) * 1.6;
      q.out = q.use * (1 - 0.13 * q.thrift) * (1 - q.clean);
    }
    const pain = v.reduce((s, q) => s + Math.min(2, q.hurt), 0) / N;
    /* those who hurt most start the shade; it is pulled back when it hurts less */
    this.shade = cl(this.shade + dt * d.shade * (0.25 * (pain - 0.12) - 0.01), 0, 1.5);
    /* rock and storage: needs cheap energy and somebody who cares */
    this.rock += dt * d.rock * this.rock * (0.12 + 0.1 * en + 0.03 * ai) * (1 - this.rock / (4 + 8 * en));
    const land = 5.1 * (1 - 0.4 * cl(this.t / 50, 0, 1)) * (1 - 0.5 * d.waste * ramp),
      th = v.reduce((s, q) => s + q.thrift, 0) / N,
      eat = v.reduce((s, q) => s + Math.min(q.use, COMFORT), 0) / N / 3.6;
    e.cmd = [v.reduce((s, q) => s + q.out, 0) * PEOPLE + land - this.rock - this.plants, cl(120 + 250 * (0.7 + 0.3 * eat) * (1 - 0.45 * th) * (1 - 0.35 * this.share), 80, 420), this.shade];
    e.run(dt);
    /* nature moves along, but only so fast */
    this.used += dt * cl(now - this.used, -0.012, 0.012);
    const strain = Math.max(0, now - this.used - 0.25);
    this.nature = cl(this.nature + dt * (0.006 * (1 - this.nature) * (0.6 + 0.6 * d.waste * ramp) - 0.02 * strain ** 1.3 - 0.0018), 0, 1);
    this.sum();
  }
  /* proposals, pledges, building */
  projects(dt, A, will) {
    const { v, plans, e } = this;
    this.plants *= 1 - 0.05 * dt;
    if (will <= 0 && !plans.length) {
      for (const q of v) q.give = 0;
      return;
    }
    /* somebody proposes what is missing at home; now and then somebody with an idea for all */
    if (plans.length < 10 && e.rnd() < dt * 3) {
      const i = Math.floor(e.rnd() * N),
        q = v[i],
        x = e.rnd(),
        kind = q.use < BASIC * 1.3 ? "well" : q.hurt > 0.15 && q.adapt < 0.6 ? "wall" : x < 0.5 ? "lab" : "rock";
      if (!plans.some((p) => p.at == i)) plans.push({ at: i, kind, need: { well: 4, wall: 6, lab: 12, rock: 8 }[kind], got: 0, from: {}, t: this.t });
    }
    const seen = v.reduce((s, q) => s + q.give, 0) / N;
    v.forEach((q, i) => {
      const near = q.near.reduce((s, j) => s + v[j].give, 0) / q.near.length,
        can = q.use < BASIC * 1.5 ? 0 : Math.min(1, (q.use - BASIC * 1.5) / COMFORT);
      /* conditional: a small free start, the rest follows what others do and what one has received; egos follow less */
      const aim = will * can * cl(0.03 + 0.15 * (1 - q.ego) + 0.75 * (1 - 0.6 * q.ego) * (0.6 * near + 0.4 * seen) + 0.1 * q.given, 0, 0.4) * (1 - 0.7 * Math.min(1, q.hurt));
      q.give += dt * 0.5 * (aim - q.give);
      q.given *= 1 - 0.05 * dt;
      if (q.give < 0.002 || !plans.length) return;
      /* to a neighbour's project first, otherwise the one that is nearly there */
      let b = null, m = -1;
      for (const p of plans) {
        const w = (q.near.includes(p.at) ? 1 : 0) + (p.kind == "lab" || p.kind == "rock" ? 0.3 : 0) + 0.6 * (p.got / p.need) + (p.from[i] ? 0.2 : 0) + (this.table && (p.kind == "well" || p.kind == "wall") ? 0.8 : 0) /* one table: need is seen from everywhere */;
        if (w > m) (m = w), (b = p);
      }
      const x = dt * q.give * cl(q.use / COMFORT, 0, 2);
      b.got += x;
      b.from[i] = (b.from[i] || 0) + x;
    });
    this.plans = plans.filter((p) => {
      if (p.got < p.need) {
        if (this.t - p.t < 25) return true;
        for (const j in p.from) v[j].given = Math.max(-1, v[j].given - 0.3); /* it came to nothing: that is remembered */
        return false;
      }
      const h = v[p.at],
        P = p.need * A;
      if (p.kind == "well") {
        h.use += 0.1 * P;
        for (const j of h.near) if (v[j].use < COMFORT) v[j].use += 0.006 * P;
      }
      if (p.kind == "wall") {
        h.adapt += Math.min(0.9, 0.04 * P) * (0.85 - h.adapt);
        for (const j of h.near) v[j].adapt += 0.005 * P * Math.max(0, 0.85 - v[j].adapt);
      }
      if (p.kind == "lab") {
        this.built += 0.004 * P;
        this.hard = cl(this.hard + 0.0008 * P, 0, 1);
      }
      if (p.kind == "rock") this.plants += 0.03 * P;
      h.given = Math.min(1, h.given + 0.5);
      this.count[p.kind]++;
      this.built2.push({ at: p.at, kind: p.kind, t: this.t, from: Object.keys(p.from).map(Number) });
      return false;
    });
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
