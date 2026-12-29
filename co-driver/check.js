/* Is this list any good? The check knows nothing about the process either: it gets the list and a recording of somebody moving the
   handles, lets the controller learn from the recording at different rhythms, and says what stands in the way of trust.
     check(list, {y:[[..]..], u:[[..]..]}, [1,2,3,5])   y and u: one row per time step; the last argument: look at every 1st, 2nd, .. row
   Returns { every, runs, says:[{what, where, text, fix}] }. A fix is a proposal; tolerances are the operator's to decide. */
import { CoDriver } from "./controller.js";
const LO = 5,
  HI = 35,
  r2 = (x) => +x.toPrecision(2);
function learn(list, rec, every) {
  const c = new CoDriver(structuredClone(list));
  let ready = null,
    k = 0;
  for (let t = 0; t < rec.y.length; t += every, k++) {
    const o = c.look(rec.y[t], rec.u[t]);
    if (ready === null && o.stage > 0) ready = t;
  }
  const m = list.mvs.length,
    big = list.mvs.map((_, i) => {
      /* the usual size of a move, as a share of the range */
      const d = [];
      for (let t = 1; t < rec.u.length; t++) {
        const a = Math.abs(rec.u[t][i] - rec.u[t - 1][i]) / (list.mvs[i].hi - list.mvs[i].lo);
        if (a > 0.004) d.push(a);
      }
      return d.sort((a, b) => a - b)[d.length >> 1] || 0;
    });
  /* what each handle does to each reading: end value and the looks until 90% of it have arrived */
  const eff = list.cvs.map((v, j) =>
    list.mvs.map((_, i) => {
      const r = c.response(j, i, 60),
        top = r.reduce((a, q) => (Math.abs(q[0]) > Math.abs(a) ? q[0] : a), 0);
      return {
        end: r[60][0],
        top,
        sd: r[35][1],
        by: big[i] * Math.abs(top),
        t90: r.findIndex((q) => Math.abs(q[0]) >= 0.9 * Math.abs(top)),
        late: Math.abs(r[60][0] - r[35][0]) > 0.25 * Math.abs(top),
      };
    }),
  );
  return { every, ready, trust: c.t, skill: c.cv.map((x) => x.skill), knows: list.mvs.map((_, i) => c.knows(i)), noise: c.cv.map((x, j) => Math.sqrt(x.r2) * c.R[j]), play: list.mvs.map((_, i) => c.play(i)), big, eff, looks: k, m };
}
export function check(list, rec, rhythms = [1]) {
  const runs = rhythms.map((e) => learn(list, rec, e)),
    says = [];
  /* the rhythm: trust earned, and how soon. Every reading should have settled within HI looks, and at least one should take LO or more. */
  for (const r of runs) {
    const strong = r.eff.map((row) => row.reduce((a, e) => (e.by > a.by ? e : a)));
    r.strong = strong;
    r.fits = strong.filter((e) => e.t90 <= HI && !e.late).length / strong.length;
    r.score = r.fits + 2 * r.trust - (r.ready === null ? 1 : r.ready / rec.y.length);
  }
  const best = runs.reduce((a, r) => (r.score > a.score + 0.02 ? r : a));
  if (best.strong.every((e) => e.t90 < LO)) says.push({ what: "rhythm", where: -1, text: `everything is over within ${LO} looks: look more often` });
  best.strong.forEach((e, j) => {
    if (e.late || e.t90 > HI) says.push({ what: "rhythm", where: j, text: `reading ${j + 1} is still moving after ${HI} looks: this rhythm is too fast for it` });
  });
  list.cvs.forEach((v, j) => {
    const by = best.strong[j].by,
      n = best.noise[j];
    if (by < 0.6 * v.tol) says.push({ what: "tolerance", where: j, text: `the usual moves shift reading ${j + 1} by only ${r2(by)}, its tolerance is ${v.tol}: ${by < 0.33 * v.tol ? "it can never" : "it can hardly"} be put to the test`, fix: r2(Math.max(by * 0.8, 2 * n)) });
    if (2 * n > v.tol) says.push({ what: "noise", where: j, text: `reading ${j + 1} jumps by ${r2(n)} from look to look on its own, its tolerance is ${v.tol}: that can't be held`, fix: r2(2.5 * n) });
    /* can the goal be reached at all? all handles pushed the right way, from the end of the recording */
    const at = rec.u[rec.u.length - 1],
      y = rec.y.slice(-10).reduce((s, q) => s + q[j] / Math.min(10, rec.y.length), 0);
    let up = y,
      down = y;
    list.mvs.forEach((w, i) => {
      const g = best.eff[j][i].end / (w.hi - w.lo),
        a = g * (w.hi - at[i]),
        b = g * (w.lo - at[i]);
      up += Math.max(a, b);
      down += Math.min(a, b);
    });
    if (v.target > up || v.target < down) says.push({ what: "goal", where: j, text: `goal ${v.target} of reading ${j + 1} looks out of reach: about ${r2(down)} to ${r2(up)} is possible` });
  });
  list.mvs.forEach((v, i) => {
    if (!best.big[i]) says.push({ what: "handle", where: i, text: `handle ${i + 1} was never moved` });
    else if (best.knows[i] < 0.7) says.push({ what: "handle", where: i, text: `handle ${i + 1} is not understood yet (${best.knows[i].toFixed(1)} of 1): more moves, or larger than ${r2(100 * best.big[i])}% of its range` });
    if (best.play[i] > 0.03) says.push({ what: "play", where: i, text: `handle ${i + 1} seems to have ${r2(200 * best.play[i])}% play: small moves do nothing` });
    /* two handles that do the same thing */
    for (let j = 0; j < i; j++) {
      const a = best.eff.map((r, q) => r[i].end / list.cvs[q].tol),
        b = best.eff.map((r, q) => r[j].end / list.cvs[q].tol),
        d = a.reduce((s, x, q) => s + x * b[q], 0) / (Math.hypot(...a) * Math.hypot(...b) || 1);
      if (Math.abs(d) > 0.97) says.push({ what: "twins", where: i, text: `handles ${j + 1} and ${i + 1} do nearly the same: they can drift against each other unseen` });
    }
  });
  return { every: best.every, best, runs, says };
}
/* a recording for the check: every handle up and down in turn. plant needs cmd, read() and a function that lets one time step pass */
export function exercise(plant, pass, list, { size = 0.12, hold = 20, rounds = 3 } = {}) {
  const base = [...plant.cmd],
    rec = { y: [], u: [] };
  for (let r = 0; r < rounds; r++)
    for (const s of [1, -1, 0])
      list.mvs.forEach((v, i) => {
        plant.cmd[i] = Math.max(v.lo, Math.min(v.hi, base[i] + s * size * (v.hi - v.lo) * (r % 2 ? -1 : 1)));
        for (let t = 0; t < hold; t++) {
          rec.y.push(plant.read());
          rec.u.push([...plant.cmd]);
          pass();
        }
      });
  return rec;
}
