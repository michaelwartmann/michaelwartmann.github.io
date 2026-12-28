/* How a sensible person gets through a process that may be bad. Written without a word about showers; the list says which handle is which.
     { first, second, amount, quality, want, band:[a,b], stop, flow }
   first: the handle to open first and then leave alone; second: the one to work with; quality, amount: which readings;
   want: the nicest quality; band: still acceptable; stop: harmful above; flow: a normal amount.
   Every look: p.look(readings, handles) -> {move, in, phase}. "in" is the third handle: take the product, or let it go past you. */
const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
const WAIT = 8,
  NEED = 60,
  EARLY = 6,
  CAP = 4;
export class Sensible {
  constructor(l) {
    this.l = l;
    this.k = 0;
    this.q = [];
    this.a = [];
    this.phase = "first";
    this.since = 0;
    this.gain = null;
    this.dir = 1;
    this.in = false;
    this.job = null;
  }
  go(p) {
    this.phase = p;
    this.since = 0;
  }
  look(y, u) {
    const l = this.l,
      Q = this.q,
      A = this.a,
      v = y[l.quality],
      f = y[l.amount],
      m = [...u],
      i = l.first,
      j = l.second;
    Q.push(v);
    A.push(f);
    this.k++;
    this.since++;
    const n = Q.length,
      last = (k, X = Q) => X.slice(-k),
      span = (k) => {
        const w = last(k);
        return [Math.min(...w), Math.max(...w)];
      };
    if (this.phase == "first") {
      /* open the first handle to a normal amount and wait for what arrives */
      if (this.since == 1 && this.k == 1) this.f0 = f;
      if (!this.set) {
        if (f < l.flow * 0.55 && u[i] < 85) m[i] = u[i] + 3;
        else {
          this.set = 1;
          this.since = 0;
        }
      } else {
        const [a, b] = span(8);
        if ((this.since > 12 && v > l.want && b - a < 4) || this.since > 75 || v > l.stop + 3) {
          this.base = med(last(6, A));
          this.go("grip");
        }
      }
    } else if (this.phase == "grip") {
      /* open the second until something happens */
      if (med(last(3, A)) > this.base + 0.5 || u[j] > 90) {
        this.start(1, v);
        this.go("wait");
      } else m[j] = u[j] + 2.5;
    } else if (this.phase == "turn") {
      /* turn until it grips, then as far as planned */
      const j2 = this.job;
      if (!j2.grip) {
        if (j2.dir * (med(last(3, A)) - j2.a0) > 0.3 || j2.n > 10) j2.grip = u[j];
        else {
          m[j] = u[j] + j2.dir * 2;
          j2.n++;
        }
      }
      if (j2.grip !== undefined) {
        const d = j2.grip + j2.dir * j2.far - u[j];
        if (Math.abs(d) < 0.5 || (j2.dir > 0 ? u[j] >= 100 : u[j] <= 0)) this.go("wait");
        else m[j] = u[j] + Math.max(-4, Math.min(4, d));
      }
    } else {
      /* wait, then judge the middle of what comes, not the moment */
      const w = WAIT,
        need = this.ok ? NEED : 0;
      if (this.since >= w + (this.ok ? need : 4)) {
        const mid = med(last(this.ok ? need : 4)),
          [a, b] = span(this.ok ? need : 4),
          half = (b - a) / 2;
        const goal = (this.goal = Math.min(
          l.want,
          Math.max((l.band[0] + l.band[1]) / 2 - 1, l.stop - 1 - half),
        )); /* the more it swings, the further from the harmful side */
        if (this.job && this.job.far > 0) {
          const moved = u[j] - this.job.u0,
            g = (mid - this.job.v0) / (moved || 1);
          if (moved && g < 0)
            this.gain = this.gain
              ? 0.5 * this.gain + 0.5 * Math.max(-1.5, Math.min(-0.08, g))
              : Math.max(-1.5, Math.min(-0.08, g));
        }
        const e = goal - mid,
          free = this.ok ? Math.max(1.5, Math.min(CAP, half * 1.5)) : 2.5;
        if (Math.abs(e) > free) this.turn(e, mid, u, A);
        else {
          this.ok = true;
          this.job = null;
          this.since = w;
        }
      } else if (this.phase == "wait" && this.ok && v < l.band[0] - 8 && this.since > 30 && f < l.flow * 0.3)
        this.go("first");
    }
    m[i] = Math.max(0, Math.min(100, m[i]));
    m[j] = Math.max(0, Math.min(100, m[j]));
    if (this.phase == "wait" || this.phase == "turn") {
      const [a, b] = span(EARLY);
      if (a > l.band[0] && b < l.band[1]) this.fair = true;
    } else this.fair = false; /* acceptable for a moment is enough to start; the way out stays open */
    this.in = step(this.in, Q, l, f, this.ok || this.fair);
    return { move: m, in: this.in, phase: this.phase, goal: this.goal };
  }
  start(dir, v) {
    this.dir = dir;
    this.job = { dir, far: 1, u0: 0, v0: v };
  }
  turn(e, mid, u, A) {
    const j = this.l.second,
      g = this.gain || -0.35,
      d = Math.max(-22, Math.min(22, (e / g) * 0.9)),
      dir = Math.sign(d);
    this.job = { dir, far: Math.max(2, Math.abs(d)), u0: u[j], v0: mid, a0: med(A.slice(-6)), n: 0 };
    if (dir == this.dir) this.job.grip = u[j];
    this.dir = dir;
    this.go("turn");
  }
}
/* the third handle: go in when it is acceptable and staying so, get out when it leaves or is about to */
export function step(inside, Q, l, f, ok = true) {
  const n = Q.length,
    v = Q[n - 1],
    s = n > 3 ? (v - Q[n - 4]) / 3 : 0,
    soon = v + 2.5 * s;
  if (!ok || f < l.flow * 0.3) return false;
  return inside
    ? !(v > l.band[1] + 0.5 || soon > l.stop - 0.7 || v < l.band[0] - 1)
    : v > l.band[0] + 0.5 && v < l.band[1] && soon < l.band[1] + 0.5 && soon > l.band[0];
}
