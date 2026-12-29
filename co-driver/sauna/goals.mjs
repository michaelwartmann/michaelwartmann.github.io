/* node goals.mjs writes goals.js: goals for the page that this sauna can really reach */
import { writeFileSync } from "fs";
import { settle } from "./sauna.js";
const W = { mild: [79, 28, 1050], classic: [86, 30, 1150], dry: [91, 20, 1100], steamy: [80, 40, 1350] },
  o = {};
for (const [k, w] of Object.entries(W)) {
  let u = [50, 40, 75],
    y;
  for (let i = 0; i < 25; i++) {
    y = settle(u).read();
    u = [u[0] + (w[0] - y[0]) * 0.35 + (w[1] - y[1]) * 0.3, u[1] + (y[2] - w[2]) * 0.07, u[2] + (w[1] - y[1]) * 2].map((v) => Math.max(2, Math.min(150, v)));
  }
  console.log(k, y.map((v) => v.toFixed(1)).join(" "), "handles", u.map((v) => v.toFixed(0)).join(" "));
  if (Math.abs(y[0] - w[0]) > 1 || Math.abs(y[1] - w[1]) > 1) throw Error(k + " not reached");
  o[k] = y.map((v, i) => (i == 2 ? Math.round(v / 10) * 10 : Math.round(v)));
}
writeFileSync(new URL("./goals.js", import.meta.url), "export const GOALS = " + JSON.stringify(o) + ";\n");
