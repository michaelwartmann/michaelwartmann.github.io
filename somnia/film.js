// Somnia – read-aloud film: the story is spoken, the pictures move gently. Played and recorded right here in the browser.
const FILM_API = API.replace(/somnia$/, "somnia-film");
Object.assign(W, {
 fTitle:["Read-aloud film","Vorlesefilm","Voorleesfilm"],
 fIntro:["Your story is read out with different voices, and the camera glides slowly through your pictures. Nothing is redrawn or animated.","Deine Geschichte wird mit verschiedenen Stimmen vorgelesen, und die Kamera gleitet langsam durch deine Bilder. Nichts wird neu gezeichnet oder animiert.","Je verhaal wordt voorgelezen met verschillende stemmen, en de camera glijdt langzaam door je tekeningen. Er wordt niets opnieuw getekend of geanimeerd."],
 fTags:["Leave out “she said” when the voices already show who is speaking","„sagte sie“ weglassen, wenn man an der Stimme hört, wer spricht","“zei ze” weglaten als je aan de stem hoort wie er praat"],
 fMake:["Make the film","Film machen","Film maken"], fGoOn:["Finish the film","Film fertig machen","Film afmaken"],
 fAbout:["About","Etwa","Ongeveer"], fCost:["costs about","kostet etwa","kost ongeveer"],
 fStep1:["Deciding who says what …","Wer sagt was? …","Wie zegt wat? …"], fStep2:["Setting up the camera …","Die Kamera wird aufgestellt …","De camera wordt opgesteld …"], fStep3:["The voices are speaking …","Die Stimmen sprechen …","De stemmen spreken …"],
 fLoad:["Loading the film …","Der Film wird geladen …","De film wordt geladen …"],
 fPlay:["Play","Abspielen","Afspelen"], fPause:["Pause","Pause","Pauze"], fFull:["Full screen","Vollbild","Volledig scherm"],
 fSave:["Save as a video","Als Video speichern","Als video opslaan"], fStop:["Stop saving","Speichern abbrechen","Opslaan stoppen"],
 fSaving:["Recording. The film plays through once; please leave this page open.","Wird aufgenommen. Der Film läuft einmal durch; bitte diese Seite offen lassen.","Er wordt opgenomen. De film speelt één keer af; laat deze pagina open."],
 fNoSave:["This browser can't save videos. Please try Chrome.","Dieser Browser kann keine Videos speichern. Bitte Chrome versuchen.","Deze browser kan geen video's opslaan. Probeer Chrome."],
 fVoices:["Voices","Stimmen","Stemmen"], fNarr:["Narrator","Erzähler","Verteller"], fLines:["Every line","Jede Zeile","Elke regel"],
 fLinesH:["Listen to a line, have it spoken again, or read it yourself: 🎤","Zeile anhören, neu sprechen lassen oder selbst vorlesen: 🎤","Luister naar een regel, laat hem opnieuw inspreken of lees hem zelf voor: 🎤"],
 fAgain:["Speak again","Neu sprechen","Opnieuw inspreken"], fRead:["Read it yourself","Selbst vorlesen","Zelf voorlezen"], fOwn:["your voice","deine Stimme","jouw stem"],
 fNew:["The story has changed. Start the film again?","Die Geschichte hat sich geändert. Film neu anfangen?","Het verhaal is veranderd. De film opnieuw beginnen?"], fRestart:["Start again","Neu anfangen","Opnieuw beginnen"],
 fRestartQ:["Start again? All voices, also your own recordings, are replaced.","Neu anfangen? Alle Stimmen, auch deine eigenen Aufnahmen, werden ersetzt.","Opnieuw beginnen? Alle stemmen, ook je eigen opnames, worden vervangen."],
 fDraw:["No pictures yet: you can already listen to the voices. The pictures join in later.","Noch keine Bilder: Du kannst die Stimmen schon anhören. Die Bilder kommen später dazu.","Nog geen plaatjes: je kunt de stemmen al beluisteren. De plaatjes komen er later bij."],
 fBig:["Rather a real animated film? Ask Michael","Lieber ein richtig animierter Film? Michael fragen","Liever een echte animatiefilm? Vraag het Michael"],
 fBy:["A story by","Eine Geschichte von","Een verhaal van"], fMade:["Made with Somnia","Gemacht mit Somnia","Gemaakt met Somnia"],
 fFemale:["female","weiblich","vrouwelijk"], fMale:["male","männlich","mannelijk"],
});
async function filmApi(action, body = {}) {
  const r = await fetch(FILM_API, { method: "POST", headers: { "content-type": "application/json", "x-access": ACCESS, "x-project": P.code }, body: JSON.stringify({ action, ...body }) });
  let d = {}; try { d = await r.json(); } catch {}
  if (!r.ok || d.error) { const e = new Error(d.error || "server"); e.detail = d.detail; throw e; }
  return d;
}
let FILM = null, FV = {}, player = null, making = false;
const spokenLines = (f) => f.lines.filter((l) => !(f.skip_tags && l.tag));

