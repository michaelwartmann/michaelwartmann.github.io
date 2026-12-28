/* a scripted operator: looks at the worst place and turns the magnet next to it; when all is well he makes the move the program asks for. s: the plasma */
import { NG } from "./plasma.js";
export class Person {
  constructor(s) {
    this.s = s;
    this.wait = 6;
    this.up = {};
  }
  act(y, l, ask) {
    if (--this.wait > 0) return;
    const s = this.s,
      u = s.cmd;
    this.wait = 5 + Math.floor(s.rnd() * 5);
    const e = y.map((v, i) => (v - l.cvs[i].target) / l.cvs[i].tol);
    let w = 0;
    e.forEach((v, i) => {
      if (Math.abs(v) > Math.abs(e[w])) w = i;
    });
    const c = (x, m) => Math.max(-m, Math.min(m, x)),
      d = y[w] - l.cvs[w].target;
    if (Math.abs(e[w]) > (ask >= 0 ? 1.7 : 1)) {
      if (w < NG) u[w] += c(d * 1.8, 6);
      else {
        const [a, b] = w == NG ? [2, 6] : [0, 4],
          k = c(d * 0.3, 6);
        s.rnd() < 0.5 ? (u[a] += k) : (u[b] -= k);
      }
    } else if (ask >= 0) {
      u[ask] += (this.up[ask] = -(this.up[ask] || -1)) * 9;
      this.wait = 9;
    }
    s.cmd = u.map((x) => c(x, 30));
  }
}
