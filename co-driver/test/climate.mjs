/* node climate.mjs simple|hard [first seed] [runs] [print every n] [trouble 0..5 or -] [looks watching] [same|new] [1 = CO2 told as a rate, 0 = as a level]
   The co-driver watches a scripted operator on a practice Earth, then gets the handles on a NEW Earth in 2026 with another climate
   sensitivity (or, with "same", on the one it watched). The operator does the same job alone on an identical one. */
import { CoDriver } from "../controller.js";
import { Earth, LISTS, LOOK, RAMP, LEN, Tank } from "../climate/climate.js";
import { Person, goal } from "../climate/person.js";
const [K = "simple", s0 = 1, nn = 6, pr = 0, EV = "-", tw = 500, HOW = "new", TANK = 1] = process.argv.slice(2),
  [S0, NN, PR, TW] = [s0, nn, pr, tw].map(Number),
  TE = TW + 3 * LEN,
  mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1),
  L0 = LISTS[K],
  R = [];
for (let q = 0; q < NN; q++) {
  let A = new Earth(S0 + q, K),
    B = new Earth(S0 + q, K);
  const X = new Earth(S0 + q + 5e5, K),
    l = structuredClone(L0),
    k = +TANK ? new Tank() : null,
    c = new CoDriver(k ? k.list(l, [0, l.cvs[1].target]) : structuredClone(l)),
    st = { ready: null, a: [], b: [], steer: 0, why: [], max: [0, 0], cv: L0.cvs.map(() => [0, 0]) };
  let who = [new Person(A), new Person(B)],
    from = L0.cvs.map((v) => v.target),
    to = from,
    t0 = 0;
  for (let t = 0; t < TE; t++) {
    if (t == TW && HOW == "new") {
      A = new Earth(S0 + q + 1e6, K);
      B = new Earth(S0 + q + 1e6, K);
      who = [new Person(A), new Person(B)];
    }
    if (t < TW ? t % LEN == 0 : (t - TW) % LEN == 0) {
      from = t == TW && HOW == "new" ? A.read() : l.cvs.map((v) => v.target);
      to = goal(K, () => X.g());
      t0 = t;
    }
    if (t <= t0 + RAMP) {
      l.cvs.forEach((v, i) => (v.target = from[i] + (to[i] - from[i]) * Math.min(1, (t - t0 + 1) / RAMP)));
      if (!k) c.setList(structuredClone(l));
    }
    if (EV != "-" && t == TW + LEN + 40) [A, B].forEach((p) => p.event(+EV));
    const note = (y, k) => {
      if (t < TW) return;
      const e = y.map((v, i) => Math.abs(v - l.cvs[i].target) / l.cvs[i].tol);
      st[k ? "b" : "a"].push([mean(e), +e.every((v) => v < 1.5)]);
      e.forEach((v, i) => (st.cv[i][k] += (100 * (v < 1.5)) / (TE - TW)));
      st.max[k] += y[0] > 2;
    };
    const z = B.read();
    who[1].act(z, l, -1);
    note(z, 1);
    B.run(LOOK);
    const y = A.read();
    if (k) {
      if (t == TW && HOW == "new") k.p = [];
      c.setList(k.list(l, y));
    }
    const o = c.look(k ? k.read(y) : y, A.cmd);
    if (st.ready === null && o.stage > 0) st.ready = t;
    if (t >= TW && o.stage == 1) {
      if (o.why) st.why.push(o.why + "@" + (t - TW));
      c.permit(true);
    }
    if (o.move) A.cmd = o.move;
    else who[0].act(y, l, o.ask);
    note(y, 0);
    st.steer += t >= TW && o.stage == 2;
    if (PR && t % PR == 0)
      console.log(t, o.stage, c.t.toFixed(2), "skill", c.cv.map((x) => x.skill.toFixed(2)).join(" "), "know", l.mvs.map((_, i) => c.knows(i).toFixed(2)).join(" "), "e", y.map((v, i) => ((v - l.cvs[i].target) / l.cvs[i].tol).toFixed(1)).join(" "), "y", y.map((v) => v.toFixed(2)).join(" "), "u", A.cmd.map((v) => v.toFixed(2)).join(" "), "play", c.S.W.join(""), "Q" + c.S.Q, o.why);
    A.run(LOOK);
  }
  const pc = (a, j) => mean(a.map((x) => x[j])),
    r = [st.ready ?? 999, 100 * pc(st.a, 1), 100 * pc(st.b, 1), pc(st.a, 0), pc(st.b, 0), (100 * st.steer) / (TE - TW), ...st.max, ...st.cv.flat()];
  R.push(r);
  console.log("seed", S0 + q, "ready", r[0], "all ok %: co", r[1].toFixed(0), "person", r[2].toFixed(0), "| off: co", r[3].toFixed(2), "person", r[4].toFixed(2), "| steering", r[5].toFixed(0) + "%", "| >2°", ...st.max, st.why.join(" "));
}
const M = R[0].map((_, j) => mean(R.map((r) => r[j])));
console.log("MEAN ready, ok co, ok person, off co, off person, steering, >2° co, person\n    ", M.slice(0, 8).map((v) => v.toFixed(2)).join("  "), "\n     each reading ok, co/person:", L0.cvs.map((_, i) => M[8 + 2 * i].toFixed(0) + "/" + M[9 + 2 * i].toFixed(0)).join("  "));
