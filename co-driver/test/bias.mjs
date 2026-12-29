/* node bias.mjs [first seed] [runs, even] : does learning from somebody who REACTS spoil the gains?
   The controller only watches, 300 looks, modern shower, target fixed. A slow disturbance (first order, 40 s, sd as printed) is added to the
   temperature. "reacts": the scripted person corrects what he feels. "crossed": the same taps, but swapped between neighbouring seeds, so moves
   and disturbance have nothing to do with each other (ChatGPT's idea). The paired difference is what the feedback does.
   "+test": every 25 s he also makes a move of 8 points for no reason. Reported: learned / true end gain, all 60 looks (1 is right),
   and how often the truth lies within the program's own 2 sd.
   The truth: a noise-free copy of the same shower, taps moved by +-6 around their mean. */
import { CoDriver } from "../controller.js";
import { Shower, LIST } from "../shower/shower.js";
const mul = (s) => () => {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  clip = (x) => Math.max(0, Math.min(100, x)),
  N = 300;
function person(r) {
  let w = 4;
  return (y, c) => {
    if (--w > 0) return c;
    const eT = y[0] - 38,
      eF = y[1] - 9,
      q = r(),
      o = [...c];
    w = 5 + Math.floor(r() * 5);
    if (Math.abs(eT) > 1) {
      const d = Math.max(-10, Math.min(10, -eT * 0.9));
      if (q < 0.4) o[0] += d;
      else if (q < 0.8) o[1] -= d;
      else {
        o[0] += d / 2;
        o[1] -= d / 2;
      }
    } else if (Math.abs(eF) > 0.7) {
      const d = Math.max(-9, Math.min(9, -eF * 3));
      o[0] += d;
      o[1] += d * 0.8;
    }
    return o.map(clip);
  };
}
function run(seed, sd, test, tape) {
  const S = new Shower(seed),
    c = new CoDriver(structuredClone(LIST)),
    r = mul(seed * 7 + 1),
    z = mul(seed * 13 + 5),
    p = person(r),
    us = [],
    g = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(6.2832 * z());
  let a = Math.exp(-1 / 40),
    d = sd * g(),
    base = [...S.cmd],
    add = [0, 0];
  for (let t = 0; t < N; t++) {
    const y = S.read();
    y[0] += d;
    d = a * d + sd * Math.sqrt(1 - a * a) * g();
    c.look(y, S.cmd);
    if (tape) S.cmd = [...tape[t]];
    else {
      base = p(y, base);
      if (test && t % 25 == 20) {
        const i = ((t / 25) | 0) % 2;
        add[i] = add[i] ? 0 : r() < 0.5 ? -8 : 8;
      }
      S.cmd = base.map((v, i) => clip(v + add[i]));
    }
    us.push([...S.cmd]);
    for (let i = 0; i < 10; i++) S.step(0.1);
  }
  const m = [0, 1].map((i) => us.reduce((s, u) => s + u[i], 0) / N),
    end = (u) => {
      const q = new Shower(seed);
      q.quiet = true;
      q.w = [0, 0, 0];
      q.cmd = u;
      for (let i = 0; i < 1500; i++) q.step(0.1);
      return q.out;
    };
  return {
    us,
    res: [0, 1].map((i) => {
      const h = [...m],
        l = [...m];
      h[i] += 6;
      l[i] -= 6;
      const tr = (end(h) - end(l)) / 12,
        [L, s] = c
          .response(0, i, 60)
          .at(-1)
          .map((v) => v / 100);
      return { q: L / tr, in: Math.abs(L - tr) < 2 * s };
    }),
  };
}
const [S0 = 9001, P = 120] = process.argv.slice(2).map(Number),
  mean = (a) => a.reduce((x, y) => x + y) / a.length;
for (const sd of [0, 2, 4])
  for (const test of [0, 1]) {
    const A = Array.from({ length: P }, (_, i) => run(S0 + i, sd, test)),
      B = A.map((_, i) => run(S0 + i, sd, 0, A[i ^ 1].us));
    for (const i of [0, 1]) {
      const D = [];
      for (let k = 0; k < P; k += 2)
        D.push((A[k].res[i].q + A[k + 1].res[i].q - B[k].res[i].q - B[k + 1].res[i].q) / 2);
      const m = mean(D),
        se = Math.sqrt(mean(D.map((x) => (x - m) ** 2)) / (D.length - 1));
      console.log(
        `sd ${sd} ${test ? "reacts+test" : "reacts     "} ${i ? "cold" : "hot "} mean learned/true ${mean(A.map((r) => r.res[i].q)).toFixed(2)} crossed ${mean(B.map((r) => r.res[i].q)).toFixed(2)} | difference ${m.toFixed(3)} +- ${se.toFixed(3)} | in 2 sd ${(100 * mean(A.map((r) => +r.res[i].in))).toFixed(0)}% / ${(100 * mean(B.map((r) => +r.res[i].in))).toFixed(0)}%`,
      );
    }
  }
