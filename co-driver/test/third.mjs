/* node third.mjs [showers to explore, e.g. 3,10,30,100] : can a learner find the third handle by itself? (experiment proposed by ChatGPT)
   Four switches without names, in random order. One of them takes the person out of the water, the others do nothing; in the second half none does.
   Temperature and flow don't change. The learner sees the temperature, progress and harm, and keeps one average per switch and temperature bin.
   Every trial: explore in some random showers, then ten new random showers. A shower ends when the person is clean, standing under it from the start. */
import { Shower, LIST, house } from "../shower/shower.js";
const mul = (s) => () => {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
  clip = (x) => Math.max(0, Math.min(100, x));
function person(r) {
  let w = 0,
    on = 0;
  return (y, c) => {
    if (--w > 0) return c;
    const eT = y[0] - 38,
      eF = y[1] - 9,
      q = r(),
      o = [...c];
    w = 5 + Math.floor(r() * 5);
    if (!on) {
      on = 1;
      w = 12;
      return [45, 30];
    }
    if (Math.abs(eT) > 1) {
      const d = Math.max(-10, Math.min(10, -eT * 0.9));
      if (q < 0.4) o[0] += d;
      else if (q < 0.8) o[1] -= d;
      else {
        o[0] += d / 2;
        o[1] -= d / 2;
      }
    } else if (Math.abs(eF) > 0.7) {
      const d = Math.max(-9, Math.min(9, -eF * 3));
      o[0] += d;
      o[1] += d * 0.8;
    }
    return o.map(clip);
  };
}
const B = (T) => Math.max(0, Math.min(11, Math.floor((T - 22) / 2.5))); // 2.5-degree bins
// one shower; pick(bin)->0..4; real = the switch that matters (0: none does)
function shower(seed, real, pick, full, learn) {
  const S = new Shower(seed, house(seed)).close(),
    p = person(mul(seed * 3 + 1));
  let clean = 0,
    harm = 0,
    done = null,
    a = 0,
    sw = 0;
  for (let t = 0; t < 360; t++) {
    const y = S.read();
    S.cmd = p(y, S.cmd);
    const b = B(y[0]),
      n = pick(b, t);
    if (n != a) sw++;
    a = n;
    let c = 0,
      h = 0;
    for (let i = 0; i < 10; i++) {
      S.step(0.1);
      if (a != real || !real) {
        if (S.out > 30 && S.out < 41 && S.f > 3) c += 0.1;
        if (S.out > 43 && S.f > 0.5) h += 0.1;
      }
    }
    if (done === null) {
      clean += c;
      harm += h;
      if (clean >= 13) done = t;
    }
    if (learn) learn(b, a, c - h);
    if (done !== null && !full) break;
  }
  return { clean: done !== null, harm, sw };
}
function trial(k, E, connected) {
  const r = mul(k * 101 + 7),
    real = 1 + Math.floor(r() * 4),
    n = [],
    s = [],
    q = [];
  for (let b = 0; b < 12; b++) {
    n.push([0, 0, 0, 0, 0]);
    s.push([0, 0, 0, 0, 0]);
    q.push([0, 0, 0, 0, 0]);
  }
  for (let e = 0; e < E; e++) {
    let a = 0;
    shower(
      20000 + k * 50 + e,
      connected ? real : 0,
      (b, t) => (t % 4 ? a : (a = Math.floor(r() * 5))),
      true,
      (b, a, v) => {
        n[b][a]++;
        s[b][a] += v;
        q[b][a] += v * v;
      },
    );
  }
  // use a switch in a bin only if better than doing nothing by 4 standard errors (4 looks count as one) and by more than the switching cost 0.05
  const pol = n.map((nn, b) => {
    let best = 0,
      gain = 0.05;
    const m0 = s[b][0] / (nn[0] || 1),
      v0 = Math.max(1e-3, q[b][0] / (nn[0] || 1) - m0 * m0) / (nn[0] / 4 || 1);
    if (nn[0] >= 20)
      for (let a = 1; a < 5; a++) {
        if (nn[a] < 20) continue;
        const m = s[b][a] / nn[a],
          v = Math.max(1e-3, q[b][a] / nn[a] - m * m) / (nn[a] / 4);
        if (m - m0 > 4 * Math.sqrt(v + v0) && m - m0 > gain) {
          gain = m - m0;
          best = a;
        }
      }
    return best;
  });
  const used = [...new Set(pol.filter(Boolean))],
    T = [],
    U = [];
  for (let i = 0; i < 10; i++) {
    const sd = 900000 + k * 50 + i;
    T.push(shower(sd, connected ? real : 0, (b) => pol[b]));
    U.push(shower(sd, 0, () => 0));
  }
  return { right: used.length == 1 && used[0] == real, any: used.length > 0, T, U };
}
const m = (a, f) => a.reduce((s, x) => s + +f(x), 0) / a.length;
for (const c of [true, false])
  for (const E of (process.argv[2] || "3,10,30,100").split(",").map(Number)) {
    const R = Array.from({ length: 100 }, (_, k) => trial(k, E, c)),
      T = R.flatMap((r) => r.T),
      U = R.flatMap((r) => r.U);
    console.log(
      c ? "connected   " : "disconnected",
      String(E).padStart(2),
      "showers to explore: right switch and no other",
      (100 * m(R, (r) => r.right)).toFixed(0) + "%, picked any",
      (100 * m(R, (r) => r.any)).toFixed(0) + "% | new showers: clean",
      (100 * m(T, (x) => x.clean)).toFixed(1),
      "vs",
      (100 * m(U, (x) => x.clean)).toFixed(1),
      "harm",
      m(T, (x) => x.harm).toFixed(2),
      "vs",
      m(U, (x) => x.harm).toFixed(2),
      "s, switched",
      m(T, (x) => x.sw).toFixed(1),
    );
  }
