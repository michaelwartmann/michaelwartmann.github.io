/* node couples.mjs [first seed] [couples]: random couples who may leave. An hour. What decides? */
import { Pair, Person, TOL, dice } from "./two.js";
const [S = 1, N = 400] = process.argv.slice(2).map(Number), X = [], Y = [];
for (let q = 0; q < N; q++) {
  const d = dice(S * 1000 + q), who = () => ({ taste: [Math.max(18, Math.min(43, 36 + 4 * d.g())), Math.max(4, Math.min(14, 8.5 + 2 * d.g()))], wob: 2 * d.u() ** 1.5, tau: 5 * 60 ** d.u(), patience: 60 * 20 ** d.u() }), a = who(), b = who(), splash = .5 * d.u();
  const st = () => ({ step: .2 + .8 * d.u(), wait: 3 + Math.floor(12 * d.u()), how: d.u() < .15 ? "stubborn" : "signed" }), p = new Pair(a, b, { splash, seed: S * 1000 + q }), sa = st(), sb = st(), h = [new Person(p, 0, sa), new Person(p, 1, sb)];
  let ok = 0, left = 0;
  for (let t = 0; t < 3600; t++) { h.forEach((x) => x.act()); p.step(); if (p.f.some((f) => f.gone)) { left = 1; break; } ok += p.f[0].ok && p.f[1].ok; }
  const g = Math.hypot(...a.taste.map((v, i) => (v - b.taste[i]) / TOL[i])) / Math.SQRT2;
  X.push({ gap: g, unsteady: Math.max(a.wob, b.wob), shorttempered: -Math.log(Math.min(a.patience, b.patience)), splash, stubborn: +(sa.how == "stubborn" || sb.how == "stubborn"), both: { a, b } }); Y.push([ok / 36, 1 - left]);
}
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
console.log(N, "couples, stayed", (100 * mean(Y.map((y) => y[1]))).toFixed(0) + "%", "median gap", med(X.map((x) => x.gap)).toFixed(1), "median unsteadiness of the worse one", med(X.map((x) => x.unsteady)).toFixed(2));
for (const k of ["gap", "unsteady", "shorttempered", "splash", "stubborn"]) {
  const v = X.map((x) => x[k]), s = [...v].sort((a, b) => a - b), lo = k == "stubborn" ? .5 : s[Math.floor(N / 3)], hi = k == "stubborn" ? .5 : s[Math.floor(2 * N / 3)], f = (t, j) => mean(Y.filter((_, i) => t(v[i])).map((y) => y[j]));
  console.log(k.padEnd(14), "lowest third stay", (100 * f((x) => x <= lo, 1)).toFixed(0).padStart(3) + "%", " highest third stay", (100 * f((x) => x >= hi && x > lo, 1)).toFixed(0).padStart(3) + "%", "  both fine", f((x) => x <= lo, 0).toFixed(0), "->", f((x) => x >= hi && x > lo, 0).toFixed(0));
}
const four = (g, u) => { const I = X.map((x, i) => i).filter((i) => (X[i].gap > med(X.map((x) => x.gap))) == g && (X[i].unsteady > med(X.map((x) => x.unsteady))) == u); return (100 * mean(I.map((i) => Y[i][1]))).toFixed(0) + "% of " + I.length; };
console.log("stay: same taste + steady", four(false, false), "| different + steady", four(true, false), "| same + unsteady", four(false, true), "| different + unsteady", four(true, true));
