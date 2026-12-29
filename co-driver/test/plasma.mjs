/* node plasma.mjs [first seed] [runs] [print] [troubles 0..4 or - for none] [looks watching] [help 1|0].
   A scripted operator shapes a plasma while the co-driver watches; from TW on it gets the magnets when it dares.
   The same trouble hits a second plasma where the operator simply carries on. A lost plasma is started again after 10 s. */
import { CoDriver } from "../controller.js";
import { Plasma, LIST, START, shape } from "../plasma/plasma.js";
import { Person } from "../plasma/person.js";
const [S0 = 1, NN = 10, PR = 0, EV = "-", TW = 600, HELP = 1] = process.argv.slice(2).map((x, i) => (i == 3 ? x : +x)),
  TE = TW + 600;
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1),
  R = [];
for (let q = 0; q < NN; q++) {
  const A = new Plasma(S0 + q),
    B = new Plasma(S0 + q),
    X = new Plasma(S0 + q + 5e5),
    l = structuredClone(LIST),
    c = new CoDriver(l),
    pa = new Person(A),
    pb = new Person(B);
  const T = { at: 0 },
    st = { ready: null, a: [], b: [], la: 0, lb: 0, steer: 0, why: [], down: [0, 0] };
  for (let t = 0; t < TE; t++) {
    if (t == 0 || (t < TW ? t % 130 == 0 : (t - TW) % 150 == 0)) {
      let z = null;
      while (!z || z.gaps.some((g, i) => Math.abs(g - (LIST.cvs[i].lo + 10)) > 7.5) || z.cmd.some((u) => Math.abs(u) > 26)) {
        const a = X.g() * 6,
          b = X.g() * 4,
          k = X.g() * 4;
        z = shape(
          START.map(
            (v, i) => v + a * Math.cos((i * Math.PI) / 2) + b * Math.sin((i * 3 * Math.PI) / 4) + k * Math.sin((i * Math.PI) / 2),
          ),
        );
      }
      const n = structuredClone(l);
      z.gaps.forEach((g, i) => (n.cvs[i].target = g));
      Object.assign(l, n);
      c.setList(structuredClone(l));
    }
    if (EV != "-" && t == TW + 225) [A, B].forEach((p) => p.event(+EV));
    const run = (p, k) => {
      if (p.lost) {
        if (!st.down[k]) {
          st[k ? "lb" : "la"] += t >= TW;
          if (PR) console.log(t, k ? "B" : "A", "LOST", p.lost);
        }
        if (++st.down[k] > 10) {
          const keep = [p.gain, p.map];
          p.reset();
          [p.gain, p.map] = keep;
          st.down[k] = 0;
        }
      }
      return p.lost;
    };
    let o = null;
    if (!run(A, 0)) {
      if (EV != "-" && process.env.WAIT !== undefined && t == TW + 225 + +process.env.WAIT) c.wait();
      const y = A.read();
      o = c.look(y, A.cmd);
      if (st.ready === null && o.stage > 0) st.ready = t;
      if (t >= TW && o.stage == 1) {
        if (o.why) st.why.push(o.why + "@" + t);
        c.permit(true);
      }
      if (o.move) A.cmd = o.move;
      else pa.act(y, l, HELP ? o.ask : -1);
      if (t >= TW) {
        const e = y.map((v, i) => Math.abs(v - l.cvs[i].target) / l.cvs[i].tol);
        st.a.push([mean(e), +e.every((v) => v < 1.5)]);
        st.steer += o.stage == 2;
      }
      if (PR && t % PR == 0)
        console.log(t, o.stage, c.t.toFixed(2), "skill", c.cv.map((x) => x.skill.toFixed(2)).join(" "), "know", l.mvs.map((_, i) => c.knows(i).toFixed(2)).join(" "),
          "e", y.map((v, i) => ((v - l.cvs[i].target) / l.cvs[i].tol).toFixed(1)).join(" "), "u", A.cmd.map((v) => v.toFixed(0)).join(" "), "play", c.S.W.join(""), o.why);
    } else if (t >= TW) st.a.push([9, 0]);
    if (!run(B, 1)) {
      const y = B.read();
      pb.act(y, l, -1);
      if (t >= TW) {
        const e = y.map((v, i) => Math.abs(v - l.cvs[i].target) / l.cvs[i].tol);
        st.b.push([mean(e), +e.every((v) => v < 1.5)]);
      }
    } else if (t >= TW) st.b.push([9, 0]);
    for (let i = 0; i < 10; i++) {
      A.step(0.1);
      B.step(0.1);
    }
  }
  const pc = (a, j) => mean(a.map((x) => x[j]));
  const r = [st.ready ?? 999, 100 * pc(st.a, 1), 100 * pc(st.b, 1), pc(st.a, 0), pc(st.b, 0), (100 * st.steer) / (TE - TW), st.la, st.lb];
  R.push(r);
  console.log("seed", S0 + q, "ready", r[0], "all ok %: co", r[1].toFixed(0), "person", r[2].toFixed(0), "| off: co", r[3].toFixed(2), "person", r[4].toFixed(2), "| steering", r[5].toFixed(0) + "%", "lost", st.la, st.lb, st.why.join(" "));
}
console.log("MEAN ready, ok co, ok person, off co, off person, steering, lost co, lost person\n    ", R[0].map((_, j) => mean(R.map((r) => r[j])).toFixed(2)).join("  "));
