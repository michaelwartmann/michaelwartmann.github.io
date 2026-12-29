/* a scripted sauna keeper: looks at the worst reading and turns the handle that belongs to it; when all is well he makes the move the program asks for */
const clip = (x, a, b) => Math.max(a, Math.min(b, x));
export class Person {
  constructor(s) {
    Object.assign(this, { s, wait: 4, stove: 0, up: {} });
  }
  /* y: readings, l: the list, ask: a handle or -1; gap: minutes between looks */
  act(y, l, ask, gap = 2) {
    this.stove -= gap;
    if ((this.wait -= gap) > 0) return;
    const s = this.s,
      u = [...s.cmd],
      e = y.map((v, i) => (v - l.cvs[i].target) / l.cvs[i].tol),
      /* he knows the stove is slow: after turning it he leaves it alone for 45 minutes */
      see = e.map((v, i) => (i == 0 && this.stove > 0 ? 0 : v)),
      w = see.reduce((a, v, i) => (Math.abs(v) > Math.abs(see[a]) ? i : a), 0),
      d = y[w] - l.cvs[w].target;
    this.wait = 12 + 14 * s.rnd();
    const calm = Math.abs(see[w]) < (ask >= 0 ? 1.7 : 1);
    if (!calm) {
      if (w == 0) (u[0] -= clip(d * 0.5, -8, 8)), (this.stove = 45);
      if (w == 1) u[2] -= clip(d * 2, -20, 20);
      if (w == 2) u[1] += clip(d * 0.06, -14, 14);
    } else if (ask >= 0) {
      this.up[ask] = -(this.up[ask] || -1);
      u[ask] += this.up[ask] * [16, 20, 30][ask];
      this.wait = 30;
    }
    s.cmd = u.map((x, i) => clip(x, l.mvs[i].lo, l.mvs[i].hi));
  }
}
