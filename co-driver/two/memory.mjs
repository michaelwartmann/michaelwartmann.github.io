/* node memory.mjs [first seed] [pairs]: the second bet, see BET2.md. 12 visits of 5 minutes, trust and what one has learned about the other stay */
import { Pair, Person, TOL } from "./two.js";
const [S = 1, N = 20] = process.argv.slice(2).map(Number);
export function visits(seed, { wob = .2, wobB = wob, hurtA = .5, passes = true, gap = 1, heal = .0012, V = 12 }) {
  const s = seed % 2 ? 1 : -1, a = { taste: [36 + s * gap * TOL[0] / 2, 8.5], wob, heal, trust: hurtA }, b = { taste: [36 - s * gap * TOL[0] / 2, 8.5], wob: wobB, heal, passes, trust: .5 };
  let want = null, ok = 0; const line = [];
  for (let v = 0; v < V; v++) {
    const p = new Pair(a, b, { seed: seed * 100 + v }), h = [0, 1].map((i) => new Person(p, i, {}));
    if (want) h.forEach((x, i) => { x.want = want[i]; x.set(); });
    ok = 0; for (let t = 0; t < 300; t++) { h.forEach((x) => x.act()); p.step(); ok += p.f[0].ok && p.f[1].ok; }
    a.trust = p.f[0].trust; b.trust = p.f[1].trust; want = h.map((x) => [...x.want]); line.push(a.trust);
  }
  return { a: a.trust, b: b.trust, ok: ok / 3, line };
}
const mean = (x) => x.reduce((p, q) => p + q, 0) / x.length;
function row(name, o) {
  const r = Array.from({ length: N }, (_, i) => visits(S + i, o)), pc = (f) => (100 * mean(r.map((x) => +f(x)))).toFixed(0).padStart(3) + "%";
  console.log(name.padEnd(48), "both open", pc((x) => x.a >= .5 && x.b >= .5), " both closed", pc((x) => x.a < .5 && x.b < .5), " A open", pc((x) => x.a >= .5), " fine on last visit", mean(r.map((x) => x.ok)).toFixed(0).padStart(3), " trust A by visit", [0, 2, 5, 11].map((v) => mean(r.map((x) => x.line[v])).toFixed(2)).join(" "));
}
for (const wob of [.2, .75, 1, 1.25, 1.5, 2]) row(`strangers, both unsteady ${wob}`, { wob });
for (const heal of [.0012, .0006, .0024]) for (const wobB of [.2, .75, 1, 1.25, 1.5]) for (const passes of [true, false]) row(`A hurt, B unsteady ${wobB} ${passes ? "passes it on" : "doesn't"}, heal ${heal}`, { hurtA: .05, wob: .2, wobB, passes, heal });
