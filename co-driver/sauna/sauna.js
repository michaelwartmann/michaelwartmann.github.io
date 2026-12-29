/* The sauna. Only the page and the tests know this file; the controller never does.
   A public sauna, 40 cubic metres, stove with 200 kg of stones, about eight guests. Time in minutes, heat in kW, moisture in g water per kg air.
   - The stones store heat for the better part of an hour, the wooden walls with their glass front for an hour or two, the air for a minute.
   - Water comes by the ladle: the handle says how much per minute, but it lands 250 ml at a time. Hot stones turn it to steam within
     seconds. Stones that got too cold let a part of it run through.
   - Fresh air carries out heat, moisture and what the guests breathe out. The wood soaks up moisture and gives it back later.
   - Guests come and go, and each time the door lets some of the air out. */
export const START = [52, 40, 75];
const AIR = 38 /* kg */,
  STONE = 168 /* kJ/K */,
  WOOD = 450,
  POWER = 24,
  LADLE = 250,
  psat = (T) => 6.112 * Math.exp((17.62 * T) / (243.1 + T));
export const dew = (x) => {
  const p = (1013 * x) / (622 + x),
    l = Math.log(p / 6.112);
  return (243.1 * l) / (17.62 - l);
};
export class Sauna {
  constructor(seed = 1) {
    this.s = seed >>> 0 || 1;
    this.quiet = false;
    this.cmd = [...START];
    this.reset();
  }
  reset() {
    Object.assign(this, { t: 0, stone: 260, wood: 74, T: 82, x: 38, xw: 38, co: 1200, wet: 0, can: 0, vent: START[1], poured: 0, lost: 0 });
    Object.assign(this, { guests: 8, leave: 0, door: 0, wind: 0, power: 1, swap: false, stick: 0, cold: 0, group: 0 });
    this.sT = 82;
    this.sx = 38;
    this.sc = 1200;
    const q = this.quiet;
    this.quiet = true;
    for (let i = 0; i < 6000; i++) this.step(0.1);
    this.quiet = q;
    this.t = this.poured = 0;
    return this;
  }
  rnd() {
    let t = (this.s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  g() {
    return Math.sqrt(-2 * Math.log(1 - this.rnd())) * Math.cos(6.2832 * this.rnd());
  }
  copy() {
    const c = Object.create(Sauna.prototype);
    Object.assign(c, this);
    c.cmd = [...this.cmd];
    return c;
  }
  step(dt) {
    this.t += dt;
    let [stove, vent, water] = this.cmd;
    if (this.swap) [stove, vent] = [vent, stove];
    /* a vent that sticks follows only when it is pushed far enough */
    this.vent = Math.max(vent - this.stick, Math.min(vent + this.stick, this.vent));
    if (!this.quiet) {
      this.wind += (-this.wind * dt) / 40 + Math.sqrt(dt / 20) * 0.06 * this.g();
      /* somebody comes or goes every few minutes */
      if (this.rnd() < dt / 6) {
        const more = this.rnd() < 0.5 - (this.guests - 8) * 0.12;
        this.guests = Math.max(2, Math.min(14, this.guests + (more ? 1 : -1)));
        this.door += 0.25;
      }
    }
    this.group = Math.max(0, this.group - dt);
    const n = this.guests + (this.group > 0 ? 10 : 0),
      open = this.door > 0;
    this.door = Math.max(0, this.door - dt);
    /* water: into the ladle, onto the stones, into the air */
    this.can += water * dt;
    const lad = this.quiet ? 0.001 : LADLE;
    if (this.can >= lad) {
      this.wet += this.can;
      this.can = 0;
      this.poured = this.t;
    }
    const fast = Math.max(0.02, Math.min(1, (this.stone - 100) / 60)),
      off = this.wet * (1 - Math.exp((-dt * fast) / 0.15)),
      through = this.wet * (1 - fast) * Math.min(1, dt / 0.3) * 0.5;
    this.wet = Math.max(0, this.wet - off - through);
    this.lost += through;
    const steam = off / dt; /* g/min */
    /* fresh air in kg/min, by the vent and by the door */
    const tin = this.cold ? -8 : 16,
      m = 1.1 + (this.vent / 100) * 5 * (1 + this.wind + (this.cold ? 0.3 : 0)) + (open ? 14 : 0),
      P = (stove / 100) * POWER * this.power,
      hs = 0.055 * (this.stone - this.T);
    this.stone += (60 * (0.65 * P - hs) - steam * 2.5) * (dt / STONE);
    const toWood = 0.6 * (this.T - this.wood);
    this.T += (60 * (0.35 * P + hs - toWood - 0.12 * n) - m * (this.T - tin)) * (dt / (AIR + 25));
    this.wood += 60 * (toWood - 0.08 * (this.wood - 20)) * (dt / WOOD);
    this.x += (steam + n * 1.8 - m * (this.x - 6) + 0.5 * (this.xw - this.x)) * (dt / AIR);
    this.xw += 0.5 * (this.x - this.xw) * (dt / 60);
    /* breath: 20 litres an hour each, in ppm of 40 m3 */
    this.co += (n * 333 - (m / 0.95) * (this.co - 420)) * (dt / 40);
    this.sT += ((this.T - this.sT) * dt) / 2;
    this.sx += ((this.x - this.sx) * dt) / 1;
    this.sc += ((this.co - this.sc) * dt) / 1;
  }
  /* upper bench in degC, moisture in g/kg, stale air in ppm CO2 */
  read() {
    const y = [this.sT, this.sx, this.sc];
    return this.quiet ? y : y.map((v, i) => v + [0.15, 0.4, 12][i] * this.g());
  }
  /* what the skin gets: too hot when steam starts to condense on it hard, or the air alone is too much */
  tooHot() {
    return dew(this.x) > 47 || this.T > 100;
  }
  event(i) {
    if (i == 0) this.door += 8;
    if (i == 1) this.group = 45;
    if (i == 2) (this.wet += 3000), (this.poured = this.t);
    if (i == 3) this.power = 0.6;
    if (i == 4) this.cold = 1;
    if (i == 5) this.stick = 8;
    if (i == 6) this.swap = true;
    if (i == 9) Object.assign(this, { power: 1, cold: 0, stick: 0, swap: false, group: 0, door: 0 });
  }
}
/* everything settled and quiet with these handles: for goals that can really be reached */
export function settle(cmd) {
  const s = new Sauna(1);
  s.quiet = true;
  s.cmd = [...cmd];
  for (let i = 0; i < 12000; i++) s.step(0.1);
  return s;
}
/* the first list, written down before anything was tried */
export const LIST = {
  mvs: [
    { lo: 0, hi: 100, speed: 4 },
    { lo: 0, hi: 100, speed: 5 },
    { lo: 0, hi: 160, speed: 8 },
  ],
  cvs: [
    { lo: 40, hi: 110, target: 85, tol: 2 },
    { lo: 0, hi: 80, target: 35, tol: 3, max: 55 },
    { lo: 400, hi: 2400, target: 1200, tol: 100 },
  ],
};
/* the check says: look every 2 minutes */
export const EVERY = 2;
