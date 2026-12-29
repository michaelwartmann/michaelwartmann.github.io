/* node villages.mjs [runs] [first seed]: every tendency alone, all together, and all but one, in the same random worlds. Reads 2100 and the peak until 2150 */
import { World, TEND } from "../villages/world.js";
const [n = 20, s0 = 1] = process.argv.slice(2).map(Number),
  all = Object.fromEntries(TEND.map((k) => [k, 1]));
const cases = [["as today", {}], ...TEND.map((k) => ["only " + k, { [k]: 1 }]), ["ALL", all], ...TEND.map((k) => ["all but " + k, { ...all, [k]: 0 }])];
console.log("".padEnd(16), "2050: °C Gt | 2100: °C  ppm  Gt  basics comfort nature hurt rich/poor shade | peak °C  zero in");
for (const [name, t] of cases) {
  const R = [];
  for (let i = 0; i < n; i++) {
    const w = new World(s0 + i, t);
    let pk = 0, z = 2151, a, b;
    while (w.t < 124) {
      w.step();
      pk = Math.max(pk, w.warm);
      if (w.gt < 2 && z > 2150) z = 2026 + w.t;
      if (w.t == 24) a = [w.warm, w.gt];
      if (w.t == 74) b = [w.warm, w.e.ppm(), w.gt, 100 * w.basics, 100 * w.comfort, 100 * w.nature, w.hurtTop, w.hurtLow, w.shade];
    }
    R.push([...a, ...b, pk, z]);
  }
  const m = R[0].map((_, j) => R.reduce((s, r) => s + r[j], 0) / n);
  console.log(name.padEnd(16), m.map((x, j) => x.toFixed([2, 0, 2, 0, 0, 0, 0, 0, 2, 2, 2, 2, 0][j]).padStart(5)).join(" "));
}
const w = new World(1);
console.log("today: basics", w.basics, "comfort", w.comfort, "top 10% share", w.top.toFixed(2));
