/* node run.mjs [first seed] [walks]: see BET.md. The trouble starts 15 s into the walk */
import { Cloth, N } from "./cloth.js";
const [S = 1, M = 20] = process.argv.slice(2).map(Number), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
function walk(seed, o, who, as) { const c = new Cloth({ seed, ...o }), k = seed % N; let out = 0; while (c.way < 1 && c.t < 600 && c.water > .02) { if (c.t > 15) for (const w of who) c.role[(k + w) % N] = as; c.step(); } const tired = c.e.map((e, i) => (c.role[i] == "carry" && e < .3 ? 1 : 0)); return { w: 100 * c.water, t: c.t, tired: tired.reduce((a, b) => a + b), near: tired[(k + 1) % N] + tired[(k + 7) % N], far: tired[(k + 4) % N] }; }
const cases = [["nothing happens", [], "gone"], ["one lets go", [0], "gone"], ["one pulls the wrong way", [0], "against"], ["two gone, side by side", [0, 1], "gone"], ["two gone, opposite", [0, 4], "gone"], ["three gone, spread", [0, 3, 5], "gone"]];
for (const [on, o] of [["nobody tires", { tire: 0 }], ["nobody tires, own edge only", { tire: 0, care: 0 }], ["tiring", {}], ["tiring, own edge only", { care: 0 }], ["tiring, sets down", { rest: true }], ["tiring, long walk 240 s", { walk: 240 }], ["long walk, sets down", { walk: 240, rest: true }]]) for (const [n, w, as] of cases) {
  const r = Array.from({ length: M }, (_, i) => walk(S + i, o, w, as));
  console.log(on.padEnd(29), n.padEnd(25), "water", mean(r.map((x) => x.w)).toFixed(0).padStart(3) + "%", " worst", Math.min(...r.map((x) => x.w)).toFixed(0).padStart(3) + "%", " time", mean(r.map((x) => x.t)).toFixed(0).padStart(3), "s  exhausted", mean(r.map((x) => x.tired)).toFixed(1), " neighbours", mean(r.map((x) => x.near)).toFixed(1), "/2  opposite", mean(r.map((x) => x.far)).toFixed(1));
}
