/* The co-driver: one general controller. It is given a list and nothing about the process:
     { mvs:[{lo,hi,speed}], cvs:[{lo,hi,target,tol,max}] }
   lo/hi: limits, speed: most a handle may move per look, tol: how close to the target is good enough,
   max (optional): never above this; the more the reading swings by itself, the further the program stays below.
   Every look: c.look(y,u) with the measurements and the handles as they are now. It answers with a stage
   (0 watching, 1 suggesting, 2 steering), where it would put the handles, and, when it steers, the next move.
   Inside: a step-response model (how much of a move arrives how long after), learned with a Kalman filter. */
const BINS = [
    [1, 1],
    [2, 2],
    [3, 4],
    [5, 6],
    [7, 9],
    [10, 14],
    [15, 22],
    [23, 35],
    [36, 60],
  ],
  NB = BINS.length,
  L = 60,
  T = 36,
  BL = [0, 6],
  PRI = [0.35, 0.35, 0.4, 0.4, 0.4, 0.35, 0.2, 0.1, 0.05],
  CHK = [1, 2, 3, 4, 6, 8, 11, 15, 20, 27, 36],
  HOR = [5, 12, 24],
  FG = 0.015,
  PLAY = [0, 0.01, 0.02, 0.035, 0.05, 0.07, 0.1, 0.14],
  MIGHT = [1, 0.5, 0.25, 0.125],
  KFIT = 600,
  DEAD = 0.3,
  MORE = 3;