function filmLeave() { player?.destroy(); player = null; }
addEventListener("hashchange", filmLeave);

async function film() {
  const code = P.code; app.onclick = null;
  app.innerHTML = header(P.title, `#/p/${code}/book`) + steps(code, "book") + `<h2>${t("fTitle")}</h2><p class="hint">${t("fIntro")}</p><div id="fv"><p class="hint">…</p></div>
    <p style="margin-top:32px"><a class="btn" href="#/p/${code}/world">${t("wLink")}</a></p>
    <p><a href="#/p/${code}/bigfilm">${t("fBig")}</a></p>`;
  try { const d = await filmApi("film"); FILM = d.film; FV = d.voices_list; } catch (e) { return fail(e); }
  if (P?.code === code && location.hash.endsWith("/film")) filmView();
}
function filmView() {
  filmLeave();
  const box = $("#fv"); if (!box) return;
  const pics = P.scenes.filter((s) => s.image_url).length;
  const early = pics ? "" : `<p class="hint">${t("fDraw")}</p>`; // without pictures it is a radio play: listen first, draw later
  const chars = P.scenes.reduce((n, s) => n + s.text.length, 0), min = Math.max(1, Math.round(chars / 15 / 60)), eur = Math.max(0.05, min * 0.0135 * 0.93 + P.scenes.length * 0.01 + 0.08);
  if (!FILM || FILM.changed) {
    box.innerHTML = `${early}<div class="card">${FILM ? `<p>${t("fNew")}</p>` : ""}
      <label style="display:flex;gap:10px;align-items:flex-start;margin-bottom:14px"><input type="checkbox" id="tags" style="width:22px;height:22px;flex:none;accent-color:var(--act)"><span>${t("fTags")}</span></label>
      <p class="hint">${t("fAbout")} ${min} ${t("min")}, ${t("fCost")} € ${eur.toFixed(2).replace(".", L === "en" ? "." : ",")}</p>
      <button class="btn main wide" id="mk">🎬 ${t("fMake")}</button><div id="pg"></div></div>`;
    $("#mk").onclick = () => makeFilm(true, $("#tags").checked); return;
  }
  const todo = spokenLines(FILM).filter((l) => !l.url).length + FILM.scenes.filter((s) => s.camera_old).length;
  const roles = Object.keys(FILM.voices).filter((r) => r === "Narrator" || FILM.lines.some((l) => l.who === r));
  box.innerHTML = `${early}${todo ? `<div class="card"><button class="btn main wide" id="mk">🎬 ${t("fGoOn")} (${todo})</button><div id="pg"></div></div>` : `<div id="stage"></div>`}
    <h3 style="margin-top:28px">${t("fVoices")}</h3><div class="card">${roles.map((r) => `<label class="f" style="margin-top:6px">${esc(r === "Narrator" ? t("fNarr") : r)}</label>
      <select data-role="${esc(r)}">${Object.entries(FV).map(([v, d]) => `<option value="${v}" ${FILM.voices[r].voice === v ? "selected" : ""}>${v} · ${d[0] === "f" ? t("fFemale") : t("fMale")}, ${d.slice(2)}</option>`).join("")}</select>`).join("")}
      <label style="display:flex;gap:10px;align-items:flex-start;margin-top:16px"><input type="checkbox" id="tags" ${FILM.skip_tags ? "checked" : ""} style="width:22px;height:22px;flex:none;accent-color:var(--act)"><span>${t("fTags")}</span></label></div>
    <details><summary style="min-height:44px;cursor:pointer;font:400 1.25rem Fraunces,serif">${t("fLines")}</summary><p class="hint">${t("fLinesH")}</p>
      ${FILM.lines.map((l) => `<div class="card" style="padding:12px;margin-bottom:8px;${FILM.skip_tags && l.tag ? "opacity:.45" : ""}"><b>${esc(l.who || t("fNarr"))}</b>${l.own ? ` <span class="ok-badge">${t("fOwn")}</span>` : ""}<div>${esc(l.text)}</div>
        <div class="row" style="margin-top:6px">${l.url ? `<button class="icon" data-hear="${l.id}" aria-label="${t("fPlay")}">▶</button>` : ""}<button class="icon" data-say="${l.id}" aria-label="${t("fAgain")}" title="${t("fAgain")}">↻</button><button class="mic" style="width:44px;height:44px;font-size:1.1rem" data-own="${l.id}" aria-label="${t("fRead")}" title="${t("fRead")}">🎤</button></div></div>`).join("")}
      <button class="btn quiet" id="again">${t("fRestart")}</button></details>`;
  $("#mk") && ($("#mk").onclick = () => makeFilm(false));
  $("#tags").onchange = async (e) => { try { FILM = (await filmApi("skip_tags", { value: e.target.checked })).film; filmView(); } catch (er) { fail(er); } };
  $("#again").onclick = async () => { if (confirm(t("fRestartQ"))) { FILM = null; filmView(); } };
  box.querySelectorAll("[data-role]").forEach((s) => s.onchange = async () => { try { FILM = (await filmApi("voice", { role: s.dataset.role, voice: s.value })).film; filmView(); } catch (er) { fail(er); } });
  let au = null;
  box.onclick = async (e) => {
    const g = (k) => e.target.closest(`[data-${k}]`)?.dataset[k]; let id;
    if ((id = g("hear"))) { player?.pause(); au?.pause(); au = new Audio(FILM.lines.find((l) => l.id === id).url); return au.play(); }
    const reopen = () => { filmView(); const d = $("#fv details"); if (d) d.open = true; };
    if ((id = g("say"))) { const b = e.target.closest("button"); b.disabled = true; b.textContent = "…"; try { await filmApi("speak", { id }); FILM = (await filmApi("film")).film; } catch (er) { fail(er); } const y = scrollY; reopen(); return scrollTo(0, y); }
    if ((id = g("own"))) { player?.pause(); return toggleRecord(e.target.closest("button"), async (audio) => { try { FILM = (await filmApi("record", { id, audio })).film; } catch (er) { fail(er); } const y = scrollY; reopen(); scrollTo(0, y); }); }
  };
  if (!todo) { player = filmPlayer($("#stage"), FILM); window.somniaPlayer = player; }
}

