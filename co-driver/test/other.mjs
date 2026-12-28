/* A different, made-up process, same controller file: 3 handles, 3 measurements in other units, slow and fast lags, dead time,
   one response that first goes the wrong way. The operator makes a random move every 25 looks, with the handle the program asks for, then the targets change four times.
   The first 60 looks after each target change are left out; "off" (only while it steers) is the mean distance from target in tolerances. */
import { CoDriver } from "../controller.js";
import { Shower } from "../shower/shower.js";
const LIST = {
  mvs: [
    { lo: 200, hi: 400, speed: 4 },
    { lo: 0, hi: 5, speed: 0.1 },
    { lo: -20, hi: 20, speed: 0.8 },
  ],
  cvs: [
    { lo: 60, hi: 120, target: 90, tol: 1 },
    { lo: 0, hi: 1, target: 0.5, tol: 0.02 },
    { lo: 1000, hi: 3000, target: 2000, tol: 40 },
  ],
};
const TL = +(process.argv[3] || 750);
const G = [
    [0.45, -0.3, 0.1],
    [-0.25, 0.5, 0.3],
    [0.2, 0.35, -0.5],
  ],
  TAU = [
    [6, 12, 4],
    [15, 5, 9],
    [8, 20, 6],
  ],
  DEAD = [
    [3, 0, 6],
    [2, 1, 0],
    [0, 5, 2],
  ];
let all = [],
  still = [],
  steer = 0,
  N = 0;
for (let q = 0; q < +(process.argv[2] || 20); q++) {
  const r = new Shower(+(process.argv[4] || 900) + q),
    l = structuredClone(LIST),
    c = new CoDriver(l),
    u = [0.5, 0.5, 0.5],
    hist = [],
    x = G.map((v) => v.map(() => [0, 0])),
    w = [0, 0, 0];
  let since = 0,
    uw = [...u];
  for (let t = 0; t < TL + 600; t++) {
    hist.push([...u]);
    const y = G.map((g, a) => {
      w[a] += -0.02 * w[a] + 0.004 * r.g();
      return (
        0.5 +
        w[a] +
        0.003 * r.g() +
        g.reduce((s, k, i) => {
          const v = hist[Math.max(0, t - DEAD[a][i])][i] - 0.5,
            z = x[a][i];
          z[0] += (v - z[0]) / TAU[a][i];
          z[1] += (v - z[1]) / 2;
          return s + (a == 1 && i == 0 ? k * (1.5 * z[0] - 0.5 * z[1]) : k * z[0]);
        }, 0)
      );
    });
    if (t >= TL && (t - TL) % 150 == 0) {
      const z = structuredClone(l);
      z.cvs.forEach((v, i) => (v.target = v.lo + (v.hi - v.lo) * (0.5 + 0.16 * (r.rnd() - 0.5))));
      Object.assign(l, z);
      c.setList(structuredClone(l));
      since = 0;
    }
    const o = c.look(
      y.map((v, i) => l.cvs[i].lo + v * (l.cvs[i].hi - l.cvs[i].lo)),
      u.map((v, i) => l.mvs[i].lo + v * (l.mvs[i].hi - l.mvs[i].lo)),
    );
    since++;
    const ask = o.ask < 0 ? Math.floor(r.rnd() * 3) : o.ask;
    if (t < TL) {
      if (t % 25 == 4) {
        const i = ask;
        u[i] = Math.max(0.25, Math.min(0.75, u[i] + (r.rnd() - 0.5) * 0.35));
      }
    } else {
      if (o.stage == 1) c.permit(true);
      N++;
      steer += o.stage == 2;
      if (o.move) o.move.forEach((v, i) => (u[i] = (v - l.mvs[i].lo) / (l.mvs[i].hi - l.mvs[i].lo)));
      if (since > 60 && o.stage == 2) {
        all.push(
          y.reduce(
            (s, v, i) => s + Math.abs(v * (l.cvs[i].hi - l.cvs[i].lo) + l.cvs[i].lo - l.cvs[i].target) / l.cvs[i].tol,
            0,
          ) / 3,
        );
      } else if (since == 1 && t > TL)
        still.push(
          y.reduce(
            (s, v, i) => s + Math.abs(v * (l.cvs[i].hi - l.cvs[i].lo) + l.cvs[i].lo - l.cvs[i].target) / l.cvs[i].tol,
            0,
          ) / 3,
        );
    }
  }
}
const m = (a) => (a.reduce((s, v) => s + v, 0) / a.length).toFixed(2);
console.log(
  "steering",
  ((100 * steer) / N).toFixed(0) + "%",
  "off right after a target change",
  m(still),
  "off later",
  m(all),
);
