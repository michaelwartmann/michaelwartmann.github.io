// Somnia – "Walk into your story": asks Michael for a 3D world made from the pictures. Only a wish; nothing is built or paid here.
const WORLD_API = API.replace(/somnia$/, "somnia-world");
Object.assign(W, {
 wTitle:["Walk into your story","Geh in deine Geschichte hinein","Loop je verhaal binnen"],
 wIntro:["Your pictures become a small world you can walk around in, on a phone or a computer. Voices tell the story while you explore.","Deine Bilder werden zu einer kleinen Welt, in der du herumlaufen kannst, am Handy oder am Computer. Stimmen erzählen dir dabei die Geschichte.","Je tekeningen worden een kleine wereld waarin je rond kunt lopen, op een telefoon of computer. Stemmen vertellen je onderweg het verhaal."],
 wSee:["This is what it can look like: try the town from “Schönheit”","So kann das aussehen: Probier die Stadt aus „Schönheit“ aus","Zo kan het eruitzien: probeer de stad uit “Schönheit”"],
 wWho:["Michael builds every world himself, together with Claude. So you can wish for one here, and he decides if and when he makes it.","Michael baut jede Welt selbst, zusammen mit Claude. Darum kannst du dir hier eine wünschen, und er entscheidet, ob und wann er sie macht.","Michael bouwt elke wereld zelf, samen met Claude. Daarom kun je er hier een wensen, en hij beslist of en wanneer hij hem maakt."],
 wMsg:["Who do you want to be in your world? What should you be able to do there?","Wer möchtest du in deiner Welt sein? Was soll man dort tun können?","Wie wil je zijn in je wereld? Wat moet je daar kunnen doen?"],
 wAsk:["Ask Michael","Michael fragen","Vraag het Michael"],
 wTodo:["Your world is made from your pictures, so draw them all first. Still missing:","Deine Welt wird aus deinen Bildern gebaut, also mal erst alle fertig. Es fehlen noch:","Je wereld wordt van je tekeningen gemaakt, dus maak ze eerst allemaal af. Er ontbreken er nog:"],
 wDraw:["To the pictures","Zu den Bildern","Naar de tekeningen"],
 wSent:["Michael has your wish. He will tell you what he decides.","Michael hat deinen Wunsch. Er sagt dir, wie er sich entscheidet.","Michael heeft je wens. Hij vertelt je wat hij beslist."],
 wHalf:["Your wish is saved, but the message did not reach Michael. Please tell him yourself.","Dein Wunsch ist gespeichert, aber die Nachricht kam nicht bei Michael an. Sag ihm bitte selbst Bescheid.","Je wens is opgeslagen, maar het bericht kwam niet bij Michael aan. Vertel het hem zelf even."],
 wLink:["🚪 Walk into your story","🚪 In deine Geschichte hineingehen","🚪 Je verhaal binnenlopen"],
});
async function worldApi(action, body = {}) {
  const r = await fetch(WORLD_API, { method: "POST", headers: { "content-type": "application/json", "x-access": ACCESS, "x-project": P.code }, body: JSON.stringify({ action, ...body }) });
  let d = {}; try { d = await r.json(); } catch {}
  if (!r.ok || d.error) { const e = new Error(d.error || "server"); e.detail = d.detail; throw e; }
  return d;
}
async function world() {
  const code = P.code; app.onclick = null;
  app.innerHTML = header(P.title, `#/p/${code}/book`) + steps(code, "book") + `<h2>${t("wTitle")}</h2><p>${t("wIntro")}</p>
    <a href="../schoenheit/welt/" target="_blank" rel="noopener" style="display:block;margin:0 0 20px"><img src="../schoenheit/welt/bild.webp" width="1344" height="756" alt="" style="display:block;width:100%;height:auto;border-radius:12px;margin-bottom:8px">${t("wSee")}</a>
    <div class="card"><p style="margin-top:0">${t("wWho")}</p><div id="wb"><p class="hint" style="margin:0">…</p></div></div>`;
  let s; try { s = await worldApi("status"); } catch (e) { return fail(e); }
  const box = $("#wb"); if (!box || P?.code !== code) return;
  const done = (told, at) => { box.innerHTML = `<p class="ok-badge" role="status" style="margin:0">${t(told ? "wSent" : "wHalf")}${at ? ` (${new Date(at).toLocaleDateString(L)})` : ""}</p>`; };
  if (s.asked) return done(true, s.asked);
  if (!s.scenes || s.drawn < s.scenes) {
    box.innerHTML = `<p>${t("wTodo")} <b>${s.scenes ? s.scenes - s.drawn : "?"}</b></p><a class="btn main" href="#/p/${code}/${s.scenes ? "pictures" : "story"}">${t("wDraw")}</a>`; return;
  }
  box.innerHTML = `<label class="f" for="wm">${t("wMsg")}</label><textarea id="wm" maxlength="1000"></textarea><button class="btn main wide" id="wa" style="margin-top:12px">${t("wAsk")}</button>`;
  $("#wa").onclick = async () => { const b = $("#wa"); b.disabled = true; b.textContent = "…";
    try { const d = await worldApi("ask", { message: $("#wm").value }); done(d.told, null); } catch (e) { fail(e); b.disabled = false; b.textContent = t("wAsk"); } };
}