async function makeFilm(fresh, skip = false) {
  if (making) return; making = true;
  const b = $("#mk"); b.disabled = true;
  const pg = (word, a, n) => { const e = $("#pg"); if (!e) return; if (!e.firstChild) e.innerHTML = `<div class="says" style="margin-top:24px">${somFace("direct")}<p>${t("somCut")}</p></div><p style="margin:12px 0 4px" role="status"></p><div class="progress"><i></i></div>`;
    e.querySelector("[role=status]").textContent = word + (n ? ` ${a} / ${n}` : ""); e.querySelector(".progress i").style.width = (n ? Math.round(100 * a / n) : 8) + "%"; };
  // several at once, one retry each, and never endlessly
  const all = async (items, k, fn, word) => { let i = 0, done = 0, bad = 0, err; pg(word, 0, items.length);
    await Promise.all(Array.from({ length: k }, async () => { while (i < items.length && bad < 3) { const x = items[i++]; for (let n = 0; n < 2; n++) { try { await fn(x); break; } catch (e) { err = e; if (e.message === "limit" || e.message === "access") { bad = 9; break; } if (n) bad++; } } pg(word, ++done, items.length); } }));
    if (bad) throw err; };
  try {
    if (fresh) { pg(t("fStep1")); FILM = (await filmApi("script", { skip_tags: skip })).film; }
    await all(FILM.scenes.filter((s) => s.camera_old), 3, (s) => filmApi("camera", { scene: s.id }), t("fStep2"));
    await all(spokenLines(FILM).filter((l) => !l.url), 3, (l) => filmApi("speak", { id: l.id }), t("fStep3"));
  } catch (e) { fail(e); }
  making = false;
  try { FILM = (await filmApi("film")).film; P = await api("get"); } catch (e) { fail(e); }
  if (location.hash.endsWith("/film")) filmView();
}