const clip = (x, a, b) => Math.max(a, Math.min(b, x));
export class CoDriver {
  constructor(list) {
    this.setList(list);
    const m = (this.m = list.mvs.length),
      p = (this.p = list.cvs.length),
      n = (this.n = m * NB);
    this.school = Infinity; /* the look at which it was first trusted */
    this.k = 0;
    this.u = [];
    this.y = [];
    this.stage = 0;
    this.allowed = false;
    this.care = 0.35;
    this.good = null;
    this.calm = 0;
    this.why = "";
    this.steerFor = 0;
    this.bad = 0;
    this.back = null;
    this.opens = [];
    this.turn = 0;
    this.nextFit = 40;
    this.dirty = false;
    this.S = this.fresh(list.mvs.map(() => 0));
  }
  /* everything that is learned from the looks so far, for one guess of the play in each handle (W: index into PLAY)
     and one of how strongly handles act here at all (Q: index into MIGHT; many handles are usually weaker each).
     Kept apart so that the same looks can be learned again with another guess. */
  fresh(W, Q = 0) {
    const { m, n } = this,
      z = MIGHT[Q];
    return {
      W: W.slice(),
      Q,
      X: [],
      ph: [],
      ll: 0,
      seen: null,
      moved: new Float64Array(m),
      alone: new Float64Array(m),
      lastMove: -99,
      last: W.map(() => -1),
      cv: this.list.cvs.map(() => {
        const P = new Float64Array((n + 1) ** 2);
        for (let i = 0; i < n; i++) P[i * (n + 2)] = (z * PRI[i % NB]) ** 2;
        P[n * (n + 2)] = 4;
        return {
          th: new Float64Array(n + 1),
          P,
          r2: 1e-4,
          e0: 0,
          e1: 0,
          w: 0,
          skill: 0,
          past: [],
          loud: 0,
          out: 0,
          err: 0,
          usual: 0,
          sxx: 0,
          sxy: 0,
          syy: 0,
        };
      }),
    };
  }
  get cv() {
    return this.S.cv;
  }
  get seen() {
    return this.S.seen;
  }
  get moved() {
    return this.S.moved;
  }
  get last() {
    return this.S.last;
  }
  get lastMove() {
    return this.S.lastMove;
  }
  /* play of handle i, as a share of its range: the handle can turn this far either way before anything happens */
  play(i) {
    return PLAY[this.S.W[i]];
  }
  setList(l) {
    const old = this.list;
    this.list = l;
    this.R = l.cvs.map((c) => c.hi - c.lo);
    if (old && l.cvs.some((c, i) => Math.abs(c.target - old.cvs[i].target) > c.tol * 0.5)) {
      this.good = null;
      this.calm = 0;
      this.steerFor = 0;
    }
  }
  nu(i, x) {
    const v = this.list.mvs[i];
    return (x - v.lo) / (v.hi - v.lo);
  }
  /* features at look k+t, with the handles held at the last value for looks that have not happened yet */
  phi(k, S = this.S) {
    const f = new Float64Array(this.n + 1),
      U = S.X,
      last = U.length - 1;
    for (let i = 0; i < this.m; i++)
      for (let b = 0; b < NB; b++) {
        let s = 0;
        const [a, z] = BINS[b];
        for (let j = a; j <= z; j++) s += U[clip(k - j + 1, 0, last)][i];
        f[i * NB + b] = s / (z - a + 1);
      }
    f[this.n] = 1;
    return f;
  }
  dot(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }
  look(yRaw, uRaw) {
    const { m, p, n } = this,
      N = n + 1,
      li = this.list,
      k = this.k,
      y = yRaw.map((v, c) => (v - li.cvs[c].lo) / this.R[c]),
      u = uRaw.map((v, i) => this.nu(i, v));
    this.u.push(u);
    this.y.push(y);
    if (k && u.some((v, i) => Math.abs(v - this.u[k - 1][i]) > 0.004)) this.dirty = true;
    this.step(this.S, k);
    this.k++;
    if (this.dirty && this.k >= this.nextFit && this.k <= KFIT) this.fit();
    const x = this.S.X[k],
      off = y.map((v, c) => Math.abs(yRaw[c] - li.cvs[c].target) / li.cvs[c].tol),
      ok = off.every((x) => x < 1);
    this.calm = ok ? this.calm + 1 : 0;
    if (this.calm >= 8) this.good = x.slice();
    this.off = off;
    this.G = this.gains();
    this.want = k > 12 ? this.plan(x) : x.slice();
    const st = this.judge(off, ok);
    /* from where the handle should really be to where it has to be turned: through the play, and no reversal for next to nothing */
    const out = (t) =>
        t.map((v, i) => {
          const w = this.play(i),
            d = v - x[i],
            on = Math.sign(d) * (u[i] - x[i]) > w * 0.8;
          return Math.abs(d) < (on ? 1e-9 : w * DEAD) ? u[i] : clip(v + Math.sign(d) * w, 0, 1);
        }),
      un = (v, i) => li.mvs[i].lo + v * (li.mvs[i].hi - li.mvs[i].lo);
    let move = null;
    if (st == 2) {
      const tgt = out(this.back || this.want);
      move = u.map((v, i) => {
        const mv = li.mvs[i],
          w = this.play(i),
          f = mv.speed / (mv.hi - mv.lo),
          d = tgt[i] - v,
          slack = Math.max(0, w - Math.sign(d) * (v - x[i])),
          s = Math.min(f, f * (this.back ? 0.5 : this.care) + slack);
        return un(v + clip(d, -s, s), i);
      });
    }
    return { stage: this.stage, want: out(this.want).map(un), move, why: this.why, ask: this.ask(), report: this.why || (this.before && this.k - this.before.k < 90) ? this.report() : null };
  }
  /* learn from look k: where the handles really are behind their play, then the Kalman step for every reading */
  step(S, k) {
    const { m, n } = this,
      N = n + 1,
      li = this.list,
      y = this.y[k],
      ur = this.u[k],
      px = S.X[k - 1],
      u = ur.map((v, i) => (k ? clip(px[i], v - PLAY[S.W[i]], v + PLAY[S.W[i]]) : v));
    S.X.push(u);
    if (!k) S.cv.forEach((c, i) => (c.th[n] = y[i]));
    if (k) {
      const h = this.phi(k, S),
        ph = S.ph;
      ph.push(h);
      if (ph.length > 40) ph.shift();
      S.cv.forEach((c, ci) => {
        const tol = li.cvs[ci].tol / this.R[ci],
          yh = this.dot(c.th, h),
          nu = y[ci] - yh,
          P = c.P;
        /* judge: what did it say HOR looks ago, against "nothing changes"? Only when a handle has moved. */
        for (const H of HOR) {
          const q = c.past[c.past.length - H],
            a = ph[ph.length - 1 - H];
          if (!q || !a) continue;
          let mv = 0,
            pr = 0;
          for (let i = 0; i < n; i++) {
            const d = h[i] - a[i];
            mv += Math.abs(d);
            pr += q.th[i] * d;
          }
          const dy = y[ci] - q.y;
          if (H == HOR[0]) {
            const a = Math.abs(dy - pr) / tol;
            c.err = 0.75 * c.err + 0.25 * a;
            if (k - S.lastMove > H + 1) c.usual += 0.03 * (Math.min(a, 6) - c.usual);
          }
          if (mv > 0.05 && pr * pr > 0.1 * tol * tol) {
            let sp = 0;
            for (let i = 0; i < n; i++) {
              const d = h[i] - a[i];
              if (d) for (let j = 0; j < n; j++) sp += d * P[i * N + j] * (h[j] - a[j]);
            }
            const g =
              Math.min(1, (pr / tol) ** 2) *
              ((pr * pr) / (pr * pr + 4 * sp)) ** 2 *
              (S.cv.some((x) => x.loud > 0.03) ? 0.05 : 1);
            const D = dy * dy + tol * tol;
            c.sxx = (1 - FG * g) * c.sxx + g * pr * pr;
            c.sxy = (1 - FG * g) * c.sxy + g * pr * dy;
            c.syy = (1 - FG * g) * c.syy + g * dy * dy;
            c.e0 = (1 - FG * g) * c.e0 + (g * dy * dy) / D;
            c.e1 = (1 - FG * g) * c.e1 + g * Math.min(1, (dy - pr) ** 2 / D);
            c.w = (1 - FG * g) * c.w + g;
          }
        }
        c.skill = c.w > 5 ? clip(1 - c.e1 / (c.e0 + 1e-12), 0, 1) : 0;
        /* the same question asked so that somebody else's doing does not spoil it: when it said "this much", did this much come, on average? */
        if (c.w > 5) {
          const b = c.sxy / c.sxx,
            se = Math.sqrt(Math.max(0, c.syy - b * c.sxy) / c.w / c.sxx);
          c.skill = Math.max(c.skill, clip(1 - Math.abs(b - 1) - se, 0, 1));
        }
        /* a surprise with no move behind it is somebody else's doing: let the offset take it, not the model.
           As long as it has never been trusted (school), it first blames its own ignorance. */
        const K = new Float64Array(N);
        let v0 = 0;
        for (let i = 0; i < N; i++) {
          let a = 0;
          for (let j = 0; j < N; j++) a += P[i * N + j] * h[j];
          K[i] = a;
          v0 += a * h[i];
        }
        
        const s = (nu * nu) / (c.r2 + (k < this.school ? v0 : 0));
        c.loud = Math.max(c.loud * 0.8, s > 16 ? (k - S.lastMove > 6 ? 1 : 0.25) : 0);
        const qd = c.r2 * (0.08 + (c.loud > 0.05 ? 6 * c.loud : 0)),
          drift = k - S.lastMove < L ? 2e-6 : 0;
        P[n * (N + 1)] += qd;
        K[n] += qd;
        let Sv = c.r2 + v0 + qd;
        if (drift)
          for (let i = 0; i < n; i++) {
            P[i * (N + 1)] += drift;
            K[i] += drift * h[i];
            Sv += drift * h[i] * h[i];
          }
        S.ll -= 0.5 * (Math.log(Sv) + Math.min((nu * nu) / Sv, 16));
        if (s > 400 && c.out < 2 && k > 20) {
          c.out++;
        } else {
          c.out = 0;
          for (let i = 0; i < N; i++) c.th[i] += (K[i] / Sv) * nu;
          for (let i = 0; i < N; i++)
            for (let j = 0; j <= i; j++) {
              const v = P[i * N + j] - (K[i] * K[j]) / Sv;
              P[i * N + j] = P[j * N + i] = v;
            }
          if (s < 9 && (k - S.lastMove > 5 || nu * nu < c.r2))
            c.r2 = clip(0.98 * c.r2 + 0.02 * nu * nu * 0.8, 1e-7, 1e-2);
        }
        c.past.push({ th: c.th.slice(), y: y[ci] });
        if (c.past.length > 26) c.past.shift();
      });
    }
    /* what the handles have done so far */
    if (!S.seen) S.seen = u.map((v) => [v, v]);
    if (k) {
      const d = u.map((v, i) => Math.abs(v - px[i])),
        mx = Math.max(...d);
      u.forEach((v, i) => {
        if (d[i] > 0.004) {
          S.moved[i] += d[i];
          S.lastMove = S.last[i] = k;
        }
        if (d[i] > 0.004 && d[i] == mx && d.every((x, j) => j == i || x < d[i] * 0.3)) S.alone[i] += d[i];
        S.seen[i][0] = Math.min(S.seen[i][0], v);
        S.seen[i][1] = Math.max(S.seen[i][1], v);
      });
    }
    if (this.opens.includes(k + 1)) this.open(S);
  }
  /* learn all looks again with another play in one handle (i < m) or another strength (i = m), and say how well that explains them */
  again(i, w) {
    const W = this.S.W.slice();
    if (i < this.m) W[i] = w;
    const S = this.fresh(W, i < this.m ? this.S.Q : w);
    for (let k = 0; k < this.k; k++) this.step(S, k);
    return S;
  }
  fit() {
    const { m, p, n } = this,
      S = this.S,
      cost = this.k * p * (n + 1) ** 2 * 4,
      nc = clip(Math.floor(6e7 / cost), 1, 4),
      i = (this.turn + m) % (m + 1),
      o = (this.turn++ / (m + 1)) | 0,
      c = i < m ? S.W[i] : S.Q;
    const cand = (i < m ? PLAY : MIGHT)
      .map((_, w) => w)
      .filter((w) => w != c && Math.abs(w - c) < 3)
      .sort((a, b) => Math.abs(a - c) - Math.abs(b - c) || a - b);
    if (nc < 2 && o % 2) cand.reverse();
    /* when in doubt, the smaller play: a larger one has to explain the looks clearly better */
    let best = S,
      bl = S.ll;
    for (const w of cand.slice(0, nc)) {
      const Q = this.again(i, w),
        l = Q.ll - (i < m ? (MORE * (PLAY[w] - PLAY[c])) / PLAY[1] : 0);
      if (l > bl + 1) {
        best = Q;
        bl = l;
      }
    }
    const ch = best != S;
    this.S = best;
    this.dirty = false;
    this.nextFit = this.k + Math.ceil(Math.max(10, this.k / (ch ? 8 : 4)) / m);
    return ch;
  }
  /* surprised: what it learned may no longer be true, so open the model up and earn the trust again */
  open(S) {
    const N = this.n + 1;
    for (const c of S.cv) {
      for (let i = 0; i < this.n; i++) c.P[i * (N + 1)] += 0.5 * (MIGHT[S.Q] * PRI[i % NB]) ** 2;
      c.e0 = c.e1 = c.w = c.sxx = c.sxy = c.syy = 0;
    }
    S.moved.fill(0);
  }
  /* end value of a full-range move, and how unsure it is */
  gains() {
    return this.cv.map((c) =>
      Array.from({ length: this.m }, (_, i) => {
        let g = 0,
          v = 0;
        const N = this.n + 1;
        for (let a = 0; a < NB - 1; a++) {
          g += c.th[i * NB + a];
          for (let b = 0; b < NB - 1; b++) v += c.P[(i * NB + a) * N + i * NB + b];
        }
        return { g, s: Math.sqrt(Math.max(v, 0)) };
      }),
    );
  }
  knows(i) {
    return this.G
      ? this.G.map((r, c) => {
          const big = Math.max(...r.map((x) => Math.abs(x.g)), (this.list.cvs[c].tol / this.R[c]) * 3);
          return clip(1.25 - (r[i].s / big) * 1.3, 0, 1) * Math.min(1, this.moved[i] / 0.12);
        }).reduce((a, b) => Math.min(a, b))
      : 0;
  }
  trust() {
    const k = Array.from({ length: this.m }, (_, i) => this.knows(i));
    return Math.min(...k, ...this.cv.map((c) => clip(c.skill / 0.55, 0, 1)));
  }
  ask() {
    let j = -1,
      w = 0.75;
    for (let i = 0; i < this.m; i++) {
      const q = this.knows(i);
      if (q < w) {
        w = q;
        j = i;
      }
    }
    if (j < 0 && this.stage == 0) j = this.last.indexOf(Math.min(...this.last));
    return j;
  }
  judge(off, ok) {
    const t = (this.t = this.trust());
    let s = this.stage;
    if (s == 0 && t > 0.7) {
      s = 1;
      this.school = Math.min(this.school, this.k);
    }
    if (s == 1 && t < 0.2) s = 0;
    if (s == 1 && this.allowed && t > 0.5 && this.k > this.rest) {
      s = 2;
      this.steerFor = 0;
      this.bad = 0;
      this.care = 0.35;
      this.back = null;
      this.why = "";
    }
    if (s == 2) {
      this.steerFor++;
      const worst = Math.max(...off),
        fresh = this.steerFor < 6;
      this.bad =
        !fresh && this.cv.some((c) => c.err > 2.5 * Math.max(1, 1.5 * c.usual))
          ? this.bad + 1
          : Math.max(0, this.bad - 1);
      const y = this.y[this.k - 1],
        hard = y.some((v) => v > 1.02 || v < -0.02) && !fresh;
      if (ok) this.care = Math.min(1, this.care + 0.012);
      this.long = worst > 1.5 ? (this.long || 0) + 1 : 0;
      if (hard && !this.back) {
        this.stage = 2;
        return this.hand("limit");
      }
      if (this.bad > 11) this.doubt();
      if (this.back) {
        if (this.back.every((v, i) => Math.abs(v - this.S.X[this.k - 1][i]) < 0.01)) return this.hand("stuck");
      } else if (this.long > 60) {
        if (this.good) this.back = this.good.slice();
        else return this.hand("stuck");
      }
    }
    this.stage = s;
    return s;
  }
  /* Not what I expected: my picture may be wrong. That is no reason to leave the wheel. Learn anew and go on with small moves;
     only a reading that leaves its range (or a goal out of reach) hands the handles back. */
  doubt() {
    this.before = { k: this.k, G: this.G.map((q) => q.map((v) => ({ ...v }))) };
    this.opens.push(this.k);
    this.open(this.S);
    this.bad = 0;
    this.care = 0.35;
    for (const c of this.cv) c.err = 0;
  }
  /* what to tell the one who takes over: which readings are off or on their way out, and which handles do something else than before the last doubt */
  report() {
    const k = this.k - 1,
      b = this.before,
      readings = this.list.cvs.map((v, i) => {
        const y = this.y[k][i] * this.R[i] + v.lo,
          slope = ((this.y[k][i] - this.y[Math.max(0, k - 5)][i]) * this.R[i]) / 5;
        return { off: (y - v.target) / v.tol, slope: slope / v.tol, out: v.max !== undefined && y > v.max };
      }),
      handles = [];
    if (b)
      this.G.forEach((q, c) =>
        q.forEach(({ g, s }, i) => {
          const { g: g0, s: s0 } = b.G[c][i];
          if (Math.abs(g0) < 3 * s0 || Math.abs(g - g0) < 3 * Math.hypot(s, s0)) return;
          if (g * g0 < 0 && Math.abs(g) > 2 * s) handles.push({ i, c, now: "opposite" });
          else if (Math.abs(g) < 0.3 * Math.abs(g0)) handles.push({ i, c, now: "nothing" });
        }),
      );
    /* a finding stays for ten looks, so that nobody has to read a flickering sentence */
    if (handles.length) this.found = { k, handles };
    const f = b && this.found && this.found.k >= b.k && k - this.found.k < 10 ? this.found.handles : [];
    return { why: this.why, since: b ? k + 1 - b.k : null, readings, handles: f };
  }
  hand(w) {
    this.stage = 1;
    this.allowed = false;
    this.why = w;
    this.back = null;
    this.long = 0;
    this.rest = this.k + 3;
    return this.stage;
  }
  rest = 0;
  permit(on) {
    this.allowed = on;
    this.why = "";
    this.long = 0;
    if (!on && this.stage == 2) this.stage = 1;
  }
  /* step response of CV c to a full-range move of handle i, t=0..T looks later, in the CV's own units, with its spread */
  response(c, i, to = T) {
    const q = this.cv[c],
      N = this.n + 1,
      o = [];
    for (let t = 0; t <= to; t++) {
      const w = BINS.map(([a, b]) => clip(t - a + 1, 0, b - a + 1) / (b - a + 1));
      let g = 0,
        v = 0;
      for (let a = 0; a < NB; a++) {
        g += w[a] * q.th[i * NB + a];
        for (let b = 0; b < NB; b++) v += w[a] * w[b] * q.P[(i * NB + a) * N + i * NB + b];
      }
      o.push([g * this.R[c], Math.sqrt(Math.max(v, 0)) * this.R[c]]);
    }
    return o;
  }
  /* what happens next if nobody touches anything */
  ahead() {
    return this.cv.map((c, ci) =>
      Array.from(
        { length: T + 1 },
        (_, t) => this.list.cvs[ci].lo + this.R[ci] * this.dot(c.th, this.phi(this.k - 1 + t)),
      ),
    );
  }
  /* best next moves: reach the targets, stay inside the limits, move little, and less where it is unsure */
  plan(u) {
    const { m, p, n } = this,
      nb = BL.length,
      nv = m * nb,
      H = new Float64Array(nv * nv),
      f = new Float64Array(nv),
      li = this.list;
    if (!this.F || this.F.k != this.k) this.F = { k: this.k, h: CHK.map((t) => this.phi(this.k - 1 + t)) };
    this.cv.forEach((c, ci) => {
      const v = li.cvs[ci],
        tol = v.tol / this.R[ci],
        top = v.max === undefined ? 9 : (v.max - v.lo) / this.R[ci],
        sp = Math.min((v.target - v.lo) / this.R[ci], top - 5 * c.usual * tol);
      const S = Array.from({ length: m }, (_, i) => {
        const o = [];
        for (let t = 0; t <= T; t++)
          o.push(
            BINS.reduce((s, [a, b], j) => s + (c.th[i * NB + j] * clip(t - a + 1, 0, b - a + 1)) / (b - a + 1), 0),
          );
        return o;
      });
      CHK.forEach((t, ti) => {
        const yy = this.dot(c.th, this.F.h[ti]),
          e = yy - sp,
          g = new Float64Array(nv),
          w = ((yy > top ? 1 : 1) * 1) / (tol * tol * CHK.length * (1 + 2 * c.usual ** 2));
        for (let b = 0; b < nb; b++) if (t > BL[b]) for (let i = 0; i < m; i++) g[b * m + i] = S[i][t - BL[b]];
        for (let a = 0; a < nv; a++)
          if (g[a]) {
            f[a] += w * g[a] * e;
            for (let b = 0; b < nv; b++) H[a * nv + b] += w * g[a] * g[b];
          }
      });
      for (let i = 0; i < m; i++)
        for (let j = 0; j < m; j++) {
          let v = 0;
          const N = n + 1;
          for (let a = 0; a < NB - 1; a++) for (let b = 0; b < NB - 1; b++) v += c.P[(i * NB + a) * N + j * NB + b];
          for (let a = 0; a < nb; a++)
            for (let b = 0; b < nb; b++) H[(a * m + i) * nv + b * m + j] += (0.5 * v) / (tol * tol);
        }
    });
    const calmly = 1 + 10 * Math.max(0, Math.max(...this.cv.map((c) => c.usual)) - 0.3) ** 2;
    for (let a = 0; a < nv; a++) H[a * nv + a] += (a < m ? 20 : 60) * calmly;
    const x = new Float64Array(nv),
      room = 0.06 + 0.1 * (this.care - 0.35);
    for (let it = 0; it < 80; it++)
      for (let a = 0; a < nv; a++) {
        let s = f[a];
        for (let b = 0; b < nv; b++) if (b != a) s += H[a * nv + b] * x[b];
        let z = -s / H[a * nv + a];
        const i = a % m,
          lo = Math.max(0, this.seen[i][0] - room),
          hi = Math.min(1, this.seen[i][1] + room);
        let cum = u[i];
        let l = -9,
          g = 9;
        for (let b = 0; b < nb; b++) {
          const q = b * m + i;
          if (q != a) cum += x[q];
          else cum += 0;
          if (b * m + i >= a) {
            l = Math.max(l, Math.min(lo, u[i]) - cum);
            g = Math.min(g, Math.max(hi, u[i]) - cum);
          }
        }
        x[a] = clip(z, Math.min(l, g), Math.max(l, g));
      }
    /* close enough: leave the handles alone */
    const o = this.off || [9];
    if (this.calm > 4 && o.every((v) => v < 0.35)) return u.slice();
    return u.map((v, i) => {
      let s = v;
      s += x[i];
      return s;
    });
  }
}
