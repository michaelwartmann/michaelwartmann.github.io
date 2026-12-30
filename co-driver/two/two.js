/* Two showers meet. Each is a shower and a sunflower: gives water, feels the other's.
   One step is one second. Temperature in degC, flow in l/min. All rules are invented.
   splash: the share of my own water that lands on me. 0: I feel only yours. 0.5: we stand in the same water. */
export const TOL = [1.5, 1.2], HOT = 58, COLD = 10, DELAY = 4;
const clip = (x, a, b) => Math.max(a, Math.min(b, x));
export function dice(seed) {
  let s = seed >>> 0;
  const u = () => { let t = (s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, g: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.2832 * u()) };
}
/* taps are 0..100 %, hot and cold, each up to 12 l/min */
export const water = ([h, c]) => { const a = h * .12, b = c * .12, f = a + b; return [f > .01 ? (a * HOT + b * COLD) / f : 20, f]; };
export const taps = ([T, F]) => { F = clip(F, 1, 20); const x = clip((T - COLD) / (HOT - COLD), 0, 1); return [clip(F * x / .12, 0, 100), clip(F * (1 - x) / .12, 0, 100)]; };
/* taste [T,F], wob: rms in tolerances, tau: how long a mood lasts (s) */
export class Flower {
  constructor(p, d) {
    Object.assign(this, { taste: [38, 9], wob: 0, tau: 20, patience: Infinity, hurt: 0, trust: null, passes: true, heal: .0012, harm: .006 }, p);
    this.d = d; this.mood = [d.g(), d.g()]; this.cmd = taps(this.taste); /* gives at first what it likes itself */
    this.out = water(this.cmd); this.line = Array(DELAY).fill(this.out); this.strain = 0; this.sore = 0; this.gone = false; this.felt = null;
  }
  /* trust: null in the first bet. Below .5 one is guarded: 0 open .. 1 closed. passes: false gives as before, whatever comes back */
  guard() { return this.trust === null || !this.passes ? 0 : clip(1 - this.trust / .5, 0, 1); }
  give() {
    const a = Math.exp(-1 / this.tau), b = Math.sqrt(1 - a * a);
    this.mood = this.mood.map((m) => a * m + b * this.d.g());
    const q = water(this.cmd), g = this.guard(); if (g) q[1] = Math.min(q[1], 13.5 - 9 * g);
    this.line.push(q);
    const w = this.line.shift();
    this.out = this.out.map((o, i) => o + (w[i] - o) / 3);
    /* hurt: who gets hurt gives worse for a while. 0 in the bet */
    const z = this.wob + this.hurt * this.sore;
    return [this.out[0] + this.mood[0] * z * TOL[0], Math.max(.3, this.out[1] + this.mood[1] * z * TOL[1])];
  }
  off() { return this.felt.map((v, i) => (v - this.taste[i]) / TOL[i]); }
  feel(w) {
    this.felt = w; const e = Math.max(...this.off().map(Math.abs));
    this.ok = e < 1; if (this.trust !== null) this.trust = clip(this.trust + (this.ok ? this.heal : e > 3 ? -this.harm : 0), 0, 1); this.sore = clip(this.sore * .96 + (e > 3 ? .12 : 0), 0, 2.5); this.strain = Math.max(0, this.strain + clip(e - 1, -.5, 3));
    if (this.strain > this.patience) this.gone = true;
  }
}
export class Pair {
  constructor(a, b, { splash = 0, seed = 1 } = {}) {
    this.f = [new Flower(a, dice(seed * 2 + 1)), new Flower(b, dice(seed * 2 + 7e6))]; this.d = dice(seed + 3e6); this.splash = splash; this.t = 0; this.step();
  }
  step() {
    const w = (this.w = this.f.map((f) => f.give())), s = this.splash; this.t++;
    this.f.forEach((f, i) => { const m = w[i], y = w[1 - i], q = s * m[1] + (1 - s) * y[1]; f.feel([(s * m[1] * m[0] + (1 - s) * y[1] * y[0]) / q, q]); });
  }
  /* what i sees in the other's face: too hot / too cold, too much / too little, in tolerances */
  face(i) { return this.f[1 - i].off().map((v) => clip(v, -12, 12) + .15 * this.d.g()); }
  self(i) { return this.f[i].off().map((v) => clip(v, -12, 12)); }
}
/* A person at the taps. step: how much of the error is corrected at once, wait: seconds until the next look.
   how: stubborn (never adapts), signed (sees too hot / too cold), smile (sees only how content the other is), told (knows the taste, then signed) */
export class Person {
  constructor(pair, i, { how = "signed", step = .6, wait = 9, care = 1 } = {}) {
    Object.assign(this, { pair, i, how, step, wait, care, k: 0, n: 3 + i * 4, best: null, try: null });
    this.f = pair.f[i]; this.want = [...this.f.taste];
    if (how == "told") this.want = [...pair.f[1 - i].taste];
    this.set(); this.sum = [0, 0]; this.cnt = 0;
  }
  set() { this.want = [clip(this.want[0], 12, 55), clip(this.want[1], 1.5, 18)]; this.f.cmd = taps(this.want); }
  act() {
    if (this.how == "stubborn") return;
    const y = this.pair.face(this.i), z = this.pair.self(this.i);
    if (this.n <= 3) { if (this.how == "smile") this.sum[0] += Math.hypot(...y); /* no sign: only how content */
      else y.forEach((v, j) => (this.sum[j] += this.care * v + (1 - this.care) * z[j])); this.cnt++; }
    if (--this.n > 0) return;
    const e = this.sum.map((v) => v / Math.max(1, this.cnt)); this.sum = [0, 0]; this.cnt = 0; this.n = this.wait;
    if (this.how != "smile") {
      e.forEach((v, j) => { if (Math.abs(v) > .3) this.want[j] -= clip(this.step * (1 - .6 * this.f.guard()) * v, -3, 3) * TOL[j]; });
      return this.set();
    }
    /* only a smile: try something small, keep it if the smile got bigger, else go back and try the other way */
    const bad = Math.hypot(...e), D = this.pair.d;
    if (this.try && bad > this.was + .1) { this.want[this.try.j] -= this.try.s * TOL[this.try.j]; this.next = this.try.back ? null : { j: this.try.j, s: -this.try.s, back: true }; this.try = null; this.was = (this.was + bad) / 2; this.set(); return; }
    this.was = bad;
    if (bad < .7) { this.try = null; return; }
    const s = clip(.5 * bad, .5, 2);
    this.try = this.next || (this.try && !this.try.stale ? { ...this.try, back: false } : { j: +(D.u() < .5), s: D.u() < .5 ? s : -s });
    if (D.u() < .3) this.try = { j: +(D.u() < .5), s: D.u() < .5 ? s : -s };
    this.next = null; this.want[this.try.j] += this.try.s * TOL[this.try.j]; this.set();
  }
}