// ---------- the player: one clock (the sound), pictures drawn for that moment
function filmPlayer(root, F, opt = {}) {
  const WW = 1280, HH = 720, XF = 1.2;
  root.innerHTML = `<div class="pic" style="background:#111"><canvas width="${WW}" height="${HH}" style="display:block;width:100%;height:auto;cursor:pointer"></canvas></div>
    <input type="range" min="0" max="1000" value="0" aria-label="${t("fPlay")}" style="width:100%;height:36px;accent-color:var(--act)">
    <div class="row"><button class="btn main" data-p="play" disabled>${t("fLoad")}</button><button class="btn" data-p="full">${t("fFull")}</button><button class="btn" data-p="save" disabled>${t("fSave")}</button></div><p class="hint" data-p="msg" role="status" style="margin-top:8px"></p>`;
  const cv = root.querySelector("canvas"), g = cv.getContext("2d", { alpha: false }), bar = root.querySelector("input"), el = (k) => root.querySelector(`[data-p=${k}]`);
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 48000 }); ctx.suspend();
  const out = ctx.createGain(), rec = ctx.createMediaStreamDestination(); out.connect(ctx.destination); out.connect(rec);
  let dead = false, items = [], shots = [], names = [], END = 0, srcs = [], t0 = 0, pos = 0, playing = false, recorder = null, raf = 0, bed = null;
  const imgs = {}, lit = {}, things = new Set(F.things);
  const roleSeen = new Set();

  function envelope(buf) { const d = buf.getChannelData(0), hop = Math.round(buf.sampleRate / 25), n = Math.ceil(d.length / hop), e = new Float32Array(n); let v = 0, a = buf.length, z = 0, pw = 0, pn = 0, pk = 0;
    for (let i = 0; i < n; i++) { let s = 0; const end = Math.min(d.length, (i + 1) * hop); for (let j = i * hop; j < end; j++) s += d[j] * d[j]; const r = Math.sqrt(s / hop); if (r > .03) { pw += r * r; pn++; } if (r > .012) { a = Math.min(a, i * hop); z = end; }
      const x = Math.min(1, Math.max(0, (r - .015) / .12)); v += (x - v) * (x > v ? .35 : .1); e[i] = v; }
    for (const x of d) pk = Math.max(pk, Math.abs(x)); const gain = pn ? Math.min(3, .13 / Math.sqrt(pw / pn), .95 / pk) : 1; for (let i = 0; i < n; i++) e[i] = Math.min(1, e[i] * Math.max(1, gain));
    const sr = buf.sampleRate; return { gain, e, a: a < z ? Math.max(0, a / sr - .06) : 0, z: a < z ? Math.min(buf.duration, z / sr + .15) : buf.duration }; }
  const openUp = (b) => { // any box -> 16:9 camera frame inside the picture, never closer than 1.8x
    let w = Math.min(1, Math.max(.56, b[2] - b[0], b[3] - b[1])), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; return { w, cx: Math.min(1 - w / 2, Math.max(w / 2, cx)), cy: Math.min(1 - w / 2, Math.max(w / 2, cy)) }; };
  const wider = (c, k) => { const w = Math.min(1, c.w * k); return { w, cx: Math.min(1 - w / 2, Math.max(w / 2, c.cx)), cy: Math.min(1 - w / 2, Math.max(w / 2, c.cy)) }; };

  async function load() {
    const lines = spokenLines(F).filter((l) => l.url), scenes = Object.fromEntries(F.scenes.map((s) => [s.id, s]));
    let n = 0; const total = lines.length + F.scenes.length; const tick = () => { if (!dead) el("play").textContent = `${t("fLoad")} ${Math.round(100 * ++n / total)} %`; };
    const queue = [...lines]; const bufs = {};
    await Promise.all([...F.scenes.filter((s) => s.url).map(async (s) => { const b = await (await fetch(s.url)).blob(); imgs[s.id] = await createImageBitmap(b); tick(); }),
      ...Array.from({ length: 6 }, async () => { while (queue.length) { const l = queue.shift(); bufs[l.id] = await ctx.decodeAudioData(await (await fetch(l.url)).arrayBuffer()); tick(); } })]);
    if (dead) return;
    let T = 4.6, prev = null, lastPic = F.scenes.find((s) => imgs[s.id])?.id;
    for (const l of lines) {
      const buf = bufs[l.id], v = envelope(buf); if (imgs[l.scene]) lastPic = l.scene;
      T += !prev ? 0 : prev.scene !== l.scene ? 1.3 : prev.who !== l.who ? .7 : .4;
      const it = { l, buf, ...v, start: T, len: v.z - v.a, pic: lastPic }; items.push(it); T += it.len; prev = l;
      if (l.who && !roleSeen.has(l.who)) { roleSeen.add(l.who); names.push({ a: it.start + .3, b: it.start + 5, text: l.who }); }
    }
    END = T + 7;
    // shots: a new view per line, but never shorter than 4 seconds
    for (const it of items) { const s = scenes[it.pic]?.shots?.[it.l.id], q = shots[shots.length - 1];
      if (q && q.pic === it.pic && it.start - q.t < 4) { q.its.push(it); continue; }
      shots.push({ t: it.start - .5, pic: it.pic, box: openUp(s?.box ?? [0, 0, 1, 1]), its: [it] }); }
    for (const it of items) it.light = scenes[it.l.scene]?.shots?.[it.l.id]?.light ?? null;
    const first = shots[0]; first.t = 0;
    shots.forEach((s, i) => { s.end = shots[i + 1]?.t ?? END; const inward = i % 3 !== 2; const far = wider(s.box, 1.22); s.from = inward ? far : s.box; s.to = inward ? s.box : far; if (i === shots.length - 1) { s.from = s.box; s.to = { w: 1, cx: .5, cy: .5 }; } });
    first.from = { w: 1, cx: .5, cy: .5 };
    // a quiet room tone, so pauses are not dead
    const nb = ctx.createBuffer(1, 48000 * 6, 48000), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5 * Math.min(1, i / 9600, (d.length - i) / 9600 + .6); }
    bed = nb; el("play").textContent = `▶ ${t("fPlay")}`; el("play").disabled = false; el("save").disabled = false; draw(0);
  }
  function litOf(id, L) { // buildings and things: their dark windows light up. Everyone else: a soft glow.
    const k = id + L.join(); if (lit[k]) return lit[k]; const im = imgs[id], c = document.createElement("canvas"); c.width = 960; c.height = 540; const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(im, 0, 0, 960, 540); const p = x.getImageData(0, 0, 960, 540), q = p.data;
    for (let i = 0; i < q.length; i += 4) { const px = (i / 4 % 960) / 960, py = Math.floor(i / 3840) / 540, y = .3 * q[i] + .59 * q[i + 1] + .11 * q[i + 2]; const e = Math.min(1, Math.max(0, Math.min(px - L[0], L[2] - px, py - L[1], L[3] - py) * 25 + .5));
      q[i + 3] = 235 * e * Math.min(1, Math.max(0, (92 - y) / 45)); q[i] = 255; q[i + 1] = 205; q[i + 2] = 105; }
    x.putImageData(p, 0, 0); return lit[k] = c; }
  function shot(i, T, alpha) {
    const s = shots[i], im = imgs[s.pic]; if (!im) return; let u = (T - (s.t - XF / 2)) / (s.end - s.t + XF); u = Math.min(1, Math.max(0, u)); u = .75 * u + .25 * u * u * (3 - 2 * u);
    const w = s.from.w * Math.pow(s.to.w / s.from.w, u), cx = s.from.cx + (s.to.cx - s.from.cx) * u, cy = s.from.cy + (s.to.cy - s.from.cy) * u, x = Math.min(1 - w, Math.max(0, cx - w / 2)), y = Math.min(1 - w, Math.max(0, cy - w / 2));
    // pictures that are not exactly 16:9 are filled, never squeezed
    const r = im.width / im.height, R = 16 / 9, fw = .95 * (r > R ? im.height * R : im.width), fh = .95 * (r > R ? im.height : im.width / R), ox = (im.width - fw) / 2, oy = (im.height - fh) / 2; // 2.5 % off every side: ragged paper edges stay out of the film
    g.globalAlpha = alpha; g.drawImage(im, ox + x * fw, oy + y * fh, w * fw, w * fh, 0, 0, WW, HH);
    const it = s.its.find((q) => T >= q.start - .1 && T < q.start + q.len + .4); 
    if (it?.light) { const L = it.light, e = it.e[Math.max(0, Math.min(it.e.length - 1, Math.floor((T - it.start + it.a) * 25)))] || 0, k = Math.min(1, (T - it.start + .1) * 2) * Math.min(1, (it.start + it.len + .4 - T) * 2.5);
      if (k > 0) { if (things.has(it.l.who)) { g.globalAlpha = alpha * k * (.2 + .8 * e); g.drawImage(litOf(s.pic, L), (.025 + .95 * x) * 960, (.025 + .95 * y) * 540, .95 * w * 960, .95 * w * 540, 0, 0, WW, HH); }
        else { const px = ((L[0] + L[2]) / 2 - x) / w * WW, py = ((L[1] + L[3]) / 2 - y) / w * HH, rad = Math.max(120, Math.max((L[2] - L[0]) * WW, (L[3] - L[1]) * HH) / w * .8), gr = g.createRadialGradient(px, py, 0, px, py, rad); gr.addColorStop(0, "rgba(255,196,110,.55)"); gr.addColorStop(1, "rgba(255,170,80,0)"); g.globalCompositeOperation = "soft-light"; g.globalAlpha = alpha * k * (.35 + .65 * e); g.fillStyle = gr; g.fillRect(0, 0, WW, HH); g.globalCompositeOperation = "source-over"; } } }
    g.globalAlpha = 1;
  }
  function words(list, a, b, T) { const q = Math.min(1, (T - a) / .9, (b - T) / .9); if (q <= 0) return; g.globalAlpha = q; g.shadowColor = "rgba(0,0,0,.85)"; g.shadowBlur = 22; g.fillStyle = "#faf3e6";
    for (const [s, x, y, size, al, it] of list) { g.font = `${it ? "italic " : ""}400 ${size}px Fraunces, Georgia, serif`; g.textAlign = al; let z = size; while (g.measureText(s).width > WW - 120 && z > 20) g.font = `400 ${--z}px Fraunces, Georgia, serif`; g.fillText(s, x, y); g.fillText(s, x, y); }
    g.shadowBlur = 0; g.globalAlpha = 1; }
  function draw(T) {
    let i = shots.length - 1; while (i > 0 && shots[i].t > T) i--;
    const s = shots[i]; g.fillStyle = "#000"; g.fillRect(0, 0, WW, HH); shot(i, T, 1);
    if (shots[i + 1] && shots[i + 1].t - T < XF / 2) shot(i + 1, T, .5 - (shots[i + 1].t - T) / XF);
    else if (i && T - s.t < XF / 2) { shot(i - 1, T, 1); shot(i, T, .5 + (T - s.t) / XF); }
    words([[P.title, WW / 2, 350, 92, "center"], ...(P.author ? [[`${t("fBy")} ${P.author}`, WW / 2, 408, 30, "center", 1]] : [])], .6, 4.4, T);
    for (const n of names) if (T > n.a && T < n.b) words([[n.text, 70, HH - 56, 42, "left"]], n.a, n.b, T);
    words([[P.title, WW / 2, HH - 130, 54, "center"], [`${P.author ? P.author + "  ·  " : ""}${t("fMade")}`, WW / 2, HH - 82, 25, "center", 1]], END - 5.5, END + .5, T);
    const f = Math.min(1, T / 1.2 + (recorder || playing ? 0 : 1), (END - T) / 1.2); if (f < 1) { g.fillStyle = `rgba(0,0,0,${1 - Math.max(0, f)})`; g.fillRect(0, 0, WW, HH); }
  }
  const now = () => playing ? ctx.currentTime - t0 : pos;
  function stopSound() { srcs.forEach((s) => { try { s.stop(); } catch {} s.disconnect(); }); srcs = []; }
  async function play(from = pos) { stopSound(); if (from >= END - .1) from = 0; await ctx.resume(); t0 = ctx.currentTime + .08 - from; playing = true;
    const add = (buf, when, off, dur, gain, loop) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = buf; s.loop = !!loop; v.gain.value = gain; s.connect(v).connect(out); loop ? s.start(when) : s.start(when, off, dur); srcs.push(s); return [s, v]; };
    for (const it of items) { const late = Math.max(0, from - it.start); if (late < it.len) add(it.buf, t0 + it.start + late, it.a + late, it.len - late, it.gain); }
    const [s, v] = add(bed, t0 + from, 0, 0, .05, true); v.gain.setValueAtTime(.05, t0 + Math.max(from, END - 2.5)); v.gain.linearRampToValueAtTime(0, t0 + END); s.stop(t0 + END);
    el("play").textContent = `❚❚ ${t("fPause")}`; loop(); }
  function pause() { if (!playing) return; pos = now(); playing = false; stopSound(); ctx.suspend(); if (!dead) el("play").textContent = `▶ ${t("fPlay")}`; }
  let shown = 0;
  function loop() { cancelAnimationFrame(raf); if (!playing || dead) return; const T = Math.max(0, now()); draw(Math.min(T, END)); if (performance.now() - shown > 250) { bar.value = 1000 * T / END; shown = performance.now(); }
    if (T >= END) { const r = recorder; pause(); pos = 0; bar.value = 0; if (r) setTimeout(() => r.stop(), 200); else draw(0); return; } raf = requestAnimationFrame(loop); }
  async function save() {
    if (recorder) { const r = recorder; r.cancel = true; pause(); r.stop(); return; }
    const mime = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => window.MediaRecorder?.isTypeSupported?.(m));
    if (!mime || !cv.captureStream) return toast(t("fNoSave"));
    pause(); pos = 0; const st = new MediaStream([...cv.captureStream(25).getVideoTracks(), ...rec.stream.getAudioTracks()]), chunks = [];
    recorder = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 3_500_000, audioBitsPerSecond: 128_000 }); const r = recorder;
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.onstop = () => { recorder = null; if (dead) return; el("save").textContent = t("fSave"); el("msg").textContent = ""; bar.disabled = false; el("play").disabled = false; if (r.cancel) return;
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(chunks, { type: mime.split(";")[0] })); a.download = `${(P.title || "film").replace(/[^\p{L}\p{N} _-]/gu, "")}.${mime.includes("mp4") ? "mp4" : "webm"}`; document.body.append(a); a.click(); a.remove(); };
    el("save").textContent = t("fStop"); el("msg").textContent = t("fSaving"); bar.disabled = true; el("play").disabled = true; draw(0); r.start(2000); await play(0);
  }
  el("play").onclick = cv.onclick = () => { if (recorder || !items.length) return; playing ? pause() : play(); };
  el("full").onclick = () => (cv.requestFullscreen ?? cv.webkitRequestFullscreen)?.call(cv);
  el("save").onclick = save;
  bar.oninput = () => { if (!items.length) return; const T = bar.value / 1000 * END; if (playing) play(T); else { pos = T; draw(T); } };
  load().catch((e) => { if (!dead) fail(e); });
  return { pause, play, draw, info: () => ({ END, shots, items: items.map((i) => ({ who: i.l.who, start: i.start, len: i.len })), pos: now(), playing }), destroy() { dead = true; cancelAnimationFrame(raf); if (recorder) { recorder.cancel = true; try { recorder.stop(); } catch {} } playing = false; stopSound(); ctx.close(); } };
}
