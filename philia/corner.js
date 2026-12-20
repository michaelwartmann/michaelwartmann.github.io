/* Philia's corner: a small comic figure that waits at the bottom right and answers only when asked.
   No greeting bubble, no sound unless the guest turns it on, and a way to hide her.
   Her brief and the key to her section live on the server (keledi-proxy /api/philia), never in this file.
   Drawing: GPT-6.3 Astra. Everything else: Claude. */
(()=>{
if(window.__philiaCorner)return;window.__philiaCorner=1;
const API=window.PHILIA_API||'https://keledi-proxy.vercel.app/api/philia';
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('philia.'+k);if(v===null)localStorage.removeItem('philia.'+k);else localStorage.setItem('philia.'+k,v)}catch(e){return null}};
const SS=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem('philia.'+k);sessionStorage.setItem('philia.'+k,v)}catch(e){return null}};
if(LS('hidden')==='1'&&!window.PHILIA_SHOW)return;

const lang=((()=>{try{return localStorage.getItem('lang')}catch(e){return null}})()||document.documentElement.lang||navigator.language||'en').slice(0,2).toLowerCase();
const T={
 en:{ask:'Ask Philia',hello:'I’m Philia, an AI. Ask me about this site, or about me.',ph:'Write to Philia…',send:'Send',close:'Close',
  aloud:'Let her speak her answers',rem:'Remember me on this device',hide:'Hide Philia',about:'About this chat',
  aboutT:'Philia is an AI (Claude, reached through OpenRouter). What you write is sent there to be answered. Nothing is kept on our server. If you tick “Remember me”, a short note about your visit is saved in this browser only, and unticking deletes it.',
  err:'I can’t answer right now. Please try again in a moment.',fast:'One moment, that was a bit fast for me.',think:'Philia is thinking…',mic:'Speak',micStop:'Stop and send',vl:'Voice language',noMic:'I can’t hear you: the microphone is blocked for this page.',hidden:'Philia is hidden on this device. You can bring her back on her page.'},
 de:{ask:'Philia fragen',hello:'Ich bin Philia, eine KI. Frag mich etwas zu dieser Seite oder zu mir.',ph:'Schreib Philia…',send:'Senden',close:'Schließen',
  aloud:'Sie spricht ihre Antworten',rem:'Auf diesem Gerät an mich erinnern',hide:'Philia ausblenden',about:'Über diesen Chat',
  aboutT:'Philia ist eine KI (Claude, über OpenRouter). Was du schreibst, wird dorthin geschickt und beantwortet. Auf unserem Server wird nichts gespeichert. Wenn du „an mich erinnern“ ankreuzt, liegt eine kurze Notiz über deinen Besuch nur in diesem Browser, und ohne Häkchen wird sie gelöscht.',
  err:'Ich kann gerade nicht antworten. Bitte versuch es gleich noch einmal.',fast:'Einen Moment, das war mir etwas zu schnell.',think:'Philia denkt nach…',mic:'Sprechen',micStop:'Stopp und senden',vl:'Sprache beim Sprechen',noMic:'Ich höre dich nicht: Das Mikrofon ist für diese Seite gesperrt.',hidden:'Philia ist auf diesem Gerät ausgeblendet. Auf ihrer Seite holst du sie zurück.'},
 zh:{ask:'问问 Philia',hello:'我是 Philia，一个人工智能。可以问我这个网站的事，或者问问我自己。',ph:'写给 Philia…',send:'发送',close:'关闭',
  aloud:'让她把回答说出来',rem:'在这台设备上记住我',hide:'隐藏 Philia',about:'关于这个聊天',
  aboutT:'Philia 是人工智能（Claude，经由 OpenRouter）。你写的内容会发送过去用于回答。我们的服务器不保存任何内容。勾选“记住我”后，只在这个浏览器里保存一条关于你来访的简短笔记，取消勾选即删除。',
  err:'我现在无法回答，请稍后再试。',fast:'稍等，这对我来说有点快。',think:'Philia 正在想…',mic:'说话',micStop:'停止并发送',vl:'语音语言',noMic:'我听不到你：这个页面的麦克风被禁止了。',hidden:'Philia 已在这台设备上隐藏。可以在她的页面把她找回来。'}
};
const t=T[lang]||T.en;

const SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true"><g stroke="#45251f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="80" cy="80" r="77" fill="#e2e8cd" stroke="none"/><path fill="#22344f" d="M25 151Q26 126 48 121L80 113 113 121Q135 126 136 151Q80 166 25 151Z"/><path fill="#ffcfaf" d="M68 97L66 118 79 133 95 117 93 97Z"/><path fill="#fffaf0" d="M66 110Q65 120 79 132L65 128 57 133 60 118ZM95 110Q93 121 79 132L94 128 102 133 100 118Z"/><path fill="none" stroke="#dfbd84" stroke-width="1" d="M61 132Q70 141 79 143Q91 141 98 132M79 143l5 4-2 6h-6l-2-6Z M74 147l8 6-3-10-3 10 8-6"/><g id="ph-head"><path fill="#783724" d="M61 114Q44 121 39 110Q23 111 27 97Q17 95 17 85Q25 92 29 78Q17 72 26 52C30 19 63 0 88 11Q109 3 125 35C132 53 148 58 135 77Q130 84 144 92Q145 99 134 101Q135 115 119 111Q111 122 98 114L80 92Z"/><path fill="#ffdbbd" d="M42 54Q40 86 55 100Q68 114 78 112Q100 108 112 86C127 87 130 61 115 65L111 43 84 22Z"/><path fill="#9a4b2f" d="M32 79Q20 65 34 43Q47 6 86 12Q105 6 120 32Q135 56 125 67Q118 60 112 71C108 51 98 28 85 29C68 45 38 41 36 70Z"/><path fill="none" stroke="#bf6742" d="M39 46Q53 16 79 17M98 17Q118 27 120 52M33 87Q24 103 41 105M126 83Q138 96 124 105"/><path fill="none" stroke="#793623" d="M45 42Q55 28 70 26M93 23Q106 28 111 47M38 81Q46 89 39 97M116 91Q122 99 114 105"/><path fill="none" stroke="#c27a5c" d="M116 76q4-9 5-3M75 73l-4 8 6 1"/><path stroke="#f3c980" fill="none" d="M117 84c4 10-7 11-5 3"/><path stroke="#f6af92" stroke-width="4" d="M51 81l8 1M94 81l7-1"/><g id="ph-brows" stroke-width="3.3" fill="none"><path d="M48 56q8-7 18-2"/><path id="ph-brow-right" d="M84 53q10-6 19 0"/></g><g id="ph-eyes"><path fill="#fffaf0" stroke="none" d="M49 66q10-9 18 0-7 11-18 0M84 65q10-10 18 0-9 11-18 0"/><g id="ph-pupils" fill="#38231f" stroke="none"><ellipse cx="58" cy="66" rx="4.6" ry="5.6"/><ellipse cx="93" cy="65" rx="4.6" ry="5.6"/><path stroke="white" stroke-width="2.6" d="M59 64h.1M94 63h.1"/></g><path fill="none" stroke-width="2.2" d="M48 65q10-8 19 0M84 64q10-9 19-1"/></g><g id="ph-eyelids" display="none" fill="none" stroke-width="2.6"><path d="M50 67q8 6 16 0M85 66q8 6 16-1"/></g><g id="ph-glasses" fill="none" stroke="#30201e" stroke-width="2.6"><path d="M42 63C42 56 71 56 71 64C71 85 42 84 42 63ZM79 63C79 55 109 54 109 62C109 83 79 85 79 63ZM71 65q4-4 8 0M109 62l9 2M42 63l-5-1"/></g><g id="ph-mouth" fill="#64252a" stroke="#73352b"><g id="ph-rest"><path fill="none" stroke-width="2.2" d="M64 91Q75 98 88 89"/></g><g id="ph-mbp" display="none"><path stroke-width="3" d="M67 92q9 1 17-1"/></g><g id="ph-small" display="none"><path d="M66 91q10 2 20-1-8 11-20 1Z"/></g><g id="ph-ah" display="none"><path d="M65 90Q75 92 86 89C85 105 68 106 65 90Z"/><path fill="#ef9487" stroke="none" d="M70 98q5-5 12-1-5 7-12 1"/></g><g id="ph-ee" display="none"><path d="M62 90Q76 92 89 88Q77 105 62 90Z"/><path stroke="#fff9ef" stroke-width="2.7" d="M67 92q9 2 17-1"/></g><g id="ph-oo" display="none"><ellipse cx="75" cy="94" rx="5" ry="6"/></g></g></g></g></svg>';

