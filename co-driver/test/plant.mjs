/* node plant.mjs column|gtl [first seed] [runs] [print every n] [trouble 0..6 or -] [looks watching] [help 1|0]
   A scripted operator runs the plant while the co-driver watches; from TW on it gets the handles when it dares.
   The same goals and the same trouble hit a second plant where the operator simply carries on. */
import { CoDriver } from "../controller.js";
const [W = "column", S0 = 1, NN = 10, PR = 0, EV = "-", TW = 500, HELP = 1] = process.argv.slice(2).map((x, i) => (i == 0 || i == 4 ? x : +x)),
  M = await import(`../${W}/${W}.js`),
  { Person } = await import(`../${W}/person.js`),
  Plant = M.Column || M.Reactor,
  { LIST, LOOK, goal } = M,
  RAMP = +process.env.RAMP || M.RAMP || 1 /* looks a change of goal is spread over */,
  LEN = M.LEN || 125,
  TE = TW + 4 * LEN,
  mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1),
  R = [];
for (let q = 0; q < NN; q++) {
  const A = new Plant(S0 + q),
    B = new Plant(S0 + q),
    X = new Plant(S0 + q + 5e5),
    l = structuredClone(LIST),
    c = new CoDriver(structuredClone(l)),
    who = [new Person(A), new Person(B)],
    st = { ready: null, a: [], b: [], steer: 0, why: [], max: [0, 0], lost: [0, 0], down: [0, 0] };
  let from = LIST.cvs.map((v) => v.target),
    to = from,
    t0 = 0;
  for (let t = 0; t < TE; t++) {
    if (t && (t < TW ? t % LEN == 0 : (t - TW) % LEN == 0)) {
      from = l.cvs.map((v) => v.target);
      to = goal(() => X.g());
      t0 = t;
    }
    if (t0 && t <= t0 + RAMP) {
      l.cvs.forEach((v, i) => (v.target = from[i] + (to[i] - from[i]) * Math.min(1, (t - t0 + 1) / RAMP)));
      c.setList(structuredClone(l));
    }
    if (EV != "-" && t == TW + LEN + 40) [A, B].forEach((p) => p.event(+EV));
    const note = (p, y, k) => {
      if (t < TW) return;
      const e = y.map((v, i) => Math.abs(v - l.cvs[i].target) / l.cvs[i].tol);
      st[k ? "b" : "a"].push([mean(e), +e.every((v) => v < 1.5)]);
      l.cvs.forEach((v, i) => (st.max[k] += v.max !== undefined && y[i] > v.max));
    };
    /* lost: twelve looks without a plant, then a new start */
    [A, B].forEach((p, k) => {
      if (p.lost && !st.down[k]++) st.lost[k] += t >= TW;
      if (p.lost && st.down[k] > 12) {
        p.again();
        st.down[k] = 0;
      }
    });
    const gone = (p, k) => p.lost && (t >= TW && st[k ? "b" : "a"].push([9, 0]), true);
    B1: {
      if (gone(B, 1)) break B1;
      const z = B.read();
      who[1].act(z, l, -1);
      note(B, z, 1);
      B.run(LOOK);
    }
    if (gone(A, 0)) continue;
    if (EV != "-" && process.env.WAIT !== undefined && t == TW + LEN + 40 + +process.env.WAIT) c.wait();
    const y = A.read(),
      o = c.look(y, A.cmd);
    if (st.ready === null && o.stage > 0) st.ready = t;
    if (t >= TW && o.stage == 1) {
      if (o.why) st.why.push(o.why + "@" + t);
      c.permit(true);
    }
    if (o.move) A.cmd = o.move;
    else who[0].act(y, l, HELP ? o.ask : -1);
    note(A, y, 0);
    st.steer += t >= TW && o.stage == 2;
    if (PR && t % PR == 0)
      console.log(t, o.stage, c.t.toFixed(2), "skill", c.cv.map((x) => x.skill.toFixed(2)).join(" "), "know", l.mvs.map((_, i) => c.knows(i).toFixed(2)).join(" "), "e", y.map((v, i) => ((v - l.cvs[i].target) / l.cvs[i].tol).toFixed(1)).join(" "), "y", y.map((v) => v.toFixed(1)).join(" "), "u", A.cmd.map((v) => v.toFixed(2)).join(" "), "play", c.S.W.join(""), "Q" + c.S.Q, o.why);
    A.run(LOOK);
  }
  const pc = (a, j) => mean(a.map((x) => x[j])),
    r = [st.ready ?? 999, 100 * pc(st.a, 1), 100 * pc(st.b, 1), pc(st.a, 0), pc(st.b, 0), (100 * st.steer) / (TE - TW), ...st.max, ...st.lost];
  R.push(r);
  console.log("seed", S0 + q, "ready", r[0], "all ok %: co", r[1].toFixed(0), "person", r[2].toFixed(0), "| off: co", r[3].toFixed(2), "person", r[4].toFixed(2), "| steering", r[5].toFixed(0) + "%", "| looks over max", ...st.max, "| lost", ...st.lost, st.why.join(" "));
}
console.log("MEAN ready, ok co, ok person, off co, off person, steering, over max co, person, lost co, person\n    ", R[0].map((_, j) => mean(R.map((r) => r[j])).toFixed(2)).join("  "));
