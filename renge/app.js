'use strict';
{
const $=s=>document.querySelector(s),KEY='renge-haus-v1',DK=['E','O','A','C','S'];
let S={l:'',room:'mbti',ctx:'alltag',runs:{},enn:{},arch:[],shadow:'',step:'start',i:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
{let l='';try{l=localStorage.getItem('lang')}catch(e){}l=l||(navigator.language||'en').slice(0,2);S.l=['zh','de','en'].includes(l)?l:'en';delete S.ls}
LANGS=[S.l];let demo=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const D=()=>demo||S;

/* ---------- house ---------- */
/* picture label in the shown language; | starts a smaller second line */
const lab=(x,y,z,d,e,s=S.l==='zh'?[24,18]:[21,17])=>{const v=one([z,d,e]).split('|');return v.map((w,i)=>`<text x="${x}" y="${y+(i?s[1]*1.3:0)-(v.length-1)*s[1]*.5}" font-size="${s[i?1:0]}" text-anchor="middle">${w}</text>`).join('')};
const house=()=>{
 const g=(id,x)=>`<g role="button" tabindex="0" data-room="${id}" aria-pressed="${S.room===id}" aria-label="${one(ROOMS[id].n)}">${x}</g>`;
 const K='stroke="#16130c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
 return `<svg viewBox="0 0 720 640" role="group" aria-label="人格的房子">
 <circle cx="636" cy="84" r="46" fill="#fff"/>
 <rect x="0" y="430" width="720" height="210" fill="#a3541a"/><path d="M0 430H720V446H0Z" fill="#3f7d3a"/>
 ${g('dach',`<path class="w" fill="#0e5a5c" ${K} d="M70 178Q112 190 150 160L345 34L540 160Q578 190 620 178Q600 208 560 206H130Q90 208 70 178Z"/><g fill="#fff">${lab(345,142,'屋顶|自性化','Dach|Individuation','Roof|individuation')}</g><circle cx="345" cy="80" r="15" fill="#ffd02e" ${K}/>`)}
 ${g('mbti',`<rect class="w" x="130" y="206" width="215" height="112" fill="#fff" ${K}/><path d="M146 306v-30h60v30M150 276v-22h9v22M161 276v-28h9v28M172 276v-20h9v20" fill="#ffd02e" stroke="#16130c" stroke-width="3"/>${lab(268,258,'MBTI|我怎么想','MBTI|wie ich denke','MBTI|how I think')}`)}
 ${g('neun',`<rect class="w" x="345" y="206" width="215" height="112" fill="#fff" ${K}/><path d="M476 306v-26q0-8 8-8h50q10 0 10 10v24M476 296h68" fill="#ffd02e" stroke="#16130c" stroke-width="3"/>${lab(430,252,'九型人格|为什么','Enneagramm|warum','Enneagram|why')}`)}
 ${g('fuenf',`<rect class="w" x="130" y="318" width="310" height="114" fill="#fff" ${K}/><path d="M150 422v-26q0-10 10-10h8v-14q0-8 8-8h54q8 0 8 8v14h8q10 0 10 10v26Z" fill="#ffd02e" stroke="#16130c" stroke-width="3"/>${lab(342,374,'大五人格|我怎么做','Big Five|was ich tue','Big Five|what I do')}`)}
 ${g('tuer',`<rect x="440" y="318" width="120" height="114" fill="#fff" ${K}/><path class="w" d="M456 430v-84q44-26 88 0v84Z" fill="#d9a441" ${K}/>${lab(500,390,'面具','Persona','Persona',S.l==='zh'?[24,0]:[18,0])}`)}
 ${g('keller',`<rect class="w" x="130" y="448" width="430" height="168" fill="#2c2146" ${K}/><g fill="#fff">${lab(310,520,'地下室|原型与阴影','Keller|Archetypen, Schatten','Cellar|archetypes, shadow')}</g><path d="M446 604q-6-44 22-52l6-26 14 12q20-2 28 14l18 4-4 14-20 4q2 22-2 30Z" fill="#0c0815"/><circle cx="502" cy="550" r="4" fill="#ffd02e"/><path d="M180 604v-34h12v34Z" fill="#fff"/><path d="M186 566q-9-10 0-22q9 12 0 22Z" fill="#ffd02e"/>`)}
 ${g('hof',`<rect class="w" x="584" y="262" width="126" height="92" rx="12" fill="#fff" ${K}/>${lab(647,312,'院子|关系','Hof|Beziehung','Yard|relations')}<g ${K} fill="#16130c"><circle cx="622" cy="384" r="8"/><path d="M622 396v30"/><circle cx="672" cy="384" r="8"/><path d="M672 396v30M622 406l25 8 25-8" fill="none"/></g>`)}
 <g stroke="#3f7d3a" stroke-width="7" fill="none"><path d="M66 430V300M66 380q-26-4-30-24M66 360q24-2 30-20"/></g>
 <g fill="#fff" stroke="#16130c" stroke-width="3">${[...Array(10)].map((_,i)=>`<ellipse cx="66" cy="264" rx="9" ry="18" transform="rotate(${i*36} 66 290)"/>`).join('')}<circle cx="66" cy="290" r="17" fill="#6b3a12"/></g></svg>`};
const panel=()=>{const r=ROOMS[S.room];return `<p class="q">${T(r.q)}</p><h3>${T(r.n)}</h3>${r.p.map(p=>`<p>${T(p)}</p>`).join('')}${S.room==='dach'?`<p><a href="#reife">${t('很会变，就是成熟吗？','Ist Wandelbarkeit schon Reife?')}</a></p>`:''}`};
const vHaus=()=>`<div class="hero"><div class="in" style="padding:clamp(20px,3vw,44px) max(4vw,16px)">${house()}<div class="top"><h1>${t('人格的房子','Das Haus der Persönlichkeit')}</h1><p>${t('MBTI、九型人格、荣格的原型：它们不是同一个东西，它们是同一栋房子里的不同房间。点一点看看。','MBTI, Enneagramm, Jungs Archetypen: Sie sind nicht dasselbe, sondern verschiedene Räume im selben Haus. Tipp einen an.')}</p></div><div class="panel" aria-live="polite" id="panel">${panel()}</div></div></div>
<section><div class="in two"><div><h2>${t('一句话说清楚','In einem Satz')}</h2><p>${t('大五说你怎么做，MBTI说你怎么想，九型说你为什么，原型说你心里有谁。','Die Big Five sagen, was du tust. MBTI sagt, wie du denkst. Das Enneagramm sagt, warum. Die Archetypen sagen, wer in dir wohnt.')}</p><p><a class="lk" href="#verbunden"><button tabindex="-1">${t('看地图','Die Karte ansehen')}</button></a></p></div><div><p>${t('房子是一个比喻，是为了好懂。真正的理论没有这么整齐。','Das Haus ist ein Bild zum Verstehen. So ordentlich sind die echten Theorien nicht.')}</p><p><a class="lk" href="#test"><button class="go" tabindex="-1">${t('看看我自己的房子','Mein eigenes Haus ansehen')}</button></a></p></div></div></section>`;

/* ---------- background ---------- */
const vWoher=()=>`<section><div class="in"><h2>${t('不是都从荣格来的','Nicht alles kommt von Jung')}</h2><p>${t('MBTI和原型都从荣格来，可是它们是他的两个不同的想法。九型人格有自己的来源。大五来自词典和统计。中国更早就有自己的说法。','MBTI und Archetypen kommen beide von Jung, sind aber zwei verschiedene Ideen von ihm. Das Enneagramm hat einen eigenen Ursprung. Die Big Five kommen aus Wörterbuch und Statistik. Und China dachte schon viel früher darüber nach.')}</p><ol class="tl">${TIME.map(([y,s,n,x])=>`<li><b>${T(y)}</b><div><span class="tag i" style="background:${STREAM[s][2]}">${T(STREAM[s])}</span><h3>${T(n)}</h3><p>${T(x)}</p></div></li>`).join('')}</ol></div></section>`;

/* ---------- map ---------- */
const map=()=>{
 const K='stroke="#16130c" stroke-width="4"',B=S.l==='zh'?[28,22]:[25,20];
 const g=(id,x)=>`<g role="button" tabindex="0" data-room="${id}" aria-pressed="${S.room===id}" aria-label="${one(ROOMS[id].n)}">${x}</g>`;
 const el=(x,y,rx,ry,f='#fff')=>`<ellipse class="w" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${K}/>`;
 const ax=(z,d,e)=>[...new Set([['zh',z],['de',d],['en',e]].filter(q=>LANGS.includes(q[0])).map(q=>q[1]))].join(' · ');
 return `<svg viewBox="0 0 600 800" role="group" aria-label="${one(['地图','Karte','Map'])}">
 <rect width="600" height="400" fill="#ffd02e"/><rect y="400" width="600" height="400" fill="#2c2146"/>
 <rect x="10" y="62" width="580" height="676" rx="110" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>
 <text x="300" y="38" text-anchor="middle" font-size="25">↑ ${ax('意识','bewusst','conscious')}</text><text x="300" y="776" text-anchor="middle" font-size="25" fill="#fff">↓ ${ax('无意识','unbewusst','unconscious')}</text>
 <path d="M16 400H584" stroke="#16130c" stroke-width="4"/>
 <text x="22" y="388" font-size="23">← ${ax('做','Tun','doing')}</text><text x="578" y="388" text-anchor="end" font-size="23">${ax('想','Denken','thinking')} →</text>
 <path d="M300 556V474M284 492L300 472L316 492" fill="none" stroke="#ffd02e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
 ${g('tuer',el(190,142,142,62)+lab(190,150,'面具|给别人看','Persona|was ich zeige','Persona|what I show',B))}
 ${g('fuenf',el(160,286,138,62)+lab(160,294,'大五|怎么做','Big Five|was ich tue','Big Five|what I do',B))}
 ${g('mbti',el(446,228,134,66)+lab(446,238,'MBTI|怎么想','MBTI|wie ich denke','MBTI|how I think',B))}
 ${g('dach',`<circle class="w" cx="300" cy="400" r="62" fill="#ffd02e" ${K}/>`+lab(300,410,'自性','das|Selbst','the|Self',S.l==='zh'?B:[20,25]))}
 ${g('hof',el(150,492,130,58)+lab(150,498,'关系|跟别人','Bindung|mit anderen','Bonds|with others',B))}
 ${g('neun',el(450,492,130,58)+lab(450,498,'九型|为什么','Enneagramm|warum','Enneagram|why',B))}
 ${g('keller',`<g class="inv">${el(300,640,250,78,'#0c0815').replace('#16130c','#fff')}${lab(300,650,'原型与阴影|心里有谁','Archetypen, Schatten|wer in mir wohnt','Archetypes, shadow|who lives in me',B)}</g>`)}
 </svg>`};
/* ---------- connections ---------- */
const arrow=(k,s)=>{const d=DIM[k].b;return [d[0]+(s>0?'高':'低'),d[1]+(s>0?' hoch':' niedrig'),en(d)+(s>0?' high':' low')]};
const LN={E:['外向 E','E'],I:['内向 I','I'],N:['直觉 N','N'],S:['实感 S','S'],F:['情感 F','F'],T:['思考 T','T'],J:['计划 J','J'],P:['随性 P','P']};
const vVerb=()=>`<section><div class="in"><h2>${t('一张地图，看到全部','Die Landkarte: alles auf einen Blick')}</h2><p>${t('越往上，你越清楚；越往下，你越不知道。左边的东西别人看得见，右边的只有你自己知道。点一点看看。','Je höher, desto bewusster ist es dir. Je tiefer, desto weniger. Was links liegt, sehen auch andere. Was rechts liegt, kennst nur du. Tipp einen Ort an.')}</p>
<div class="map">${map()}<div><div class="panel" aria-live="polite" id="panel">${panel()}</div><p>${t('荣格说，自性是中心，也是整个圆。所以成长的路是往上走的：把下面的东西带到光里，然后从中心选择怎么用它。','Jung nannte das Selbst die Mitte und zugleich den ganzen Kreis. Der Weg der Individuation führt deshalb nach oben: etwas von unten ans Licht holen und aus der Mitte heraus wählen, was man damit macht.')}</p><p class="note">${t('每个东西放在哪里，是一种理解，不是测量。','Wo etwas liegt, ist eine Deutung, keine Messung.')}</p></div></div></div></section>
<section style="background:var(--soft)" class="onsoft"><div class="in"><h2>${t('MBTI和大五：差不多是同一把尺子','MBTI und Big Five: fast dieselben Skalen')}</h2><p>${t('MBTI的四个字母，跟大五里的四个方面很像。可是MBTI少了一个：情绪稳定性。所以两个INTP可以很不一样，一个很平静，一个常常担心。','Die vier MBTI-Buchstaben ähneln vier der Big Five. Eine Dimension fehlt im MBTI: die emotionale Stabilität. Deshalb können zwei INTP sehr verschieden sein, der eine gelassen, der andere oft besorgt.')}</p>
<div class="pairs">${DK.map(k=>{const d=DIM[k];return `<div class="${d.m?'':'no'}"><span class="b">${d.m?`${d.m[0]} / ${d.m[1]}`:t('MBTI里没有','fehlt im MBTI')}</span><i></i><span class="b">${T(d.b)}</span></div>`}).join('')}</div>
<h2>${t('九型跟另外两个怎么连？','Wie hängt das Enneagramm damit zusammen?')}</h2><p>${t('这不是猜的：研究者比较了九个大五研究和七个荣格类型研究。数字表示有几个研究看到了这个关系。最后一列的原型是一种理解，没有研究证明。','Das ist nicht geraten: Neun Studien zu den Big Five und sieben zu Jungs Typen wurden verglichen. Die Zahl zeigt, in wie vielen Studien der Zusammenhang auftrat. Die Archetypen in der letzten Spalte sind eine Deutung ohne Studien.')}</p>
<table class="stack"><thead><tr><th>${t('九型','Enneagramm')}</th><th>${t('大五','Big Five')}</th><th>MBTI</th><th>${t('像哪个原型','Verwandter Archetyp')}</th></tr></thead><tbody>${Object.entries(NINE).map(([k,v])=>`<tr><td><h3 class="num"><span>${k}</span><span>${T(v.n)}</span></h3></td><td>${v.b.map(([d,s,n])=>`<span class="chip i ${s<0?'neg':''}">${T(arrow(d,s))} ${n}/9</span>`).join('')}</td><td>${v.m.map(([l,n])=>`<span class="chip i">${LANGS[0]==='zh'?LN[l][0]:l} ${n}/7</span>`).join('')||t('没有固定的关系','kein klares Muster')}</td><td>${v.a.map(a=>`<span class="chip i">${T(ARCH[a].n)}</span>`).join('')}</td></tr>`).join('')}</tbody></table></div></section>`;

/* ---------- maturity ---------- */
const vReife=()=>`<section><div class="in"><h2>${t('很会变，就是成熟吗？','Ist Wandelbarkeit schon Reife?')}</h2><p>${t('有一个很美的想法：认识自己，能活出很多不同的原型，就是成熟。这个想法对了一半。还要看另一件事：你变的时候，有没有一个不变的中心？','Ein schöner Gedanke: Reif ist, wer sich selbst kennt und viele Archetypen leben kann. Das ist zur Hälfte richtig. Es kommt noch auf etwas anderes an: Gibt es eine Mitte, die bleibt, während du dich veränderst?')}</p>
<div class="grid4">${GRID.map(([k,n,x],i)=>`<div class="${i===3?'best':''}"><span class="k">${T(k)}</span><h3>${T(n)}</h3><p>${T(x)}</p></div>`).join('')}</div>
<p class="note">${t('这张图是一种理解，不是研究结果。','Dieses Bild ist eine Deutung, kein Forschungsergebnis.')}</p></div></section>
<section style="background:var(--soft)"><div class="in"><h2>${t('为什么“会变”还不够','Warum Wandelbarkeit allein nicht reicht')}</h2><div class="sys four">${CONTRA.map(([n,x])=>`<div><h3>${T(n)}</h3><p>${T(x)}</p></div>`).join('')}</div>
<h2 style="margin-top:44px">${t('可是，不会变也不行','Aber ohne Wandel geht es auch nicht')}</h2><p>${t('研究发现，心理上灵活的人常常更健康。不过研究者说的“灵活”，包括按照自己看重的价值去做事。一千八百年前，刘劭也说，最高的人是平衡的人：正因为他平淡，所以能“变化应节”。','Die Forschung zeigt: Psychisch flexible Menschen sind oft gesünder. Mit „flexibel“ ist dort aber auch gemeint, nach den eigenen Werten zu handeln. Schon vor 1800 Jahren stellte Liú Shào den ausgeglichenen Menschen an die Spitze: Gerade weil er schlicht ist, kann er sich dem Moment anpassen.')}</p></div></section>
<section style="background:var(--cell);color:#fff"><div class="in dark"><h2>${t('认识自己：又是选择，又是存在','Erkenne dich selbst: wählen und sein zugleich')}</h2><p class="lead">${t('在不同的地方，你可以是不同的样子，同时还是你自己。你适应，不是为了让人人都喜欢你，而是为了一个更大的自己，也为了一个更大的整体。','An verschiedenen Orten kannst du verschieden sein und zugleich du selbst bleiben. Du passt dich an, nicht um allen zu gefallen, sondern für ein größeres Selbst und für ein größeres Ganzes.')}</p>
<h3 style="margin-top:26px">${t('三个问题，问问自己','Drei Fragen an dich selbst')}</h3><ol class="ask">${ASK.map(x=>`<li>${T(x)}</li>`).join('')}</ol><p>${t('Aletheia里是这样说的：“我是这一切，也是那个做选择的人。”','In Aletheia heißt es: „Ich bin all dies, und der, der wählt.“')}</p></div></section>`;

/* ---------- more ---------- */
const bar=(z,d,v,txt)=>`<div><span class="l i">${t(z,d)}</span><span class="t"><i style="width:${v/.25*100}%"></i></span><b>${txt}</b></div>`;
const vMehr=()=>`<section><div class="in"><h2>${t('哪一个最能说明你的生活？','Welcher Test sagt am meisten über dein Leben?')}</h2><p>${t('一个美国的网上研究问了559个人大约四十件生活中的事，再看哪种测试猜得最准。1是完全猜对，0是完全没用。','Eine US-Onlinestudie fragte 559 Menschen nach rund vierzig Dingen aus ihrem Leben und prüfte, welcher Test sie am besten vorhersagt. 1 wäre perfekt, 0 wäre nutzlos.')}</p>
<div class="bars">${bar('大五','Big Five',.23,'0.23')}${bar('荣格类型，用分数','Jung-Typen als Skala',.15,'0.15')}${bar('荣格类型，用四个字母','Jung-Typen als vier Buchstaben',.11,'0.11')}${bar('星座','Sternzeichen',.002,'≈ 0')}</div>
<p class="note">${t('九型人格在大五和四个字母之间，报告里没有给出准确的数字。就是最好的测试，也只能说明一小部分。你比你的结果大得多。','Das Enneagramm lag zwischen Big Five und den vier Buchstaben, eine genaue Zahl nennt der Bericht nicht. Selbst der beste Test erklärt nur einen kleinen Teil. Du bist viel mehr als dein Ergebnis.')}</p>
<h2 style="margin-top:44px">${t('房子外面还有什么？','Was gibt es sonst noch?')}</h2><div class="sys">${SYS.map(([n,q,x])=>`<div><h3>${T(n)}</h3><p class="q">${T(q)}</p><p>${T(x)}</p></div>`).join('')}</div>
<h2 style="margin-top:44px">${t('有争议的地方','Was umstritten ist')}</h2><div class="two"><div><h3>${t('原型是天生的吗？','Sind Archetypen angeboren?')}</h3><p>${t('荣格觉得是。今天也有荣格派的学者说：基因里放不下“英雄”这么复杂的形象，它更可能是通过文化和故事传下来的。大家还在讨论。','Jung meinte ja. Heute sagen auch Forscher aus der jungianischen Schule: So komplexe Bilder wie „der Held“ passen nicht in die Gene, sie werden eher durch Kultur und Geschichten weitergegeben. Die Debatte läuft.')}</p></div><div><h3>${t('九型的箭头是真的吗？','Stimmen die Pfeile im Enneagramm?')}</h3><p>${t('“压力大的时候，你会变成另外一型”：两个小研究都没有找到证据。但是用来聊自己，它还是一个好问题。','„Unter Stress wirst du zu einem anderen Typ“: Zwei kleine Studien fanden dafür keinen Beleg. Als Frage an sich selbst ist es trotzdem gut.')}</p></div></div>
<h2 style="margin-top:44px">${t('资料','Quellen')}</h2><ul class="src">${SRC.map(([n,u,z,d])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a>${t(z,d)}</li>`).join('')}</ul></div></section>`;
const vWort=()=>`<section><div class="in"><h2>${t('难的词，简单说','Schwere Wörter, leicht erklärt')}</h2><div class="gl">${GLOSS.map(([z,p,d,ez,ed])=>`<div><b>${z}</b><span class="py">${p}</span><span class="de">${['de','en'].filter(l=>LANGS.includes(l)).map(l=>`<span lang="${l}">${l==='de'?d:EN[d]}</span>`).join(' · ')}</span>${t(ez,ed)}</div>`).join('')}</div></div></section>`;

/* ---------- scoring ---------- */
const pct=(run,k)=>{const q=Q.map((x,i)=>[x,i]).filter(([x])=>x[0]===k);return Math.round(q.reduce((a,[x,i])=>a+(x[1]>0?run[i]:4-run[i]),0)/(q.length*4)*100)};
const full=run=>!!run&&Q.every((_,i)=>run[i]!==undefined);
const mid=p=>p>42&&p<58;
const ennRank=e=>Object.keys(NINE).map(k=>[+k,QE.reduce((a,x,i)=>a+(x[0]==k?(e[i]??0):0),0)/8*100]).sort((a,b)=>b[1]-a[1]);
const stack=(e,n,f,j)=>{const ju=f?'F':'T',pe=n?'N':'S';const je=ju+(j?'e':'i'),pp=pe+(j?'i':'e');return (e===j)?[je,pp]:[pp,je]};
const letters=p=>['E','O','A','C'].map(k=>mid(p[k])?`${DIM[k].m[0]}/${DIM[k].m[1]}`:DIM[k].m[p[k]>=50?0:1]);

/* ---------- test flow ---------- */
const scale=(v,c)=>`<div class="ans">${SCALE.map((s,i)=>`<button class="${v===4-i?'on':''}" data-a="${4-i}"><u style="transform:scale(${.6+(4-i)*.25});background:${4-i?'#16130c':'#b9b196'}"></u><span>${T(SCALE[4-i])}</span></button>`).join('')}</div>`;
const prog=p=>`<div class="prog"><i style="width:${p}%"></i></div>`;
const btn=(a,z,d,c='')=>`<button class="${c}" data-go="${a}">${t(z,d)}</button>`;
const vTest=()=>{
 const s=demo?'res':S.step;let h='';
 if(s==='start')h=`<div class="card"><h2>${t('测一测：一次回答，三张图','Der Test: einmal antworten, drei Bilder')}</h2><p>${t('38个问题，再选几个人物，大约六分钟。这是一面镜子，不是诊断，也不是正式的测试。','38 Fragen und ein paar Figuren zum Auswählen, etwa sechs Minuten. Es ist ein Spiegel, keine Diagnose und kein geprüfter Test.')}</p><h3>${t('你现在想着哪个场景？','An welche Situation denkst du?')}</h3><p>${t('人会变，要看跟谁在一起。选一个场景，后面可以换一个再答，然后比较。','Man verändert sich, je nachdem, mit wem man zusammen ist. Wähl eine Situation. Später kannst du eine zweite beantworten und vergleichen.')}</p><div class="ctx">${Object.entries(CTX).map(([k,c])=>`<button data-ctx="${k}" class="${S.ctx===k?'on':''}">${T(c)}</button>`).join('')}</div><div class="row">${btn('q','开始','Los','go')}${btn('demo','先看一个例子','Erst ein Beispiel sehen')}</div><p class="note" style="margin-top:20px">${t('你的答案只留在这个浏览器里，别人看不到。','Deine Antworten bleiben in diesem Browser. Niemand sonst sieht sie.')}</p></div>`;
 else if(s==='q'){const x=Q[S.i],r=S.runs[S.ctx]||{};h=`<div class="card">${prog(S.i/38*100)}<p class="note i">${T(CTX[S.ctx])}</p><div class="qq">${t(x[2],x[3])}</div>${scale(r[S.i])}<div class="row">${btn('back','上一题','Zurück')}</div></div>`}
 else if(s==='e'){const x=QE[S.i];h=`<div class="card">${prog((20+S.i)/38*100)}<p class="note">${t('现在问的是心里的原因，想想你一直以来的样子。','Jetzt geht es um das Warum. Denk daran, wie du schon immer bist.')}</p><div class="qq">${t(x[1],x[2])}</div>${scale(S.enn[S.i])}<div class="row">${btn('back','上一题','Zurück')}</div></div>`}
 else if(s==='a'||s==='s'){const a=s==='a';h=`<h2>${a?t('哪三个人物最像你？','Welche drei Figuren sind dir am nächsten?'):t('哪一个让你最受不了？','Welche Figur nervt dich am meisten?')}</h2><p>${a?t('不用想太久，第一感觉最好。','Nicht lange nachdenken, das erste Gefühl zählt.'):t('想一个真的人，他就是这个样子，让你很烦。荣格觉得，这里常常藏着我们自己的阴影。','Denk an einen echten Menschen, der so ist und dich aufregt. Jung meinte, genau dort versteckt sich oft der eigene Schatten.')}</p><div class="arch">${Object.entries(ARCH).filter(([k])=>a||!S.arch.includes(k)).map(([k,v])=>`<button data-ar="${k}" class="${(a?S.arch.includes(k):S.shadow===k)?'on':''}" aria-pressed="${a?S.arch.includes(k):S.shadow===k}"><b>${T(v.n)}</b>${a?T(v.l):T(v.s)}</button>`).join('')}</div><div class="row">${btn('back','上一步','Zurück')}${a?(S.arch.length===3?btn('s','下一步','Weiter','go'):`<p class="note">${t(`还可以选${3-S.arch.length}个`,`Noch ${3-S.arch.length}`,`${3-S.arch.length} more to choose`)}</p>`):(S.shadow?btn('res','看我的房子','Mein Haus ansehen','go'):'')}</div>`}
 else h=vRes();
 return `<section id="test"><div class="in">${h}</div></section>`};

/* ---------- result ---------- */
const nineSvg=top=>{const c=150,r=112,P=k=>{const a=(k%9)*40*Math.PI/180;return [c+r*Math.sin(a),c-r*Math.cos(a)]};const ln=(a,b,s)=>{const [x,y]=P(a),[u,v]=P(b);return `<path d="M${x} ${y}L${u} ${v}" ${s}/>`};const t0=top[0][0],N=NINE[t0];
 return `<svg viewBox="0 0 300 300" style="max-width:340px" role="img" aria-label="九型图"><circle cx="150" cy="150" r="112" fill="none" stroke="#16130c" stroke-width="2"/>${[[3,6],[6,9],[9,3],[1,4],[4,2],[2,8],[8,5],[5,7],[7,1]].map(([a,b])=>ln(a,b,'stroke="#cbbf93" stroke-width="2"')).join('')}${ln(t0,N.s,'stroke="#6a3fc0" stroke-width="5"')}${ln(t0,N.g,'stroke="#0e5a5c" stroke-width="5"')}${Object.keys(NINE).map(k=>{const [x,y]=P(+k),i=top.findIndex(z=>z[0]==k);return `<circle cx="${x}" cy="${y}" r="${i===0?25:18}" fill="${i===0?'#d92b2b':i>0&&i<3?'#ffd02e':'#fff'}" stroke="#16130c" stroke-width="2.5"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="${i===0?24:19}" font-weight="700" fill="${i===0?'#fff':'#16130c'}" font-family="system-ui">${k}</text>`}).join('')}</svg>`};
const model=()=>{const s=D(),ck=Object.keys(CTX).filter(k=>full(s.runs[k])),main=ck.includes(s.first)?s.first:ck[0],P={};ck.forEach(k=>{P[k]={};DK.forEach(d=>P[k][d]=pct(s.runs[k],d))});return{s,ck,main,P,p:P[main],top:ennRank(s.enn)}};
const vRes=()=>{
 const {s,ck,main,P,p,top}=model();
 if(!p)return btn('start','从头开始','Von vorn','go');
 const L=letters(p),fs=stack(p.E>=50,p.O>=50,p.A>=50,p.C>=50),n1=top[0][0],N=NINE[n1],sh=ARCH[s.shadow];
 const checks=N.b.map(([d,sg,n])=>{const v=p[d],r=mid(v)?0:(v>=50)===(sg>0)?1:-1;return [r,`<div class="li"><b>${r>0?t('吻合','passt'):r<0?t('相反','anders'):t('在中间','dazwischen')}</b><div>${t(`${n1}号常常是“${arrow(d,sg)[0]}”，你的${DIM[d].b[0]}是${v}。`,`Typ ${n1} hat oft: ${arrow(d,sg)[1]}. Dein Wert bei ${DIM[d].b[1]}: ${v}.`,`Type ${n1} often has: ${arrow(d,sg)[2]}. Your score for ${en(DIM[d].b)}: ${v}.`)}</div></div>`]});
 const rel=N.a.filter(a=>s.arch.includes(a));
 let big=null;if(ck.length>1){DK.forEach(d=>ck.forEach(k=>{const df=Math.abs(P[k][d]-p[d]);if(k!==main&&(!big||df>big[0]))big=[df,d,k]}))}
 const nextC=Object.keys(CTX).filter(k=>!ck.includes(k));
 return `<div class="res">${demo?`<div><span class="demo i">${t('这是一个编出来的例子','Erfundenes Beispiel')}</span></div>`:''}
 <div class="two"><div><h2>${t('客厅和书房：你怎么做，怎么想','Wohnzimmer und Arbeitszimmer: wie du bist und denkst')}</h2><div class="big">${L.join(' ')}</div><p>${t('有斜线的地方，说明你在中间，两边都是你。','Ein Schrägstrich heißt: Du liegst in der Mitte, beides gehört zu dir.')}</p>
 <p>${t(`用荣格的话说，你最常用的可能是<b>${FUN[fs[0]][0]}</b>，帮忙的是<b>${FUN[fs[1]][0]}</b>。`,`In Jungs Sprache nutzt du wohl am meisten <b>${FUN[fs[0]][1]}</b>, als Helfer <b>${FUN[fs[1]][1]}</b>.`,`In Jung's language, you probably use <b>${en(FUN[fs[0]])}</b> most, with <b>${en(FUN[fs[1]])}</b> as the helper.`)}</p>${['E','O','A','C'].some(k=>mid(p[k]))?`<p class="note">${t('因为有的字母在中间，这一句只是猜测。','Weil Buchstaben in der Mitte liegen, ist dieser Satz nur eine Vermutung.')}</p>`:''}</div>
 <div>${DK.map(k=>`<div class="ax"><div class="n"><span>${T(DIM[k].lo)}</span><span>${T(DIM[k].hi)}</span></div><div class="r">${ck.map(c=>`<i style="left:${2+P[c][k]*.96}%;background:${CTX[c][2]}" title="${CTX[c][0]} ${P[c][k]}"></i>`).join('')}</div></div>`).join('')}<div class="key">${ck.map(c=>`<span class="i"><i style="background:${CTX[c][2]}"></i>${T(CTX[c])}</span>`).join(' ')}</div>
 ${big?`<p style="margin-top:14px">${big[0]>=12?t(`变化最大的是${DIM[big[1]].b[0]}：${CTX[main][0]}是${p[big[1]]}，${CTX[big[2]][0]}是${P[big[2]][big[1]]}。这很正常，同一个人每天也会变。`,`Am meisten ändert sich: ${DIM[big[1]].b[1]}. ${CTX[main][1]}: ${p[big[1]]}, ${CTX[big[2]][1]}: ${P[big[2]][big[1]]}. Das ist normal, auch derselbe Mensch schwankt von Tag zu Tag.`,`What changes most: ${en(DIM[big[1]].b)}. ${en(CTX[main])}: ${p[big[1]]}, ${en(CTX[big[2]])}: ${P[big[2]][big[1]]}. That is normal, one person varies from day to day too.`):t('你在不同的场景里差不多是一样的。','Du bist in den Situationen ziemlich gleich.')}</p>`:''}
 ${nextC.length&&!demo?`<h3 style="margin-top:22px">${t('换一个场景，再答20题','Noch eine Situation, 20 Fragen')}</h3><div class="row" style="margin-top:8px">${nextC.map(k=>`<button data-more="${k}">${T(CTX[k])}</button>`).join('')}</div>`:''}</div></div>
 <div class="two"><div><h2>${t('卧室：你为什么','Schlafzimmer: dein Warum')}</h2><h3 class="num"><span>${n1}</span><span>${T(N.n)}</span></h3><p>${t(`${N.f[0]}。${N.w[0]}。`,`Angst: ${N.f[1]}. Wunsch: ${N.w[1]}.`,`Fear: ${en(N.f)}. Wish: ${en(N.w)}.`)}</p><p>${t(`也很近：${top.slice(1,3).map(x=>x[0]+' '+NINE[x[0]].n[0]).join('、')}。读一读这三个，哪一个让你有点不舒服，常常就是那一个。`,`Auch nah: ${top.slice(1,3).map(x=>x[0]+' '+NINE[x[0]].n[1]).join(', ')}. Lies alle drei. Oft ist es der, bei dem du dich ein wenig ertappt fühlst.`,`Also close: ${top.slice(1,3).map(x=>x[0]+' '+en(NINE[x[0]].n)).join(', ')}. Read all three. It is often the one that makes you a little uncomfortable.`)}</p><p>${t(`传统的说法：压力大的时候像${N.s}号（紫线），放松的时候像${N.g}号（绿线）。`,`Die Tradition sagt: unter Stress wie Typ ${N.s} (violett), entspannt wie Typ ${N.g} (grün).`,`Tradition says: under stress like type ${N.s} (purple), relaxed like type ${N.g} (green).`)}</p></div><div>${nineSvg(top)}</div></div>
 <div><h2>${t('地下室：谁住在你心里','Keller: wer in dir wohnt')}</h2><div class="sys" style="margin-top:12px">${s.arch.map(a=>{const A=ARCH[a];return `<div><h3>${T(A.n)}</h3><p>${t('礼物：'+A.g[0],'Gabe: '+A.g[1],'Gift: '+en(A.g))}</p><p>${t('阴影：'+A.s[0],'Schatten: '+A.s[1],'Shadow: '+en(A.s))}</p></div>`}).join('')}<div style="border-color:var(--hot)"><h3>${t('你受不了的：'+sh.n[0],'Nervt dich: '+sh.n[1],'Annoys you: '+en(sh.n))}</h3><p>${t(`也许你不允许自己有一点这样。它好的那一面是：${sh.g[0]}。`,`Vielleicht erlaubst du dir davon zu wenig. Die gute Seite: ${sh.g[1]}.`,`Maybe you allow yourself too little of this. Its good side: ${en(sh.g)}.`)}</p></div></div></div>
 <div><h2>${t('这些房间怎么连在一起','Wie deine Räume zusammenhängen')}</h2>${checks.map(c=>c[1]).join('')}<div class="li"><b>${rel.length?t('吻合','passt'):t('相反','anders')}</b><div>${rel.length?t(`${n1}号常常像${rel.map(a=>ARCH[a].n[0]).join('、')}，你也选了。`,`Zu Typ ${n1} passt: ${rel.map(a=>ARCH[a].n[1]).join(', ')}. Das hast du auch gewählt.`,`Type ${n1} often matches: ${rel.map(a=>en(ARCH[a].n)).join(', ')}. You chose that too.`):t(`${n1}号常常像${N.a.map(a=>ARCH[a].n[0]).join('、')}，可是你没有选。`,`Zu Typ ${n1} passt oft: ${N.a.map(a=>ARCH[a].n[1]).join(', ')}. Das hast du nicht gewählt.`,`Type ${n1} often matches: ${N.a.map(a=>en(ARCH[a].n)).join(', ')}. You did not choose that.`)}</div></div><p class="note" style="margin-top:12px">${t('“相反”不是错。不一样的地方，往往最值得聊。','„Anders“ ist kein Fehler. Gerade dort lohnt sich das Gespräch.')}</p></div>
 <div class="talk"><h2>${t('聊一聊','Zum Reden')}</h2><ol><li>${t('在哪个场景里，你最像你自己？','In welcher Situation bist du am meisten du selbst?')}</li><li>${t(`“${N.f[0]}”：什么时候你有过这种感觉？`,`Die Angst, ${N.f[1]}: Wann hast du das schon gespürt?`,`The fear of ${en(N.f)}: when have you felt it?`)}</li><li>${t(`“${sh.n[0]}”身上，有没有一点你也想要、可是不敢要的东西？`,`Gibt es an dieser Figur (${sh.n[1]}) etwas, das du auch gern hättest, aber dich nicht traust?`,`Is there something in this figure (${en(sh.n)}) that you would like too, but do not dare to have?`)}</li><li>${t('你在不同的场景里会变。有什么是一直不变的？','Du bist je nach Situation anders. Was bleibt immer gleich?')}</li></ol><p style="margin:0"><a href="#reife">${t('很会变，就是成熟吗？','Ist Wandelbarkeit schon Reife?')}</a></p></div>
 <div class="row" style="margin:0">${btn('copy','复制我的结果','Ergebnis kopieren','go')}${demo?btn('undemo','我自己来测','Selbst machen'):btn('reset','全部重来','Alles neu')}<span id="msg" role="status"></span></div></div>`};
const summary=()=>{const {s,ck,P,top}=model(),c=one([': ',': ',': ']);return [one(['我的人格房子','Mein Haus der Persönlichkeit','My house of personality']),...ck.map(k=>one(CTX[k])+c+letters(P[k]).join(' ')+' ('+DK.map(q=>one(DIM[q].b)+' '+P[k][q]).join(', ')+')'),one(['九型','Enneagramm'])+c+top.slice(0,3).map(([k])=>k+' '+one(NINE[k].n)).join(', '),one(['原型','Archetypen','Archetypes'])+c+s.arch.map(q=>one(ARCH[q].n)).join(', '),one(['受不了','Nervt mich','Annoys me'])+c+one(ARCH[s.shadow].n)].join('\n')};
const DEMO=()=>({first:'alltag',runs:{alltag:Object.fromEntries([1,4,1,1,3,4,1,3,3,1,1,4,1,2,2,4,1,2,3,1].map((v,i)=>[i,v])),arbeit:Object.fromEntries([2,4,2,3,3,3,1,3,2,2,3,3,2,3,2,3,2,3,2,1].map((v,i)=>[i,v]))},enn:Object.fromEntries([2,0,2,2,4,2,2,2,2,1,1,1,3,4,2,1,2,2].map((v,i)=>[i,v])),arch:['sage','explorer','rebel'],shadow:'lover'});

/* ---------- shell ---------- */
const V={haus:vHaus,woher:vWoher,verbunden:vVerb,test:vTest,reife:vReife,mehr:vMehr,woerter:vWort};
const view=()=>V[location.hash.slice(1)]?location.hash.slice(1):'haus';
const draw=(top)=>{const v=view();LANGS=[S.l];document.title=one(['人格的房子','Das Haus der Persönlichkeit']);document.documentElement.lang=LANGS[0]==='zh'?'zh-CN':LANGS[0];$('#nav').innerHTML=NAV.map(([k,...n])=>`<a href="#${k}" ${k===v?'aria-current="page"':''}>${one(n)}</a>`).join('');document.querySelectorAll('#lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===S.l));
 $('#main').innerHTML=V[v]();$('#foot').innerHTML=t('原型的“阴影”和“礼物”，还有地下室的想法，来自Aletheia。用Claude做的。','Schatten und Gaben der Archetypen und die Idee mit dem Keller stammen aus Aletheia. Gemacht mit Claude.');
 if(top)scrollTo(0,0);const c=$('#nav [aria-current]');if(c)$('#nav').scrollLeft=c.offsetLeft-80};
const set=(o,top=true)=>{Object.assign(S,o);save();draw(top)};
const pick=b=>{const s=S.step,a=+b.dataset.a;
 if(s==='q'){(S.runs[S.ctx]??={})[S.i]=a;if(S.i<19)set({i:S.i+1});else if(QE.every((_,i)=>S.enn[i]!==undefined)&&S.shadow)set({step:'res'});else set({step:'e',i:0})}
 else{S.enn[S.i]=a;set(S.i<17?{i:S.i+1}:{step:'a'})}};
const back=()=>{const s=S.step;if(s==='q')set(S.i?{i:S.i-1}:{step:S.shadow?'res':'start'});else if(s==='e')set(S.i?{i:S.i-1}:{step:'q',i:19,ctx:S.first||S.ctx});else if(s==='a')set({step:'e',i:17});else set({step:'a',shadow:''})};
let armed=0;
const go=async(k,b)=>{
 if(k==='back')back();
 else if(k==='q'){demo=null;S.runs[S.ctx]={};set({step:'q',i:0,first:S.ctx})}
 else if(k==='demo'){demo=DEMO();draw(true)}
 else if(k==='undemo'){demo=null;draw(true)}
 else if(k==='copy'){let ok=1;try{await navigator.clipboard.writeText(summary())}catch(e){ok=0}$('#msg').innerHTML=ok?t('复制好了','Kopiert'):t('复制不了，请截图','Kopieren geht hier nicht, bitte Screenshot machen')}
 else if(k==='reset'){if(!armed){armed=1;b.innerHTML=t('真的要删掉吗？','Wirklich alles löschen?');return}armed=0;set({runs:{},enn:{},arch:[],shadow:'',step:'start',i:0,first:''})}
 else set({step:k})};
document.addEventListener('click',e=>{const b=e.target.closest('button,g[role=button]');if(!b)return;const d=b.dataset;
 if(d.room)room(d.room);else if(d.k){try{localStorage.setItem('lang',d.k)}catch(e){}set({l:d.k},false)}else if(d.a)pick(b);else if(d.ctx)set({ctx:d.ctx},false);
 else if(d.more){S.runs[d.more]={};set({ctx:d.more,step:'q',i:0})}
 else if(d.ar){if(S.step==='a'){const i=S.arch.indexOf(d.ar);if(i>=0)S.arch.splice(i,1);else if(S.arch.length<3)S.arch.push(d.ar);set({shadow:''},false)}else set({shadow:d.ar},false)}
 else if(d.go)go(d.go,b)});
const room=k=>{S.room=k;save();document.querySelectorAll('[data-room]').forEach(g=>g.setAttribute('aria-pressed',g.dataset.room===k));$('#panel').innerHTML=panel();if(innerWidth<900)$('#panel').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('g[role=button]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();room(g.dataset.room)}});
addEventListener('hashchange',()=>draw(true));
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({S}));
if(hot&&hot.ready)hot.ready(d=>{if(d&&d.S)Object.assign(S,d.S);draw()});else draw();
}
