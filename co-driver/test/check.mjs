/* node check.mjs: the list check on processes we know, with good lists and with lists that were spoiled on purpose; then the sauna's first list */
import { check, exercise } from "../check.js";
import { Shower, LIST as SH } from "../shower/shower.js";
import { Plasma, LIST as PL } from "../plasma/plasma.js";
import { Sauna, LIST as SA } from "../sauna/sauna.js";
const show = (n, c) => {
  console.log(`\n${n}: look every ${c.every}. ` + c.runs.map((r) => `[${r.every}: trust ${r.trust.toFixed(2)}, ready ${r.ready ?? "never"}, fits ${r.fits}, 90% after ${r.strong.map((e) => e.t90 + (e.late ? "+" : "")).join("/")}]`).join(" "));
  c.says.forEach((s) => console.log("  -", s.text + (s.fix ? ` -> ${s.fix}` : "")));
  if (!c.says.length) console.log("  nothing to say");
};
const mod = (l, f) => ((l = structuredClone(l)), f(l), l);
{
  const s = new Shower(3);
  s.cmd = [45, 40];
  const pass = () => { for (let i = 0; i < 10; i++) s.step(0.1); };
  for (let i = 0; i < 60; i++) pass();
  const rec = exercise(s, pass, SH, { hold: 25 });
  show("shower, good list", check(SH, rec, [1, 2, 4, 8]));
  show("shower, looked at far too rarely", check(SH, rec, [12]));
  show("shower, temperature tolerance 12 degC", check(mod(SH, (l) => (l.cvs[0].tol = 12)), rec, [1]));
  show("shower, temperature tolerance 0.1 degC", check(mod(SH, (l) => (l.cvs[0].tol = 0.1)), rec, [1]));
  show("shower, goal 80 degC", check(mod(SH, (l) => ((l.cvs[0].target = 80), (l.cvs[0].hi = 90))), rec, [1]));
}
{
  const s = new Plasma(3),
    pass = () => { for (let i = 0; i < 10; i++) s.step(0.1); };
  const rec = exercise(s, pass, PL, { hold: 12, rounds: 4 });
  show("plasma, good list" + (s.lost ? " LOST" : ""), check(PL, rec, [1, 2, 4]));
  show("plasma, load tolerance 60%", check(mod(PL, (l) => (l.cvs[8].tol = 60)), rec, [1]));
}
{
  const s = new Sauna(3),
    pass = () => { for (let i = 0; i < 10; i++) s.step(0.1); };
  for (const [hold, size] of [[20, 0.12], [45, 0.12], [45, 0.2]]) {
    s.reset();
    const rec = exercise(s, pass, SA, { hold, size });
    show(`sauna, first list, moves of ${size * 100}% held ${hold} min`, check(SA, rec, [1, 2, 3, 5, 8]));
  }
}
