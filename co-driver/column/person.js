/* a scripted operator: looks at the worst reading, turns the one handle that belongs to it and waits; when all is well he makes the move the program asks for */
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
    this.wait = 6 + Math.floor(s.rnd() * 6);
    const e = y.map((v, i) => (v - l.cvs[i].target) / l.cvs[i].tol);
    if (y[3] > l.cvs[3].max) {
      u[1] -= 0.4;
      this.wait = 4;
    } else {
      let w = 0;
      for (const i of [1, 2]) if (Math.abs(e[i]) > Math.abs(e[w])) w = i;
      if (Math.abs(e[w]) > (ask >= 0 ? 1.7 : 1)) {
        if (w == 2) u[2] += c((y[2] - l.cvs[2].target) * 0.07, 4);
        if (w == 0) u[0] += c((y[0] - l.cvs[0].target) * 1.5, 4);
        if (w == 1) u[1] -= c((y[1] - l.cvs[1].target) * 0.03, 0.3);
      } else if (ask >= 0) {
        u[ask] += (this.up[ask] = -(this.up[ask] || -1)) * [4, 0.25, 3][ask];
        this.wait = 14;
      }
    }
    s.cmd = u.map((x, i) => Math.max(l.mvs[i].lo, Math.min(l.mvs[i].hi, x)));
  }
}
