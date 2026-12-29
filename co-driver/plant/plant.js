/* The page around a plant: goals, handles, trends, the learned curves and the talk with the program. The column and the reactor use the same file.
   run({ Plant, LIST, LOOK, RAMP, Person, GOALS, first, handles:[{name,unit,d,step,less,more,test}], readings:[{name,unit,d,view}], draw, lost })
   Optional: words (other sentences), clock(t), tick {every, label(t)}, told() (translates list and readings for the controller), today (start from the present readings), philia {name, chips, facts} (she can be asked about the page).
   Returns a function that stops it. */
import { why as reasons } from "../why.js?v=1";
import { philia, troubles } from "../philia.js?v=1";
const $ = (i) => document.getElementById(i),
  de = document.documentElement.lang == "de",
  cl = (x, a, b) => Math.max(a, Math.min(b, x));
export const num = (x, n = 0) => {
  let s = x.toFixed(n);
  if (+s == 0) s = s.replace("-", "");
  s = s.replace("-", "−");
  return de ? s.replace(".", ",") : s;
};
export const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
export function fit(e, h) {
  const r = Math.min(3, devicePixelRatio || 1),
    w = e.clientWidth;
  if (e.width != Math.round(w * r) || e.height != Math.round(h * r)) {
    e.width = Math.round(w * r);
    e.height = Math.round(h * r);
  }
  const x = e.getContext("2d");
  x.setTransform(r, 0, 0, r, 0, 0);
  x.clearRect(0, 0, w, h);
  return [x, w];
}
const WORDS = de
  ? {
      wait: "Bring die Messwerte in ihre grünen Bänder. Ich schaue zu und lerne, was deine Griffe bewirken.",
      ask: (w) => `Das verstehe ich noch nicht: ${w}. Verstell es ein Stück und warte dann, bis nichts mehr passiert.`,
      watch: "Ich schaue zu.",
      sure: (a, b) => ` Verstanden: ${a} von ${b} Griffen.`,
      idle: "Der Bediener kommt nicht weiter und bewegt nichts mehr. So kann ich nichts lernen. Drück „Von vorn“ und mach den Ärger erst, wenn ich steuere.",
      other: "Ein Bediener aus dem Skript fährt die Anlage. Ich schaue zu und frage nach dem, was ich noch nicht verstehe.",
      now: "Jetzt",
      steer: "Ich steuere. Fass einen Griff an, und die Anlage gehört wieder dir. Oder gib mir ein anderes Ziel.",
      taught: "Genug gelernt. ",
      want: "Ich würde die Griffe auf die Werte neben den Pfeilen stellen.",
      leave: "Ich würde alles so lassen.",
      pause: "Pause",
      go: "Weiter",
      day: "Tag",
      goal: "Ziel",
      never: "nie über",
      steering: "steuert",
      handle: "Griff",
      reading: "Messwert",
      hours: "Std.",
    }
  : {
      wait: "Bring the readings into their green bands. I'm watching to learn what your handles do.",
      ask: (w) => `I don't understand this one yet: ${w}. Move it a little, then wait until nothing changes any more.`,
      watch: "I'm watching.",
      sure: (a, b) => ` Understood: ${a} of ${b} handles.`,
      idle: "The operator is stuck and moves nothing any more. I can't learn from that. Press “Start over”, and make trouble only once I'm steering.",
      other: "A scripted operator is running the plant. I watch and ask for what I haven't understood yet.",
      now: "Now",
      steer: "I'm steering. Touch a handle and the plant is yours again. Or give me another goal.",
      taught: "Learned enough. ",
      want: "I would set the handles to the values beside the arrows.",
      leave: "I would leave everything as it is.",
      pause: "Pause",
      go: "Go on",
      day: "Day",
      goal: "target",
      never: "never above",
      steering: "steering",
      handle: "Handle",
      reading: "Reading",
      hours: "h",
    };
