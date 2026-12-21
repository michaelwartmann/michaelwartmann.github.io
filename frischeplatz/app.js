const $ = i => document.getElementById(i);
const T = {
  ask: ["Was hast du in der Hand?", "What are you holding?", "你手里拿着什么？"], ph: ["Suchen, z. B. Brokkoli", "Search, e.g. broccoli", "搜索，例如：西兰花"],
  none: ["Das ist noch nicht dabei.", "That one isn't in here yet.", "这个还没有。"], all: ["Alles auf einen Blick", "Everything at a glance", "一图看懂"],
  f: ["Obst", "Fruit", "水果"], v: ["Gemüse", "Vegetables", "蔬菜"], avoid: ["Nicht daneben", "Not next to these", "不要放在一起"],
  src: ["Nach Angaben von", "Based on advice from", "资料来源："], mould: ["Zeiten sind Richtwerte. Schimmeliges wegwerfen.", "Times are a guide. Throw away anything mouldy.", "时间仅供参考。发霉的请扔掉。"],
  send: ["Link senden", "Send the link", "发送链接"], close: ["Schließen", "Close", "关闭"], back: ["Zurück", "Back", "返回"], qr: ["QR-Code zum Teilen", "QR code to share", "分享二维码"], ok: ["Kopiert", "Copied", "已复制"]
};
const PLACE = { t: ["Offen in die Küche", "Out in the kitchen", "放在厨房台面上"], f: ["In den Kühlschrank", "Into the fridge", "放进冰箱"], g: ["Ins Gemüsefach", "Into the vegetable drawer", "放进冰箱果蔬抽屉"], k: ["Kühl und dunkel", "Cool and dark", "放在阴凉避光处"] };
const TAG = { t: ["Küche", "Kitchen", "厨房"], f: ["Kühlschrank", "Fridge", "冰箱"], g: ["Gemüsefach", "Veg drawer", "果蔬抽屉"], k: ["Kühl und dunkel", "Cool and dark", "阴凉避光"] };
const STATE = { w: ["Ganz", "Whole", "整个"], u: ["Noch hart", "Still hard", "还硬"], r: ["Reif", "Ripe", "熟了"], c: ["Angeschnitten", "Cut", "切开了"] };
const ALT = { 1: ["Kein Keller? Dann die kühlste dunkle Ecke der Wohnung.", "No cellar? Use the coolest dark corner of your home.", "没有地窖？放在家里最凉、最暗的角落。"], 2: ["Kein kühler Raum? Dann ein paar Tage ins Gemüsefach.", "No cool room? A few days in the vegetable drawer is fine.", "没有阴凉的地方？放果蔬抽屉几天也行。"] };
const U = { d: [["Tag", "Tage"], ["day", "days"], ["天", "天"]], w: [["Woche", "Wochen"], ["week", "weeks"], ["周", "周"]] };
const DUR = { D: ["Hält einige Tage", "Keeps a few days", "可放几天"], W: ["Hält mehrere Wochen", "Keeps several weeks", "可放几周"], M: ["Hält mehrere Monate", "Keeps several months", "可放几个月"], R: ["Bis sie weich ist", "Until it's soft", "放到变软"], S: ["Am besten gleich essen", "Best eaten right away", "最好马上吃"] };
let L = 0, key = null, st = null, raf = 0;
const t = a => a[L];
function dur(d) {
  if (DUR[d]) return t(DUR[d]);
  const m = d.match(/^([ua]?)(\d+)(?:-(\d+))?([dw])$/), n = m[3] ? m[2] + "–" + m[3] : m[2], u = U[m[4]][L][+(m[3] || m[2]) > 1 ? 1 : 0];
  const pre = { u: ["bis zu ", "up to ", "最多 "], a: ["etwa ", "about ", "约 "], "": ["", "", ""] }[m[1]][L];
  return L === 2 ? `可放${pre}${n} ${u}` : (L ? "Keeps " : "Hält ") + pre + n + " " + u;
}
const pic = k => `<svg viewBox="0 0 100 100" aria-hidden="true" overflow="visible">${use(k)}</svg>`;
const tile = k => `<li><a href="#${k}">${pic(k)}<span>${t(F[k].n)}</span></a></li>`;
const EMIT = ["apple", "pear", "banana", "tomato"], SENS = ["broccoli", "lettuce", "cucumber", "carrot"];
function avoid(k) {
  const f = F[k];
  if (f.x) return f.x;
  if (k === "potato") return ["onion", "garlic"];
  const l = f.e && f.s ? ["apple", "banana", "broccoli", "lettuce"] : f.e ? SENS : f.s || f.g === "f" ? EMIT : [];
  return l.filter(x => x !== k);
}
function home() {
  const q = $("q").value.trim().toLowerCase();
  const hit = Object.keys(F).filter(k => !q || (F[k].n.join(" ") + " " + (F[k].k || "")).toLowerCase().includes(q));
  $("lists").innerHTML = ["f", "v"].map(g => { const l = hit.filter(k => F[k].g === g).sort((a, b) => t(F[a].n).localeCompare(t(F[b].n), ["de", "en", "zh"][L]));
    return l.length ? `<h2>${t(T[g])}</h2><ul class="grid">${l.map(tile).join("")}</ul>` : ""; }).join("");
  $("none").hidden = !!hit.length; $("over").hidden = !!q;
}
// the overview: a few typical foods standing in each place, each one can be tapped
const SHOW = { f: [["berries", 50], ["grapes", 98], ["cherry", 146]], g: [["carrot", 46], ["broccoli", 82], ["cauliflower", 118], ["mushroom", 152]], t: [["tomato", 214], ["pineapple", 292], ["melon", 330], ["basil", 370]], k: [["potato", 100], ["onion", 134], ["pumpkin", 176], ["cucumber", 222], ["garlic", 262]] };
function overview() {
  const put1 = p => SHOW[p].map(([k, x]) => { const s = p === "g" ? 36 : 40; return `<a href="#${k}" aria-label="${t(F[k].n)}">${use(k, x - s / 2, SPOT[p][1] - s * .92, s)}</a>`; }).join("");
  const tag = (p, x, y) => { const s = t(TAG[p]), w = s.length * (L === 2 ? 13 : 7.2) + 18; return `<g pointer-events="none">${R(x - w / 2, y - 14, w, 20, "#232c26", 10)}<text x="${x}" y="${y}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff8ea">${s}</text></g>`; };
  $("sAll").innerHTML = ROOMART + put1("f") + put1("g") + DRAWER + put1("t") + `<a href="#banana" aria-label="${t(F.banana.n)}">${line("M264 60V67C269 67 270 74 264 75", "#59636a", 3)}${use("banana", 240, 66, 50)}</a>` + put1("k") + tag("f", 98, 106) + tag("g", 98, 184) + tag("t", 330, 112) + tag("k", 176, 292);
  $("sAll").setAttribute("aria-label", t(T.all));
}
const still = matchMedia("(prefers-reduced-motion:reduce)");
function zoom(to, from) {
  cancelAnimationFrame(raf);
  const s = $("sOne"), set = v => s.setAttribute("viewBox", `${v[0]} ${v[1]} ${v[2]} ${v[2]}`);
  if (still.matches || !from) return set(to);
  const t0 = performance.now(), step = n => { let p = Math.min(1, (n - t0) / 650); p = 1 - (1 - p) ** 3; set(to.map((v, i) => from[i] + (v - from[i]) * p)); if (p < 1) raf = requestAnimationFrame(step); };
  set(from); raf = requestAnimationFrame(step);
}
let shownAt = null;
function one(fresh) {
  const f = F[key], states = ["w", "u", "r", "c"].filter(s => f[s]);
  if (!f[st]) st = states[0];
  const [p, hold, temp, d, ...tip] = f[st], name = t(f.n);
  $("sOne").innerHTML = ROOMART + (p === "g" ? put(key, hold, p, st === "c") + DRAWER : DRAWER + put(key, hold, p, st === "c"));
  $("sOne").setAttribute("aria-label", `${name}: ${t(PLACE[p])}`);
  if (fresh || shownAt !== p) zoom(SPOT[p][3], fresh ? [0, 0, 400] : SPOT[shownAt][3]);
  shownAt = p;
  $("seg").hidden = states.length < 2;
  $("seg").innerHTML = states.map(s => `<button type="button" data-s="${s}" aria-pressed="${s === st}">${t(STATE[s])}</button>`).join("");
  $("nm").textContent = name; $("pl").textContent = t(PLACE[p]); $("tip").textContent = t(tip);
  const tp = Array.isArray(temp) ? t(temp) : L ? temp.replace("ca.", L === 1 ? "about" : "约") : temp;
  $("facts").innerHTML = [dur(d), tp].map(x => `<li>${x}</li>`).join("");
  $("alt").textContent = p === "k" && f.alt ? t(ALT[f.alt]) : ""; $("alt").hidden = !$("alt").textContent;
  const a = st === "c" || hold === "apple" ? [] : avoid(key); $("av").hidden = !a.length;
  $("avl").innerHTML = a.map(k => `<li><a href="#${k}"><svg viewBox="-8 -8 116 116" aria-hidden="true">${use(k)}<g fill="none" stroke="var(--no)" stroke-width="8" stroke-linecap="round"><circle cx="50" cy="50" r="52"/><path d="M14 86L86 14"/></g></svg>${t(F[k].n)}</a></li>`).join("");
  document.title = name + " · Frischeplatz";
}
let y0 = 0;
function route() {
  const k = location.hash.slice(1), was = key;
  if (F[k]) { if (!was) y0 = scrollY; key = k; st = null; $("home").hidden = true; $("one").hidden = false; document.querySelector("header").hidden = innerWidth < 760; one(true); scrollTo(0, 0); }
  else { key = null; $("home").hidden = false; $("one").hidden = true; document.querySelector("header").hidden = false; document.title = "Frischeplatz"; if (was) scrollTo(0, y0); }
}
function lang(l) {
  L = l; document.documentElement.lang = ["de", "en", "zh-Hans"][l];
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(T[e.dataset.t]));
  document.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-pressed", b.dataset.l == l));
  $("q").placeholder = t(T.ph); $("q").setAttribute("aria-label", t(T.ask)); $("back").setAttribute("aria-label", t(T.back)); $("qrB").setAttribute("aria-label", t(T.qr));
  home(); overview(); if (key) one(false);
}
document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { lang(+b.dataset.l); try { localStorage.setItem("lang", ["de", "en", "zh"][L]); } catch (e) {} });
$("q").oninput = home;
$("seg").onclick = e => { const b = e.target.closest("[data-s]"); if (b) { st = b.dataset.s; one(false); $("seg").querySelector(`[data-s=${st}]`).focus(); } };
$("back").onclick = () => { location.hash = ""; };
addEventListener("hashchange", route);
addEventListener("keydown", e => { if (e.key === "Escape" && key && !$("qrD").open) location.hash = ""; });
// share: same QR card as the other apps
const QR = ["https://xn--iqru82bwkw.xn--rhqv96g/frischeplatz/", 41, "feb3eac9bfc16662b9506eb4f5740bb74d259675dba15bd4daec17f5d79107faaaaaaafe01869a47003aa7149df3a61347a7f57791afb6b40ebbb80e7b8aa2a13cd57387159796e6ccfb097d1122f7a363500b5c5d1d5772c83137de55ac71af029d3fafefe53e74d04b80f18f3fbc7b6e79b869f2c0b13be3b76a73410ea6073a6994b7bef3c24a97280cafab8b7fa97580b27a6d61433ed2d678a3939b8179e5bed0d29b8cfac4ff80735ae5c57f9d156ceb1041f2d6310babda262ff5d7c19a2696eb692565ed04009433d2fe6008473a0"];
$("qrB").onclick = () => { const [, n, hx] = QR, S = n + 6, c = S / 2, r = n * .14, w = r * 1.72; let d = "";
  for (let i = 0; i < n * n; i++) if (parseInt(hx[i >> 2], 16) >> (3 - i % 4) & 1) d += `M${i % n + 3} ${(i / n | 0) + 3}h1v1h-1z`;
  $("qrX").innerHTML = `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="QR" shape-rendering="crispEdges"><rect width="${S}" height="${S}" fill="#fff"/><path fill="#2b2620" d="${d}"/><circle cx="${c}" cy="${c}" r="${r}" fill="#fff"/><image href="../icons/icon-192.png" x="${c - w / 2}" y="${c - w / 2}" width="${w}" height="${w}" style="clip-path:circle(50%)"/></svg>`; $("qrD").showModal(); };
$("qrC").onclick = () => $("qrD").close();
$("qrD").onclick = e => { if (e.target === $("qrD")) $("qrD").close(); };
$("qrS").onclick = async () => { try { if (navigator.share) await navigator.share({ title: "Frischeplatz", url: QR[0] }); else { await navigator.clipboard.writeText(QR[0]); $("qrS").textContent = t(T.ok); setTimeout(() => $("qrS").textContent = t(T.send), 1800); } } catch (e) {} };
let s0 = null; try { s0 = localStorage.getItem("lang"); } catch (e) {}
lang(Math.max(0, ["de", "en", "zh"].indexOf(s0 || (navigator.language || "de").slice(0, 2)) >= 0 ? ["de", "en", "zh"].indexOf(s0 || (navigator.language || "de").slice(0, 2)) : 1));
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
