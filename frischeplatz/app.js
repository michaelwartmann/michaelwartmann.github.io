const $ = i => document.getElementById(i);
const T = {
  ask: ["Was hast du in der Hand?", "What are you holding?", "你手里拿着什么？"], ph: ["Suchen, z. B. Brokkoli", "Search, e.g. broccoli", "搜索，例如：西兰花"],
  none: ["Das ist noch nicht dabei.", "That one isn't in here yet.", "这个还没有。"], all: ["Alles auf einen Blick", "Everything at a glance", "一图看懂"],
  f: ["Obst", "Fruit", "水果"], v: ["Gemüse", "Vegetables", "蔬菜"], avoid: ["Nicht daneben", "Not next to these", "不要放在一起"],
  src: ["Nach Angaben von", "Based on advice from", "资料来源："], mould: ["Zeiten sind Richtwerte. Schimmeliges wegwerfen.", "Times are a guide. Throw away anything mouldy.", "时间仅供参考。发霉的请扔掉。"],
  cam: ["Foto vom Kühlschrank: Liegt alles richtig?", "Photo of your fridge: is it all in the right place?", "拍一下冰箱：东西放对了吗？"], camP: ["Eine KI (Claude) erkennt Obst und Gemüse auf dem Foto. Es wird dafür verschickt, aber bei uns nicht gespeichert.", "An AI (Claude) recognises the fruit and vegetables. The photo is sent to it for that, but we don't keep it.", "由人工智能（Claude）识别照片里的水果和蔬菜。照片会发送过去识别，我们不保存。"],
  packH: ["Bleibt hier, besser verpackt", "Stays here, better wrapped", "地方对，换个包装"], sure: ["Da bin ich unsicher", "I'm not sure about this", "这个我不太确定"], isit: ["{N}?", "{N}?", "是{N}吗？"], yes: ["Ja", "Yes", "是"], no: ["Etwas anderes", "Something else", "是别的"],
  fix: ["Etwas ist falsch", "Something's wrong", "有认错的"], fixed: ["Fertig", "Done", "改好了"], fixP: ["Tipp an, was falsch erkannt ist.", "Tap whatever is wrong.", "点一下认错的东西。"], add: ["Etwas fehlt", "Something's missing", "少了什么"], fixQ: ["Nicht {N}? Was ist es?", "Not {N}? What is it?", "不是{N}？那是什么？"], addQ: ["Was fehlt?", "What's missing?", "少了什么？"], gone: ["Ist gar nicht da", "It isn't there at all", "根本没有这个"],
  look: ["Ich schaue nach …", "Having a look …", "正在看……"], move: ["Besser woanders", "Better somewhere else", "换个地方更好"], chk: ["Genau anschauen", "Have a closer look", "仔细看看"], chkP: ["Sieht auf dem Foto nicht mehr frisch aus.", "Doesn't look fresh in the photo.", "照片里看起来不太新鲜。"], apart: ["Auseinander legen", "Keep these apart", "分开放"], good: ["Liegt richtig", "In the right place", "放对了"], also: ["Auch gesehen:", "Also spotted:", "还看到："], maybe: ["Unsicher, ob es das ist.", "Not sure that's what it is.", "不太确定是不是它。"], soon: ["Hier nur ein paar Tage", "Only a few days here", "这里只能放几天"], nf: ["Auf dem Foto habe ich kein Obst oder Gemüse erkannt. Versuch es näher dran oder mit mehr Licht.", "I couldn't spot any fruit or vegetables. Try closer up or with more light.", "没认出水果或蔬菜。靠近一点或光线亮一点再试试。"], err: ["Das hat gerade nicht geklappt. Bitte versuch es gleich noch einmal.", "That didn't work just now. Please try again in a moment.", "刚才没成功，请稍后再试。"], eP: ["Dein Handy konnte das Foto nicht öffnen. Mach es noch einmal oder nimm einen Screenshot davon.", "Your phone couldn't open that photo. Take it again, or use a screenshot of it.", "手机打不开这张照片。请重拍，或者用它的截图。"], eN: ["Das Foto kam nicht durch. Ist die Verbindung gut?", "The photo didn't get through. Is your connection good?", "照片没传过去。网络好吗？"], eF: ["Das waren viele Fotos auf einmal. Bitte warte ein paar Minuten.", "That was a lot of photos at once. Please wait a few minutes.", "照片发得太多了，请等几分钟。"], again: ["Noch einmal versuchen", "Try again", "再试一次"], wrong: ["Die KI kann sich irren. Tipp auf ein Bild, dann siehst du, wie es gelagert wird.", "The AI can be wrong. Tap a picture to see how to store it.", "人工智能可能会认错。点图片看看怎么存放。"], allok: ["Alles, was ich erkenne, liegt gut.", "Everything I can make out is in a good place.", "我认出来的都放对了。"],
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
const find = q => Object.keys(F).filter(k => !q || (F[k].n.join(" ") + " " + (F[k].k || "")).toLowerCase().includes(q));
function home() {
  const q = $("q").value.trim().toLowerCase();
  const hit = find(q);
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
  $("phX").setAttribute("aria-label", t(T.close)); $("pkC").setAttribute("aria-label", t(T.close)); $("pkQ").placeholder = t(T.ph); $("pkQ").setAttribute("aria-label", t(T.ph)); home(); overview(); result(); if (key) one(false);
}
// photo check: the AI only says what lies where; where it belongs comes from data.js
let seen = null;
const esc = x => String(x).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
// a better way to keep it, when the place is right but the packaging is not: [recommended container] -> packagings that are worse
const WORSE = { paper: ["plastic", "box"], cloth: ["loose"], basket: ["plastic", "box"], crate: ["plastic"], bowl: ["plastic"] };
const HOW = { paper: ["In die Papiertüte", "Into a paper bag", "放进纸袋"], cloth: ["In ein feuchtes Tuch", "Into a damp cloth", "用湿布包好"], basket: ["Luftig in einen Korb", "Into an airy basket", "放进透气的篮子"], crate: ["Dunkel in eine Kiste", "Into a dark crate", "放进避光的箱子"], bowl: ["Offen in eine Schale", "Open in a bowl", "敞开放在碗里"] };
function judge(i) {
  const f = F[i.key], inF = i.at !== "out";
  const s = i.state === "cut" && f.c ? "c" : f.w ? "w" : i.state === "unripe" || (!inF && i.state !== "ripe") ? "u" : "r";
  const p = f[s][0], hold = f[s][1], want = p === "f" || p === "g", soon = inF && !want && f.alt === 2, move = want !== inF && !soon;
  return { i, key: i.key, at: i.at, look: i.look, s, p, hold, soon, move, pack: !move && !soon && (WORSE[hold] || []).includes(i.pack) };
}
// the food in its container, as it should be kept
const kept = j => { let a = HOLD[j.hold](j.key); if (j.s === "c") a = a.replace(use(j.key, 13, 25, 73), cutArt(j.key)); return `<svg viewBox="-16 ${j.hold === "hook" ? -40 : -18} 132 ${j.hold === "hook" ? 140 : 116}" aria-hidden="true">${a}</svg>`; };
let fixing = false;
function result() {
  if (!seen) return;
  const r = $("res");
  if (seen === "busy") { r.innerHTML = `<h2>${t(T.look)}</h2>`; return; }
  if (seen === "err") { const m = why === "photo" ? "eP" : why === "net" ? "eN" : why === "s429" ? "eF" : "err"; r.innerHTML = `<h2>${t(T[m])}</h2>${photo ? `<button type="button" class="camb" id="again" style="border:0;width:100%">${t(T.again)}</button>` : ""}<p class="fine">(${why})</p>`; return; }
  const done = {}, all = seen.items.filter(i => F[i.key] && !done[i.key + i.at] && (done[i.key + i.at] = 1)).map(judge);
  const ask = all.filter(j => j.i.sure === false), l = all.filter(j => j.i.sure !== false);
  const mv = l.filter(j => j.move), pk = l.filter(j => j.pack), chk = l.filter(j => j.look === "check"), ok = l.filter(j => !j.move && !j.pack), stay = l.filter(j => !j.move);
  const extra = [...seen.items.filter(i => !F[i.key] && i.name).map(i => i.name), ...seen.other];
  const nr = j => seen.items.indexOf(j.i), name = j => t(F[j.key].n);
  const btn = (id, txt) => `<button type="button" class="soft" id="${id}">${t(T[txt])}</button>`;
  const also = extra.length ? t(T.also) + " " + esc(extra.join(", ")) + ". " : "";
  if (!all.length) { r.innerHTML = `<p>${t(T.nf)}</p><p class="fine">${also}</p><div class="fixr">${btn("add", "add")}</div>`; return; }
  const go = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${fixing ? "M4 20l1-4L16 5l3 3L8 19z" : "M9 5l7 7-7 7"}"/></svg>`;
  const link = j => `href="#${j.key}" data-n="${nr(j)}"`;
  const row = (j, head, sub) => `<li><a ${link(j)}>${kept(j)}<div><b>${head}</b><span>${sub}</span></div>${go}</a></li>`;
  const pairs = stay.filter(a => F[a.key].e && a.s !== "c").map(a => [a, stay.filter(b => b.at === a.at && (a.at !== "out" || b.p === a.p) && b.s !== "c" && F[b.key].s && !F[b.key].e)]).filter(x => x[1].length).slice(0, 3);
  const sec = (h, html) => html ? `<h2>${t(T[h])}</h2>${html}` : "", list = a => a.length ? `<ul class="mv">${a.join("")}</ul>` : "";
  r.className = fixing ? "fixing" : "";
  r.innerHTML = (fixing ? `<p class="hint">${t(T.fixP)}</p>` : "")
    + sec("sure", ask.map(j => `<div class="askq">${pic(j.key)}<p><b>${t(T.isit).replace("{N}", name(j))}</b></p><button type="button" class="soft yes" data-yes="${nr(j)}">${t(T.yes)}</button><button type="button" class="soft" data-fix="${nr(j)}">${t(T.no)}</button></div>`).join(""))
    + (mv.length ? sec("move", list(mv.map(j => row(j, t(PLACE[j.p]), name(j))))) : l.length && !pk.length ? `<h2>${t(T.allok)}</h2>` : "")
    + sec("packH", list(pk.map(j => row(j, t(HOW[j.hold]), name(j)))))
    + sec("chk", list(chk.map(j => row(j, t(T.chkP), name(j)))))
    + sec("apart", pairs.map(([a, b]) => `<div class="pair">${pic(a.key)}<svg viewBox="0 0 100 100" style="width:30px;height:30px" aria-hidden="true"><path d="M14 14L86 86M86 14L14 86" stroke="var(--no)" stroke-width="16" stroke-linecap="round"/></svg>${b.slice(0, 3).map(j => pic(j.key)).join("")}<p>${name(a)} ↔ ${b.map(name).join(", ")}</p></div>`).join(""))
    + sec("good", ok.length ? `<ul class="grid">${ok.map(j => `<li><a ${link(j)}>${pic(j.key)}<span>${name(j)}${j.soon ? `<br><small>${t(T.soon)}</small>` : ""}</span></a></li>`).join("")}</ul>` : "")
    + `<div class="fixr">${btn("fix", fixing ? "fixed" : "fix")}${btn("add", "add")}</div><p class="fine">${also}${t(T.wrong)}</p>`;
}
// correcting what the AI saw: pick the right food, or take it out
let fixN = -1;
function pick(n) {
  fixN = n; const i = seen.items[n];
  $("pkT").textContent = n < 0 ? t(T.addQ) : t(T.fixQ).replace("{N}", t(F[i.key].n));
  $("pkD").hidden = n < 0; $("pkQ").value = ""; pickList(); $("pk").showModal(); $("pk").scrollTop = 0;
}
function pickList() {
  const q = $("pkQ").value.trim().toLowerCase(), now = fixN < 0 ? "" : seen.items[fixN].key;
  $("pkL").innerHTML = find(q).filter(k => k !== now).sort((a, b) => t(F[a].n).localeCompare(t(F[b].n), ["de", "en", "zh"][L])).map(k => `<li><button type="button" data-k="${k}">${pic(k)}<span>${t(F[k].n)}</span></button></li>`).join("") || `<li>${t(T.none)}</li>`;
}
$("pkQ").oninput = pickList;
$("pkL").onclick = e => {
  const b = e.target.closest("[data-k]"); if (!b) return;
  if (fixN < 0) { const at = seen.items.map(i => i.at), top = ["shelf", "drawer", "out"].sort((x, y) => at.filter(a => a === y).length - at.filter(a => a === x).length)[0]; seen.items.push({ key: b.dataset.k, at: top, state: "whole", look: "ok", sure: true, pack: "" }); }
  else Object.assign(seen.items[fixN], { key: b.dataset.k, state: "whole", sure: true });
  $("pk").close(); result();
};
$("pkD").onclick = () => { seen.items.splice(fixN, 1); $("pk").close(); result(); };
$("pkC").onclick = () => $("pk").close();
$("pk").onclick = e => { if (e.target === $("pk")) $("pk").close(); };
// Read the photo as small as the AI needs it. Some phones refuse to decode a big photo one way but manage the other.
async function shrink(file, im) {
  let src = null;
  try { src = await createImageBitmap(file); } catch (e) {
    if (!im.complete || !im.naturalWidth) await new Promise((ok, no) => { im.onload = ok; im.onerror = no; });
    src = im;
  }
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, c = document.createElement("canvas");
  let out = "";
  for (const [max, q] of [[1568, .85], [1568, .72], [1300, .7]]) {
    const k = Math.min(1, max / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q);
    if (out.length < 1200000) break;
  }
  if (src.close) src.close();
  if (out.length < 2000) throw new Error("empty");
  return out;
}
let photo = null, why = "";
async function send(file) {
  $("shot").hidden = false; $("shot").className = "busy"; $("camL").style.opacity = .5; $("file").disabled = true; seen = "busy"; fixing = false; result();
  $("shot").scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" });
  try {
    if (file) { why = "photo"; photo = null; photo = await shrink(file, $("phI")); }
    let r = null; why = "net";
    for (let n = 0; n < 3 && !(r && r.ok); n++) {
      if (n) await new Promise(ok => setTimeout(ok, 1200 * n));
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 40000);
      try { r = await fetch("https://ai.xn--iqru82bwkw.xn--rhqv96g/api/fridge", { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ image: photo, lang: ["de", "en", "zh"][L] }) }); why = "s" + r.status; if (r.status === 429) break; }
      catch (e) { why = "net"; } finally { clearTimeout(timer); }
    }
    if (!r || !r.ok) throw 0;
    const d = await r.json(); if (!Array.isArray(d.items) || !Array.isArray(d.other)) throw 0; seen = d;
  } catch (x) { seen = "err"; }
  $("shot").className = ""; $("camL").style.opacity = 1; $("file").disabled = false; result();
}
$("file").onchange = e => { const f = e.target.files[0]; if (!f) return; if ($("phI").src) URL.revokeObjectURL($("phI").src); $("phI").src = URL.createObjectURL(f); send(f).then(() => { $("file").value = ""; }); };
$("res").onclick = e => {
  const hit = q => e.target.closest(q); let b;
  if (hit("#again")) return send(null);
  if (hit("#add")) return pick(-1);
  if (hit("#fix")) { fixing = !fixing; result(); if (fixing) $("res").scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" }); return; }
  if (b = hit("[data-yes]")) { seen.items[b.dataset.yes].sure = true; return result(); }
  if (b = hit("[data-fix]")) return pick(+b.dataset.fix);
  if (fixing && (b = hit("[data-n]"))) { e.preventDefault(); pick(+b.dataset.n); }
};
$("phX").onclick = () => { seen = null; $("shot").hidden = true; URL.revokeObjectURL($("phI").src); $("phI").removeAttribute("src"); photo = null; };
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
