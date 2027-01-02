/* Philia's corner: a small comic figure that waits at the bottom right and answers only when asked.
   Opened, she is a messenger chat: bubbles, one round button (microphone or send), her own voice if you want it.
   No greeting bubble, no sound unless the guest turns it on, and a way to hide her.
   Her brief and the key to her section live on the server (keledi-proxy /api/philia), never in this file.
   Drawing: GPT-6.3 Astra. Everything else: Claude. */
(function boot(){
if(document.getElementById('philia-corner'))return;
const ac=new AbortController(),sig=ac.signal;
/* For testing on a device that already knows her: adding ?philia=reset to the address makes her forget this device once. */
try{if(new URLSearchParams(location.search).get('philia')==='reset'&&!window.__philiaReset){window.__philiaReset=1;[localStorage,sessionStorage].forEach(st=>Object.keys(st).filter(k=>k.indexOf('philia.')===0).forEach(k=>st.removeItem(k)))}}catch(e){}
const ME=document.currentScript,OFF=Math.max(0,Math.min(200,+(ME&&ME.dataset.bottom||0)||0));
const API=window.PHILIA_API||'https://ai.xn--iqru82bwkw.xn--rhqv96g/api/philia';
const SITE='https://xn--iqru82bwkw.xn--rhqv96g/';
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('philia.'+k);if(v===null)localStorage.removeItem('philia.'+k);else localStorage.setItem('philia.'+k,v)}catch(e){return null}};
const SS=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem('philia.'+k);sessionStorage.setItem('philia.'+k,v)}catch(e){return null}};
if(LS('hidden')==='1')return;

