/* node bias.mjs [first seed] [runs] : does learning from somebody who REACTS spoil the gains?
   The controller only watches (it never steers), 300 looks, modern shower, target fixed. A slow disturbance (first order, 40 s, sd as given)
   is added to the temperature, so it is outside the model's reach and the person reacts to it.
   reacts:  the scripted person corrects what he feels.   blind: moves of the same kind and size, taken from another shower, so they
   have nothing to do with this disturbance.   reacts+test: he reacts, but every 25 s he also makes a small move for no reason (8 points).
   Reported: learned end gain / true end gain (median over runs and quartiles; 1 is right), and how often the truth lies within the
   program's own 2 sd. The truth: a noise-free copy of the same shower, taps moved by +-6 around where they were on average. */
import { CoDriver } from "../controller.js";
import { Shower, LIST } from "../shower/shower.js";
const [S0 = 9001, NN = 60] = process.argv.slice(2).map(Number),
  N = 300;
const mul = (s) => () => {
  let t = (s += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const clip = (x) => Math.max(0, Math.min(100, x));
function person(r) {
  let wait = 4;
  return (y, c) => {
    if (--wait > 0) return c;
    const eT = y[0] - 38, eF = y[1] - 9, q = r(), o = [...c];
    wait = 5 + Math.floor(r() * 5);
    if (Math.abs(eT) > 1) {
      const d = Math.max(-10, Math.min(10, -eT * 0.9));
      if (q < 0.4) o[0] += d;
      else if (q < 0.8) o[1] -= d;
      else { o[0] += d / 2; o[1] -= d / 2; }
    } else if (Math.abs(eF) > 0.7) {
      const d = Math.max(-9, Math.min(9, -eF * 3));
      o[0] += d; o[1] += d * 0.8;
    }
    return o.map(clip);
  };
}
function record(seed, sd, way, tape) {
  const S = new Shower(seed), c = new CoDriver(structuredClone(LIST)), r = mul(seed * 7 + 1), z = mul(seed * 13 + 5), p = person(r), us = [];
  const g = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(6.2832 * z());
  let d = sd * g(), a = Math.exp(-1 / 40);
  const add = [0, 0];
  let base = [...S.cmd];
  for (let t = 0; t < N; t++) {
    const y = S.read();
    y[0] += d;
    d = a * d + sd * Math.sqrt(1 - a * a) * g();
    c.look(y, S.cmd);
    if (tape) base = tape[t];
    else base = p(y, base);
    if (way == "reacts+test" && t % 25 == 20) { const i = ((t / 25) | 0) % 2; add[i] = add[i] ? 0 : (r() < 0.5 ? -8 : 8); }
    S.cmd = base.map((v, i) => clip(v + add[i]));
    us.push([...base]);
    for (let i = 0; i < 10; i++) S.step(0.1);
  }
  const m = [0, 1].map((i) => us.reduce((s, u) => s + u[i], 0) / N);
  const end = (u) => { const q = new Shower(seed); q.quiet = true; q.w = [0, 0, 0]; q.cmd = u; for (let i = 0; i < 1500; i++) q.step(0.1); return q.out; };
  return { us, res: [0, 1].map((i) => {
    const up = [...m], dn = [...m]; up[i] += 6; dn[i] -= 6;
    const tr = (end(up) - end(dn)) / 12, [L, s] = c.response(0, i).at(-1).map((v) => v / 100);
    return { q: L / tr, in: Math.abs(L - tr) < 2 * s };
  }) };
}
const med = (a, p = 0.5) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
console.log("disturbance  way           hot: learned/true (quartiles)  in 2 sd    cold: learned/true (quartiles)  in 2 sd");
for (const sd of [0, 1, 2, 4])
  for (const way of ["reacts", "blind", "reacts+test"]) {
    const R = [];
    for (let k = 0; k < NN; k++) {
      const tape = way == "blind" ? record(S0 + 500 + k, sd, "reacts").us : null;
      R.push(record(S0 + k, sd, way, tape).res);
    }
    const f = (i) => { const q = R.map((r) => r[i].q); return `${med(q).toFixed(2)} (${med(q, 0.25).toFixed(2)} to ${med(q, 0.75).toFixed(2)})`.padEnd(29) + `${Math.round((100 * R.filter((r) => r[i].in).length) / NN)} %`.padEnd(8); };
    console.log(`${sd} degC`.padEnd(13) + way.padEnd(14) + f(0) + "   " + f(1));
  }
