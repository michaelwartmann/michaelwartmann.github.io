/* node limit.mjs [firstSeed] [count] [1 = old house (default 1)]. What is achievable at all, without any learning?
   1. For each target of run.mjs: the best FIXED tap positions (found by search, set without play), and the share of time
      within 1.5 °C and 1 l/min when nobody touches anything. This is the ceiling for anyone who does not act against the heater swing and the kitchen.
   2. The same schedule and scoring as run.mjs (from second 150), for somebody who knows these positions by heart and sets them the moment the target changes. */
import { Shower, LIST } from "../shower/shower.js";
const [S0 = 1, NN = 40, OLD = 1] = process.argv.slice(2).map(Number),
  TW = 150,
  TE = 420;
const targets = [
  [0, 38, 9],
  [45, 36, 7],
  [95, 39, 10],
  [150, 38, 9],
  [215, 36, 11],
  [330, 39, 8],
];
const zone = (y, T, F) => Math.abs(y[0] - T) < 1.5 && Math.abs(y[1] - F) < 1;
function fixed(h, c, T, F, seeds, len = 240) {
  let n = 0,
    z = 0,
    hot = 0;
  for (const s of seeds) {
    const S = new Shower(s, !!OLD);
    S.cmd = [h, c];
    S.pos = [h, c];
    for (let t = 0; t < 60 + len; t++) {
      if (t >= 60) {
        n++;
        const y = S.read();
        z += zone(y, T, F);
        hot += y[0] > 43;
      }
      for (let i = 0; i < 10; i++) S.step(0.1);
    }
  }
  return [(100 * z) / n, hot / seeds.length];
}
const uniq = [...new Set(targets.map((x) => x[1] + "," + x[2]))].map((s) => s.split(",").map(Number)),
  best = {};
for (const [T, F] of uniq) {
  let b = [-1];
  for (let h = 10; h <= 90; h += 4)
    for (let c = 10; c <= 90; c += 4) {
      const [z] = fixed(h, c, T, F, [S0, S0 + 1]);
      if (z > b[0]) b = [z, h, c];
    }
  let f = [-1];
  for (let h = b[1] - 4; h <= b[1] + 4; h++)
    for (let c = b[2] - 4; c <= b[2] + 4; c++) {
      const [z] = fixed(h, c, T, F, [S0, S0 + 1, S0 + 2, S0 + 3]);
      if (z > f[0]) f = [z, h, c];
    }
  const seeds = Array.from({ length: NN }, (_, i) => S0 + i),
    [z, hot] = fixed(f[1], f[2], T, F, seeds);
  best[T + "," + F] = [f[1], f[2]];
  console.log(
    "target",
    T,
    "°C",
    F,
    "l/min: best fixed taps",
    f[1],
    f[2],
    "-> in zone",
    z.toFixed(0) + "% of the time, above 43 °C",
    hot.toFixed(1),
    "s per 240 s",
  );
}
let R = [];
for (let q = 0; q < NN; q++) {
  const S = new Shower(S0 + q, !!OLD);
  let T = 38,
    F = 9,
    n = 0,
    z = 0,
    hot = 0;
  for (let t = 0; t < TE; t++) {
    for (const x of targets)
      if (x[0] == t) {
        T = x[1];
        F = x[2];
        S.cmd = [...best[T + "," + F]];
        S.pos = [...S.cmd];
      }
    const y = S.read();
    if (t >= TW) {
      n++;
      z += zone(y, T, F);
      hot += y[0] > 43;
    }
    for (let i = 0; i < 10; i++) S.step(0.1);
  }
  R.push([(100 * z) / n, hot]);
}
console.log(
  "schedule of run.mjs, known positions set at once: in zone",
  (R.reduce((s, r) => s + r[0], 0) / NN).toFixed(1) + "%, seconds above 43 °C",
  (R.reduce((s, r) => s + r[1], 0) / NN).toFixed(1),
);