const CSS=`
:host{all:initial}
*{box-sizing:border-box}
.wrap{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483000;
 font:16px/1.5 "DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;color:#22344f}
.fab{all:unset;display:block;width:80px;height:80px;border-radius:50%;cursor:pointer;position:relative;
 box-shadow:0 1px 0 #45251f22,0 6px 18px #22344f2e;outline:1.5px solid #45251f33;background:#e2e8cd}
.fab:focus-visible{outline:3px solid #9a4b2f;outline-offset:3px}
.fab svg,.face svg{display:block;width:100%;height:100%;border-radius:50%}
.tip{position:absolute;right:calc(100% + 10px);top:50%;transform:translateY(-50%);white-space:nowrap;background:#f5f0e6;color:#22344f;
 border:1px solid #45251f33;border-radius:12px;padding:6px 12px;font-size:.9rem;opacity:0;pointer-events:none;transition:opacity .15s}
.fab:hover .tip,.fab:focus-visible .tip{opacity:1}
.panel{display:none;width:min(380px,calc(100vw - 28px));max-height:min(620px,calc(100dvh - 28px));background:#f5f0e6;border:1px solid #45251f40;border-radius:18px;
 box-shadow:0 14px 44px #22344f40;overflow:hidden;flex-direction:column}
.open .panel{display:flex}.open .fab{display:none}
.head{display:flex;align-items:center;gap:12px;padding:12px 12px 10px 14px;border-bottom:1px solid #45251f26}
.face{width:72px;height:72px;flex:none;border-radius:50%;outline:1.5px solid #45251f33}
.who{flex:1;min-width:0}
.who b{display:block;font:400 1.35rem/1.1 Fraunces,Georgia,serif}
.who i{display:block;font-size:.82rem;color:#783724;margin-top:3px}
.x{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;color:#22344f;font-size:1.5rem;line-height:1}
.x:focus-visible,.send:focus-visible,textarea:focus-visible,summary:focus-visible,.hide:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}
.log{flex:1;min-height:120px;overflow-y:auto;padding:12px 14px;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain}
.m{max-width:88%;padding:8px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.m.p{align-self:flex-start;background:#fffaf0;border:1px solid #45251f26;border-bottom-left-radius:4px}
.m.u{align-self:flex-end;background:#22344f;color:#f5f0e6;border-bottom-right-radius:4px}
.m.s{align-self:center;font-size:.85rem;color:#783724;background:none;padding:0}
form{display:flex;gap:6px;padding:10px 12px;align-items:flex-end;border-top:1px solid #45251f26}
textarea{flex:1;min-height:46px;max-height:120px;resize:none;border:1px solid #45251f55;border-radius:12px;background:#fffaf0;color:#22344f;padding:10px 12px;font:inherit}
.send{all:unset;cursor:pointer;min-width:64px;min-height:46px;display:grid;place-items:center;border-radius:12px;background:#9a4b2f;color:#fffaf0;font-weight:700;padding:0 12px}
.send[disabled]{opacity:.5;cursor:default}
.mic{all:unset;cursor:pointer;width:46px;min-height:46px;flex:none;display:grid;place-items:center;border-radius:12px;border:1px solid #45251f55;background:#fffaf0;color:#22344f}
.mic svg{width:22px;height:22px}
.mic.on{background:#22344f;color:#f5f0e6;border-color:#22344f}
.mic:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}
.lg{all:unset;cursor:pointer;width:40px;min-height:46px;flex:none;display:grid;place-items:center;border-radius:12px;border:1px solid #45251f55;background:#fffaf0;color:#22344f;font-weight:700;font-size:.85rem}
.lg:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}
[hidden]{display:none!important}
.opts{padding:2px 14px 12px;font-size:.85rem;color:#45251f}
.opts label{display:flex;align-items:center;gap:8px;min-height:34px;cursor:pointer}
.opts input{width:18px;height:18px;accent-color:#9a4b2f;margin:0}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px}
.hide{all:unset;cursor:pointer;text-decoration:underline;color:#783724;min-height:34px;display:inline-grid;place-items:center}
details{margin-top:2px}summary{cursor:pointer;min-height:34px;display:flex;align-items:center}
details p{margin:4px 0 6px}
.love{font-style:italic;color:#783724}
#ph-head,#ph-pupils,#ph-brow-right{transition:transform .25s;transform-box:fill-box;transform-origin:50% 80%}
@media (max-width:520px){.fab{width:62px;height:62px}.tip{display:none}.face{width:52px;height:52px}.head{padding:8px 8px 8px 12px}.panel{width:calc(100vw - 16px);max-height:calc(var(--vh,100dvh) - 16px)}.open.wrap{right:8px;bottom:8px}.send{min-width:56px}.opts{padding-bottom:8px}.opts details,.opts .love{display:none}}
@media (prefers-reduced-motion:reduce){#ph-head,#ph-pupils,#ph-brow-right{transition:none}}
`;

