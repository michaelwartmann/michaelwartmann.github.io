/* Eight people carry a cloth full of water. z[i]: height of edge i (0: right, in hand widths). f: how hard each lifts (1: the fair share). One step is 0.1 s.
   Water runs to the low edges and makes them heavier, the cloth ties neighbours together, below -1 it spills. All rules are invented. */
export const N = 8, DT = .1;
const clip = (x, a, b) => Math.max(a, Math.min(b, x)), at = (i) => (i + 8 * N) % N;
export function dice(seed) {
  let s = seed >>> 0;
  const u = () => { let t = (s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, g: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(6.2832 * u()) };
}
export class Cloth {
  /* care: 0 watches only the own edge, 1 also the neighbours. tire: 0 nobody gets tired. rest: set down when someone is exhausted */
  constructor({ seed = 1, care = 1, tire = 1, rest = false, walk = 120 } = {}) {
    Object.assign(this, { d: dice(seed), care, tire, rest, walk, t: 0, way: 0, water: 1, down: 0, downs: 0 });
    this.z = Array(N).fill(0); this.f = Array(N).fill(1); this.want = Array(N).fill(1); this.e = Array(N).fill(1); this.load = Array(N).fill(1); this.shake = Array(N).fill(0);
    this.lean = Array(N).fill(0); /* lifts a little more because somebody asked */
    this.role = Array(N).fill("carry"); /* carry, gone, against, break, you */
    this.skill = this.z.map(() => 1 + .12 * this.d.g()); this.seen = [];
  }
  max(i) { return .35 + 1.45 * Math.min(1, this.e[i] / .35); }
  step(you = null) {
    const { z, f, e, role } = this; this.t += DT;
    if (this.down > 0) { /* on the ground: everyone rests */
      this.down -= DT; for (let i = 0; i < N; i++) { e[i] = Math.min(1, e[i] + .035 * DT); z[i] *= .9; f[i] = 1; this.want[i] = 1; this.load[i] = 0; } this.seen = []; return;
    }
    this.seen.push([...z]); if (this.seen.length > 6) this.seen.shift(); const see = this.seen[0]; /* half a second late */
    const zm = z.reduce((a, b) => a + b) / N;
    for (let i = 0; i < N; i++) {
      const near = (see[at(i - 1)] + see[at(i + 1)]) / 2, err = -see[i] - this.care * .45 * near;
      let w = role[i] == "gone" ? 0 : role[i] == "break" ? .3 : role[i] == "against" ? this.water - .9 * err : this.water + .9 * this.skill[i] * err + this.lean[i];
      if (role[i] == "you" && you !== null) w = you;
      this.shake[i] += -.1 * this.shake[i] + .025 * this.d.g();
      this.want[i] = clip(w + (role[i] == "gone" ? 0 : this.shake[i]), 0, this.max(i));
      f[i] += (this.want[i] - f[i]) * DT / .4;
    }
    /* weight at an edge: its share of the water, more where it is low */
    const heavy = z.map((v) => Math.exp(clip(-.35 * (v - zm), -1.5, 1.5))), sum = heavy.reduce((a, b) => a + b);
    for (let i = 0; i < N; i++) this.load[i] = this.water * N * heavy[i] / sum;
    const dz = z.map((v, i) => f[i] - this.load[i] + .8 * (z[at(i - 1)] + z[at(i + 1)] - 2 * v));
    for (let i = 0; i < N; i++) {
      z[i] = clip(z[i] + dz[i] * DT / .8, -3, 2);
      if (z[i] < -1) this.water = Math.max(0, this.water - .012 * (-1 - z[i]) * DT * Math.min(1, this.water * 3));
      const work = f[i] - .95; e[i] = clip(e[i] - this.tire * (work > 0 ? .028 * work * (1 + work) : .02 * work) * DT, 0, 1);
    }
    this.way += DT * clip(1 + zm, .3, 1) / this.walk;
    if (this.rest && role.some((r, i) => r == "carry" && e[i] < .3)) this.setDown();
  }
  setDown() { if (this.down <= 0) { this.down = 15; this.downs++; } }
}
