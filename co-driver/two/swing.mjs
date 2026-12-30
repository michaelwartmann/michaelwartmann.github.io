/* node swing.mjs [first seed] [pairs]: when do two who learn make each other swing? Steady people, taste gap 2 (0.5 when splash > .4), last 10 of 20 min: share of time someone is more than 4 tolerances off, and both fine.
   care 1: I watch your face. care 0: I watch only my own comfort. */
import { many } from "./run.mjs";
const [S = 1, N = 20] = process.argv.slice(2).map(Number), o = { T: 1200, from: 600, gap: 2, wob: .3 };
for (const care of [1, .5, 0]) for (const splash of [0, .2, .35, .45, .6]) {
  let s = `care ${care} splash ${splash}`.padEnd(24);
  for (const [step, wait] of [[1, 2], [1, 5], [1, 12], [.3, 2], [.3, 5], [.3, 12]]) { const r = many(S, N, { ...o, care, splash, step, wait }); s += ` | step ${step} wait ${wait}: ok ${r.m.toFixed(0)} wild ${r.wild.toFixed(0)}`; }
  console.log(s);
}
