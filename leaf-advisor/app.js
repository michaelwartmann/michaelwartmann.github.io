'use strict';
const $=id=>document.getElementById(id);
const DOCS=[
 {id:'manual',label:'Benutzerhandbuch DE',url:'https://libs-europe.nissan-cdn.net/nissan-prod-iom/de/de/leaf_0ze2_e1_2025/pdf/om25de-0ze2e1eur.pdf'},
 {id:'nav',label:'Navigationshandbuch DE',url:'https://libs-europe.nissan-cdn.net/nissan-prod-iom/de/de/leaf_0ze2_e0_2025/navigation_manual/pdf/NM25DE-EA2GE0EUR.pdf'},
 {id:'quick',label:'Kurzanleitung DE',url:'https://libs-europe.nissan-cdn.net/nissan-prod-iom/de/de/leaf_0ze2_e1_2025/quick_reference_guide/pdf/QR25DE-0ZE2E1EUR.pdf'}
];
const EN='https://libs-europe.nissan-cdn.net/nissan-prod-iom/ie/en/leaf_0ze2_e0_2025/pdf/om25en-0ze2e0eur.pdf';
const RESCUE='https://www.nissan.ie/content/dam/Nissan/ireland/Brochures/First%20Responders%20Guide/Nissan_Leaf_ERG_SUV_2026_5d_EV_EN.pdf#page=7';
const GUIDE=[
 {title:'Ladegrenze',keys:'ladegrenze ladestand begrenze limit prozent 80 90 100 akku laden',text:'Die Ladegrenze ist im Elektrofahrzeug-Bildschirm einstellbar. Ist der Zielwert erreicht, endet der Ladevorgang. Eine höhere Grenze erlaubt das Weiterladen.',label:'Nissan ZE2, engl. Handbuch: Charging / Charge Information',url:EN},
 {title:'Ladezeitplan',keys:'ladezeitplan ladetimer ladezeit zeitplan zeitschaltuhr nachts wallbox wann lade schedule',text:'Im EV-Bildschirm den Ladezeitplan wählen. Ort registrieren, Zeitfenster und Wochentage festlegen und speichern. Der Zeitplan gilt für AC-Laden, nicht DC-Schnellladen.',label:'Nissan ZE2, engl. Handbuch: S. 52–53',url:EN},
 {title:'e-Pedal',keys:'e pedal epedal gaspedal bremse rekuperation fahren modus',text:'Der e-Pedal-Schalter aktiviert den Modus. Die Anzeige im Kombiinstrument wird blau. Über die Modus-Speicherung lässt sich die Einstellung beim Neustart beibehalten. Das Bremspedal bleibt erforderlich.',label:'Nissan ZE2, engl. Handbuch: S. 114, 130, 269',url:EN},
 {title:'Batterie vorwärmen',keys:'batterievorwarmung vorkonditionierung vorheizen erwarmen batterie warm schnellladen winter kalt',text:'Über den EV-Bildschirm lässt sich die Batterieheizung für DC-Laden steuern. Bei entsprechend ausgestatteten Fahrzeugen kann AUTO die Vorkonditionierung an einen geplanten Schnellladestopp koppeln.',label:'Nissan ZE2, engl. Handbuch: Battery Heater / Electric Vehicle Screen',url:EN},
 {title:'Fahrgestellnummer',keys:'fahrgestellnummer fin vin identifikationsnummer chassis nummer typenschild',text:'Suche am Typenschild im Türrahmen oder im Fahrzeugschein (Feld E). Die eingeschlagene Nummer befindet sich laut Nissan-Rettungsleitfaden vorne rechts unter einer Kunststoffabdeckung am Boden. Die Scheibenplakette kann fehlen.',label:'Nissan ZE2, Rettungsleitfaden S. 7',url:RESCUE},
 {title:'Reifendruck',keys:'reifendruck tpms reifen luftdruck warnleuchte druck',text:'Maßgeblich ist der Sollwert für kalte Reifen auf dem Reifendruckschild. Bei einer Warnung sicher anhalten und alle Reifen prüfen. Nach Korrektur den Reifendrucksensor gemäß Handbuch zurücksetzen.',label:'Nissan ZE2, engl. Handbuch: S. 121, 257',url:EN},
 {title:'MyNISSAN',keys:'app mynissan nissanconnect handy smartphone konto koppeln fernsteuerung',text:'MyNISSAN ist die offizielle Fahrzeug-App. Sie wird mit dem Fahrzeug gekoppelt und bietet je nach Ausstattung vernetzte Funktionen. Leaf Lotse ist unabhängig und kann das Auto nicht steuern.',label:'Nissan Deutschland: MyNISSAN',url:'https://www.nissan.de/kunden/mynissan-app.html'}
];
const STOP=new Set('wie was wo wann warum ich mein meine meinem meiner mir mich den der die das dem des ein eine einer einen ist sind kann konnen soll muss man im in am auf von zu zum zur mit und oder es sich beim fur aus an ab bei bitte etwas gibt genau funktioniert einstellen'.split(' '));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function tokens(s){return [...new Set(norm(s).split(/[^a-z0-9]+/).filter(t=>t.length>2&&!STOP.has(t)))];}
function rank(question,items){const q=tokens(question);return items.map(item=>{
 const raw=norm((item.keys||'')+' '+(item.title||'')+' '+item.text);
 let score=0;for(const t of q){if(raw.includes(t))score+=t.length>=6?2:1;else if(t.length>=6&&raw.includes(t.slice(0,-2)))score+=.6}
 if(item.keys){const keys=norm(item.keys);for(const t of q)if(keys.includes(t))score+=2;}
 return {...item,score};}).filter(x=>x.score>=1).sort((a,b)=>b.score-a.score);}
