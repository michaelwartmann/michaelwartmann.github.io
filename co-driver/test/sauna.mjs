/* node sauna.mjs [first seed] [runs] [print every n looks] [trouble 0-6 or -] [minutes between looks] [help 1|0]
   WAIT=2 in front: two looks after the trouble starts somebody presses "something happened, wait" (also in run, plant and plasma)
   15 hours with a scripted keeper while the co-driver watches, then 14 hours with four new goals; the trouble comes 70 minutes into the second one.
   The same keeper carries on alone in an identical sauna. In a third one the right positions for every goal are known beforehand, set at once and left alone. */
import { CoDriver } from "../controller.js";
import { Sauna, LIST, settle, dew, EVERY } from "../sauna/sauna.js";
import { Person } from "../sauna/person.js";
const [S0 = "1", NN = "10", PR = "0", EV = "-", GAP = EVERY, HELP = "1"] = process.argv.slice(2),
  gap = +GAP,
  TW = 900,
  TE = 1740,
  mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1),
  R = [];
for (let q = 0; q < +NN; q++) {
  const s0 = +S0 + q,
    A = new Sauna(s0),
    B = new Sauna(s0),
    C = new Sauna(s0),
    X = new Sauna(s0 + 5e5),
    l = structuredClone(LIST),
    c = new CoDriver(l),
    pa = new Person(A),
    pb = new Person(B),
    st = { ready: null, a: [], b: [], c: [], hc: 0, ha: 0, hb: 0, pa: [0, 0, 0], pb: [0, 0, 0], steer: 0, why: [] };
  for (let t = 0; t < TE; t += gap) {
    if ((t < TW ? t % 300 : (t - TW) % 210) < gap) {
      let g = null,
        u;
      while (!g || g[0] < 78 || g[0] > 92 || g[1] < 18 || g[1] > 42 || g[2] > 1600) {
        u = [40 + 35 * X.rnd(), 20 + 45 * X.rnd(), 30 + 100 * X.rnd()];
        g = settle(u).read();
      }
      C.cmd = u;
      g.forEach((v, i) => (l.cvs[i].target = v));
      c.setList(structuredClone(l));
    }
    if (EV != "-" && t >= TW + 280 && t < TW + 280 + gap) [A, B, C].forEach((s) => s.event(+EV));
    if (process.env.WAIT !== undefined && t >= TW + 280 + +process.env.WAIT * gap && t < TW + 280 + (+process.env.WAIT + 1) * gap) c.wait();
    const y = A.read(),
      o = c.look(y, A.cmd);
    if (st.ready === null && o.stage > 0) st.ready = t;
    if (t >= TW && o.stage == 1) {
      if (o.why) st.why.push(o.why + "@" + t);
      c.permit(true);
    }
    if (o.move) A.cmd = o.move;
    else pa.act(y, l, +HELP ? o.ask : -1, gap);
    const yb = B.read(),
      yc = C.read();
    pb.act(yb, l, -1, gap);
    if (t >= TW) {
      const f = (y) => +y.every((v, i) => Math.abs(v - l.cvs[i].target) < 1.5 * l.cvs[i].tol);
      st.a.push(f(y));
      st.b.push(f(yb));
      st.c.push(f(yc));
      l.cvs.forEach((v, i) => ((st.pa[i] += Math.abs(y[i] - v.target) < 1.5 * v.tol), (st.pb[i] += Math.abs(yb[i] - v.target) < 1.5 * v.tol)));
      st.steer += o.stage == 2;
    }
    if (+PR && Math.round(t / gap) % +PR == 0)
      console.log(t, o.stage, c.t.toFixed(2), "y", y.map((v) => v.toFixed(0)).join("/"), "goal", l.cvs.map((v) => v.target.toFixed(0)).join("/"), "u", A.cmd.map((v) => v.toFixed(0)).join("/"), "skill", c.cv.map((v) => v.skill.toFixed(1)).join(" "), "knows", [0, 1, 2].map((i) => c.knows(i).toFixed(1)).join(" "), "play", c.S.W.join(""), o.why);
    for (let i = 0; i < gap * 10; i++) {
      A.step(0.1);
      B.step(0.1);
      C.step(0.1);
      if (t >= TW) {
        st.ha += A.tooHot() * 0.1;
        st.hb += B.tooHot() * 0.1;
        st.hc += C.tooHot() * 0.1;
      }
    }
  }
  const r = [st.ready ?? TE, 100 * mean(st.a), 100 * mean(st.b), (100 * st.steer) / st.a.length, st.ha, st.hb, 100 * mean(st.c), st.hc, ...[...st.pa, ...st.pb].map((v) => (100 * v) / st.a.length)];
  R.push(r);
  console.log("seed", s0, "ready", st.ready, "ok: co", r[1].toFixed(0), "keeper", r[2].toFixed(0), "steering", r[3].toFixed(0), "known", r[6].toFixed(0), "too hot min", r[4].toFixed(1), r[5].toFixed(1), r[7].toFixed(1), st.why.join(" "));
}
console.log("MEAN ready, ok co, ok keeper, steering, too hot co, keeper, known positions: ok, too hot, each reading co, each keeper:", R[0].map((_, j) => mean(R.map((r) => r[j])).toFixed(1)).join("  "), "never", R.filter((r) => r[0] == TE).length);