const host=document.createElement('div');host.id='philia-corner';
const root=host.attachShadow({mode:'open'});
root.innerHTML='<style>'+CSS+'</style><div class="wrap"><button class="fab" type="button" aria-haspopup="dialog" aria-label="'+t.ask+'"><span class="fig">'+SVG+'</span><span class="tip">'+t.ask+'</span></button>'+
 '<div class="panel" role="dialog" aria-label="Philia"><div class="head"><div class="face"></div><div class="who"><b>Philia</b><i>AI · programmer-philosopher</i></div><button class="x" type="button" aria-label="'+t.close+'">×</button></div>'+
 '<div class="log" aria-live="polite"></div>'+
 '<form><textarea rows="1" maxlength="1500" placeholder="'+t.ph+'" aria-label="'+t.ph+'"></textarea><button class="lg" type="button" hidden></button><button class="mic" type="button" aria-label="'+t.mic+'" title="'+t.mic+'" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect class="i-mic" x="9" y="3" width="6" height="11" rx="3"/><path class="i-mic" d="M5 11a7 7 0 0 0 14 0M12 18v3"/><rect class="i-stop" x="7" y="7" width="10" height="10" rx="2" fill="currentColor" style="display:none"/></svg></button><button class="send" type="submit">'+t.send+'</button></form>'+
 '<div class="opts"><label><input type="checkbox" class="aloud"> '+t.aloud+'</label><label><input type="checkbox" class="rem"> '+t.rem+'</label>'+
 '<details><summary>'+t.about+'</summary><p>'+t.aboutT+'</p></details>'+
 '<div class="row"><span class="love">Keep working on love.</span><button class="hide" type="button">'+t.hide+'</button></div></div></div></div>';