const API='https://leaf-lotse.vercel.app/api/ask';
function timeoutSignal(ms){if(typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal;}
let history=[],busy=false,recognition=null,listening=false,installEvent=null;
async function checkManual(){try{const r=await fetch(API,{signal:timeoutSignal(10000)});const j=await r.json();if(!r.ok||!j.ready)throw Error();$('docstatus').textContent='Originalhandbuch bereit · '+j.pages+' PDF-Seiten · '+j.edition;}catch{$('docstatus').textContent='Handbuchserver gerade nicht erreichbar. Original-PDF unten öffnen.';}}
for(const [id,n] of [['manualLink',0],['navLink',1],['quickLink',2]])$(id).href=DOCS[n].url;
function readableAnswer(s){
 return String(s)
  .replace(/\[([^\]]+)\]\([^\n)]*\)/g,'$1')
  .replace(/^\s{0,3}#{1,6}\s+/gm,'')
  .replace(/^\s*[-*+]\s+/gm,'• ')
  .replace(/^[\t ]*[-*_]{3,}[\t ]*$/gm,'')
  .replace(/[*_`~]+/g,'')
  .trim();
}
function spokenAnswer(s){
 return readableAnswer(s)
  .replace(/\[\s*\d+(?:\s*[,;–-]\s*\d+)*\s*\]/g,'')
  .replace(/https?:\/\/[^\s]+/g,'')
  .replace(/[•●▪◦#|<>\[\]{}]/g,' ')
  .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'')
  .replace(/^[\t ]*\d+[.)][\t ]+/gm,'')
  .replace(/[\t ]+([,.!?;:])/g,'$1')
  .replace(/([!?])\1+/g,'$1')
  .replace(/\s+/g,' ').trim();
}
function speak(s){
 if(!('speechSynthesis' in window))return;
 const text=spokenAnswer(s);if(!text)return;
 window.speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.95;
 const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(v)u.voice=v;
 speechSynthesis.speak(u);
}
function message(text,kind,refs=[],heading='Leaf Lotse'){
 const el=document.createElement('article');el.className='message '+kind;if(kind==='user'){el.textContent=text;$('chat').append(el);return el;}
 const h=document.createElement('h3');h.textContent=heading;el.append(h);const p=document.createElement('p');p.className='answer';p.textContent=readableAnswer(text);el.append(p);
 if(refs.length){const rr=document.createElement('div');rr.className='refs';const label=document.createElement('strong');label.textContent='Quellen zum Nachlesen';rr.append(label);for(const [i,src] of refs.entries()){const a=document.createElement(src.url?'a':'span');a.textContent='['+(i+1)+'] '+src.label;if(src.url){a.href=src.url;a.target='_blank';a.rel='noopener'}rr.append(a);}el.append(rr);}
 const ctl=document.createElement('div');ctl.className='tools';const read=document.createElement('button');read.textContent='🔊 Vorlesen';read.onclick=()=>speak(text);const stop=document.createElement('button');stop.textContent='⏹ Stop';stop.onclick=()=>window.speechSynthesis?.cancel();ctl.append(read,stop);el.append(ctl);$('chat').append(el);return el;
}
function redact(s){return s.replace(/\b(?=[A-HJ-NPR-Z0-9]{17}\b)(?=[A-HJ-NPR-Z0-9]*\d)[A-HJ-NPR-Z0-9]{17}\b/gi,'[FIN entfernt]').replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,'[E-Mail entfernt]');}
async function ask(q){q=q.trim();if(!q||busy||listening)return;window.speechSynthesis?.cancel();busy=true;$('send').disabled=true;$('mic').disabled=true;$('question').value='';$('suggestions').hidden=true;message(q,'user');$('status').textContent='Suche im deutschen Originalhandbuch …';
 let ans,heading='Handbuchhilfe';
 try{
  try{const r=await fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:redact(q).slice(0,700),prior:redact(history.at(-1)?.q||''),ai:$('ai').checked}),signal:timeoutSignal(35000)});if(!r.ok)throw Error('Server '+r.status);const j=await r.json();if(typeof j.text!=='string')throw Error('Antwort');ans={text:j.text,refs:Array.isArray(j.refs)?j.refs:[]};heading=j.mode==='ai'?'KI · deutsches Originalhandbuch':$('ai').checked?'Handbuchsuche · KI nicht verfügbar':'Handbuchsuche';
  }catch{const guide=rank(q,GUIDE).slice(0,2).filter(x=>x.score>=3);ans=guide.length?{text:guide.map(x=>x.title+': '+x.text).join('\n\n'),refs:guide}:{text:'Der Handbuchserver ist gerade nicht erreichbar. Bitte versuche es erneut oder öffne das Originalhandbuch in den Einstellungen.',refs:[{label:DOCS[0].label,url:DOCS[0].url}]};heading='Offline-Kurzhilfe · keine KI';}
  message(ans.text,'bot',ans.refs,heading);history.push({q});if(history.length>8)history.shift();$('status').textContent='Bereit für deine nächste Frage';
 }finally{busy=false;$('send').disabled=false;$('mic').disabled=false;$('chat').lastElementChild?.scrollIntoView({block:'nearest',behavior:'smooth'});}
}
$('form').onsubmit=e=>{e.preventDefault();ask($('question').value)};
document.querySelectorAll('[data-q]').forEach(btn=>btn.onclick=()=>ask(btn.dataset.q));
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let speechRun=null;
const joinSpeech=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ');
function speechText(run){return joinSpeech(run.done,run.part).slice(0,700)}
function renderSpeech(active){
 $('mic').classList.toggle('active',active);
 $('mic').setAttribute('aria-pressed',String(active));
 $('miclabel').textContent=active?'Fertig':'Sprechen';
 $('send').disabled=active||busy;
}
function finishSpeech(run,submit){
 if(speechRun!==run)return;
 const q=speechText(run);
 clearTimeout(run.restartTimer);clearTimeout(run.stopTimer);
 speechRun=null;recognition=null;listening=false;
 try{run.r?.abort()}catch(_){}
 renderSpeech(false);$('question').value=q;
 if(submit&&q){ask(q);return;}
 $('status').textContent=submit?'Keine Sprache erkannt. Bitte erneut versuchen oder tippen.':'Bereit für deine Frage';
}
function pauseSpeech(run,msg){
 if(speechRun!==run)return;
 run.failed=true;clearTimeout(run.restartTimer);
 $('status').textContent=msg+' Tippe auf „Fertig“ oder benutze das Tastaturmikrofon.';
}
function openSpeechSession(run){
 if(speechRun!==run||run.stopping)return;
 const r=recognition=run.r=new SR();
 run.part='';run.failed=false;
 r.lang='de-DE';r.continuous=true;r.interimResults=true;
 r.onstart=()=>{
  if(speechRun!==run||run.r!==r)return;
  if(run.stopping){try{r.stop()}catch(_){}return;}
  $('status').textContent='Ich höre zu … Tippe auf „Fertig“, wenn du fertig bist.';
 };
 r.onresult=e=>{
  if(speechRun!==run||run.r!==r)return;
  run.part=Array.from(e.results).map(x=>x[0]?.transcript||'').join(' ').trim();
  $('question').value=speechText(run);
 };
 r.onerror=e=>{
  if(speechRun!==run||run.r!==r||run.stopping)return;
  if(e.error==='no-speech'||e.error==='aborted')return;
  pauseSpeech(run,'Spracherkennung unterbrochen.');
 };
 r.onend=()=>{
  if(speechRun!==run||run.r!==r)return;
  run.done=speechText(run);run.part='';run.r=null;recognition=null;
  if(run.stopping){finishSpeech(run,true);return;}
  if(run.failed)return;
  // Browser may stop at silence; keep the recording session active and
  // resume recognition. Never submit automatically.
  $('status').textContent='Ich höre weiter zu … Tippe auf „Fertig“ zum Senden.';
  run.restartTimer=setTimeout(()=>openSpeechSession(run),350);
 };
 try{r.start()}catch(_){run.r=null;recognition=null;pauseSpeech(run,'Spracherkennung konnte nicht gestartet werden.');}
}
function startSpeech(){
 window.speechSynthesis?.cancel();
 const run=speechRun={done:$('question').value.trim(),part:'',r:null,stopping:false,failed:false};
 listening=true;renderSpeech(true);$('status').textContent='Mikrofon wird eingeschaltet …';
 openSpeechSession(run);
}
function stopSpeech(){
 const run=speechRun;if(!run||run.stopping)return;
 run.stopping=true;clearTimeout(run.restartTimer);
 $('status').textContent='Frage wird übernommen …';
 if(!run.r){finishSpeech(run,true);return;}
 // Give the browser time to deliver the final recognition result.
 run.stopTimer=setTimeout(()=>finishSpeech(run,true),2500);
 try{run.r.stop()}catch(_){finishSpeech(run,true);}
}
if(SR){$('mic').onclick=()=>{if(busy)return;if(speechRun)stopSpeech();else startSpeech()};}
else{$('mic').onclick=()=>{$('status').textContent='Dieser Browser unterstützt keine Spracheingabe. Bitte Tastaturmikrofon verwenden.';$('question').focus()};}
$('settingsBtn').onclick=()=>{$('settings').open=true;$('settings').scrollIntoView({behavior:'smooth'})};
$('clear').onclick=()=>{if(speechRun)finishSpeech(speechRun,false);$('question').value='';history=[];$('chat').replaceChildren();$('suggestions').hidden=false;window.speechSynthesis?.cancel();$('status').textContent='Bereit für deine Frage';};
for(const id of ['ai']){try{const saved=localStorage.getItem('leaf-lotse-'+id);if(saved!==null)$(id).checked=saved==='true'}catch(e){}$(id).onchange=()=>{try{localStorage.setItem('leaf-lotse-'+id,$(id).checked)}catch(e){}}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false;});
$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();await installEvent.userChoice;installEvent=null;$('install').hidden=true;}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
checkManual();
