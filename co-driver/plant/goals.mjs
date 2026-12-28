/* node goals.mjs writes column/goals.js and gtl/goals.js: goals for the pages, computed with the simulators so that every one of them can be reached */
import { writeFileSync } from "fs";
import * as C from "../column/column.js";
import * as G from "../gtl/gtl.js";
const out = (dir, L, o) => {
  for (const [k, v] of Object.entries(o)) {
    console.log(dir, k, v.map((x) => x.toFixed(2)).join(" "));
    v.forEach((x, i) => {
      const c = L.cvs[i];
      if (x < c.lo || x > c.hi || x > (c.max ?? 1e9)) throw Error(k);
    });
  }
  writeFileSync(new URL(`../${dir}/goals.js`, import.meta.url), "export const GOALS = " + JSON.stringify(o, (k, v) => (typeof v == "number" ? +v.toFixed(2) : v)) + ";\n");
};
const col = {};
for (const [k, u] of Object.entries({ normal: [54, 5, 51], top: [59, 5.4, 55], bottom: [52, 5.12, 51.5], heat: [51, 4.6, 46] })) {
  let c;
  for (let i = 0; i < 6; i++) {
    c = C.settle(u);
    u[2] += (c.read()[2] - 1000) * 0.08;
  }
  console.log("lab", c.lab().map((x) => x.toFixed(1)).join(" "), "handles", u.map((x) => x.toFixed(2)).join(" "));
  col[k] = c.read();
}
out("column", C.LIST, col);
const gas = {};
for (const [k, u] of Object.entries({ normal: [26, 2.1, 203, 3.9], low: [19, 2.1, 205.5, 2.8], high: [34, 2.1, 200.5, 5.1], wax: [26, 2.1, 199.5, 4.4] })) gas[k] = G.settle(u).read();
out("gtl", G.LIST, gas);