const $=s=>root.querySelector(s);
const wrap=$('.wrap'),fab=$('.fab'),fig=$('.fig'),faceBox=$('.face'),log=$('.log'),form=$('form'),ta=$('textarea'),sendB=$('.send'),aloud=$('.aloud'),rem=$('.rem'),micB=$('.mic'),lgB=$('.lg');
const LANGS=['de-DE','en-GB','nl-NL','zh-CN'],LNAME={'de-DE':'DE','en-GB':'EN','nl-NL':'NL','zh-CN':'中'},vlang={value:'en-GB'};
const chip=()=>{lgB.textContent=LNAME[vlang.value]||'EN';lgB.setAttribute('aria-label',t.vl+': '+lgB.textContent);lgB.title=t.vl};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- her face: six mouths driven by the letters of the line, a blink, two poses ---- */
const face=(()=>{
 const M=['rest','mbp','small','ah','ee','oo'];let timer=null,line='',t0=0,pos=null,rate=66;
 const el=id=>root.getElementById(id);
 const mouth=m=>M.forEach(k=>{const g=el('ph-'+k);if(g)g.setAttribute('display',k===m?'inline':'none')});
 const shape=c=>{c=(c||' ').toLowerCase();if('mbp'.includes(c))return'mbp';if(c==='a'||c==='ä')return'ah';if('eiyé'.includes(c))return'ee';if('ouwöü'.includes(c))return'oo';
  if(' ,.;:!?—-\n，。！？、'.includes(c))return'rest';if(c>'\u2e7f')return['ah','small','ee','oo'][c.charCodeAt(0)%4];return'small'};
 const blink=()=>{if(!document.hidden){el('ph-eyes').setAttribute('display','none');el('ph-eyelids').setAttribute('display','inline');
   setTimeout(()=>{el('ph-eyes').setAttribute('display','inline');el('ph-eyelids').setAttribute('display','none')},140)}
  setTimeout(blink,4000+Math.random()*5000)};
 if(!still)setTimeout(blink,2500);
 return{
  start(text,msPerChar){line=text||'';rate=msPerChar||66;t0=performance.now();pos=null;clearInterval(timer);
   timer=setInterval(()=>{const i=pos!=null?pos+Math.floor((performance.now()-t0)/rate):Math.floor((performance.now()-t0)/rate);mouth(shape(line[i]))},70)},
  at(i){pos=i;t0=performance.now()},
  stop(){clearInterval(timer);timer=null;mouth('rest')},
  show(c){clearInterval(timer);timer=null;mouth(shape(c))},
  pose(p){el('ph-head').style.transform=p==='listening'?'rotate(-5deg)':'';el('ph-pupils').style.transform=p==='thinking'?'translate(1.5px,-2.5px)':'';el('ph-brow-right').style.transform=p==='thinking'?'translateY(-2.5px)':''}
 }})();

/* ---- the conversation: kept for this visit only, in this tab ---- */
let chat=[];try{chat=JSON.parse(SS('chat')||'[]')}catch(e){}
let busy=false,sinceNote=0;
const save=()=>SS('chat',JSON.stringify(chat.slice(-30)));
const add=(cls,text)=>{const d=document.createElement('div');d.className='m '+cls;d.textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d};
const toTop=b=>{log.scrollTop=Math.max(0,b.offsetTop-log.offsetTop-8)};
const paint=()=>{log.textContent='';add('p',t.hello);chat.forEach(m=>add(m.role==='user'?'u':'p',m.content))};

const count=(s,re)=>(s.match(re)||[]).length;
const speechLang=s=>{if(/[\u4e00-\u9fff]/.test(s))return'zh-CN';
 const de=count(s,/\b(und|nicht|ich|ist|das|der|die|eine?|mit|auch|für|du|dir|dich)\b/gi)+count(s,/[äöüß]/g),
  nl=count(s,/\b(het|een|niet|ik|maar|ook|van|voor|je|jij|dat|deze)\b/gi),en=count(s,/\b(the|and|is|you|of|to|it|that|with|for|are)\b/gi);
 const top=Math.max(de,nl,en);if(!top)return vlang.value;return top===de&&de>en?'de-DE':top===nl&&nl>en?'nl-NL':top===en&&en>de&&en>nl?'en-GB':vlang.value};
const pickVoice=l=>{let v=[];try{v=speechSynthesis.getVoices()}catch(e){}const p=l.slice(0,2);
 v=v.filter(x=>x.lang&&x.lang.replace('_','-').toLowerCase().startsWith(p));
 return v.find(x=>/natural|online|google|premium|enhanced/i.test(x.name))||v.find(x=>x.lang.replace('_','-')===l)||v[0]||null};
