/* node run.mjs [first seed] [pairs] : the bet. See BET.md */
import { CoDriver } from "../controller.js";
import { Pair, Person, TOL } from "./two.js";
export const LIST = { mvs: [{ lo: 0, hi: 100, speed: 6 }, { lo: 0, hi: 100, speed: 6 }], cvs: [{ lo: -12, hi: 12, target: 0, tol: .7 }, { lo: -12, hi: 12, target: 0, tol: .7 }] };
export function meet(seed, { gap = 0, wob = 0, tau = 20, splash = 0, how = "signed", T = 900, from = 0, step, wait, care, base = [36, 8.5] }) {
  const s = seed % 2 ? 1 : -1, r = seed % 4 < 2 ? 1 : -1;
  const a = [base[0] + s * gap * TOL[0] / 2, base[1] + r * gap * TOL[1] / 2], b = [base[0] - s * gap * TOL[0] / 2, base[1] - r * gap * TOL[1] / 2];
  const p = new Pair({ taste: a, wob, tau }, { taste: b, wob, tau }, { splash, seed });
  const co = how == "codriver", o = {}; if (step) o.step = step; if (wait) o.wait = wait; if (care !== undefined) o.care = care;
  const h = [0, 1].map((i) => new Person(p, i, { how: co ? "signed" : how, ...o })), c = co ? [0, 1].map(() => new CoDriver(structuredClone(LIST))) : null;
  const l0 = []; let ok = 0, un = 0, n = 0, steer = 0, sw = 0;
  for (let t = 0; t < T; t++) {
    for (const i of [0, 1]) {
      let m = null;
      if (co) { const l = c[i].look(p.face(i), p.f[i].cmd); l0[i] = l; if (l.stage == 1) c[i].permit(true); m = l.move; if (t >= from) steer += l.stage == 2; }
      if (m) { p.f[i].cmd = m; h[i].want = null; } else { if (!h[i].want) { const q = p.f[i].cmd, f = (q[0] + q[1]) * .12; h[i].want = [10 + 48 * q[0] / Math.max(1e-6, q[0] + q[1]), f]; } h[i].act(); if (co && l0[i].stage == 0 && l0[i].ask >= 0 && t % 25 == 12 * i) { const u = [...p.f[i].cmd], j = l0[i].ask; u[j] = Math.max(2, Math.min(98, u[j] + (p.d.u() < .5 ? -7 : 7))); p.f[i].cmd = u; h[i].want = null; } }
    }
    p.step();
    if (t >= from) { n++; ok += p.f[0].ok && p.f[1].ok; un += (Math.min(6, Math.max(...p.f[0].off().map(Math.abs))) + Math.min(6, Math.max(...p.f[1].off().map(Math.abs)))) / 2; sw += p.f.some((f) => Math.max(...f.off().map(Math.abs)) > 4); }
  }
  return { un: un / n, ok: 100 * ok / n, steer: 50 * steer / n, wild: 100 * sw / n };
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
export function many(S, N, o) { const r = Array.from({ length: N }, (_, i) => meet(S + i, o)), m = mean(r.map((x) => x.ok)); return { m, se: Math.sqrt(mean(r.map((x) => (x.ok - m) ** 2)) / (N - 1 || 1)), steer: mean(r.map((x) => x.steer)), wild: mean(r.map((x) => x.wild)), un: mean(r.map((x) => x.un)) }; }
if (process.argv[1].endsWith("run.mjs")) {
  const [S = 1, N = 20] = process.argv.slice(2).map(Number);
  const row = (name, o, ds = [.5, 1, 2, 4]) => {
    const z = many(S, N, o);
    let s = name.padEnd(34) + ("both fine " + z.m.toFixed(0)).padEnd(15) + (o.how == "codriver" ? "steer " + z.steer.toFixed(0) + " " : "");
    for (const d of ds) { const g = many(S, N, { ...o, gap: d }), w = many(S, N, { ...o, wob: d }), x = z.m - g.m, y = z.m - w.m, e = Math.hypot(g.se, w.se); s += ` | ${d}: taste -${x.toFixed(0)} unsteady -${y.toFixed(0)} ${y - x > 2 * e ? "WON" : x - y > 2 * e ? "LOST" : "tie"}${process.env.UN ? ` [discomfort +${(g.un-z.un).toFixed(1)} +${(w.un-z.un).toFixed(1)}]` : ''}`; }
    console.log(s);
  };
  row("they adapt, 15 min", {});
  row("two controllers, 30 min, last 15", { how: "codriver", T: 1800, from: 900 });
  row("two persons, 30 min, last 15", { T: 1800, from: 900 });
  row("nobody adapts", { how: "stubborn" });
  row("first minute only", { T: 60 });
  row("quick moods 5 s", { tau: 5 });
  row("slow moods 3 min", { tau: 180 });
  row("very slow moods 15 min", { tau: 900 });
  for (const s of [.2, .35, .45, .5]) row("splash " + s, { splash: s });
  row("only a smile", { how: "smile" });
  row("only a smile, an hour", { how: "smile", T: 3600 });
  row("taste told first", { how: "told" });
}
