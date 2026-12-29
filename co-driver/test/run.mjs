/* node run.mjs [firstSeed] [count] [print] [help] [four troubles, e.g. 0,1,2,0] [1 = old house] [seconds per look]. A scripted operator showers for TW seconds, the co-driver watches (help=1: when things are calm he also makes the small move it asks for); then it gets the taps.
   The same trouble also hits a second shower where the operator simply carries on. */
import { CoDriver } from "../controller.js";
import { Shower, LIST } from "../shower/shower.js";
const [S0 = 1, NN = 20, pr = 0, HELP = 0, EV = "0,1,2,0", OLD = 0, EV_S = 1] = process.argv
    .slice(2)
    .map((x, i) => (i == 4 ? x : +x)),
  TW = 150,
  TE = 420;
class Person {
  constructor(s) {
    this.s = s;
    this.wait = 4;
    this.turn = 0;
  }
  act(y, l, t, ask = -1) {
    if (--this.wait > 0) return;
    const eT = y[0] - l.cvs[0].target,
      eF = y[1] - l.cvs[1].target,
      s = this.s;
    this.wait = 5 + Math.floor(s.rnd() * 5);
    const q = s.rnd(),
      h = s.swap,
      k = 1 - h; /* he knows which tap is which */
    if (Math.abs(eT) > 1) {
      const d = Math.max(-10, Math.min(10, -eT * 0.9));
      if (q < 0.4) s.cmd[h] += d;
      else if (q < 0.8) s.cmd[k] -= d;
      else {
        s.cmd[h] += d / 2;
        s.cmd[k] -= d / 2;
      }
    } else if (Math.abs(eF) > 0.7) {
      const d = Math.max(-9, Math.min(9, -eF * 3));
      s.cmd[h] += d;
      s.cmd[k] += d * 0.8;
    } else if (ask >= 0) {
      s.cmd[ask] += (this.turn++ % 2 ? -1 : 1) * 8;
      this.wait = 14;
    }
    s.cmd = s.cmd.map((x) => Math.max(0, Math.min(100, x)));
  }
}
const targets = [
    [0, 38, 9],
    [45, 36, 7],
    [95, 39, 10],
    [150, 38, 9],
    [215, 36, 11],
    [330, 39, 8],
  ],
  ev = String(EV)
    .split(",")
    .map((e, i) => [[185, 260, 300, 375][i], +e]);
let R = [];
for (let q = 0; q < NN; q++) {
  const A = new Shower(S0 + q, !!OLD),
    B = new Shower(S0 + q, !!OLD),
    l = structuredClone(LIST),
    c = new CoDriver(l),
    pa = new Person(A),
    pb = new Person(B);
  let last = null,
    ready = null,
    inA = 0,
    inB = 0,
    n = 0,
    hands = [],
    away = 0,
    hot = 0,
    hotB = 0,
    rel = 0;
  for (let t = 0; t < TE; t++) {
    for (const x of targets)
      if (x[0] == t) {
        const z = structuredClone(l);
        z.cvs[0].target = x[1];
        z.cvs[1].target = x[2];
        Object.assign(l, z);
        c.setList(structuredClone(l));
      }
    for (const x of ev)
      if (x[0] == t) {
        A.event(x[1]);
        B.event(x[1]);
      }
    if (process.env.WAIT !== undefined && ev.some((x) => t == x[0] + +process.env.WAIT)) c.wait();
    const ya = A.read(),
      yb = B.read(),
      full = t % EV_S == 0,
      o = full ? c.look(ya, A.cmd) : { ...last, move: null };
    last = o;
    if (ready === null && o.stage > 0) ready = t;
    if (t >= TW && o.stage < 2) {
      if (o.why && !rel) {
        hands.push(o.why + "@" + t);
        rel = t + 15;
      }
      if (!rel || t > rel) {
        c.permit(true);
        rel = 0;
      }
    }
    if (o.move) A.cmd = o.move;
    else pa.act(ya, l, t, HELP && o.stage == 0 ? o.ask : -1);
    pb.act(yb, l, t);
    if (t >= TW) {
      n++;
      const k = (y) => Math.abs(y[0] - l.cvs[0].target) < 1.5 && Math.abs(y[1] - l.cvs[1].target) < 1;
      inA += k(ya);
      inB += k(yb);
      away += o.stage == 2;
      hot += ya[0] > 43;
      hotB += yb[0] > 43;
    }
    if (pr && t % 5 == 0)
      console.log(
        t,
        o.stage,
        c.t?.toFixed(2),
        c.cv.map((x) => x.skill.toFixed(2)).join(" "),
        "ask",
        o.ask,
        "y",
        ya.map((x) => x.toFixed(1)).join(" "),
        "u",
        A.cmd.map((x) => x.toFixed(0)).join(" "),
        "want",
        o.want.map((x) => x.toFixed(0)).join(" "),
        "G",
        c.G?.map((r) => r.map((x) => x.g.toFixed(2) + "±" + x.s.toFixed(2)).join(",")).join(" | "),
        "err",
        c.cv.map((x) => x.err.toFixed(1)).join(" "),
        o.why,
      );
    for (let i = 0; i < 10; i++) {
      A.step(0.1);
      B.step(0.1);
    }
  }
  R.push([ready, (100 * inA) / n, (100 * inB) / n, (100 * away) / n, hot, hotB]);
  console.log(
    "seed",
    S0 + q,
    "ready",
    ready,
    "in zone: co-driver",
    ((100 * inA) / n).toFixed(0),
    "person",
    ((100 * inB) / n).toFixed(0),
    "steering",
    ((100 * away) / n).toFixed(0) + "%",
    "hot s",
    hot,
    hotB,
    hands.join(" "),
  );
}
console.log("mean", R[0].map((_, j) => (R.reduce((s, r) => s + (r[j] ?? 999), 0) / R.length).toFixed(1)).join("  "));