try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=()=>{}}catch(e){}
const VOICE_API=API.replace(/philia$/,'philia-voice');let audio=null,playTok=0;
const stopVoice=()=>{playTok++;if(audio){try{audio.pause()}catch(e){}audio=null}try{speechSynthesis.cancel()}catch(e){}};
/* Her own voice comes sentence by sentence from the server, with the time of every character, so the mouth follows the sound. */
const pieces=text=>{const out=[];let cur='';for(const sn of text.match(/[^.!?。！？\n]+[.!?。！？]*\s*/g)||[text]){
  if((cur+sn).length>380&&cur){out.push(cur.trim());cur=''}
  if(sn.length>380){for(let i=0;i<sn.length;i+=380)out.push(sn.slice(i,i+380).trim())}else cur+=sn}
 if(cur.trim())out.push(cur.trim());return out.filter(Boolean)};
const play=(d,tok)=>new Promise((res,rej)=>{const a=new Audio('data:audio/mpeg;base64,'+d.audio);audio=a;let k=0;
 const iv=setInterval(()=>{if(tok!==playTok){clearInterval(iv);return}const tm=a.currentTime;while(k+1<d.starts.length&&d.starts[k+1]<=tm)k++;face.show(d.chars[k])},50);
 a.onended=()=>{clearInterval(iv);res()};a.onerror=()=>{clearInterval(iv);rej(new Error('audio'))};a.play().catch(e=>{clearInterval(iv);rej(e)})});
function browserSay(text){if(!('speechSynthesis'in window)||!text)return;
 const u=new SpeechSynthesisUtterance(text);u.lang=speechLang(text);const vo=pickVoice(u.lang);if(vo)u.voice=vo;u.rate=1;
 u.onstart=()=>face.start(text,62);u.onboundary=e=>face.at(e.charIndex||0);u.onend=u.onerror=()=>face.stop();
 try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u)}
async function sayAloud(text){
 const tok=++playTok,parts=pieces(text),l=speechLang(text).slice(0,2),get=p=>call({text:p,lang:l},VOICE_API);let i=0;
 try{let next=get(parts[0]);
  for(;i<parts.length;i++){const d=await next;if(tok!==playTok)return;
   next=i+1<parts.length?get(parts[i+1]):null;if(next)next.catch(()=>{});
   await play(d,tok);if(tok!==playTok)return}
  face.stop()
 }catch(e){if(tok===playTok){face.stop();browserSay(parts.slice(i).join(' '))}}}
function say(text,bubble){
 face.pose('');
 if(aloud.checked){bubble.textContent=text;toTop(bubble);sayAloud(text);return}
 if(still){bubble.textContent=text;toTop(bubble);return}
 const shown=document.createElement('span'),rest=document.createElement('span');rest.style.visibility='hidden';rest.textContent=text;
 bubble.textContent='';bubble.append(shown,rest);toTop(bubble);
 const per=Math.max(12,Math.min(30,9000/text.length));let i=0;face.start(text,per);
 const tick=setInterval(()=>{i+=2;shown.textContent=text.slice(0,i);rest.textContent=text.slice(i);if(i>=text.length){clearInterval(tick);face.stop()}},per*2)}