export function run(C) {
  const { Plant, LIST, LOOK, Person, GOALS, handles: HA, readings: RE } = C,
    T = { ...WORDS, ...C.words },
    tick = C.tick || { every: 240, label: (t) => num(t / 60) + " " + T.hours },
    m = HA.length,
    p = RE.length,
    RAMP = C.RAMP || 1,
    SPAN = 160 * LOOK;
  /* the program on its own thread, or on this one if that is not allowed */
  let W = null, local = null, id = 0, wait = null, past = [], last = null;
  const got = (a) => {
    if (a && a.id === id && wait) {
      const w = wait;
      wait = null;
      w(a);
    }
  };
  const here = new URL("./worker.js?v=2", import.meta.url);
  async function fall() {
    if (local) return;
    W = null;
    local = (await import(here)).answer;
    for (const q of past) local(q);
    past = [];
    if (wait && last) got({ ...local(last), id: last.id });
  }
  try {
    W = new Worker(here, { type: "module" });
    W.onmessage = (e) => got(e.data);
    W.onerror = () => fall();
  } catch (e) {
    fall();
  }
  const tell = (q) => {
      if (W) {
        past.push(q);
        if (past.length > 60) past.splice(1, 1);
        W.postMessage(q);
      } else if (local) local(q);
      else past.push(q);
    },
    look = (q) => {
      q.id = ++id;
      last = q;
      return new Promise((r) => {
        wait = r;
        if (W) W.postMessage(q);
        else if (local) got({ ...local(q), id: q.id });
      });
    };
  let S, L, o, P, H, mk, y, goal, from, to, left, why, model, knows, real, truth = false, on = true, rate = 3, acc = 0, prev = 0, n = 0, round = 0, busy = false, down = 0, taught = 0, frames = 0, dead = false, K = null;
  const told = () => tell({ list: K ? K.list(L, y) : structuredClone(L) });
  $("handles").innerHTML = HA.map((h, i) => `<div class="h"><label for="s${i}">${h.name}</label><output id="v${i}"></output><button data-d="-1" data-i="${i}" aria-label="${h.name}: ${h.less}">−</button><input type="range" id="s${i}" min="${LIST.mvs[i].lo}" max="${LIST.mvs[i].hi}" step="${h.step / 5}"><button data-d="1" data-i="${i}" aria-label="${h.name}: ${h.more}">+</button></div>`).join("");
  $("reads").innerHTML = RE.map((r, i) => `<div class="r"><div><b>${r.name}</b><span id="t${i}"></span><output id="y${i}"></output></div><canvas id="c${i}" role="img" aria-label="${r.name}"></canvas></div>`).join("");
  $("moves").innerHTML = HA.map((r, i) => `<div class="r"><div><b>${r.name}</b></div><canvas id="u${i}" role="img" aria-label="${r.name}"></canvas></div>`).join("");
  $("mat").style.setProperty("--m", m);
  $("mat").innerHTML = "<span></span>" + HA.map((h) => `<b>${h.name}<small>${h.test > 0 ? "+" : ""}${num(h.test, h.d)} ${h.unit}</small></b>`).join("") + RE.map((r, j) => `<b class="rn">${r.learned || r.name}</b>` + HA.map((h, i) => `<canvas id="m${j}_${i}" aria-hidden="true"></canvas>`).join("")).join("");
  function reset() {
    round++;
    busy = false;
    wait = null;
    S = new Plant((Math.random() * 1e9) | 0);
    L = structuredClone(LIST);
    P = null;
    H = [];
    mk = [];
    o = { stage: 0, ask: 0, want: [...S.cmd] };
    model = knows = real = null;
    why = "";
    acc = n = down = left = taught = moved = 0;
    y = S.read();
    K = C.told ? C.told() : null;
    GOALS[C.first].forEach((v, i) => (L.cvs[i].target = C.today ? y[i] : v));
    goal = C.first;
    tell({ list: K ? K.list(L, y) : structuredClone(L), fresh: true });
    if (C.today) aim(goal);
    marks();
    list();
    for (const b of document.querySelectorAll("[data-e]")) b.classList.remove("on");
    show();
    matrix();
  }
  const marks = () => {
    for (const b of $("goals").children) b.setAttribute("aria-pressed", b.dataset.g == goal);
  };
  const list = () =>
    ($("list").innerHTML = [...L.mvs.map((v, i) => [`${T.handle} ${i + 1}`, v.lo, v.hi, "–", "–"]), ...(K ? K.list(L, y).cvs : L.cvs).map((c, i) => [`${T.reading} ${i + 1}`, c.lo, c.hi, c.lo != L.cvs[i].lo ? T.follows : num(to ? to[i] : c.target, RE[i].d), "± " + num(c.tol, c.tol % 1 ? (c.tol * 10) % 1 ? 2 : 1 : 0) + (c.max ? `, ${T.never} ${num(c.max, c.max % 1 ? 1 : 0)}` : "")])]
      .map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((x) => `<td>${typeof x == "number" ? num(x, x % 1 ? 2 : 0) : x}</td>`).join("")}</tr>`).join(""));
  function aim(k) {
    goal = k;
    from = L.cvs.map((c) => c.target);
    to = GOALS[k];
    left = RAMP;
    marks();
    list();
  }
  /* one look */
  async function see() {
    const me = round;
    if (left) {
      left--;
      L.cvs.forEach((c, i) => (c.target = to[i] + ((from[i] - to[i]) * left) / RAMP));
      if (!K) told();
    }
    y = S.read();
    if (K) told();
    const u = [...S.cmd];
    busy = true;
    n++;
    const a = await look({ y: K ? K.read(y) : y, u, model: n % 4 == 0 || n < 3 });
    if (me != round) return;
    busy = false;
    const touched = S.cmd.some((v, i) => v != u[i]);
    o = a;
    if (a.model) {
      model = a.model;
      knows = a.knows;
      matrix();
    }
    if (o.why && o.stage < 2) why = o.why;
    if (o.stage == 2) why = "";
    if (o.move && !touched) S.cmd = o.move;
    else if (P) {
      P.act(y, L, o.ask);
      if (S.cmd.some((v, i) => v != u[i])) moved = n;
      if (++taught % 125 == 0 && o.stage == 0) {
        const k = Object.keys(GOALS);
        aim(k[(k.indexOf(goal) + 1) % k.length]);
      }
      if (o.stage == 1) {
        P = null;
        why = "taught";
      }
    }
    H.push({ t: S.t, y, u, on: o.stage == 2, g: L.cvs.map((c) => c.target) });
    if (H.length > 175) H.shift();
    if (truth && n % 24 == 0) seek();
    show();
  }
  /* what the plant really does after a test move from here */
  function seek() {
    const go = (i) => {
      const q = S.copy(),
        z = C.told && C.told(),
        r = [];
      q.quiet = true;
      if (i >= 0) q.cmd[i] += HA[i].test;
      for (let t = 0; t <= 36; t++) {
        r.push(z ? z.read(q.read()) : q.read());
        q.run(LOOK);
      }
      return q.lost ? null : r;
    };
    const b = go(-1);
    real = b && HA.map((_, i) => {
      const q = go(i);
      return q && q.map((v, t) => v.map((x, j) => x - b[t][j]));
    });
    matrix();
  }
  function mine(i, v) {
    if (S.lost) return;
    P = null;
    S.cmd = S.cmd.map((x, j) => (j == i ? cl(v, L.mvs[i].lo, L.mvs[i].hi) : x));
    if (o.stage == 2) {
      tell({ permit: false });
      o.stage = 1;
      o.move = null;
      why = "";
    } else why = "";
    show();
  }
  let because = "",
    moved = 0;
  const tale = () => reasons(o.report, HA.map((h) => h.name), RE.map((r) => r.learned || r.name), (i) => num(y[i], RE[i].d) + (RE[i].unit ? " " + RE[i].unit : ""), de);
  const far = (i) => Math.abs(o.want[i] - S.cmd[i]) > HA[i].step * 0.4;
  function show() {
    HA.forEach((h, i) => {
      $("v" + i).innerHTML = `${num(S.cmd[i], h.d)} ${h.unit}` + (o.stage == 1 && !P && far(i) ? ` <mark>→ ${num(o.want[i], h.d)}</mark>` : "");
      $("s" + i).value = S.cmd[i];
      $("s" + i).closest(".h").classList.toggle("ask", o.stage == 0 && o.ask == i && n > 10);
    });
    RE.forEach((r, i) => {
      const c = L.cvs[i],
        e = Math.abs(y[i] - c.target) / c.tol;
      $("y" + i).textContent = S.lost ? "–" : `${num(y[i], r.d)}${r.unit ? " " + r.unit : ""}`;
      $("y" + i).className = c.max && y[i] > c.max ? "bad" : e < 1.5 ? "ok" : "";
      $("t" + i).textContent = `${T.goal} ${num(c.target, r.d)}`;
    });
    [...$("steps").children].forEach((x, i) => {
      x.classList.toggle("on", i <= o.stage);
      if (i == o.stage) x.setAttribute("aria-current", "step");
      else x.removeAttribute("aria-current");
    });
    const w = o.ask >= 0 ? HA[o.ask].name : "";
    let s;
    if (o.why && o.stage < 2 && o.report && !because) because = tale().hand;
    if (why != "limit" && why != "stuck") because = "";
    if (S.lost) s = C.lost[S.lost];
    else if (P) s = n - moved > 60 ? T.idle : T.other + (w ? ` ${T.now}: ${w}.` : "") + (knows ? T.sure(knows.filter((v) => v > 0.7).length, HA.length) : "");
    else if (o.stage == 2) s = tale().doubt || T.steer;
    else if (o.stage == 1) s = (because || T[why] || "") + (HA.some((_, i) => far(i)) ? T.want : T.leave);
    else s = because ? because : n < 12 ? T.wait : w ? T.ask(w) : T.watch;
    if ($("say").textContent != s) $("say").textContent = s;
    $("let").hidden = o.stage != 1 || !!S.lost || !!P;
    $("other").hidden = o.stage > 0 || !!P;
  }
  /* drawing */
  function trend(e, now, lo, hi, d, lines) {
    const h = e.clientHeight,
      [x, w] = fit(e, h),
      l = 44,
      a = now - SPAN,
      X = (t) => l + ((t - a) / SPAN) * (w - l - 8),
      Y = (v) => 5 + ((hi - cl(v, lo, hi)) / (hi - lo)) * (h - 24);
    let s = null;
    x.fillStyle = "#ffc62938";
    const close = (t) => {
      if (s !== null) x.fillRect(X(Math.max(a, s)), 0, X(t) - X(Math.max(a, s)), h - 17);
      s = null;
    };
    for (const q of H) q.on ? (s ??= q.t) : close(q.t);
    close(now);
    x.font = '12px "DM Sans",sans-serif';
    x.fillStyle = "#65586e";
    x.textAlign = "right";
    for (const v of [lo, hi]) x.fillText(num(v, d), l - 5, cl(Y(v) + 4, 11, h));
    x.textAlign = "center";
    for (let t = Math.ceil(a / tick.every) * tick.every; t <= now; t += tick.every) if (t >= 0 && X(t) > l + 14 && X(t) < w - 16) x.fillText(tick.label(t), X(t), h - 3);
    x.strokeStyle = "#e8e0d8";
    x.lineWidth = 1;
    x.strokeRect(l, 0.5, w - l - 8, h - 18);
    x.save();
    x.beginPath();
    x.rect(l, 0, w - l - 8, h - 17);
    x.clip();
    x.lineJoin = "round";
    lines(x, X, Y);
    x.setLineDash([2, 4]);
    x.strokeStyle = "#2a1f33";
    x.lineWidth = 1;
    for (const t of mk) {
      x.beginPath();
      x.moveTo(X(t), 0);
      x.lineTo(X(t), h);
      x.stroke();
    }
    x.restore();
  }
  const path = (x, X, Y, f, step) => {
    x.beginPath();
    let q0 = null;
    for (const q of H) {
      const v = Y(f(q));
      if (!q0 || q.t - q0.t > 3 * LOOK) x.moveTo(X(q.t), v);
      else {
        if (step) x.lineTo(X(q.t), Y(f(q0)));
        x.lineTo(X(q.t), v);
      }
      q0 = q;
    }
  };
  function trends() {
    const now = S.t;
    RE.forEach((r, i) => {
      const c = L.cvs[i];
      trend($("c" + i), now, ...r.view, r.d > 1 ? 1 : 0, (x, X, Y) => {
        x.fillStyle = "#4f944838";
        H.forEach((q, k) => {
          const b = H[k + 1] ? H[k + 1].t : now;
          if (b - q.t < 3 * LOOK) x.fillRect(X(q.t), Y(q.g[i] + c.tol), X(b) - X(q.t) + 0.5, Y(q.g[i] - c.tol) - Y(q.g[i] + c.tol));
        });
        if (c.max) {
          x.strokeStyle = "#c2261b";
          x.lineWidth = 1.5;
          x.beginPath();
          x.moveTo(X(now - SPAN), Y(c.max));
          x.lineTo(X(now), Y(c.max));
          x.stroke();
        }
        path(x, X, Y, (q) => q.y[i]);
        x.strokeStyle = "#2a1f33";
        x.lineWidth = 2;
        x.stroke();
      });
    });
    HA.forEach((h, i) =>
      trend($("u" + i), now, L.mvs[i].lo, L.mvs[i].hi, h.d > 1 ? 2 : 0, (x, X, Y) => {
        path(x, X, Y, (q) => q.u[i], true);
        x.strokeStyle = "#c8357f";
        x.lineWidth = 2;
        x.stroke();
      }),
    );
  }
  function matrix() {
    RE.forEach((r, j) =>
      HA.forEach((h, i) => {
        const e = $(`m${j}_${i}`),
          H0 = e.clientHeight,
          [x, w] = fit(e, H0),
          top = r.mat,
          X = (t) => 3 + (t / 36) * (w - 6),
          Y = (v) => H0 / 2 - (cl(v, -top, top) / top) * (H0 / 2 - 3),
          k = h.test / (LIST.mvs[i].hi - LIST.mvs[i].lo),
          q = model && model[j][i];
        x.strokeStyle = "#a498ad";
        x.lineWidth = 1;
        x.beginPath();
        x.moveTo(0, H0 / 2);
        x.lineTo(w, H0 / 2);
        x.stroke();
        if (q) {
          x.beginPath();
          q.forEach((v, t) => x[t ? "lineTo" : "moveTo"](X(t), Y((v[0] + v[1]) * k)));
          for (let t = 36; t >= 0; t--) x.lineTo(X(t), Y((q[t][0] - q[t][1]) * k));
          x.fillStyle = "#ffc62999";
          x.fill();
          x.beginPath();
          q.forEach((v, t) => x[t ? "lineTo" : "moveTo"](X(t), Y(v[0] * k)));
          x.strokeStyle = "#c8357f";
          x.lineWidth = 2;
          x.stroke();
        }
        if (truth && real && real[i]) {
          x.beginPath();
          real[i].forEach((v, t) => x[t ? "lineTo" : "moveTo"](X(t), Y(v[j])));
          x.setLineDash([4, 3]);
          x.strokeStyle = "#2a1f33";
          x.lineWidth = 1.6;
          x.stroke();
          x.setLineDash([]);
        }
      }),
    );
  }
  function frame(t) {
    if (dead) return;
    const dt = Math.min(0.1, (t - prev) / 1000 || 0);
    prev = t;
    if (on && S.lost) {
      if (!down) {
        mk.push(S.t);
        P = null;
        show();
      }
      down += dt;
      if (down > 4) {
        S.again();
        down = 0;
        o.want = [...S.cmd];
        o.move = null;
        show();
      }
    } else if (on) {
      acc = Math.min(acc + dt * rate * LOOK, 2 * LOOK);
      while (acc >= 0.05 && !busy && !S.lost) {
        S.step(0.05);
        acc -= 0.05;
        if (++frame.k >= Math.round(LOOK / 0.05)) {
          frame.k = 0;
          if (!S.lost) see();
        }
      }
    }
    const e = $("scene"),
      h = e.clientHeight,
      [x, w] = fit(e, h);
    C.draw(x, w, h, S, on && !calm ? dt : 0, y);
    x.font = '14px "DM Sans",sans-serif';
    x.textAlign = "left";
    x.fillStyle = "#cbbfd4";
    const min = Math.floor(S.t / 60);
    x.fillText((C.clock ? C.clock(S.t) : `${T.day} ${1 + Math.floor(min / 24)}, ${String(min % 24).padStart(2, "0")}:${String(Math.floor(S.t % 60)).padStart(2, "0")}`) + (o.stage == 2 ? " · " + T.steering : ""), 14, 24);
    if (++frames % 5 == 0) trends();
    requestAnimationFrame(frame);
  }
  frame.k = 0;
  /* hands */
  $("handles").oninput = (e) => e.target.type == "range" && mine(+e.target.id.slice(1), +e.target.value);
  $("handles").onclick = (e) => {
    const b = e.target.closest("[data-d]");
    if (b) mine(+b.dataset.i, S.cmd[b.dataset.i] + b.dataset.d * HA[b.dataset.i].step);
  };
  $("goals").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) aim(b.dataset.g);
  };
  $("let").onclick = () => {
    tell({ permit: true });
    why = "";
  };
  const speed = (r) => {
    rate = r;
    document.querySelectorAll("[data-r]").forEach((q) => q.setAttribute("aria-pressed", +q.dataset.r == r));
  };
  $("other").onclick = () => {
    P = new Person(S);
    taught = 0;
    moved = n;
    speed(10);
    show();
  };
  $("truth").onclick = () => {
    truth = !truth;
    $("truth").setAttribute("aria-pressed", truth);
    $("kt").hidden = !truth;
    if (truth && !S.lost) seek();
    else matrix();
  };
  $("ev").onclick = (e) => {
    const b = e.target.closest("[data-e]");
    if (!b || S.lost) return;
    S.event(+b.dataset.e);
    mk.push(S.t);
    if (b.dataset.e == 9) document.querySelectorAll("[data-e]").forEach((q) => q.classList.remove("on"));
    else if (b.dataset.k) b.classList.add("on");
  };
  document.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => speed(+b.dataset.r)));
  $("go").onclick = () => {
    on = !on;
    $("go").textContent = on ? T.pause : T.go;
  };
  $("re").onclick = () => {
    speed(3);
    to = null;
    reset();
  };
  /* the same program, another plant: what it has learned goes along */
  if ($("fresh"))
    $("fresh").onclick = () => {
      round++;
      busy = false;
      wait = null;
      S = new Plant((Math.random() * 1e9) | 0);
      if (P) P = new Person(S);
      K = C.told ? C.told() : null;
      H = [];
      mk = [];
      real = null;
      acc = down = frame.k = 0;
      y = S.read();
      o.move = null;
      o.want = [...S.cmd];
      L.cvs.forEach((c, i) => (c.target = y[i]));
      aim(goal);
      for (const b of document.querySelectorAll("[data-e]")) b.classList.remove("on");
      show();
      matrix();
    };
  document.addEventListener("visibilitychange", () => (prev = performance.now()));
  addEventListener("resize", matrix);
  reset();
  window.co = { get S() { return S; }, get o() { return o; }, get n() { return n; } };
  if (C.philia)
    philia({
      ...C.philia,
      state: () => ({
        time: `hour ${num(S.t / 60, 1)} of plant time`,
        stage: o.stage,
        scripted: !!P,
        lost: S.lost,
        say: $("say").textContent,
        goal: document.querySelector("#goals [aria-pressed=true]")?.textContent || goal,
        trouble: troubles((b) => b.classList.contains("on")),
        hands: HA.map((h, i) => ({ name: h.name, value: `${num(S.cmd[i], h.d)} ${h.unit}`, want: num(o.want[i], h.d), knows: knows ? knows[i] : 0 })),
        reads: RE.map((q, i) => ({ name: q.name, value: `${num(y[i], q.d)} ${q.unit}`.trim(), target: num(L.cvs[i].target, q.d), tol: num(L.cvs[i].tol, 2), max: L.cvs[i].max && num(L.cvs[i].max, 1) })),
        effects: model
          ? HA.map((h, i) => {
              const k = h.test / (LIST.mvs[i].hi - LIST.mvs[i].lo);
              return `${h.name} ${h.test > 0 ? "+" : ""}${num(h.test, h.d)} ${h.unit}: ` + RE.map((q, j) => `${q.name} ${num(model[j][i][36][0] * k, 2)} give or take ${num(Math.abs(model[j][i][36][1] * k), 2)}`).join(", ");
            })
          : [],
      }),
    });
  requestAnimationFrame(frame);
  return () => {
    dead = true;
    removeEventListener("resize", matrix);
    if (W) W.terminate();
  };
}
