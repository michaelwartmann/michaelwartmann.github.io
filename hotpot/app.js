// The book: turns pages, scales amounts, runs the kitchen timers. Knows nothing about this one recipe.
const $ = i => document.getElementById(i), D = RECIPE;
const T = {
  steps: ["Schritt für Schritt", "Step by step", "一步一步来"], start: ["Los geht’s", "Start cooking", "开始做"], film: ["▶ Als Film", "▶ Watch it all", "▶ 连续播放"], people: ["Personen", "people", "人份"], min: ["Min.", "min", "分钟"], about: ["etwa ", "about ", "约"],
  next: ["Weiter", "Next", "下一步"], prev: ["Zurück", "Back", "上一步"], done: ["Fertig", "Finish", "完成"], use: ["Das brauchst du jetzt", "What you need now", "现在需要"], taste: ["nach Geschmack", "to taste", "适量"], stop: ["Film anhalten", "Pause the film", "暂停"], again: ["Noch einmal zeigen", "Show it again", "再看一遍"], home: ["Übersicht", "Overview", "目录"],
  r: ["Rote Hälfte", "Red half", "红汤"], g: ["Goldene Hälfte", "Golden half", "金汤"], b: ["Beide Hälften", "Both halves", "两边"], ready: ["Zeit ist um", "Time’s up", "时间到"], foot: ["Ein Rezept zwischen Ost und West. Zeiten und Mengen sind Richtwerte: probieren!", "A recipe between East and West. Times and amounts are a guide: taste as you go.", "一道东西合璧的菜。时间和用量仅供参考，边做边尝。"],
  send: ["Link senden", "Send the link", "发送链接"], close: ["Schließen", "Close", "关闭"], qr: ["QR-Code zum Teilen", "QR code to share", "分享二维码"], ok: ["Kopiert", "Copied", "已复制"]
};
const UNIT = { "": ["", "", ""], g: ["g", "g", "克"], l: ["l", "l", "升"], ml: ["ml", "ml", "毫升"], tbsp: ["EL", "tbsp", "大勺"], tsp: ["TL", "tsp", "小勺"], clove: ["Zehen", "cloves", "瓣"], slice: ["Scheiben", "slices", "片"], cube: ["Würfel", "cubes", "块"] };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const KEY = "book-" + D.id + "-";
let L = 1, n = -1, size = +load(KEY + "size") || D.serves, film = 0, have = {}, dip = -1;
try { have = JSON.parse(load(KEY + "have")) || {}; } catch (e) {}
const t = a => a[L];
function amount(q, u) {
  if (!q) return t(T.taste);
  let v = q * size / D.serves;
  if (u === "g" || u === "ml") v = Math.round(v / 5) * 5; else v = Math.round(v * 4) / 4;
  const w = Math.floor(v), f = { .25: "¼", .5: "½", .75: "¾" }[v - w];
  const s = u === "l" ? String(Math.round(q * size / D.serves * 10) / 10).replace(".", L ? "." : ",") : f ? (w || "") + f : String(v);
  return s + (UNIT[u][L] ? " " + UNIT[u][L] : "");
}
const pic = a => `<svg viewBox="0 0 100 100" aria-hidden="true" overflow="visible">${use(a)}</svg>`;
function show(svg, s, name) { svg.setAttribute("viewBox", VIEW[s.at].box.join(" ")); svg.innerHTML = draw(s); svg.setAttribute("aria-label", name); }
const HALF = { r: "#b3271b", g: "#f0c456", b: "linear-gradient(90deg,#b3271b 50%,#f0c456 50%)" };
function home() {
  $("hCn").innerHTML = `<b lang="zh">${D.cn}</b>${D.py}`; $("hT").textContent = t(D.name); $("hP").textContent = t(D.intro); if (L === 2) $("hCn").textContent = D.py;
  $("hF").innerHTML = [t(T.about) + D.minutes + " " + t(T.min), ...D.facts.map(t)].map(x => `<li>${x}</li>`).join("");
  $("start").textContent = t(T.start); $("start").href = "#" + D.steps[0].id; $("film").textContent = t(T.film);
  $("seg").innerHTML = D.sizes.map(s => `<button type="button" data-s="${s}" aria-pressed="${s === size}">${s}${s === size ? " " + t(T.people) : ""}</button>`).join("");
  $("idx").innerHTML = D.steps.map(s => `<li><a href="#${s.id}" class="${s.half || ""}"><b>${t(s.h)}</b><span>${s.time ? s.time.reduce((a, x) => a + x[0], 0) + " " + t(T.min) : ""}</span></a></li>`).join("");
}
function words() { // everything on a page except the picture
  const s = D.steps[n];
  $("bar").innerHTML = D.steps.map((x, i) => `<a href="#${x.id}" class="${i <= n ? "on" : ""}" ${i === n ? 'aria-current="step"' : ""} aria-label="${i + 1}. ${t(x.h)}"></a>`).join("");
  $("half").innerHTML = s.half ? `<span class="tag"><i style="background:${HALF[s.half]}"></i>${t(T[s.half])}</span>` : "";
  $("cn").innerHTML = (L === 2 ? "" : `<b lang="zh">${s.cn}</b>`) + s.py; $("ti").textContent = t(s.h); $("tx").textContent = t(s.p);
  $("tm").innerHTML = (s.time || []).map(([m, w], i) => `<button type="button" data-tm="${i}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13.5" r="8"/><path d="M12 9v4.5l3 2M9.5 2.5h5"/></svg>${m} ${t(T.min)} · ${t(w)}</button>`).join("");
  $("tip").textContent = s.tip ? t(s.tip) : ""; $("tip").hidden = !s.tip;
  const card = ([k, q, u]) => `<li><div class="c">${pic(D.food[k].a)}<b>${amount(q, u)}</b><span>${t(D.food[k].n)}</span>${L === 2 ? "" : `<small lang="zh">${D.food[k].cn}</small>`}</div></li>`;
  $("body").innerHTML = s.list ? D.shop.map(g => `<h3>${t(g.h)}</h3><ul class="list">${g.l.map(([k, q, u]) => `<li><label><input type="checkbox" data-k="${k}" ${have[k] ? "checked" : ""}>${pic(D.food[k].a)}<span>${t(D.food[k].n)}<small lang="zh">${L === 2 ? D.food[k].cn.replace(/^\S+ /, "") : D.food[k].cn}</small></span><b>${amount(q, u)}</b></label></li>`).join("")}</ul>`).join("")
    : s.play ? `<p class="tip2" id="dipT" aria-live="polite" style="min-height:4.6em;margin:14px 0"></p><ul class="grid" id="dipL">${s.dip.map((d, i) => `<li><button type="button" class="c" data-d="${i}" aria-pressed="${i === dip}">${pic(d[0])}<span>${t(d[3])}</span></button></li>`).join("")}</ul>`
    : s.use ? `<h3>${t(T.use)}</h3><ul class="grid">${s.use.map(card).join("")}</ul>` : "";
  if (s.play) dipText();
  $("prev").textContent = t(T.prev); $("prev").href = "#" + (n ? D.steps[n - 1].id : ""); $("next").textContent = t(s.end ? T.done : T.next); $("next").href = "#" + (s.end ? "" : D.steps[n + 1].id);
  if (!s.end) $("next").textContent += ": " + t(D.steps[n + 1].h);
  document.title = t(s.h) + " · " + t(D.name); $("sOne").setAttribute("aria-label", t(s.h));
}
function dipText() {
  const s = D.steps[n], d = s.dip && s.dip[dip];
  $("dipT").innerHTML = d ? `<span class="tag"><i style="background:${HALF[d[1]]}"></i>${t(d[3])}: ${t(T[d[1]])}, ${d[2]} ${t(T.min)}</span><br>${t(d[4])}` : "";
}
function drop(i) { // the chosen food falls into its half, the ones before it stay
  const s = D.steps[n]; dip = i; words();
  const red = s.dip[i][1] === "r", sc = JSON.parse(JSON.stringify(s.scene)), x = red ? .25 : .75;
  sc.show[0].in = [[s.dip[i][0], x, .52, 58, .1, red ? -8 : 8]]; show($("sOne"), sc, t(s.h));
}
const REPLAY = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg>`, PAUSE = `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>`;
const againBtn = () => { $("again").innerHTML = film ? PAUSE : REPLAY; $("again").setAttribute("aria-label", t(film ? T.stop : T.again)); };
function page() { dip = -1; words(); show($("sOne"), D.steps[n].scene, t(D.steps[n].h)); againBtn(); }
// the film: pages turn by themselves
function reel(on) {
  clearTimeout(film); film = 0;
  if (on && n >= 0) { const s = D.steps[n]; film = setTimeout(() => { if (s.end) return reel(false); location.hash = D.steps[n + 1].id; }, s.play ? 9000 : 8500); if (s.play) [0, 4, 1].forEach((d, i) => setTimeout(() => { if (film && D.steps[n] === s) drop(d); }, 300 + i * 2800)); }
  againBtn();
}
let y0 = 0;
function route() {
  const i = D.steps.findIndex(s => s.id === location.hash.slice(1)), was = n;
  if (i >= 0) { if (was < 0) y0 = scrollY; n = i; $("home").hidden = true; $("one").hidden = false; document.querySelector("header").hidden = innerWidth < 760; page(); scrollTo(0, 0); if (was >= 0 && !film) $("ti").focus({ preventScroll: true }); awake(); reel(!!film); }
  else { reel(false); n = -1; $("home").hidden = false; $("one").hidden = true; document.querySelector("header").hidden = false; document.title = t(D.name); $("sOne").innerHTML = ""; if (was >= 0) scrollTo(0, y0); }
}
// timers go on while you turn pages, and after a reload
let run = []; try { run = JSON.parse(load(KEY + "run")) || []; } catch (e) {}
run = run.filter(r => D.steps[r.s] && Date.now() - r.end < 3600e3);
let sound = null;
function ring() { try { [0, .35, .7].forEach(d => { const o = sound.createOscillator(), g = sound.createGain(), a = sound.currentTime + d; o.frequency.value = 880; g.gain.setValueAtTime(.25, a); g.gain.exponentialRampToValueAtTime(.001, a + .3); o.connect(g).connect(sound.destination); o.start(a); o.stop(a + .32); }); } catch (e) {} if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
let seenRun = "";
function tick() {
  const html = run.map((r, i) => { const s = Math.ceil((r.end - Date.now()) / 1000), w = t(D.steps[r.s].time[r.i][1]); if (s <= 0 && !r.rang) { r.rang = 1; save(KEY + "run", JSON.stringify(run)); ring(); }
    return `<button type="button" data-r="${i}" class="${s <= 0 ? "due" : ""}">${w} · ${s <= 0 ? t(T.ready) : Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")} ✕</button>`; }).join("");
  if (html !== seenRun) $("run").innerHTML = seenRun = html;
}
$("tm").onclick = e => { const b = e.target.closest("[data-tm]"); if (!b) return; try { sound = sound || new (window.AudioContext || window.webkitAudioContext)(); sound.resume(); } catch (x) {} const i = +b.dataset.tm; reel(false); run = run.filter(r => r.s !== n || r.i !== i); run.push({ s: n, i, end: Date.now() + D.steps[n].time[i][0] * 60e3 }); save(KEY + "run", JSON.stringify(run)); tick(); };
$("run").onclick = e => { const b = e.target.closest("[data-r]"); if (b) { run.splice(b.dataset.r, 1); save(KEY + "run", JSON.stringify(run)); tick(); } };
setInterval(tick, 500);
// the screen stays on while cooking
let lock = null;
async function awake() { try { if (n >= 0 && navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request("screen"); } catch (e) {} }
addEventListener("visibilitychange", () => { if (!document.hidden) awake(); });
$("body").onclick = e => { const b = e.target.closest("[data-d]"); if (b) { reel(false); drop(+b.dataset.d); $("body").querySelector(`[data-d="${dip}"]`).focus({ preventScroll: true }); if (innerWidth < 760) scrollTo({ top: 0, behavior: "smooth" }); } };
$("body").onchange = e => { const k = e.target.dataset.k; if (k) { have[k] = e.target.checked; save(KEY + "have", JSON.stringify(have)); } };
$("again").onclick = () => film ? reel(false) : dip >= 0 ? drop(dip) : page();
$("back").onclick = () => { location.hash = ""; };
$("film").onclick = () => { film = 1; location.hash = D.steps[0].id; };
$("seg").onclick = e => { const b = e.target.closest("[data-s]"); if (b) { size = +b.dataset.s; save(KEY + "size", size); home(); $("seg").querySelector(`[data-s="${size}"]`).focus(); } };
["prev", "next"].forEach(k => $(k).onclick = () => { clearTimeout(film); film = 0; }); $("bar").onclick = () => { clearTimeout(film); film = 0; };
const go = d => { if (n < 0) return; reel(false); if (D.steps[n + d]) location.hash = D.steps[n + d].id; };
addEventListener("keydown", e => { if ($("qrD").open || n < 0) return; if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); if (e.key === "Escape") location.hash = ""; });
let tx = 0, ty = 0; const P = document.querySelector("#one .pic");
P.addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
P.addEventListener("touchend", e => { const c = e.changedTouches[0], dx = c.clientX - tx; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(c.clientY - ty)) go(dx < 0 ? 1 : -1); });
addEventListener("hashchange", route);
function lang(l) {
  L = l; document.documentElement.lang = ["de", "en", "zh-Hans"][l];
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(T[e.dataset.t]));
  document.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-pressed", b.dataset.l == l));
  $("back").setAttribute("aria-label", t(T.home)); $("qrB").setAttribute("aria-label", t(T.qr)); $("sHome").setAttribute("aria-label", t(D.name)); $("bar").setAttribute("aria-label", t(T.steps)); $("seg").setAttribute("aria-label", t(T.people)); home(); againBtn(); if (n >= 0) words(); else document.title = t(D.name); tick();
}
document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { lang(+b.dataset.l); save("lang", ["de", "en", "zh"][L]); });
// share: same QR card as the other apps
const QR = ["https://xn--iqru82bwkw.xn--rhqv96g/hotpot/", 37, "fe7cd94bfc116341106e969a76bb743908e5dbae5a212ec11a31b107faaaaaafe01315070033f2c99685aaa9f26807b876b35d03154ae17bec7ede6f9460fa4d5f4b987a2686184bf0336b54d7496eeefe2ff276dab70547ca1d1d01bfac54db889092ae709009d2d10298aeefff0d4a71e806bae6387bdf5599b2b255592771292065e5fcfb80574cac77fbae59ab304190e31bba4d012fddd5c380172ea05096f5047e77aacfe2ed756b8"];
$("qrB").onclick = () => { const [, n, hx] = QR, S = n + 6, c = S / 2, r = n * .14, w = r * 1.72; let d = "";
  for (let i = 0; i < n * n; i++) if (parseInt(hx[i >> 2], 16) >> (3 - i % 4) & 1) d += `M${i % n + 3} ${(i / n | 0) + 3}h1v1h-1z`;
  $("qrX").innerHTML = `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="QR" shape-rendering="crispEdges"><rect width="${S}" height="${S}" fill="#fff"/><path fill="#2b2620" d="${d}"/><circle cx="${c}" cy="${c}" r="${r}" fill="#fff"/><image href="../icons/icon-192.png" x="${c - w / 2}" y="${c - w / 2}" width="${w}" height="${w}" style="clip-path:circle(50%)"/></svg>`; $("qrD").showModal(); };
$("qrC").onclick = () => $("qrD").close();
$("qrD").onclick = e => { if (e.target === $("qrD")) $("qrD").close(); };
$("qrS").onclick = async () => { try { if (navigator.share) await navigator.share({ title: t(D.name), url: QR[0] }); else { await navigator.clipboard.writeText(QR[0]); $("qrS").textContent = t(T.ok); setTimeout(() => $("qrS").textContent = t(T.send), 1800); } } catch (e) {} };
const l0 = ["de", "en", "zh"].indexOf(load("lang") || (navigator.language || "en").slice(0, 2));
lang(l0 < 0 ? 1 : l0); show($("sHome"), D.cover, t(D.name)); route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