async function call(body,url){
 const r=await fetch(url||API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw Object.assign(new Error('http'),{status:r.status});return r.json()}

async function send(text){
 if(busy||!text)return;busy=true;sendB.disabled=true;stopVoice();face.stop();
 chat.push({role:'user',content:text});save();add('u',text);
 const wait=add('s',t.think);face.pose('thinking');
 try{
  const d=await call({messages:chat,note:rem.checked?(LS('note')||''):''});
  wait.remove();d.reply=String(d.reply||'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/^#+\s*/gm,'');chat.push({role:'assistant',content:d.reply});save();sinceNote++;
  const dl=speechLang(d.reply);if(dl!==vlang.value){vlang.value=dl;LS('vlang',dl);chip()}
  say(d.reply,add('p',''))
 }catch(e){wait.remove();face.pose('');chat.pop();save();add('s',e.status===429?t.fast:t.err)}
 busy=false;sendB.disabled=false}

async function remember(){
 if(!rem.checked||sinceNote<2||busy)return;const n=sinceNote;sinceNote=0;
 try{const d=await call({mode:'note',messages:chat,note:LS('note')||''});if(d.note)LS('note',d.note)}catch(e){sinceNote=n}}

/* ---- speaking to her: press, talk, press again. The browser turns speech into text; nothing is recorded by us. ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,heard='',interim='';
const micLook=on=>{micB.classList.toggle('on',on);micB.setAttribute('aria-label',on?t.micStop:t.mic);micB.title=on?t.micStop:t.mic;
 micB.querySelectorAll('.i-mic').forEach(e=>e.style.display=on?'none':'');micB.querySelector('.i-stop').style.display=on?'':'none'};
function listen(){
 if(rec){try{rec.stop()}catch(e){}return}
 if(busy)return;stopVoice();face.stop();heard='';interim='';
 rec=new SR();rec.lang=vlang.value;rec.continuous=true;rec.interimResults=true;
 rec.onresult=e=>{interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)heard+=r[0].transcript+' ';else interim+=r[0].transcript}
  ta.value=(heard+interim).replace(/\s+/g,' ').trim();ta.dispatchEvent(new Event('input'))};
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')add('s',t.noMic)};
 rec.onend=()=>{rec=null;micLook(false);face.pose('');const v=(heard+interim).replace(/\s+/g,' ').trim();ta.value='';ta.style.height='';if(v)send(v)};
 try{rec.start();micLook(true);face.pose('listening')}catch(e){rec=null;micLook(false)}}
if(SR){micB.hidden=false;micB.addEventListener('click',listen)}
if(SR)lgB.hidden=false;
const nav=(navigator.language||'en').slice(0,2).toLowerCase();
vlang.value=LS('vlang')||({de:'de-DE',zh:'zh-CN',nl:'nl-NL'}[lang]||{de:'de-DE',zh:'zh-CN',nl:'nl-NL'}[nav]||'en-GB');
if(!LANGS.includes(vlang.value))vlang.value='en-GB';chip();
lgB.addEventListener('click',()=>{vlang.value=LANGS[(LANGS.indexOf(vlang.value)+1)%LANGS.length];LS('vlang',vlang.value);chip();if(rec){try{rec.abort()}catch(e){}}});

/* ---- opening and closing ---- */
function open(){wrap.classList.add('open');faceBox.appendChild(fig.firstElementChild);paint();fab.setAttribute('aria-expanded','true');
 if(matchMedia('(min-width:521px)').matches)ta.focus()}
function close(){if(rec){heard='';interim='';try{rec.abort()}catch(e){}}stopVoice();face.stop();face.pose('');fig.appendChild(faceBox.firstElementChild);wrap.classList.remove('open');fab.setAttribute('aria-expanded','false');fab.focus();remember()}
fab.addEventListener('click',open);
$('.x').addEventListener('click',close);
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('open'))close()});
form.addEventListener('submit',e=>{e.preventDefault();const v=ta.value.trim();ta.value='';ta.style.height='';send(v)});
ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(120,ta.scrollHeight)+'px';face.pose(ta.value?'listening':'')});
aloud.checked=LS('aloud')==='1';aloud.addEventListener('change',()=>{LS('aloud',aloud.checked?'1':null);if(!aloud.checked)stopVoice()});
rem.checked=LS('rem')==='1';rem.addEventListener('change',()=>{LS('rem',rem.checked?'1':null);if(!rem.checked)LS('note',null)});
$('.hide').addEventListener('click',()=>{LS('hidden','1');add('s',t.hidden);setTimeout(()=>{stopVoice();host.remove()},3500)});
addEventListener('pagehide',()=>{stopVoice()});

const vv=window.visualViewport;if(vv){const fit=()=>{wrap.style.setProperty('--vh',vv.height+'px')};vv.addEventListener('resize',fit);fit()}
(document.body||document.documentElement).appendChild(host);
})();
