/* node goals.mjs writes goals.js: [CO2 ppm, methane ppb, shade W/m2] for the page's goals, run on a middle Earth so that each can be reached */
import { writeFileSync } from "fs";
import { reach } from "./person.js";
const G = { half: [420, 1600, 0.4], clean: [385, 1300, 0.1], shade: [452, 1900, 1.2], cool: [390, 1400, 1.1] },
  out = {};
for (const kind of ["simple", "hard"]) {
  out[kind] = {};
  for (const [k, [p, m, s]] of Object.entries(G)) {
    out[kind][k] = reach(kind, p, m, kind == "simple" ? [s] : [s * 0.3, s * 0.3, s * 0.25, s * 0.15]).map((v, i) => +v.toFixed(i == 1 || i == 2 ? 0 : 2));
    console.log(kind, k, out[kind][k].join(" "));
  }
}
writeFileSync(new URL("goals.js", import.meta.url), "export const GOALS = " + JSON.stringify(out) + ";\n");
