/* node villages-all.mjs [worlds] [first seed]: all 256 combinations of the eight tendencies in the same random worlds.
   For each tendency: what turning it on changes on average over everything the others do, and how that changes when people give. */
import { World, TEND } from "../villages/world.js";
const [n = 6, s0 = 1] = process.argv.slice(2).map(Number),
  M = TEND.length,
  KEY = ["peak", "poorHurt", "noBasics", "comfort", "nature", "gt2040"],
  Y = [];
for (let c = 0; c < 1 << M; c++) {
  const t = Object.fromEntries(TEND.map((k, i) => [k, (c >> i) & 1])),
    a = [0, 0, 0, 0, 0, 0];
  for (let q = 0; q < n; q++) {
    const w = new World(s0 + q, t);
    let pk = 0, h = 0, b50 = 0, g40 = 0;
    while (w.t < 124) {
      w.step();
      pk = Math.max(pk, w.warm);
      h += w.hurtLow / 496;
      b50 += (1 - w.basics) * 8.3 * 0.25;
      
      if (w.t == 14) g40 = w.gt;
      if (w.t == 74) (a[3] += (100 * w.comfort) / n), (a[4] += (100 * w.nature) / n);
    }
    a[0] += pk / n;
    a[1] += h / n;
    a[2] += b50 / n;
    a[5] += g40 / n;
  }
  Y.push(a);
}
const avg = (f) => {
  let s = 0, k = 0, S = [0, 0, 0, 0, 0, 0];
  Y.forEach((y, c) => f(c) && (k++, y.forEach((v, j) => (S[j] += v))));
  return S.map((v) => v / k);
};
const show = (a) => a.map((v, j) => v.toFixed([3, 3, 1, 1, 1, 1][j]).padStart(9)).join("");
console.log("".padEnd(26) + KEY.map((k) => k.padStart(9)).join(""));
console.log("nothing".padEnd(26) + show(Y[0]));
console.log("everything".padEnd(26) + show(Y[(1 << M) - 1]));
console.log("everything but giving".padEnd(26) + show(Y[(1 << M) - 1 - (1 << TEND.indexOf("give"))]));
TEND.forEach((k, i) => {
  const d = (f) => avg((c) => f(c) && (c >> i) & 1).map((v, j) => v - avg((c) => f(c) && !((c >> i) & 1))[j]);
  console.log(("+ " + k).padEnd(26) + show(d(() => true)));
  if (k != "give") for (const g of [0, 1]) console.log(("    when " + (g ? "people give" : "nobody gives")).padEnd(26) + show(d((c) => ((c >> (M - 1)) & 1) == g)));
});
const b = Y.map((y, c) => [y[0], c]).sort((x, y) => x[0] - y[0]);
for (const [v, c] of [...b.slice(0, 4), ...b.slice(-3)]) console.log(v.toFixed(2), TEND.filter((_, i) => (c >> i) & 1).join("+") || "nothing");
