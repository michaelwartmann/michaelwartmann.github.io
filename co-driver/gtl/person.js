/* a scripted operator: looks at the worst reading, turns the one handle that belongs to it and waits; when all is well he makes the move the program asks for.
   He leaves the wax to the temperature, and takes load only while the reactor is not too hot. */
export class Person {
  constructor(s) {
    this.s = s;
    this.wait = 4;
    this.up = {};
  }
  act(y, l, ask) {
    if (--this.wait > 0) return;
    const s = this.s,
      u = [...s.cmd],
      c = (x, m) => Math.max(-m, Math.min(m, x));
    this.wait = 4 + Math.floor(s.rnd() * 5);
    const d = y.map((v, i) => v - l.cvs[i].target),
      e = d.map((v, i) => v / l.cvs[i].tol);
    if (y[1] > l.cvs[1].max || y[3] > l.cvs[3].max) {
      if (y[1] > l.cvs[1].max) u[2] -= 3;
      else u[3] += 0.8;
      this.wait = 3;
    } else {
      let w = 0;
      for (const i of [1, 2, 3]) if (Math.abs(e[i]) > Math.abs(e[w])) w = i;
      if (Math.abs(e[w]) > (ask >= 0 ? 1.7 : 1)) {
        if (w == 0) u[0] -= c(d[0] * 3.5, 2.5);
        if (w == 1) u[2] -= c(d[1] * 0.7, 2.5);
        if (w == 2) u[1] -= c(d[2] * 0.03, 0.02);
        if (w == 3) u[3] += c(d[3] * 0.15, 0.6);
      } else if (ask >= 0) {
        u[ask] += (this.up[ask] = -(this.up[ask] || -1)) * [2, 0.03, 2, 0.6][ask];
        this.wait = 14;
      }
    }
    s.cmd = u.map((x, i) => Math.max(l.mvs[i].lo, Math.min(l.mvs[i].hi, x)));
  }
}
