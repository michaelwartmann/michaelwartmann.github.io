import { Earth, LISTS, LOOK } from "./climate.js";
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
/* CO2 is a tank: decide how fast it should rise or fall, then set the emissions for that */
const carbon = (gap, rate) => 6.5 * (cl(-gap / 12, -3, 2.5) - rate);
/* a noiseless middle Earth, run for 50 years with this shade while CO2 and methane go where they should: what it reads then is a goal that can be reached */
export function reach(kind, ppm, ch, sh) {
  const e = new Earth(1, kind);
  e.quiet = true;
  e.sens = 1;
  e.cmd = [43, (ch * 2.75) / 9.1 - 220, ...sh];
  let old = e.ppm();
  for (let i = 0; i < 100; i++) {
    const p = e.ppm();
    e.cmd[0] = cl(e.act[0] + carbon(p - ppm, (p - old) / LOOK), -25, 45);
    old = p;
    e.run(LOOK);
  }
  return e.read();
}
export function goal(kind, g) {
  for (;;) {
    const ppm = 415 + 18 * g(),
      ch = 1600 + 180 * g(),
      n = LISTS[kind].mvs.length;
    if (ppm < 380 || ppm > 455 || ch < 1250 || ch > 2000) continue;
    const sh = n == 3 ? [1 + 0.8 * g()] : [0.35, 0.35, 0.35, 0.3].map((v) => v + 0.22 * g());
    if (sh.some((v) => v < 0.05 || v > (n == 3 ? 3 : 1.1))) continue;
    const y = reach(kind, ppm, ch, sh);
    if (y[0] > 0.7 && y[0] < 1.8) return y;
  }
}
/* a scripted operator: looks at the worst reading, turns the one handle that belongs to it and waits; when all is well he makes the move the program asks for */
export class Person {
  constructor(s) {
    this.s = s;
    this.wait = 4;
    this.up = {};
    this.old = [];
  }
  act(y, l, ask) {
    const s = this.s,
      hard = l.mvs.length > 3;
    this.old.push(y[1]);
    if (this.old.length > 5) this.old.shift();
    if (--this.wait > 0) return;
    const u = [...s.cmd],
      rate = this.old.length > 4 ? (this.old[4] - this.old[0]) / 4 / LOOK : 2.5;
    this.wait = 3 + Math.floor(s.rnd() * 4);
    const d = y.map((v, i) => v - l.cvs[i].target),
      e = d.map((v, i) => v / l.cvs[i].tol);
    /* the tank is judged by where it is heading */
    e[1] = (d[1] + 6 * rate) / l.cvs[1].tol;
    let w = 0;
    for (let i = 1; i < e.length; i++) if (Math.abs(e[i]) > Math.abs(e[w])) w = i;
    if (Math.abs(e[w]) > (ask >= 0 ? 1.7 : 1)) {
      if (w == 0) hard ? (u[3] += cl(d[0] * 0.9, -0.3, 0.3)) : (u[2] += cl(d[0] * 1.2, -0.6, 0.6));
      if (w == 1) u[0] += cl(carbon(d[1], rate), -9, 9);
      if (w == 2) u[1] -= cl(d[2] * 0.15, -40, 40);
      if (w == 3) u[2] += cl(d[3] * 0.6, -0.25, 0.25);
      if (w == 4) u[4] += cl(d[4] * 0.8, -0.25, 0.25);
      if (w == 5) u[5] -= cl(d[5] * 0.25, -0.25, 0.25);
    } else if (ask >= 0) {
      u[ask] += (this.up[ask] = -(this.up[ask] || -1)) * (ask == 0 ? 9 : ask == 1 ? 45 : hard ? 0.35 : 0.7);
      this.wait = 12;
    }
    s.cmd = u.map((x, i) => cl(x, l.mvs[i].lo, l.mvs[i].hi));
  }
}
