/* node steptest.mjs [first seed] [runs] [1 = old house] [troubles]. The question an APC engineer asks first: how does it compare with a normal MPC after a step test?
   The rival gets a designed step test first: ten minutes in the same kind of shower, one tap at a time, +-12 points, each held 40 s, nobody correcting.
   Then its model is frozen, as in a commissioned MPC: only the bias is updated. Optimiser, tuning, limits and play compensation are those of the co-driver.
   Schedule and scoring as in run.mjs, from second 150. The co-driver's numbers come from run.mjs with the same seeds. */
import { CoDriver } from "../controller.js";
import { Shower, LIST } from "../shower/shower.js";
const [S0 = "1", NN = "40", OLD = "0", EV = "0,1,2,0"] = process.argv.slice(2),
  TE = 420;
export class StepTested extends CoDriver {
  freeze() {
    this.frozen = this.cv.map((c) => c.th.slice());
    this.nextFit = 1e9;
    this.start = this.k;
    const N = this.n + 1;
    for (const c of this.cv) c.P[this.n * (N + 1)] = 1;
  }
  step(S, k) {
    super.step(S, k);
    if (!this.frozen) return;
    const N = this.n + 1;
    S.cv.forEach((c, ci) => {
      for (let i = 0; i < this.n; i++) {
        c.th[i] = this.frozen[ci][i];
        for (let j = 0; j < N; j++) c.P[i * N + j] = c.P[j * N + i] = 0;
      }
    });
  }
  judge(off, ok) {
    return this.frozen && this.k > this.start + 10 ? ((this.care = 1), (this.stage = 2)) : (this.stage = 0);
  }
}
export function commission(seed, old) {
  const T = new Shower(seed + 50000, old),
    c = new StepTested(structuredClone(LIST)),
    base = old ? [52, 42] : [48, 38],
    at = [0, 0],
    seq = [
      [0, 1],
      [0, 0],
      [1, 1],
      [1, 0],
      [0, -1],
      [0, 0],
      [1, -1],
      [1, 0],
      [0, 1],
      [1, 1],
      [0, 0],
      [1, 0],
      [1, -1],
      [0, -1],
      [0, 0],
    ];
  for (let t = 0; t < 600; t++) {
    if (t % 40 == 0 && seq[t / 40]) {
      const [i, s] = seq[t / 40];
      at[i] = s;
    }
    T.cmd = base.map((b, i) => b + 12 * at[i]);
    c.look(T.read(), [...T.cmd]);
    for (let i = 0; i < 10; i++) T.step(0.1);
  }
  c.freeze();
  return c;
}
const targets = [
    [0, 38, 9],
    [45, 36, 7],
    [95, 39, 10],
    [150, 38, 9],
    [215, 36, 11],
    [330, 39, 8],
  ],
  when = [185, 260, 300, 375];
if (process.argv[1].endsWith("steptest.mjs")) {
  let z = 0,
    n = 0,
    hot = 0;
  const ev = EV.split(",").map((e, i) => [when[i], +e]);
  for (let q = 0; q < +NN; q++) {
    const c = commission(+S0 + q, OLD == "1"),
      A = new Shower(+S0 + q, OLD == "1");
    let l = structuredClone(LIST);
    for (let t = 0; t < TE; t++) {
      for (const x of targets)
        if (x[0] == t) {
          l = structuredClone(l);
          l.cvs[0].target = x[1];
          l.cvs[1].target = x[2];
          c.setList(l);
        }
      for (const x of ev) if (x[0] == t) A.event(x[1]);
      const y = A.read(),
        o = c.look(y, [...A.cmd]);
      if (o.move) A.cmd = o.move;
      if (t >= 150) {
        n++;
        z += Math.abs(y[0] - l.cvs[0].target) < 1.5 && Math.abs(y[1] - l.cvs[1].target) < 1;
        hot += y[0] > 43;
      }
      for (let i = 0; i < 10; i++) A.step(0.1);
    }
  }
  console.log(
    "step-tested MPC: close to both targets",
    ((100 * z) / n).toFixed(1) + "%",
    "seconds above 43 °C",
    (hot / +NN).toFixed(1),
  );
}
