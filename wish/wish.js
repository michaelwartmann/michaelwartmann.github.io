/* Wish for an app: Philia asks a few questions and writes the wish down; the guest checks it and sends it to Michael.
   Her words come from keledi-proxy /api/wish-chat, her voice from /api/philia-voice, the finished wish goes to /api/wish. */
const $ = i => document.getElementById(i), API = "https://ai.xn--iqru82bwkw.xn--rhqv96g/api/";
const I = { mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', send: '<path d="M5 12h13M12 5l7 7-7 7"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/>', on: '<path d="M4 9.5v5h3.5L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', off: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' };
const icon = k => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const T = {
de: { site: "Sonnenblumen-Welt", title: "Wünsch dir eine App", story: 'Meine Mutter hat sich gefragt, wie man Orangen lagert. Wir haben geraten. Also fragte ich Claude und bekam eine gute Liste, die sich keiner merken konnte. „Mach ein Bild daraus“, sagte ich. 14 Minuten später war es <a href="../frischeplatz/">eine App</a>, und noch am selben Vormittag schickte meine Mutter sie allen, die sie kennt. <br>Michael',
  hello: "Ich bin Philia, eine KI. Erzähl mir, welche App dir fehlt. Ich frage kurz nach und schreibe es für Michael auf.", say: "Sag es", write: "Schreib es", ph: "Eine App, die …", ph2: "Deine Antwort", hear: "Ich höre zu … tipp auf Rot, wenn du fertig bist", think: "denkt nach …", speak: "spricht …", idle: "KI, hilft dir beim Wünschen",
  end: "Das reicht, schreib es auf", sumH: "Stimmt das so?", sT: "Dein Wunsch", sB: "Das hat Philia notiert. Du kannst alles ändern.", sN: "Dein Name (wenn du magst)", sE: "E-Mail für eine Antwort (wenn du magst)", send: "An Michael schicken", more: "Noch etwas sagen", okH: "Danke!", okP: "Dein Wunsch ist bei Michael. Er liest jeden, auch wenn er nicht jeden bauen kann.", again: "Noch ein Wunsch", home: "Zu den Apps",
  note: "Philia ist eine KI (Claude, über OpenRouter), ihre Stimme kommt von ElevenLabs. Was du ihr sagst, geht dorthin. Wenn du sprichst, macht dein Browser daraus Text, meist über Google oder Apple. An Michael geht nur, was du am Ende abschickst: per E-Mail und auf seine Aufgabenliste.", err: "Das kam gerade nicht durch. Bitte schick es noch einmal.", fast: "Einen Moment, das war etwas zu schnell für mich.", noMic: "Das Mikrofon ist hier gesperrt. Schreib mir einfach.", noHear: "Ich habe nichts gehört. Versuch es noch einmal oder schreib mir.", sErr: "Das ging nicht raus. Dein Text ist noch da, bitte versuch es gleich noch einmal.", vOn: "Stimme einschalten", vOff: "Stimme ausschalten", stop: "Fertig", go: "Senden", mic: "Sprechen", w: "Schickt …", own: "In eigenen Worten" },
en: { site: "Sunflower World", title: "Wish for an app", story: 'My mother wondered how to store oranges. We guessed. So I asked Claude, and got a good list that nobody could remember. “Make it a picture,” I said. 14 minutes later it was <a href="../frischeplatz/">an app</a>, and that same morning my mother was sending it to everyone she knows. <br>Michael',
  hello: "I’m Philia, an AI. Tell me which app you’re missing. I’ll ask a little and write it down for Michael.", say: "Say it", write: "Write it", ph: "An app that …", ph2: "Your answer", hear: "I’m listening … tap red when you’re done", think: "thinking …", speak: "speaking …", idle: "AI, helps you wish",
  end: "That’s enough, write it down", sumH: "Is this right?", sT: "Your wish", sB: "This is what Philia noted. You can change anything.", sN: "Your name (if you like)", sE: "Email, for an answer (if you like)", send: "Send to Michael", more: "Say something more", okH: "Thank you!", okP: "Your wish has reached Michael. He reads every one, even if he can’t build them all.", again: "Another wish", home: "To the apps",
  note: "Philia is an AI (Claude, through OpenRouter) and her voice comes from ElevenLabs. What you tell her goes there. When you speak, your browser turns it into text, usually through Google or Apple. Michael only gets what you send at the end: by email and onto his to-do list.", err: "That didn’t get through just now. Please send it again.", fast: "One moment, that was a bit fast for me.", noMic: "The microphone is blocked here. Just write to me.", noHear: "I didn’t hear anything. Try again, or write to me.", sErr: "That didn’t go out. Your text is still here, please try again in a moment.", vOn: "Turn her voice on", vOff: "Turn her voice off", stop: "Done", go: "Send", mic: "Speak", w: "Sending …", own: "In their own words" },
zh: { site: "向日葵世界", title: "许愿一个应用", story: '我妈妈想知道橙子该怎么存放，我们都在猜。于是我问了 Claude，得到一份很好的清单，但谁也记不住。我说：“把它变成图片吧。”14 分钟后，它就成了<a href="../frischeplatz/">一个应用</a>，当天上午我妈妈就把它发给了所有认识的人。<br>Michael',
  hello: "我是 Philia，一个人工智能。告诉我你想要什么样的应用，我会问几个小问题，再帮你写下来交给 Michael。", say: "说出来", write: "写下来", ph: "一个可以……的应用", ph2: "你的回答", hear: "我在听……说完请点红色按钮", think: "正在想……", speak: "正在说话……", idle: "人工智能，帮你许愿",
  end: "可以了，写下来吧", sumH: "这样对吗？", sT: "你的愿望", sB: "这是 Philia 记下的内容，都可以修改。", sN: "你的名字（可不填）", sE: "邮箱，方便回复（可不填）", send: "发给 Michael", more: "再补充一点", okH: "谢谢！", okP: "Michael 已经收到你的愿望。他每条都会看，虽然不能每个都做。", again: "再许一个愿", home: "去看应用",
  note: "Philia 是人工智能（Claude，经由 OpenRouter），她的声音来自 ElevenLabs。你对她说的内容会发送到那里。说话时由你的浏览器转成文字，通常经过 Google 或 Apple。Michael 只会收到你最后发送的内容：通过邮件，并放进他的待办清单。", err: "刚才没有传过去，请再发一次。", fast: "稍等，这对我来说有点快。", noMic: "这里不能用麦克风，写给我就好。", noHear: "我没听到声音。再试一次，或者写给我。", sErr: "没有发出去。内容还在，请稍后再试。", vOn: "打开她的声音", vOff: "关闭她的声音", stop: "说完了", go: "发送", mic: "说话", w: "正在发送……", own: "原话" } };
let L = "de", t = T.de;

/* ---- her face: six mouths, a blink, two poses (as in her corner) ---- */
$("fig").innerHTML = SVG;
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const face = (() => {
  const M = ["rest", "mbp", "small", "ah", "ee", "oo"], show = (id, on) => { const g = $(id); if (g) g.setAttribute("display", on ? "inline" : "none"); };
  const mouth = m => M.forEach(k => show("ph-" + k, k === m)); let timer = null;
  const shape = c => { c = (c || " ").toLowerCase(); if ("mbp".includes(c)) return "mbp"; if (c === "a" || c === "ä") return "ah"; if ("eiyé".includes(c)) return "ee"; if ("ouwöü".includes(c)) return "oo"; if (" ,.;:!?—-\n，。！？、".includes(c)) return "rest"; if (c > "\u2e7f") return ["ah", "small", "ee", "oo"][c.charCodeAt(0) % 4]; return "small"; };
  const blink = () => { if (!document.hidden) { show("ph-eyes", 0); show("ph-eyelids", 1); setTimeout(() => { show("ph-eyes", 1); show("ph-eyelids", 0); }, 140); } setTimeout(blink, 4000 + Math.random() * 5000); };
  if (!still) setTimeout(blink, 2500);
  const move = (id, v) => { const g = $(id); if (g) g.style.transform = v; };
  return { show: c => mouth(shape(c)), stop() { clearInterval(timer); mouth("rest"); },
    read(s) { if (still) return; const t0 = performance.now(), ms = Math.max(25, Math.min(55, 3500 / s.length)); clearInterval(timer); timer = setInterval(() => { const i = Math.floor((performance.now() - t0) / ms); if (i >= s.length) { clearInterval(timer); mouth("rest"); } else mouth(shape(s[i])); }, 70); },
    pose(p) { move("ph-head", p === "listening" ? "rotate(-5deg)" : ""); move("ph-pupils", p === "thinking" ? "translate(1.5px,-2.5px)" : ""); move("ph-brow-right", p === "thinking" ? "translateY(-2.5px)" : ""); } };
})();

/* ---- her voice. One audio element, woken by the guest's own tap, or iPhones stay silent. ---- */
const aud = new Audio(); let voice = false, tok = 0, woke = false;
const wake = () => { if (woke) return; woke = true; aud.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="; aud.play().catch(() => {}); };
const hush = () => { tok++; aud.pause(); face.stop(); };
const post = async (p, b) => { const r = await fetch(API + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); if (!r.ok) throw Object.assign(new Error(), { status: r.status }); return r.json(); };
const tongue = s => /[\u4e00-\u9fff]/.test(s) ? "zh" : /[äöüß]|\b(ich|du|und|der|die|das|ist|nicht|eine?)\b/i.test(s) ? "de" : /\b(ik|jij|je|het|een|niet|wat)\b/i.test(s) ? "nl" : "en";
async function speak(s) {
  const me = ++tok;
  try {
    const d = await post("philia-voice", { text: s.slice(0, 400), lang: tongue(s) }); if (me !== tok) return;
    aud.src = "data:audio/mpeg;base64," + d.audio; let k = 0; await aud.play(); stat("speak");
    await new Promise(ok => { const iv = setInterval(() => { if (me !== tok || aud.ended || aud.error) { clearInterval(iv); ok(); return; } while (k + 1 < d.starts.length && d.starts[k + 1] <= aud.currentTime) k++; face.show(d.chars[k]); }, 50); });
  } catch (e) { if (me === tok) face.read(s); }
  if (me === tok) { face.show(" "); stat("idle"); }
}

/* ---- the conversation, kept in this tab until it is sent ---- */
let chat = [], sum = null, busy = false, rec = null;
const keep = () => { try { sessionStorage.setItem("wish", JSON.stringify({ chat, sum, voice })); } catch (e) {} };
const stat = k => { $("stat").textContent = t[k]; $("stat").dataset.k = k; };
const end = () => scrollTo({ top: document.documentElement.scrollHeight, behavior: still ? "auto" : "smooth" });
const bubble = (c, s) => { const d = document.createElement("div"); d.className = "m " + c; d.textContent = s; $("log").append(d); return d; };
function view() {
  const on = chat.length > 0 || !$("comp").hidden, sent = !$("ok").hidden;
  $("intro").hidden = $("hello").hidden = $("start").hidden = on || sent; $("who").hidden = !on || sent; $("main").classList.toggle("talk", on && !sent);
  $("comp").hidden = !on || !!sum || sent; $("sum").hidden = !sum || sent; $("log").hidden = sent; $("end").hidden = !chat.some(m => m.role === "assistant"); $("note").hidden = on && !sum || sent;
  $("snd").innerHTML = icon(voice ? "on" : "off"); $("snd").setAttribute("aria-label", voice ? t.vOff : t.vOn); $("snd").setAttribute("aria-pressed", voice);
  $("tx").placeholder = chat.length ? t.ph2 : t.ph; bar();
}
function bar() {
  const has = !!$("tx").value.trim(), k = rec ? "stop" : has || !SR ? "send" : "mic";
  $("go").innerHTML = icon(k); $("go").className = rec ? "on" : ""; $("go").setAttribute("aria-label", t[{ stop: "stop", send: "go", mic: "mic" }[k]]); $("go").disabled = busy && !rec;
  $("tx").hidden = !!rec; $("hear").hidden = !rec;
}
async function turn(text, finish) {
  if (busy) return; busy = true; hush(); bar();
  if (text) { chat.push({ role: "user", content: text }); bubble("u", text); $("tx").value = ""; size(); }
  view(); const dots = document.createElement("div"); dots.className = "dots"; dots.innerHTML = "<i></i><i></i><i></i>"; $("log").append(dots); stat("think"); face.pose("thinking"); end();
  const list = chat.map(m => ({ role: m.role, content: m.content })); if (finish && !text) list.push({ role: "user", content: t.end });
  try {
    const d = await post("wish-chat", { messages: list, lang: L, finish: !!finish });
    dots.remove(); chat.push({ role: "assistant", content: d.say }); bubble("p", d.say); face.pose(""); stat("idle");
    if (finish && !d.done && chat.length > 2) { d.done = true; const mine = chat.filter(m => m.role === "user").map(m => m.content); d.title = mine[0].slice(0, 60); d.summary = mine.join("\n").slice(0, 1200); }
    if (d.done) { sum = { title: d.title, summary: d.summary }; $("sT").value = d.title; $("sB").value = d.summary; $("sB").style.height = "auto"; }
    if (voice) speak(d.say); else face.read(d.say);
  } catch (e) { dots.remove(); face.pose(""); stat("idle"); if (text) { chat.pop(); $("log").lastChild.remove(); $("tx").value = text; size(); } const n = bubble("s", e.status === 429 ? t.fast : t.err); setTimeout(() => n.remove(), 7000); }
  busy = false; keep(); view();
  if (sum) { $("sB").style.height = Math.min(420, $("sB").scrollHeight + 4) + "px"; $("sum").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); } else end();
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen() {
  if (rec) { rec.stop(); return; } if (!SR) { $("tx").focus(); return; }
  hush(); let heard = "", err = ""; rec = new SR(); rec.lang = { de: "de-DE", en: "en-GB", zh: "zh-CN" }[L]; rec.continuous = true; rec.interimResults = true;
  rec.onresult = e => { heard = ""; for (const r of e.results) heard += r[0].transcript + " "; heard = heard.replace(/\s+/g, " ").trim(); $("hear").textContent = heard.slice(-90) || t.hear; };
  rec.onerror = e => { err = e.error; };
  rec.onend = () => { rec = null; face.pose(""); bar(); if (heard) turn(heard.slice(0, 1500)); else { const n = bubble("s", /not-allowed|service/.test(err) ? t.noMic : t.noHear); setTimeout(() => n.remove(), 6000); end(); } };
  $("hear").textContent = t.hear;
  try { rec.start(); face.pose("listening"); } catch (e) { rec = null; } bar();
}
const size = () => { const x = $("tx"); x.style.height = "54px"; x.style.height = Math.min(150, x.scrollHeight + 2) + "px"; };
$("say").onclick = () => { wake(); voice = true; $("comp").hidden = false; view(); listen(); end(); };
$("write").onclick = () => { wake(); $("comp").hidden = false; view(); $("tx").focus(); };
$("snd").onclick = () => { wake(); voice = !voice; if (!voice) { hush(); stat("idle"); } keep(); view(); };
$("tx").oninput = () => { size(); bar(); };
$("tx").onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && innerWidth > 600) { e.preventDefault(); $("f").requestSubmit(); } };
$("f").onsubmit = e => { e.preventDefault(); wake(); const v = $("tx").value.trim(); if (!rec && v) turn(v); else listen(); };
$("end").onclick = () => { wake(); if (rec) { rec.onend = null; rec.abort(); rec = null; face.pose(""); } turn($("tx").value.trim(), true); };
$("more").onclick = () => { sum = null; keep(); view(); $("tx").focus(); };
$("send").onclick = async () => {
  const b = $("send"), say = k => { $("sM").hidden = !k; $("sM").textContent = k ? t[k] : ""; }; b.disabled = true; say("w"); hush();
  const first = chat.find(m => m.role === "user"), title = $("sT").value.trim(), text = $("sB").value.trim();
  const wish = `${title}\n\n${text}\n\n${T.en.own}: “${(first ? first.content : "").slice(0, 450)}”`;
  try { const d = await post("wish", { wish, name: $("sN").value, email: $("sE").value, website: $("sW").value, lang: L }); if (!d.ok) throw 0; say(""); chat = []; sum = null; $("log").textContent = ""; $("sN").value = $("sE").value = ""; try { sessionStorage.removeItem("wish"); } catch (e) {} $("ok").hidden = false; view(); scrollTo(0, 0); if (voice) speak(t.okH + " " + t.okP); }
  catch (e) { say("sErr"); } b.disabled = false;
};
$("again").onclick = () => { hush(); $("ok").hidden = true; $("comp").hidden = true; view(); scrollTo(0, 0); };
function lang(l) {
  L = T[l] ? l : "en"; t = T[L]; document.documentElement.lang = L === "zh" ? "zh-Hans" : L; document.title = t.title;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t[e.dataset.t]); document.querySelectorAll("[data-l]").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L));
  $("story").innerHTML = t.story; $("hello").textContent = t.hello; $("say").innerHTML = icon("mic") + `<span>${t.say}</span>`; $("tx").setAttribute("aria-label", t.sT); stat($("stat").dataset.k || "idle"); view();
}
document.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { lang(b.dataset.l); try { localStorage.setItem("lang", L); } catch (e) {} });
try { const s = JSON.parse(sessionStorage.getItem("wish") || "null"); if (s) { chat = s.chat || []; sum = s.sum; voice = !!s.voice; chat.forEach(m => bubble(m.role === "user" ? "u" : "p", m.content)); if (sum) { $("sT").value = sum.title; $("sB").value = sum.summary; } } } catch (e) {}
let l0 = null; try { l0 = localStorage.getItem("lang"); } catch (e) {}
lang(l0 || (navigator.language || "en").slice(0, 2));
