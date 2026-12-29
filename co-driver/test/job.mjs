/* node job.mjs [first seed] [runs] [ways] : get clean in a random shower, starting with both taps shut and standing next to it.
   THE SCORE, fixed on 28 Dec 2026 before the policy was tried: six minutes. 3 s of decent water to get wet, 15 s to soap up standing aside,
   10 s of decent water to rinse. Decent: 30-41 °C and at least 3 l/min. Reported: clean or not, how long it took, seconds under water above
   43 °C ("ouch"), and luxury: seconds under water of 35-41 °C once clean. (Turns of a tap were added later, they aren't part of the score.) Stepping in or out takes one second. */
import { Sensible, step } from "../policy.js";
import { CoDriver } from "../controller.js";
import { Shower, LIST, house, OLD } from "../shower/shower.js";
const [S0 = "1", NN = "40", WAYS = "fiddler,fiddler+aside,codriver+aside,sensible-stays,sensible", KIND = "any"] =
  process.argv.slice(2);
export const HOW = { first: 0, second: 1, quality: 0, amount: 1, want: 38, band: [30, 41], stop: 43, flow: 8 };
/* the scripted person of run.mjs: opens both taps, then keeps correcting towards 38 °C and 9 l/min */
class Fiddler {
  constructor(s) {
    this.s = s;
    this.wait = 0;
  }
  act(y, c) {
    if (--this.wait > 0) return;
    const s = this.s,
      eT = y[0] - 38,
      eF = y[1] - 9;
    this.wait = 5 + Math.floor(s.rnd() * 5);
    const q = s.rnd();
    if (!this.on) {
      this.on = 1;
      c[0] = 45;
      c[1] = 30;
      this.wait = 12;
      return;
    }
    if (Math.abs(eT) > 1) {
      const d = Math.max(-10, Math.min(10, -eT * 0.9));
      if (q < 0.4) c[0] += d;
      else if (q < 0.8) c[1] -= d;
      else {
        c[0] += d / 2;
        c[1] -= d / 2;
      }
    } else if (Math.abs(eF) > 0.7) {
      const d = Math.max(-9, Math.min(9, -eF * 3));
      c[0] += d;
      c[1] += d * 0.8;
    }
    c[0] = Math.max(0, Math.min(100, c[0]));
    c[1] = Math.max(0, Math.min(100, c[1]));
  }
}
export function run(seed, way, kind, trace) {
  const S = new Shower(seed, kind == "any" ? house(seed) : kind == "old" ? OLD : false).close(),
    P = new Sensible(HOW),
    F = new Fiddler(S),
    C = new CoDriver(structuredClone(LIST));
  let inn = false,
    was = [false],
    Q = [],
    wet = 0,
    soap = 0,
    rinse = 0,
    clean = null,
    ouch = 0,
    lux = 0,
    ever = false,
    turns = 0,
    till = 0,
    tillOuch = 0,
    mv = [0, 0];
  for (let t = 0; t < 360; t++) {
    const y = S.read();
    Q.push(y[0]);
    let want;
    const u0 = [...S.cmd];
    if (way.startsWith("sensible")) {
      const o = P.look(y, [...S.cmd]);
      S.cmd = o.move;
      want = o.in;
      if (way == "sensible-stays") want = ever || want;
    } else {
      if (way.startsWith("codriver")) {
        const o = C.look(y, [...S.cmd]);
        if (o.stage == 1) C.permit(true);
        if (o.move) S.cmd = o.move;
        else F.act(y, S.cmd);
      } else F.act(y, S.cmd);
      want = t > 15 && step(inn, Q, HOW, y[1]);
      if (!way.includes("aside")) want = ever || want;
    }
    for (const i of [0, 1]) {
      const d = Math.sign(S.cmd[i] - u0[i]);
      if (d && d != mv[i]) turns++;
      else if (d && !way.startsWith("sensible") && !way.startsWith("codriver")) turns++;
      if (clean === null && d && d != mv[i]) till++;
      mv[i] = d;
    }
    if (want) ever = true;
    if (wet >= 3 && soap < 15 && (way.includes("aside") || way == "sensible"))
      want = false; /* soaping happens next to the water */
    if (trace)
      console.log(
        t,
        y.map((v) => v.toFixed(1)).join(" "),
        S.cmd.map((v) => v.toFixed(0)).join(" "),
        P.phase,
        inn ? "IN" : "-",
        P.goal?.toFixed(1),
        P.gain?.toFixed(2),
      );
    for (let i = 0; i < 10; i++) {
      S.step(0.1);
      const T = S.out,
        ok = T > 30 && T < 41 && S.f > 3;
      if (inn) {
        if (T > 43 && S.f > 0.5) {
          ouch += 0.1;
          if (clean === null) tillOuch += 0.1;
        }
        if (wet < 3) {
          if (ok) wet += 0.1;
        } else if (soap >= 15 && rinse < 10) {
          if (ok) rinse += 0.1;
        } else if (clean !== null && T > 35 && T < 41 && S.f > 3) lux += 0.1;
      }
      if (wet >= 3 && soap < 15) soap += 0.1;
      if (clean === null && rinse >= 10) clean = t;
    }
    inn = want;
  }
  return { clean, ouch, lux, turns, till, tillOuch };
}
if (process.argv[1].endsWith("job.mjs")) {
  if (NN == "1") {
    console.log(house(+S0), run(+S0, WAYS, KIND, true));
  } else
    for (const w of WAYS.split(",")) {
      const r = Array.from({ length: +NN }, (_, i) => run(+S0 + i, w, KIND)),
        c = r
          .filter((x) => x.clean !== null)
          .map((x) => x.clean)
          .sort((a, b) => a - b),
        m = (k) => (r.reduce((s, x) => s + x[k], 0) / r.length).toFixed(1);
      console.log(
        w.padEnd(16),
        "clean",
        c.length + "/" + NN,
        "median",
        c[c.length >> 1],
        "s  ouch",
        m("ouch"),
        "s, unhurt",
        r.filter((x) => x.ouch < 0.5).length + "/" + NN,
        " luxury",
        m("lux"),
        "s, taps turned",
        m("turns"),
        "times",
        " | until clean, one rule for all: ouch",
        m("tillOuch"),
        "s, taps turned",
        m("till"),
      );
    }
}
