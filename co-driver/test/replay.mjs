/* node replay.mjs diary.txt : replays pasted showers exactly and prints them second by second, with the largest gap to what the page showed.
   Diaries with v below 3 were made with the first controller; where that one steered, the replay differs (git show da634e5:co-driver/controller.js). */
import { readFileSync } from "fs";
import { CoDriver } from "../controller.js";
import { Sensible } from "../policy.js";
import { HOW } from "./job.mjs";
import { Shower, LIST, house } from "../shower/shower.js";
const txt = readFileSync(process.argv[2], "utf8");
for (const d of JSON.parse(txt.slice(txt.indexOf("[")))) {
  const S = new Shower(d.seed, d.old == 2 ? house(d.seed) : !!d.old),
    l = structuredClone(LIST),
    c = new CoDriver(structuredClone(l)),
    q = d.log.map((x) => {
      const m = x.match(/^([\d.]+)([a-z])(.*)$/);
      return { t: +m[1], k: m[2], v: m[3].split(",").map(Number) };
    });
  let gap = 0,
    i = 0,
    P = null;
  if (d.v > 3) S.close();
  const look = () => {
    const y = S.read(),
      o = c.look(y, [...S.cmd]);
    if (P) S.cmd = P.look(y, [...S.cmd]).move;
    else if (o.move) S.cmd = o.move;
    return [y, o];
  };
  look();
  console.log(d.when, d.old ? "old house" : "modern", "seed", d.seed);
  const end = q.length ? q[q.length - 1].t : 0;
  let n = 0;
  const act = () => {
    while (i < q.length && q[i].t <= S.t + 0.05) {
      const e = q[i++];
      if (e.k == "w") P = new Sensible(HOW);
      if (e.k == "b") console.log(e.t, e.v[0] ? "steps under" : "steps aside");
      if (e.k == "m") {
        P = null;
        S.cmd = [...e.v];
        if (c.stage == 2) c.permit(false);
      }
      if (e.k == "t") {
        l.cvs[0].target = e.v[0];
        l.cvs[1].target = e.v[1];
        c.setList(structuredClone(l));
      }
      if (e.k == "p") c.permit(true);
      if (e.k == "e") S.event(e.v[0]);
      if (e.k == "r" && last) gap = Math.max(gap, Math.abs(last[0] - e.v[0]), Math.abs(last[1] - e.v[1]));
    }
  };
  let last = null;
  act();
  while (S.t < end + 0.05) {
    S.step(0.1);
    if (++n % 10 == 0) {
      const [y, o] = look();
      last = y;
      console.log(
        S.t.toFixed(0),
        y.map((v) => v.toFixed(1)).join(" "),
        S.cmd.map((v) => v.toFixed(0)).join(" "),
        o.stage,
      );
    }
    act();
  }
  console.log("largest gap", gap.toFixed(2));
}
