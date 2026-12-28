/* node shapes.mjs writes shapes.js: targets for the page, computed with the simulator so that every one of them can be reached */
import { writeFileSync } from "fs";
import { START, LIST, shape } from "./plasma.js";
const mk = (tall, tilt, dee, sq = 0) =>
  START.map((v, i) => {
    const a = (i * Math.PI) / 4;
    return v + tall * Math.cos(2 * a) + tilt * Math.sin(2 * a) + dee * Math.sin(3 * a) + sq * Math.cos(4 * a);
  });
const W = { calm: mk(0, 0, 0), tall: mk(9, 0, 0), dee: mk(3, 0, 8), wide: mk(-6, 0, 0), tilt: mk(0, 9, 0) },
  o = {};
for (const [k, c] of Object.entries(W)) {
  const s = shape(c);
  if (!s) throw Error(k + " can't be held");
  const far = Math.max(...s.gaps.map((g, i) => Math.abs(g - (LIST.cvs[i].lo + 10)))),
    top = Math.max(...s.cmd.map(Math.abs));
  console.log(k, "furthest from the middle of its range", far.toFixed(1), "strongest magnet", top.toFixed(0), s.gaps.map((g) => g.toFixed(0)).join(" "));
  if (far > 8.5 || top > 27) throw Error(k + " too far out");
  o[k] = { gaps: s.gaps.map((g) => +g.toFixed(1)), line: s.line.map((p) => p.map((v) => +v.toFixed(3))) };
}
writeFileSync(new URL("./shapes.js", import.meta.url), "export const SHAPES = " + JSON.stringify(o) + ";\n");