/* She speaks the language the page is shown in. Every app here sets <html lang> when the guest switches. */
const pageLang=()=>(document.documentElement.lang||(()=>{try{return localStorage.getItem('lang')}catch(e){return null}})()||navigator.language||'en').slice(0,2).toLowerCase();
const lang=pageLang();
const T={
 en:{ask:'Ask Philia',hello:'I’m Philia, an AI. Ask me about this site, or about me.',ph:'Message',send:'Send',close:'Close',menu:'Options',
  aloud:'Let her speak her answers',rem:'Remember me on this device',hide:'Hide Philia',forget:'Forget what you know about me',forgot:'Done. I have forgotten this chat and my note about you.',about:'About this chat',
  aboutT:'Philia is an AI (Claude, reached through OpenRouter). What you write is sent there to be answered. Nothing is kept on our server. If you tick “Remember me”, a short note about your visit is saved in this browser only, and unticking deletes it. Her voice comes from ElevenLabs. Once in a visit she may say one short line by herself; for that the page tells her which page you are on.',
  err:'I can’t answer right now. Please try again in a moment.',fast:'One moment, that was a bit fast for me.',
  st:'AI · here when you ask',typing:'typing…',speaking:'speaking…',listening:'listening…',
  mic:'Speak',micStop:'Stop and send',cancel:'Discard',vl:'Voice language',hearing:'Listening… tap the square when you are done',
  noMic:'I can’t hear you: the microphone is blocked for this page.',hidden:'Philia is hidden on this device. You can bring her back on her page.',open:'Open',lock:'needs a password',photo:'sending a photo…',noPhoto:'The photo did not come through.'},
 de:{ask:'Philia fragen',hello:'Ich bin Philia, eine KI. Frag mich etwas zu dieser Seite oder zu mir.',ph:'Nachricht',send:'Senden',close:'Schließen',menu:'Optionen',
  aloud:'Sie spricht ihre Antworten',rem:'Auf diesem Gerät an mich erinnern',hide:'Philia ausblenden',forget:'Vergiss, was du über mich weißt',forgot:'Erledigt. Ich habe diesen Chat und meine Notiz über dich vergessen.',about:'Über diesen Chat',
  aboutT:'Philia ist eine KI (Claude, über OpenRouter). Was du schreibst, wird dorthin geschickt und beantwortet. Auf unserem Server wird nichts gespeichert. Wenn du „an mich erinnern“ ankreuzt, liegt eine kurze Notiz über deinen Besuch nur in diesem Browser, und ohne Häkchen wird sie gelöscht. Ihre Stimme kommt von ElevenLabs. Einmal pro Besuch darf sie von sich aus einen kurzen Satz sagen; dafür erfährt sie, auf welcher Seite du bist.',
  err:'Ich kann gerade nicht antworten. Bitte versuch es gleich noch einmal.',fast:'Einen Moment, das war mir etwas zu schnell.',
  st:'KI · da, wenn du fragst',typing:'schreibt…',speaking:'spricht…',listening:'hört zu…',
  mic:'Sprechen',micStop:'Stopp und senden',cancel:'Verwerfen',vl:'Sprache beim Sprechen',hearing:'Ich höre zu… tipp auf das Quadrat, wenn du fertig bist',
  noMic:'Ich höre dich nicht: Das Mikrofon ist für diese Seite gesperrt.',hidden:'Philia ist auf diesem Gerät ausgeblendet. Auf ihrer Seite holst du sie zurück.',open:'Öffnen',lock:'braucht ein Passwort',photo:'schickt ein Foto…',noPhoto:'Das Foto ist nicht angekommen.'},
 zh:{ask:'问问 Philia',hello:'我是 Philia，一个人工智能。可以问我这个网站的事，或者问问我自己。',ph:'发消息',send:'发送',close:'关闭',menu:'选项',
  aloud:'让她把回答说出来',rem:'在这台设备上记住我',hide:'隐藏 Philia',forget:'忘掉你知道的关于我的事',forgot:'好了。这次聊天和关于你的笔记，我都忘了。',about:'关于这个聊天',
  aboutT:'Philia 是人工智能（Claude，经由 OpenRouter）。你写的内容会发送过去用于回答。我们的服务器不保存任何内容。勾选“记住我”后，只在这个浏览器里保存一条关于你来访的简短笔记，取消勾选即删除。她的声音来自 ElevenLabs。每次访问她最多主动说一句短话；为此页面会告诉她你在哪个页面。',
  err:'我现在无法回答，请稍后再试。',fast:'稍等，这对我来说有点快。',
  st:'人工智能 · 你问我就在',typing:'正在输入…',speaking:'正在说话…',listening:'正在听…',
  mic:'说话',micStop:'停止并发送',cancel:'取消',vl:'语音语言',hearing:'我在听…说完请点方块',
  noMic:'我听不到你：这个页面的麦克风被禁止了。',hidden:'Philia 已在这台设备上隐藏。可以在她的页面把她找回来。',open:'打开',lock:'需要密码',photo:'正在发照片…',noPhoto:'照片没有发过来。'}
};
const t=T[lang]||T.en;
const PLACES=[[/^\/standby\//,'Standby'],[/^\/cyber-quest\//,'Cyber Quest']];
const place=(PLACES.find(p=>p[0].test(location.pathname))||[])[1]||'';
const L3=(en,de,zh)=>lang==='de'?de:lang==='zh'?zh:en;
/* a page may bring its own greeting, and a function that says what it shows right now; that note goes along with the guest's message and is not kept in the chat */
const OWN=window.philiaPage||{};
const HELLO=OWN.hello?OWN.hello:place?L3('I’m Philia, an AI. You’re in '+place+'. Ask me what you can do here.','Ich bin Philia, eine KI. Du bist in '+place+'. Frag mich, was du hier machen kannst.','我是 Philia，一个人工智能。你现在在 '+place+'。可以问我在这里能做什么。'):t.hello;
const CHIPS=OWN.chips?OWN.chips:place?L3(['What can I do here?','Where do I start?','Show me around'],['Was kann ich hier machen?','Womit fange ich an?','Führ mich herum'],['我在这里能做什么？','从哪里开始？','带我看看'])
 :L3(['What is this site?','Which app fits me?','Who are you?'],['Was ist das für eine Seite?','Welche App passt zu mir?','Wer bist du?'],['这是什么网站？','哪个应用适合我？','你是谁？']);

/* Things she can send besides words: a card for one of the apps, or a picture of herself. */
const APPS={
 yoga:['Mat Cat Yoga','A yoga practice made for you, guided on your phone.','https://michaelwartmann.github.io/yogaapp/'],
 standby:['Standby','Four weeks without power: find your gaps and get ready.',SITE+'standby/'],
 cyber:['Cyber Quest','Lock the doors of your digital home, with Ying the friendly hacker.',SITE+'cyber-quest/'],
 chinese:['一步一步 · Step by Step','A Mandarin journey from a language app to the HSK exams.','https://michaelwartmann.github.io/learning-journey/'],
 sudoku:['Sudoku-Meischter Kimchi','Sudoku the human way, taught by a friendly Swabian teacher.','https://michaelwartmann.github.io/Sudoku-Master-Kimchi/'],
 aletheia:['Aletheia','A small picture language for friendship, grief, joy.','https://aletheia.xn--iqru82bwkw.xn--rhqv96g/'],
 garden:['Gartenapp','A garden companion: 148 plants, bed plans, weather tips.','https://garten.xn--iqru82bwkw.xn--rhqv96g/'],
 tennis:['ass-istent','A tennis coach’s notebook: groups, drills, training plans.','https://tennis.xn--iqru82bwkw.xn--rhqv96g/'],
 music:['The Secret Pattern of Music','The chromatic scale wound into a six-pointed star.',SITE+'musik-muster/'],
 tea:['Tea, slowly','A Chinese tea ceremony at home, with what to buy and a timer for every infusion.',SITE+'tea/'],
 fresh:['Frischeplatz','Tap a fruit or vegetable and see where it keeps best.',SITE+'frischeplatz/'],
 aufguss:['Aufguss Studio','Towel-waving techniques for sauna masters. Work in progress.',SITE+'aufguss/'],
 work:['Texts and research','Michael’s book Aletheia, essays and science papers.',SITE+'work/',1],
 opa:['Opa Rudis Reaktor','A 1978 reactor thesis, explained for grandchildren and engineers.',SITE+'opa/',1],
 videos:['Video art','Music videos made with Claude.',SITE+'videos/'],
 popely:['Popely','The opposite of Monopoly: whoever gives back the most wins.',SITE+'popely/',1],
 gifts:['Made for people I love','Small gifts for family and friends.',SITE+'gifts/',1],
 erzaehl:['Erzähl mal','A life book told out loud, one story at a time.','https://erzaehl-mal-mikeio.vercel.app/',1],
 keledi:['柯乐笛 Kē Lèdí','An AI Chinese teacher: a first lesson from 你好, then talk and chat.',SITE+'learning-journey/talk/'],
 alyona:['Алёна Alyona','Kē Lèdí’s Russian sister: read Cyrillic in ten minutes. Work in progress.','https://xn--iqru82bwkw.xn--rhqv96g/alyona/'],
 somnia:['Somnia','Turn a story into an illustrated book. Needs an access word from Michael.',SITE+'somnia/',1],
 hotpot:['Yin-yang hotpot','A recipe as an animated book, from the shopping to the first bite.',SITE+'hotpot/'],
 thesis:['The scenic route','Michael’s PhD thesis as a journey, with four little worlds to play in.',SITE+'thesis/'],
 rayo:['El Rayo Negro','A black bike, a winter at BASF and a column you must not shake.',SITE+'rayo-negro/'],
 travel:['Travel by bike','Four long tours on a cheap bicycle. Next: China. Opens with a password.',SITE+'travel/',1],
 yijing:['Yijing 易经','The I Ching: ask, throw three coins, look at the picture.',SITE+'yijing/'],
 klar:['Klar sehen','Twenty-one small exercises with pictures you can touch.',SITE+'klar-sehen/'],
 weeiter:['Weeiter','Mandalas that flow: play, listen, and learn to draw your own.',SITE+'weeiter/'],
 shower:['The shower','Get clean without burning yourself, while a small program learns to help.',SITE+'co-driver/shower/'],
 youshower:['You are a shower','Strangers come by. You give them water and feel theirs.',SITE+'co-driver/two/'],
 cloth:['Eight carry the water','A cloth full of water, a dry seedling, and you hold one edge.',SITE+'co-driver/cloth/'],
 magnets:['Eight magnets','Shape a glowing plasma in slow motion.',SITE+'co-driver/plasma/'],
 saunagame:['The sauna','Stove, fresh air and a ladle for eight guests.',SITE+'co-driver/sauna/'],
 column:['The column','Methanol goes up, water goes down, and every handle moves everything.',SITE+'co-driver/column/'],
 gtl:['Gas to wax','A small reactor where every mistake comes back.',SITE+'co-driver/gtl/'],
 earth:['One small Earth','Steer a simplified world climate like a plant.',SITE+'co-driver/climate/'],
 villages:['Nobody at the wheel','The world as 100 villages, and nobody in charge.',SITE+'co-driver/villages/'],
 contact:['Write to me','Send Michael a message.',SITE+'contact/']
};
const PICS={portrait:'Philia, portrait',cycling:'Philia laughing on a bicycle',dancing:'Philia dancing'};

const SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true"><g stroke="#45251f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="80" cy="80" r="77" fill="#e2e8cd" stroke="none"/><path fill="#22344f" d="M25 151Q26 126 48 121L80 113 113 121Q135 126 136 151Q80 166 25 151Z"/><path fill="#ffcfaf" d="M68 97L66 118 79 133 95 117 93 97Z"/><path fill="#fffaf0" d="M66 110Q65 120 79 132L65 128 57 133 60 118ZM95 110Q93 121 79 132L94 128 102 133 100 118Z"/><path fill="none" stroke="#dfbd84" stroke-width="1" d="M61 132Q70 141 79 143Q91 141 98 132M79 143l5 4-2 6h-6l-2-6Z M74 147l8 6-3-10-3 10 8-6"/><g id="ph-head"><path fill="#783724" d="M61 114Q44 121 39 110Q23 111 27 97Q17 95 17 85Q25 92 29 78Q17 72 26 52C30 19 63 0 88 11Q109 3 125 35C132 53 148 58 135 77Q130 84 144 92Q145 99 134 101Q135 115 119 111Q111 122 98 114L80 92Z"/><path fill="#ffdbbd" d="M42 54Q40 86 55 100Q68 114 78 112Q100 108 112 86C127 87 130 61 115 65L111 43 84 22Z"/><path fill="#9a4b2f" d="M32 79Q20 65 34 43Q47 6 86 12Q105 6 120 32Q135 56 125 67Q118 60 112 71C108 51 98 28 85 29C68 45 38 41 36 70Z"/><path fill="none" stroke="#bf6742" d="M39 46Q53 16 79 17M98 17Q118 27 120 52M33 87Q24 103 41 105M126 83Q138 96 124 105"/><path fill="none" stroke="#793623" d="M45 42Q55 28 70 26M93 23Q106 28 111 47M38 81Q46 89 39 97M116 91Q122 99 114 105"/><path fill="none" stroke="#c27a5c" d="M116 76q4-9 5-3M75 73l-4 8 6 1"/><path stroke="#f3c980" fill="none" d="M117 84c4 10-7 11-5 3"/><path stroke="#f6af92" stroke-width="4" d="M51 81l8 1M94 81l7-1"/><g id="ph-brows" stroke-width="3.3" fill="none"><path d="M48 56q8-7 18-2"/><path id="ph-brow-right" d="M84 53q10-6 19 0"/></g><g id="ph-eyes"><path fill="#fffaf0" stroke="none" d="M49 66q10-9 18 0-7 11-18 0M84 65q10-10 18 0-9 11-18 0"/><g id="ph-pupils" fill="#38231f" stroke="none"><ellipse cx="58" cy="66" rx="4.6" ry="5.6"/><ellipse cx="93" cy="65" rx="4.6" ry="5.6"/><path stroke="white" stroke-width="2.6" d="M59 64h.1M94 63h.1"/></g><path fill="none" stroke-width="2.2" d="M48 65q10-8 19 0M84 64q10-9 19-1"/></g><g id="ph-eyelids" display="none" fill="none" stroke-width="2.6"><path d="M50 67q8 6 16 0M85 66q8 6 16-1"/></g><g id="ph-glasses" fill="none" stroke="#30201e" stroke-width="2.6"><path d="M42 63C42 56 71 56 71 64C71 85 42 84 42 63ZM79 63C79 55 109 54 109 62C109 83 79 85 79 63ZM71 65q4-4 8 0M109 62l9 2M42 63l-5-1"/></g><g id="ph-mouth" fill="#64252a" stroke="#73352b"><g id="ph-rest"><path fill="none" stroke-width="2.2" d="M64 91Q75 98 88 89"/></g><g id="ph-mbp" display="none"><path stroke-width="3" d="M67 92q9 1 17-1"/></g><g id="ph-small" display="none"><path d="M66 91q10 2 20-1-8 11-20 1Z"/></g><g id="ph-ah" display="none"><path d="M65 90Q75 92 86 89C85 105 68 106 65 90Z"/><path fill="#ef9487" stroke="none" d="M70 98q5-5 12-1-5 7-12 1"/></g><g id="ph-ee" display="none"><path d="M62 90Q76 92 89 88Q77 105 62 90Z"/><path stroke="#fff9ef" stroke-width="2.7" d="M67 92q9 2 17-1"/></g><g id="ph-oo" display="none"><ellipse cx="75" cy="94" rx="5" ry="6"/></g></g></g><g id="ph-hand" display="none"><path fill="#22344f" d="M113 166 118 132 136 134 141 166Z"/><path fill="#fffaf0" d="M117 134 137 136 136 128 118 126Z"/><path fill="#ffdbbd" d="M116 127C113 117 115 108 118 104L118 92Q120 88 122 92L122 101 123 88Q125 84 127 88L127 100 128.5 89Q130.5 85 132.5 89L132 102 134 94Q136 91 137.5 95L137 112C138 120 137 124 137 128ZM116 118 111 110Q109 106 112 105L118 112"/></g></g></svg>';

const CSS=`
:host{all:initial}
*{box-sizing:border-box}
[hidden]{display:none!important}
.wrap{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + var(--off,0px));z-index:2147483000;
 font:16px/1.45 "DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;color:#22344f}
button{font:inherit;color:inherit}
.fab{all:unset;display:block;width:80px;height:80px;border-radius:50%;cursor:pointer;position:relative;
 box-shadow:0 1px 0 #45251f22,0 6px 18px #22344f2e;outline:1.5px solid #45251f33;background:#e2e8cd}
.fab:focus-visible{outline:3px solid #9a4b2f;outline-offset:3px}
.fab svg,.face svg{display:block;width:100%;height:100%;border-radius:50%}
.tip{position:absolute;right:calc(100% + 10px);top:50%;transform:translateY(-50%);white-space:nowrap;background:#f5f0e6;color:#22344f;
 border:1px solid #45251f33;border-radius:12px;padding:6px 12px;font-size:.9rem;opacity:0;pointer-events:none;transition:opacity .15s}
.fab:hover .tip,.fab:focus-visible .tip,.tip.show{opacity:1}
.say{all:unset;box-sizing:border-box;position:absolute;right:calc(100% + 12px);bottom:10px;width:max-content;max-width:min(230px,calc(100vw - 130px));background:#fffdf8;color:#22344f;
 border:1px solid #45251f55;border-radius:14px 14px 4px 14px;padding:10px 14px;font-size:.95rem;line-height:1.35;cursor:pointer;box-shadow:0 6px 18px #22344f2e;opacity:0;transition:opacity .6s}
.say.show{opacity:1}.say:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}.wrap.open .say{display:none}
#ph-hand{transform-box:view-box;transform-origin:127px 150px}
#ph-hand.wave{animation:wave 2.1s ease-in-out both}
@keyframes wave{0%{transform:translateY(46px)}16%{transform:translateY(0) rotate(-9deg)}32%{transform:rotate(12deg)}48%{transform:rotate(-9deg)}64%{transform:rotate(12deg)}80%{transform:rotate(0)}100%{transform:translateY(46px)}}
.chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:92%}
.chips button{all:unset;cursor:pointer;min-height:38px;padding:0 14px;border-radius:19px;border:1px solid #9a4b2f88;color:#783724;background:#fffaf0;font-size:.92rem;display:inline-flex;align-items:center}
.chips button:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}
@media print{.wrap{display:none}}
.panel{display:none;width:min(400px,calc(100vw - 28px));height:min(660px,calc(100dvh - 28px));background:#efe9dc;border:1px solid #45251f40;border-radius:18px;
 box-shadow:0 14px 44px #22344f40;overflow:hidden;flex-direction:column;position:relative}
.open .panel{display:flex}.open .fab{display:none}
.head{display:flex;align-items:center;gap:10px;padding:8px 6px 8px 12px;background:#f5f0e6;border-bottom:1px solid #45251f26;flex:none}
.face{width:64px;height:64px;flex:none;border-radius:50%;outline:1.5px solid #45251f33}
.who{flex:1;min-width:0}
.who b{display:block;font:400 1.3rem/1.1 Fraunces,Georgia,serif}
.who i{display:block;font-size:.82rem;color:#783724;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ib{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;color:#22344f;flex:none}
.ib svg{width:22px;height:22px}
.ib:focus-visible,.round:focus-visible,.lg:focus-visible,textarea:focus-visible,.menu button:focus-visible,.card a:focus-visible{outline:3px solid #9a4b2f;outline-offset:2px}
.menu{position:absolute;right:8px;top:70px;z-index:3;width:min(300px,calc(100% - 16px));background:#fffaf0;border:1px solid #45251f40;border-radius:14px;box-shadow:0 10px 30px #22344f33;padding:8px 12px;font-size:.92rem}
.menu label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.menu input{width:20px;height:20px;accent-color:#9a4b2f;margin:0;flex:none}
.menu p{margin:6px 0 4px;color:#45251f;font-size:.84rem}
.menu button{all:unset;cursor:pointer;min-height:40px;display:flex;align-items:center;color:#783724;text-decoration:underline}
.menu .love{display:block;font-style:italic;color:#783724;margin:4px 0 2px}
.log{flex:1;min-height:0;overflow-y:auto;padding:12px 10px 8px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain}
.m{position:relative;max-width:84%;padding:7px 10px 6px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 1px 0 #45251f1f}
.m time{float:right;font-size:.68rem;color:#45251f99;margin:8px 0 -2px 10px}
.m.p{align-self:flex-start;background:#fffaf0;border-top-left-radius:3px}
.m.u{align-self:flex-end;background:#dbe6bd;border-top-right-radius:3px}
.m.s{align-self:center;max-width:92%;font-size:.84rem;color:#783724;background:#f5f0e6;border-radius:10px;padding:4px 10px;box-shadow:none;text-align:center}
.m.pic{padding:4px;background:#fffaf0;align-self:flex-start;border-top-left-radius:3px}
.m.pic img{display:block;width:210px;max-width:100%;border-radius:9px;cursor:zoom-in;background:#e2e8cd}
.m.pic .wait{width:210px;height:150px;border-radius:9px;background:#e2e8cd;display:grid;place-items:center;color:#783724;font-size:.85rem}
.m.pic.big{max-width:100%}.m.pic.big img{width:100%;cursor:zoom-out}
.card{align-self:flex-start;width:min(270px,84%);background:#fffaf0;border-radius:12px;border-top-left-radius:3px;padding:10px 12px;box-shadow:0 1px 0 #45251f1f}
.card b{display:block;font:400 1.08rem/1.2 Fraunces,Georgia,serif}
.card span{display:block;font-size:.88rem;color:#45251f;margin:3px 0 8px}
.card a{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:18px;background:#22344f;color:#f5f0e6;text-decoration:none;font-weight:700;font-size:.9rem}
.card small{margin-left:8px;color:#783724;font-size:.78rem}
.dots{align-self:flex-start;background:#fffaf0;border-radius:12px;border-top-left-radius:3px;padding:12px 14px;display:flex;gap:5px;box-shadow:0 1px 0 #45251f1f}
.dots i{width:7px;height:7px;border-radius:50%;background:#783724;opacity:.35;animation:dot 1.2s infinite}
.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
@keyframes dot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.bar{display:flex;align-items:flex-end;gap:8px;padding:8px 8px calc(8px + env(safe-area-inset-bottom));background:#f5f0e6;border-top:1px solid #45251f26;flex:none}
.field{flex:1;min-width:0;display:flex;align-items:flex-end;background:#fffaf0;border:1px solid #45251f40;border-radius:24px;padding:0 6px 0 4px;min-height:48px}
.field:focus-within{border-color:#9a4b2f}
textarea{flex:1;min-width:0;border:0;outline:0;background:none;resize:none;font:inherit;color:#22344f;padding:12px 8px 11px;height:47px;max-height:132px;line-height:1.45}
.lg{all:unset;cursor:pointer;flex:none;width:38px;height:36px;margin:0 0 5px 2px;display:grid;place-items:center;border-radius:18px;background:#e2e8cd;font-weight:700;font-size:.8rem}
.hear{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:12px 10px;color:#783724;font-size:.92rem}
.hear i{width:10px;height:10px;border-radius:50%;background:#b4432c;flex:none;animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.25}}
.round{all:unset;cursor:pointer;flex:none;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:#9a4b2f;color:#fffaf0}
.round svg{width:24px;height:24px}
.round[disabled]{opacity:.5;cursor:default}
.round.on{background:#22344f}
#ph-head,#ph-pupils,#ph-brow-right{transition:transform .25s;transform-box:fill-box;transform-origin:50% 80%}
@media (max-width:520px){
 .fab{width:62px;height:62px}.tip:not(.show){display:none}
 .open.wrap{right:0;bottom:0;left:0;top:0}
 .panel{width:100vw;height:var(--vh,100dvh);border:0;border-radius:0}
 .face{width:56px;height:56px}
}
@media (prefers-reduced-motion:reduce){#ph-head,#ph-pupils,#ph-brow-right{transition:none}.dots i,.hear i{animation:none}}
`;
const I={
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3 10l12 2-12 2z"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>'
};

const host=document.createElement('div');host.id='philia-corner';
const root=host.attachShadow({mode:'open'});
root.innerHTML='<style>'+CSS+'</style><div class="wrap"><button class="fab" type="button" aria-haspopup="dialog" aria-label="'+t.ask+'"><span class="fig">'+SVG+'</span><span class="tip">'+t.ask+'</span></button><button class="say" type="button" hidden></button>'+
 '<div class="panel" role="dialog" aria-label="Philia"><div class="head"><div class="face"></div><div class="who"><b>Philia</b><i class="st">'+t.st+'</i></div>'+
 '<button class="ib mb" type="button" aria-label="'+t.menu+'" aria-expanded="false">'+I.dots+'</button><button class="ib x" type="button" aria-label="'+t.close+'">'+I.x+'</button></div>'+
 '<div class="menu" hidden><label><input type="checkbox" class="aloud"> '+t.aloud+'</label><label><input type="checkbox" class="rem"> '+t.rem+'</label>'+
 '<p><b>'+t.about+'.</b> '+t.aboutT+(OWN.about?' '+OWN.about:'')+'</p><span class="love">Keep working on love.</span><button class="forget" type="button">'+t.forget+'</button><button class="hide" type="button">'+t.hide+'</button></div>'+
 '<div class="log" aria-live="polite"></div>'+
 '<form class="bar"><button class="ib cancel" type="button" aria-label="'+t.cancel+'" hidden>'+I.x+'</button>'+
 '<div class="field"><button class="lg" type="button" hidden></button><textarea rows="1" maxlength="1500" placeholder="'+t.ph+'" aria-label="'+t.ph+'"></textarea><div class="hear" hidden><i></i><span>'+t.hearing+'</span></div></div>'+
 '<button class="round" type="submit" aria-label="'+t.send+'">'+I.send+'</button></form></div></div>';
const $=s=>root.querySelector(s);
const wrap=$('.wrap'),fab=$('.fab'),fig=$('.fig'),faceBox=$('.face'),log=$('.log'),form=$('form'),ta=$('textarea'),btn=$('.round'),aloud=$('.aloud'),rem=$('.rem'),
 lgB=$('.lg'),st=$('.st'),menu=$('.menu'),menuB=$('.mb'),hear=$('.hear'),cancelB=$('.cancel');
const LANGS=['de-DE','en-GB','nl-NL','zh-CN'],LNAME={'de-DE':'DE','en-GB':'EN','nl-NL':'NL','zh-CN':'中'},vlang={value:'en-GB'};
const chip=()=>{lgB.textContent=LNAME[vlang.value]||'EN';lgB.setAttribute('aria-label',t.vl+': '+lgB.textContent);lgB.title=t.vl};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const status=k=>{st.textContent=k?t[k]:t.st};

/* ---- her face: six mouths driven by the letters of the line, a blink, two poses ---- */
const face=(()=>{
 const M=['rest','mbp','small','ah','ee','oo'];let timer=null,line='',t0=0,rate=66;
 const el=id=>root.getElementById(id);
 const mouth=m=>M.forEach(k=>{const g=el('ph-'+k);if(g)g.setAttribute('display',k===m?'inline':'none')});
 const shape=c=>{c=(c||' ').toLowerCase();if('mbp'.includes(c))return'mbp';if(c==='a'||c==='ä')return'ah';if('eiyé'.includes(c))return'ee';if('ouwöü'.includes(c))return'oo';
  if(' ,.;:!?—-\n，。！？、'.includes(c))return'rest';if(c>'\u2e7f')return['ah','small','ee','oo'][c.charCodeAt(0)%4];return'small'};
 const blink=()=>{if(!document.hidden){el('ph-eyes').setAttribute('display','none');el('ph-eyelids').setAttribute('display','inline');
   setTimeout(()=>{el('ph-eyes').setAttribute('display','inline');el('ph-eyelids').setAttribute('display','none')},140)}
  setTimeout(blink,4000+Math.random()*5000)};
 if(!still)setTimeout(blink,2500);
 const stop=()=>{clearInterval(timer);timer=null;mouth('rest')};
 return{
  start(text,msPerChar){line=text||'';rate=msPerChar||66;t0=performance.now();clearInterval(timer);
   timer=setInterval(()=>{const i=Math.floor((performance.now()-t0)/rate);if(i>=line.length){stop();return}mouth(shape(line[i]))},70)},
  stop,show(c){clearInterval(timer);timer=null;mouth(shape(c))},
  pose(p){el('ph-head').style.transform=p==='listening'?'rotate(-5deg)':'';el('ph-pupils').style.transform=p==='thinking'?'translate(1.5px,-2.5px)':'';el('ph-brow-right').style.transform=p==='thinking'?'translateY(-2.5px)':''}
 }})();

/* ---- the conversation: kept for this visit only, in this tab ---- */
let chat=[];try{chat=JSON.parse(SS('chat')||'[]')}catch(e){}
let busy=false,sinceNote=0,noteT=0;
const save=()=>{const c=chat.slice(-30).map(m=>({role:m.role,content:m.content,ts:m.ts,sel:m.sel}));try{sessionStorage.setItem('philia.chat',JSON.stringify(c))}catch(e){try{sessionStorage.setItem('philia.chat',JSON.stringify(c.map(m=>({role:m.role,content:m.content,ts:m.ts}))))}catch(x){}}};
const hhmm=ts=>{const d=new Date(ts||Date.now());return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const down=()=>{log.scrollTop=log.scrollHeight};
const put=el=>{log.appendChild(el);down();return el};
const bubble=(cls,text,ts)=>{const d=document.createElement('div');d.className='m '+cls;d.textContent=text;
 if(cls!=='s'){const tm=document.createElement('time');tm.textContent=hhmm(ts);d.appendChild(tm)}return put(d)};
const card=k=>{const a=APPS[k];if(!a)return;const d=document.createElement('div');d.className='card';
 const b=document.createElement('b');b.textContent=a[0];const s=document.createElement('span');s.textContent=a[1];
 const l=document.createElement('a');l.href=a[2];l.target='_blank';l.rel='noopener';l.textContent=t.open+' ›';d.append(b,s,l);
 if(a[3]){const sm=document.createElement('small');sm.textContent=t.lock;d.appendChild(sm)}return put(d)};
const pic=(k,src)=>{if(!src&&!PICS[k])return;const d=document.createElement('div');d.className='m pic';const im=document.createElement('img');
 im.src=src||SITE+'philia/pics/'+k+'.jpg';im.alt=src?'Philia: '+k:PICS[k];im.loading='lazy';im.addEventListener('load',down);im.addEventListener('click',()=>d.classList.toggle('big'));d.appendChild(im);return put(d)};
/* Her reply may hold [app:…] and [pic:…]; blank lines separate messages. */
const parse=raw=>{const items=[];let said='';
 for(const para of String(raw).split(/\n\s*\n/)){let txt=para.replace(/\[(app|pic):([a-z]+)\]|\[selfie:\s*([^\]]{3,300})\]/g,(m,k,v,sc)=>{items.push(sc?{later:'selfie',v:sc.trim()}:{later:k,v});return''}).replace(/[ \t]+\n/g,'\n').trim();
  const later=items.filter(x=>x.later);items.length-=later.length;
  if(txt){items.push({k:'text',v:txt});said+=(said?' ':'')+txt}
  later.forEach(x=>items.push({k:x.later,v:x.v}))}
 return{items,said}};
/* A selfie is a new picture made on the server. It is kept with the message for this visit, and never made twice. */
const PIC_API=API.replace(/philia$/,'philia-pic');
async function shrink(url){const im=new Image();im.src=url;await im.decode();const k=Math.min(1,640/Math.max(im.width,im.height));
 const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}
function selfie(scene,msg,n){
 const have=msg&&msg.sel&&msg.sel[n];if(have){pic(scene,have);return}
 if(!msg||msg.old)return;
 const d=document.createElement('div');d.className='m pic';const w=document.createElement('div');w.className='wait';w.textContent=t.photo;d.appendChild(w);put(d);
 call({scene},PIC_API).then(async r=>{if(!r.image)throw new Error('none');const small=await shrink(r.image);
   const im=document.createElement('img');im.src=small;im.alt='Philia: '+scene;im.addEventListener('click',()=>d.classList.toggle('big'));w.replaceWith(im);down();
   (msg.sel=msg.sel||[])[n]=small;save()})
  .catch(()=>{d.className='m s';d.textContent=t.noPhoto})}
const show=(items,ts,msg)=>{let n=0;items.forEach(it=>it.k==='text'?bubble('p',it.v,ts):it.k==='app'?card(it.v):it.k==='selfie'?selfie(it.v,msg,n++):pic(it.v))};
const chips=()=>{if(chat.length)return;const d=document.createElement('div');d.className='chips';CHIPS.forEach(q=>{const b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',()=>send(q));d.appendChild(b)});put(d)};
const paint=()=>{log.textContent='';bubble('p',peekLine||HELLO);chips();chat.forEach(m=>{if(m.role==='user')bubble('u',m.content,m.ts);else{m.old=1;show(parse(m.content).items,m.ts,m)}})};

/* ---- languages and voices ---- */
const count=(s,re)=>(s.match(re)||[]).length;
const speechLang=s=>{if(/[\u4e00-\u9fff]/.test(s))return'zh-CN';
 const de=count(s,/\b(und|nicht|ich|ist|das|der|die|eine?|mit|auch|für|du|dir|dich)\b/gi)+count(s,/[äöüß]/g),
  nl=count(s,/\b(het|een|niet|ik|maar|ook|van|voor|je|jij|dat|deze)\b/gi),en=count(s,/\b(the|and|is|you|of|to|it|that|with|for|are)\b/gi);
 const top=Math.max(de,nl,en);if(!top)return vlang.value;return top===de&&de>en?'de-DE':top===nl&&nl>en?'nl-NL':top===en&&en>de&&en>nl?'en-GB':vlang.value};
const pickVoice=l=>{let v=[];try{v=speechSynthesis.getVoices()}catch(e){}const p=l.slice(0,2);
 v=v.filter(x=>x.lang&&x.lang.replace('_','-').toLowerCase().startsWith(p));
 return v.find(x=>/natural|online|google|premium|enhanced/i.test(x.name))||v.find(x=>x.lang.replace('_','-')===l)||v[0]||null};
try{speechSynthesis.getVoices()}catch(e){}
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
function browserSay(text){if(!('speechSynthesis'in window)||!text){status('');return}
 const u=new SpeechSynthesisUtterance(text);u.lang=speechLang(text);const vo=pickVoice(u.lang);if(vo)u.voice=vo;
 u.onstart=()=>face.start(text,62);u.onend=u.onerror=()=>{face.stop();status('')};
 try{speechSynthesis.cancel()}catch(e){}speechSynthesis.speak(u)}
async function sayAloud(text){
 const tok=++playTok,parts=pieces(text),l=speechLang(text).slice(0,2),get=p=>call({text:p,lang:l},VOICE_API);let i=0;status('speaking');
 try{let next=get(parts[0]);
  for(;i<parts.length;i++){const d=await next;if(tok!==playTok)return;
   next=i+1<parts.length?get(parts[i+1]):null;if(next)next.catch(()=>{});
   await play(d,tok);if(tok!==playTok)return}
  face.stop();status('')
 }catch(e){if(tok===playTok){face.stop();browserSay(parts.slice(i).join(' '))}}}

let peekLine=(()=>{try{return sessionStorage.getItem('philia.peekLine')||''}catch(e){return ''}})();
async function call(body,url){
 const r=await fetch(url||API,{method:'POST',keepalive:body.mode==='note',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw Object.assign(new Error('http'),{status:r.status});return r.json()}
const where=()=>({title:(document.title||'').slice(0,120),path:(location.pathname||'/').slice(0,120),time:new Date().toString().slice(0,21)});

/* The server cuts every message at 1500 characters. So the page's note travels in pieces, as messages of its own, and the question always arrives whole. */
const seen=()=>{try{let n=OWN.now?String(OWN.now()).slice(0,6500):'';const a=[];while(n){let e=n.length;if(e>1400){e=n.lastIndexOf('. ',1400)+1;if(e<700)e=1400}a.push({role:'user',content:'['+n.slice(0,e).trim()+']'});n=n.slice(e).trim()}return a}catch(e){return []}};
async function send(text){
 if(busy||!text)return;busy=true;sync();stopVoice();face.stop();menu.hidden=true;
 const ch=log.querySelector('.chips');if(ch)ch.remove();
 const mine={role:'user',content:text,ts:Date.now()};chat.push(mine);save();bubble('u',text,mine.ts);
 const dots=document.createElement('div');dots.className='dots';dots.innerHTML='<i></i><i></i><i></i>';put(dots);status('typing');face.pose('thinking');
 try{
  const d=await call({messages:chat.flatMap((m,i)=>[...(i===chat.length-1?seen():[]),{role:m.role,content:(i===0&&peekLine?'[A moment ago you said in your speech bubble: '+peekLine+']\n':'')+m.content}]),note:rem.checked?(LS('note')||''):'',page:where()});
  dots.remove();face.pose('');
  const raw=String(d.reply||'').replace(/\*\*(.+?)\*\*/g,'$1').replace(/^#+\s*/gm,'');
  const ts=Date.now(),msg={role:'assistant',content:raw,ts};chat.push(msg);save();sinceNote++;clearTimeout(noteT);noteT=setTimeout(remember,12000);
  const p=parse(raw);const first=log.children.length;show(p.items,ts,msg);
  const top=log.children[first];if(top)log.scrollTop=Math.max(0,top.offsetTop-log.offsetTop-8);
  const dl=speechLang(p.said);if(dl!==vlang.value){vlang.value=dl;LS('vlang',dl);chip()}
  if(aloud.checked&&p.said)sayAloud(p.said);else{status('');if(!still&&p.said)face.start(p.said,Math.max(25,Math.min(55,3500/p.said.length)))}
 }catch(e){dots.remove();face.pose('');status('');chat.pop();save();bubble('s',e.status===429?t.fast:t.err)}
 busy=false;sync()}

async function remember(){
 if(!rem.checked||sinceNote<1||busy)return;const n=sinceNote;sinceNote=0;
 /* A phone is often shared. If the guest corrected a name, the note must follow the person talking now, not the first one who used the device. */
 const fix={role:'user',content:'[For your note only: the note is about the person who talked in this conversation. If they corrected their name, or said that someone else used this device before, write the corrected name and drop the earlier one.]'};
 try{const d=await call({mode:'note',messages:[...chat.map(m=>({role:m.role,content:m.content})),fix],note:LS('note')||''});if(d.note)LS('note',d.note)}catch(e){sinceNote=n}}

/* ---- one round button: microphone when the field is empty, send when there is text, a square while listening ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,heard='',interim='',drop=false;
function sync(){const has=!!ta.value.trim();
 if(rec){btn.innerHTML=I.stop;btn.className='round on';btn.setAttribute('aria-label',t.micStop)}
 else if(!has&&SR){btn.innerHTML=I.mic;btn.className='round';btn.setAttribute('aria-label',t.mic)}
 else{btn.innerHTML=I.send;btn.className='round';btn.setAttribute('aria-label',t.send)}
 btn.disabled=busy&&!rec;ta.hidden=!!rec;hear.hidden=!rec;cancelB.hidden=!rec;lgB.hidden=!SR}
function listen(){
 if(busy)return;stopVoice();face.stop();heard='';interim='';drop=false;
 rec=new SR();rec.lang=vlang.value;rec.continuous=true;rec.interimResults=true;
 rec.onresult=e=>{interim='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)heard+=r[0].transcript+' ';else interim+=r[0].transcript}};
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')bubble('s',t.noMic)};
 rec.onend=()=>{rec=null;face.pose('');status('');const v=drop?'':(heard+interim).replace(/\s+/g,' ').trim();sync();if(v)send(v)};
 try{rec.start();face.pose('listening');status('listening')}catch(e){rec=null}sync()}
form.addEventListener('submit',e=>{e.preventDefault();
 if(rec){try{rec.stop()}catch(x){}return}
 const v=ta.value.trim();if(!v){if(SR)listen();return}
 ta.value='';grow();send(v)});
cancelB.addEventListener('click',()=>{drop=true;if(rec){try{rec.abort()}catch(e){}}});
const grow=()=>{ta.style.height='47px';ta.style.height=Math.min(132,ta.scrollHeight)+'px';sync()};
ta.addEventListener('input',()=>{grow();face.pose(ta.value?'listening':'')});
ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(min-width:521px)').matches){e.preventDefault();form.requestSubmit()}});
const nav=(navigator.language||'en').slice(0,2).toLowerCase();
vlang.value=LS('vlang')||({de:'de-DE',zh:'zh-CN',nl:'nl-NL'}[lang]||{de:'de-DE',zh:'zh-CN',nl:'nl-NL'}[nav]||'en-GB');
if(!LANGS.includes(vlang.value))vlang.value='en-GB';chip();
lgB.addEventListener('click',()=>{vlang.value=LANGS[(LANGS.indexOf(vlang.value)+1)%LANGS.length];LS('vlang',vlang.value);chip()});

/* ---- while she waits: a glance at what the guest taps, one wave ever, a short label when a guest seems stuck.
   She never opens by herself, and gestures at most twice in a visit. Her one spoken line is the peek further down. ---- */
const tip=$('.tip'),isClosed=()=>!wrap.classList.contains('open');
let used=chat.length>0,nudges=+(SS('nudges')||0),lastNudge=0,gt=0,idleT=0;
function glance(x,y){if(still||!isClosed())return;const r=fab.getBoundingClientRect(),dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2),d=Math.hypot(dx,dy)||1;
 const pu=root.getElementById('ph-pupils'),hd=root.getElementById('ph-head');pu.style.transform='translate('+(dx/d*2.2).toFixed(1)+'px,'+(dy/d*1.8).toFixed(1)+'px)';
 /* The eyes alone are too small to read at this size, so her head turns a little as well. */
 hd.style.transform='translate('+(dx/d*4).toFixed(1)+'px,'+(dy/d*2.5).toFixed(1)+'px) rotate('+(dx/d*6).toFixed(1)+'deg)';
 clearTimeout(gt);gt=setTimeout(()=>{pu.style.transform='';hd.style.transform=''},1000)}
function wave(){if(sig.aborted||still||!isClosed()||document.hidden)return false;const h=root.getElementById('ph-hand');h.setAttribute('display','inline');h.classList.add('wave');
 setTimeout(()=>{h.classList.remove('wave');h.setAttribute('display','none')},2200);return true}
function nudge(){if(sig.aborted||!isClosed()||used||document.hidden||SS('quiet')||nudges>=2||Date.now()-lastNudge<45000)return;
 const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='password')return;
 nudges++;SS('nudges',String(nudges));lastNudge=Date.now();tip.classList.add('show');if(!still)face.pose('listening');
 setTimeout(()=>{tip.classList.remove('show');if(isClosed())face.pose('')},3200)}
const activity=()=>{clearTimeout(idleT);idleT=setTimeout(nudge,place?40000:25000)};
document.addEventListener('pointerdown',e=>{if(e.composedPath().includes(host))return;glance(e.clientX,e.clientY);activity()},{passive:true,capture:true,signal:sig});
document.addEventListener('keydown',activity,{passive:true,capture:true,signal:sig});
let sy=scrollY,sdir=0,turns=[];
addEventListener('scroll',()=>{activity();const d=Math.sign(scrollY-sy);if(d&&Math.abs(scrollY-sy)>40){if(sdir&&d!==sdir){const n=Date.now();turns=turns.filter(x=>n-x<20000);turns.push(n);if(turns.length>=4){turns=[];nudge()}}sdir=d;sy=scrollY}},{passive:true,signal:sig});
document.addEventListener('focusin',e=>{const el=e.target;if(el&&el.matches&&el.matches('input[type=password]'))setTimeout(nudge,1500)},{signal:sig});
setTimeout(()=>{if(!used&&!LS('waved')&&wave())LS('waved','1')},10000);
activity();
/* ---- her peek. Her own rule (21 Dec 2026): at most one small speech bubble in a visit, most visits none, gone with one tap.
   The page notices the moment without asking her anything: a guest who has stayed more than a minute and moved around.
   Only then is she asked once whether she wants to say a line. She may say no. A guest who taps the bubble away is left alone for the visit. ---- */
const sayB=$('.say'),t0=Date.now();let moves=0,sayT=0;
const typing=()=>{const a=document.activeElement;return !!(a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable))};
function hush(){clearTimeout(sayT);sayB.classList.remove('show');setTimeout(()=>{sayB.hidden=true},600);if(isClosed())face.pose('')}
async function peek(){if(sig.aborted||!isClosed()||used||document.hidden||typing()||SS('peeked')||SS('quiet'))return;
 SS('peeked','1');let line='';
 try{const d=await call({page:where(),lang,secs:Math.round((Date.now()-t0)/1000)},API+'-peek');line=String(d.peek||'').trim().slice(0,110)}catch(e){}
 if(!line||sig.aborted||!isClosed()||used||document.hidden||typing())return;
 peekLine=line;try{sessionStorage.setItem('philia.peekLine',line)}catch(e){}
 nudges=2;SS('nudges','2');tip.classList.remove('show');sayB.textContent=line;sayB.hidden=false;requestAnimationFrame(()=>sayB.classList.add('show'));
 if(!still)face.pose('listening');sayT=setTimeout(hush,9000)}
sayB.addEventListener('click',()=>{SS('quiet','1');hush()});
const moved=()=>{moves++};
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))moved()},{passive:true,capture:true,signal:sig});
addEventListener('scroll',moved,{passive:true,signal:sig});
const peekI=setInterval(()=>{if(SS('peeked')||SS('quiet')||used){clearInterval(peekI);return}
 if(Date.now()-t0>(place?110000:75000)&&moves>=4)peek()},5000);
sig.addEventListener('abort',()=>clearInterval(peekI));

/* ---- opening, closing, options ---- */
function open(){used=true;tip.classList.remove('show');clearTimeout(sayT);sayB.classList.remove('show');sayB.hidden=true;wrap.classList.add('open');faceBox.appendChild(fig.firstElementChild);paint();sync();fab.setAttribute('aria-expanded','true');
 if(matchMedia('(min-width:521px)').matches)ta.focus()}
function close(){if(rec){drop=true;try{rec.abort()}catch(e){}}stopVoice();face.stop();face.pose('');status('');menu.hidden=true;
 fig.appendChild(faceBox.firstElementChild);wrap.classList.remove('open');fab.setAttribute('aria-expanded','false');fab.focus();remember()}
fab.addEventListener('click',open);
window.philiaOpen=()=>{if(!wrap.classList.contains('open'))open()};
$('.x').addEventListener('click',close);
menuB.addEventListener('click',()=>{menu.hidden=!menu.hidden;menuB.setAttribute('aria-expanded',String(!menu.hidden))});
log.addEventListener('click',()=>{menu.hidden=true});
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap.classList.contains('open')){if(!menu.hidden)menu.hidden=true;else close()}});
aloud.checked=LS('aloud')==='1';aloud.addEventListener('change',()=>{LS('aloud',aloud.checked?'1':null);if(!aloud.checked){stopVoice();face.stop();status('')}});
rem.checked=LS('rem')==='1';rem.addEventListener('change',()=>{LS('rem',rem.checked?'1':null);if(!rem.checked)LS('note',null)});
$('.forget').addEventListener('click',()=>{menu.hidden=true;clearTimeout(noteT);sinceNote=0;LS('note',null);chat.length=0;save();peekLine='';try{sessionStorage.removeItem('philia.peekLine')}catch(e){}paint();bubble('s',t.forgot)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember()},{signal:sig});
$('.hide').addEventListener('click',()=>{menu.hidden=true;LS('hidden','1');bubble('s',t.hidden);setTimeout(()=>{stopVoice();host.remove()},3500)});
addEventListener('pagehide',()=>{stopVoice()},{signal:sig});
const vv=window.visualViewport;if(vv){const fit=()=>{wrap.style.setProperty('--vh',vv.height+'px');if(wrap.classList.contains('open'))down()};vv.addEventListener('resize',fit,{signal:sig});fit()}
if(OFF)wrap.style.setProperty('--off',OFF+'px');
(document.body||document.documentElement).appendChild(host);
/* When the guest switches the page's language while she is closed, she starts again in the new one. */
const mo=new MutationObserver(()=>{if(pageLang()!==lang&&isClosed()){mo.disconnect();ac.abort();clearTimeout(idleT);host.remove();boot()}});
mo.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
