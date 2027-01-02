'use strict';
/* All texts: [Chinese, German]. English is in en.js, looked up by the German text. */
let LANGS=['zh']; /* the one language shown, set by app.js */
const en=a=>EN[a[1]]??a[2]??a[1];
const t=(z,d,e=EN[d]??'')=>{const v=[['zh',z],['de',d],['en',e]].filter(x=>LANGS.includes(x[0])&&x[1]);return v.filter((x,i)=>v.findIndex(y=>y[1]===x[1])===i).map(([l,x],i)=>`<span class="${i?'d':'z'}${l==='zh'?'':' lat'}${i&&l==='en'?' e':''}" lang="${l==='zh'?'zh-CN':l}">${x}</span>`).join('')};
const T=a=>t(a[0],a[1],en(a));
const one=a=>LANGS[0]==='zh'?a[0]:LANGS[0]==='de'?a[1]:en(a);
const NAV=[['haus','房子','Haus'],['woher','由来','Herkunft'],['verbunden','怎么连','Verbindungen'],['test','测一测','Test'],['reife','成熟','Reife'],['mehr','还有什么','Was noch?'],['woerter','词汇','Wörter']];

const ROOMS={
 dach:{q:['整栋房子，怎么变成一个家？','Wie wird aus dem ganzen Haus ein Zuhause?'],n:['屋顶：自性化（荣格）','Das Dach: Individuation (Jung)'],p:[['荣格说，成长不是变得完美，而是认识自己的每一个房间，也包括地下室。他把整栋房子的中心叫作“自性”。','Für Jung heißt Wachsen nicht, perfekt zu werden, sondern jeden Raum in sich zu kennen, auch den Keller. Die Mitte des ganzen Hauses nannte er das Selbst.'],['这不是一种类型，而是一条路。测试测不出来。','Das ist kein Typ, sondern ein Weg. Kein Test kann ihn messen.']]},
 mbti:{q:['我怎么看世界，怎么做决定？','Wie nehme ich wahr, wie entscheide ich?'],n:['书房：MBTI','Das Arbeitszimmer: MBTI'],p:[['来自荣格1921年的书《心理类型》。布里格斯和她的女儿迈尔斯把它做成了问卷：四个字母，十六种类型。','Kommt aus Jungs Buch „Psychologische Typen“ (1921). Katharine Briggs und ihre Tochter Isabel Myers machten daraus einen Fragebogen: vier Buchstaben, sechzehn Typen.'],['要注意：很多人其实在中间。几个星期以后再测，大约一半的人会得到不同的类型。','Vorsicht: Viele Menschen liegen in der Mitte. Beim zweiten Test einige Wochen später bekommt etwa die Hälfte einen anderen Typ.']]},
 neun:{q:['我为什么这样做？我怕什么，想要什么？','Warum tue ich das? Was fürchte ich, was will ich?'],n:['卧室：九型人格','Das Schlafzimmer: Enneagramm'],p:[['九型人格不问你做什么，它问你心里的动机。两个人都很努力，一个怕犯错，一个怕没有价值：行为一样，类型不一样。','Das Enneagramm fragt nicht, was du tust, sondern warum. Zwei Menschen arbeiten hart: Der eine fürchtet Fehler, der andere, nichts wert zu sein. Gleiches Verhalten, anderer Typ.'],['它不是从荣格来的。现代的九型来自伊察索和纳兰霍（1960到1970年代）。','Es stammt nicht von Jung. Das moderne Enneagramm kommt von Óscar Ichazo und Claudio Naranjo (1960er und 1970er Jahre).']]},
 fuenf:{q:['我平时的行为是什么样的？','Wie verhalte ich mich meistens?'],n:['客厅：大五人格','Das Wohnzimmer: Big Five'],p:[['心理学研究用得最多的模型。没有类型，只有五把尺子：外向性、开放性、宜人性、尽责性、情绪稳定性。','Das Modell, mit dem die Forschung am meisten arbeitet. Keine Typen, nur fünf Skalen: Extraversion, Offenheit, Verträglichkeit, Gewissenhaftigkeit, emotionale Stabilität.'],['客厅是客人看得见的地方：大五描述你，但是不解释你。','Das Wohnzimmer sehen auch die Gäste: Die Big Five beschreiben dich, aber sie erklären dich nicht.']]},
 tuer:{q:['我给别人看哪一张脸？','Welches Gesicht zeige ich anderen?'],n:['大门：人格面具（荣格）','Die Haustür: Persona (Jung)'],p:[['“Persona”本来是古代演员戴的面具。老师、女儿、同事：每个角色都有一张。','„Persona“ war die Maske der Schauspieler in der Antike. Lehrerin, Tochter, Kollege: Jede Rolle hat eine eigene.'],['面具不是坏事，没有门的房子不能住。问题是：你回家以后，还能不能把它摘下来？','Die Maske ist nichts Schlechtes, ein Haus braucht eine Tür. Die Frage ist: Kannst du sie zu Hause wieder abnehmen?']]},
 keller:{q:['我心里住着哪些人物？我不想看见谁？','Welche Figuren leben in mir? Wen will ich nicht sehen?'],n:['地下室：原型与阴影（荣格）','Der Keller: Archetypen und Schatten (Jung)'],p:[['荣格梦见过一栋房子：越往下走，房间越古老，最下面是一个山洞。他觉得人的心也是这样。最深的地方有大家共有的形象，他叫它们“原型”：英雄、智者、母亲……','Jung träumte von einem Haus: Je tiefer er stieg, desto älter wurden die Räume, ganz unten lag eine Höhle. So stellte er sich die Seele vor. Ganz tief liegen Bilder, die alle Menschen teilen, die Archetypen: der Held, die Weise, die Mutter …'],['“阴影”是你不承认的那一部分。它关在地下室里的时间越长，叫得越大声。','Der „Schatten“ ist der Teil, den du nicht zugibst. Je länger er im Keller eingesperrt ist, desto lauter bellt er.']]},
 hof:{q:['我和别人之间是什么样的？','Wie ist es zwischen mir und den anderen?'],n:['院子：关系','Der Hof: Beziehungen'],p:[['西方的测试大多只看一个人。中国学者张妙清的研究发现了一个大五里没有的方面：人际关系性，比如人情与和谐。','Westliche Tests schauen meist nur auf den Einzelnen. Die Forscherin Fanny Cheung fand mit ihrem Team in China eine Dimension, die in den Big Five fehlt: die zwischenmenschliche Bezogenheit, zum Beispiel rénqíng und Harmonie.'],['依恋理论问的也是关系：靠近一个人的时候，你觉得安全吗？','Auch die Bindungstheorie fragt nach der Beziehung: Fühlst du dich sicher, wenn dir jemand nahekommt?']]}
};

const STREAM={cn:['中国','China','#b4490f'],jung:['荣格这条线','Linie Jung','#2f5d47'],neun:['九型这条线','Linie Enneagramm','#7b4b63'],mess:['测量这条线','Linie Messung','#4a6a8a']};
const TIME=[
 [['汉代前后','um die Han-Zeit'],'cn',['《黄帝内经·灵枢》','Huángdì Nèijīng, Língshū'],['按照阴阳的多少，把人分成五种：太阴、少阴、太阳、少阳、阴阳和平之人。最好的不是某一种，而是平衡。','Teilt Menschen nach Yin und Yang in fünf Arten. Die beste ist keine Seite, sondern das Gleichgewicht.']],
 [['3世纪','3. Jh.'],'cn',['刘劭《人物志》','Liú Shào, „Rénwù zhì“'],['一本关于怎么看人、怎么用人的书。“中和之质，必平淡无味，故能调成五材，变化应节。”','Ein Buch darüber, wie man Menschen erkennt und richtig einsetzt. Am höchsten steht der ausgeglichene Mensch: Er wirkt schlicht, gerade deshalb kann er alle Talente verbinden und sich der Lage anpassen.']],
 [['1921','1921'],'jung',['荣格《心理类型》','Jung, „Psychologische Typen“'],['内倾和外倾，再加上四种功能：思维、情感、感觉、直觉。','Introversion und Extraversion, dazu vier Funktionen: Denken, Fühlen, Empfinden, Intuition.']],
 [['1930年代起','ab den 1930ern'],'jung',['荣格：原型与集体无意识','Jung: Archetypen und kollektives Unbewusstes'],['同一个荣格，另一个想法。类型说的是人和人哪里不同，原型说的是人和人哪里一样。','Derselbe Jung, eine andere Idee. Typen zeigen, worin Menschen sich unterscheiden. Archetypen zeigen, was sie gemeinsam haben.']],
 [['1944–1962','1944–1962'],'jung',['MBTI','MBTI'],['布里格斯和迈尔斯母女把荣格的类型做成了问卷，还加上了 J 和 P。','Mutter und Tochter, Briggs und Myers, machen aus Jungs Typen einen Fragebogen und fügen J und P hinzu.']],
 [['1960–1970年代','1960er–70er'],'neun',['九型人格','Enneagramm'],['九角图形来自葛吉夫，九种性格来自伊察索，心理学的解释来自精神科医生纳兰霍。','Die Figur mit neun Punkten kommt von Gurdjieff, die neun Charaktere von Ichazo, die psychologische Deutung vom Psychiater Naranjo.']],
 [['1980年代起','ab den 1980ern'],'mess',['大五人格','Big Five'],['研究者不从理论开始，而是从词典开始：人们用哪些词来形容别人？最后总是剩下五个方面。','Die Forschung beginnt nicht mit einer Theorie, sondern mit dem Wörterbuch: Mit welchen Wörtern beschreiben Menschen einander? Am Ende bleiben meist fünf Dimensionen.']],
 [['1991','1991'],'jung',['十二原型','Die zwölf Archetypen'],['现在网上常见的十二个原型不是荣格自己列的，是卡罗尔·皮尔逊后来整理的。','Die bekannte Zwölfer-Liste stammt nicht von Jung selbst, sondern später von Carol Pearson.']],
 [['1990年代','1990er'],'cn',['中国人个性测量表','Chinese Personality Assessment Inventory'],['张妙清等人从中国人的生活出发，做出了自己的测试，里面有人情、面子、和谐。','Fanny Cheung und Kollegen entwickeln einen Test aus dem chinesischen Alltag heraus, mit rénqíng, Gesicht und Harmonie.']]
];

/* dimension: key, high label, low label, MBTI letters [high, low], Big Five name */
const DIM={
 E:{hi:['外向','Extravertiert'],lo:['内向','Introvertiert'],m:['E','I'],b:['外向性','Extraversion']},
 O:{hi:['直觉、想法','Intuition, Ideen'],lo:['实感、事实','Empfinden, Fakten'],m:['N','S'],b:['开放性','Offenheit']},
 A:{hi:['情感','Fühlen'],lo:['思考','Denken'],m:['F','T'],b:['宜人性','Verträglichkeit']},
 C:{hi:['有计划','Geplant'],lo:['随性','Spontan'],m:['J','P'],b:['尽责性','Gewissenhaftigkeit']},
 S:{hi:['平静','Gelassen'],lo:['敏感、容易担心','Empfindsam, besorgt'],m:null,b:['情绪稳定性','Emotionale Stabilität']}
};
const Q=[
 ['E',1,'和很多人在一起的时候，我更有精神。','Unter vielen Menschen bekomme ich Energie.'],
 ['O',1,'我常常在想事情背后的意思。','Ich denke oft darüber nach, was hinter den Dingen steckt.'],
 ['A',1,'做决定的时候，我先想到这对别人有什么影响。','Bei Entscheidungen denke ich zuerst daran, was sie für andere bedeuten.'],
 ['C',1,'我喜欢提前计划好。','Ich plane gern im Voraus.'],
 ['S',1,'压力大的时候，我还是比较冷静。','Auch unter Druck bleibe ich ziemlich ruhig.'],
 ['E',-1,'热闹了一天以后，我需要一个人安静一下。','Nach einem lebhaften Tag brauche ich Zeit für mich allein.'],
 ['O',-1,'我更喜欢用熟悉的、试过的办法。','Ich mache Dinge am liebsten so, wie es sich bewährt hat.'],
 ['A',-1,'为了把道理讲清楚，我不怕气氛变得不愉快。','Für ein klares Argument nehme ich schlechte Stimmung in Kauf.'],
 ['C',-1,'我常常到最后一刻才开始。','Ich fange oft erst im letzten Moment an.'],
 ['S',-1,'我常常担心会出问题。','Ich mache mir oft Sorgen, dass etwas schiefgeht.'],
 ['E',1,'我很容易跟陌生人聊起来。','Ich komme leicht mit Fremden ins Gespräch.'],
 ['O',1,'我喜欢聊想法和可能性，胜过聊日常小事。','Ich rede lieber über Ideen und Möglichkeiten als über Alltägliches.'],
 ['A',1,'别人难过，我马上能感觉到。','Wenn jemand traurig ist, spüre ich es sofort.'],
 ['C',1,'事情做完了，我才能放松。','Ich kann erst entspannen, wenn alles erledigt ist.'],
 ['S',1,'不开心的事，我很快就能放下。','Ärger kann ich schnell wieder loslassen.'],
 ['E',-1,'我喜欢先自己想好，再说出来。','Ich denke lieber erst für mich, bevor ich etwas sage.'],
 ['O',-1,'我更相信看得见的事实，不太相信直觉。','Ich vertraue sichtbaren Fakten mehr als meiner Intuition.'],
 ['A',-1,'对我来说，规则公平比照顾个别情况更重要。','Faire Regeln sind mir wichtiger als Rücksicht auf den Einzelfall.'],
 ['C',-1,'计划突然变了，我反而觉得有意思。','Wenn sich Pläne plötzlich ändern, finde ich das eher spannend.'],
 ['S',-1,'我的心情一天里变化很大。','Meine Stimmung schwankt an einem Tag stark.']
];
const QE=[
 [1,'我心里总有一个声音说：“还可以做得更好。”','In mir sagt immer eine Stimme: „Das geht noch besser.“'],
 [2,'别人需要我的时候，我觉得自己最有价值。','Ich fühle mich am wertvollsten, wenn andere mich brauchen.'],
 [3,'我很在意自己成功不成功。','Es ist mir sehr wichtig, ob ich erfolgreich bin.'],
 [4,'我常觉得自己跟别人不一样，好像缺了点什么。','Ich fühle mich oft anders als die anderen, als ob mir etwas fehlt.'],
 [5,'我需要很多自己的时间和空间，来把事情弄懂。','Ich brauche viel Zeit und Raum für mich, um Dinge zu verstehen.'],
 [6,'做决定以前，我会先想最坏的情况。','Vor einer Entscheidung denke ich zuerst an den schlimmsten Fall.'],
 [7,'我总在想下一件好玩的事。','Ich denke schon an das nächste schöne Erlebnis.'],
 [8,'我最受不了被别人控制。','Ich ertrage es nicht, kontrolliert zu werden.'],
 [9,'为了不吵架，我常常说“都可以”。','Um Streit zu vermeiden, sage ich oft „mir ist alles recht“.'],
 [1,'看到不对的事，我很难不去纠正。','Wenn etwas nicht stimmt, muss ich es fast immer korrigieren.'],
 [2,'我很会照顾别人，可是很难开口请人帮忙。','Ich kann gut für andere sorgen, aber schwer um Hilfe bitten.'],
 [3,'没有目标、没有进步，我会很不舒服。','Ohne Ziel und Fortschritt fühle ich mich unwohl.'],
 [4,'我宁愿真实地难过，也不想假装开心。','Ich bin lieber ehrlich traurig als künstlich fröhlich.'],
 [5,'别人要我太多时间和感情的时候，我会往后退。','Wenn andere zu viel Zeit und Gefühl von mir wollen, ziehe ich mich zurück.'],
 [6,'我一定要知道谁真的可靠。','Ich muss wissen, auf wen wirklich Verlass ist.'],
 [7,'遇到痛苦的事，我很快就去找点开心的事做。','Wenn etwas wehtut, suche ich mir schnell etwas Schönes.'],
 [8,'看到别人被欺负，我会马上站出来。','Wenn jemand schlecht behandelt wird, gehe ich sofort dazwischen.'],
 [9,'我容易忘了自己真正想要什么。','Ich vergesse leicht, was ich selbst eigentlich will.']
];
/* big five pattern and MBTI pattern: counts of studies from Hook et al. 2021 (9 and 7 studies) */
const NINE={
 1:{n:['完美型','Der Reformer'],f:['怕自己不好、做错','schlecht oder falsch zu sein'],w:['想做一个正直的人','gut und integer sein'],s:4,g:7,b:[['C',1,9]],m:[['J',5],['I',4]],a:['ruler','innocent']},
 2:{n:['助人型','Der Helfer'],f:['怕没有人爱自己','nicht geliebt zu werden'],w:['想被爱、被需要','geliebt und gebraucht werden'],s:8,g:4,b:[['E',1,9],['A',1,7]],m:[['F',5]],a:['caregiver','lover']},
 3:{n:['成就型','Der Erfolgsmensch'],f:['怕自己没有价值','wertlos zu sein'],w:['想觉得自己有价值','sich wertvoll fühlen'],s:9,g:6,b:[['E',1,6],['C',1,5],['A',-1,5]],m:[['E',5]],a:['hero','magician']},
 4:{n:['自我型','Der Individualist'],f:['怕没有自己的样子','keine eigene Identität zu haben'],w:['想做独一无二的自己','ganz man selbst sein'],s:2,g:1,b:[['S',-1,8],['O',1,6],['C',-1,6]],m:[['F',6],['N',5],['P',4]],a:['creator','lover']},
 5:{n:['观察型','Der Beobachter'],f:['怕自己没有能力、没有准备好','hilflos und unfähig zu sein'],w:['想把事情真正弄懂','verstehen und können'],s:7,g:8,b:[['E',-1,9]],m:[['T',7],['I',6]],a:['sage']},
 6:{n:['忠诚型','Der Loyale'],f:['怕没有人支持自己','ohne Halt zu sein'],w:['想要安全和支持','Sicherheit und Rückhalt'],s:3,g:9,b:[['S',-1,8],['E',-1,6],['O',-1,5]],m:[['I',4]],a:['everyman']},
 7:{n:['活跃型','Der Genießer'],f:['怕被困住、怕痛苦','eingeengt zu sein und zu leiden'],w:['想要满足和自由','erfüllt und frei sein'],s:1,g:5,b:[['E',1,9],['O',1,9],['C',-1,6]],m:[['E',6],['N',5],['P',4]],a:['explorer','jester']},
 8:{n:['领袖型','Der Boss'],f:['怕被控制、被伤害','kontrolliert oder verletzt zu werden'],w:['想自己决定自己的生活','stark und selbstbestimmt sein'],s:5,g:2,b:[['A',-1,9],['E',1,8],['S',1,6]],m:[['E',5],['T',4]],a:['rebel','ruler']},
 9:{n:['和平型','Der Friedliebende'],f:['怕失去联系、怕冲突','Trennung und Streit'],w:['想要内心的平静','innere Ruhe und Harmonie'],s:6,g:3,b:[['A',1,9]],m:[],a:['innocent','everyman']}
};
const ARCH={
 innocent:{n:['天真者','Die Unschuldige'],l:['我相信最后会好的。','Am Ende wird es gut.'],g:['踏实的希望','geerdete Hoffnung'],s:['不想看见难受的事实','Wegsehen, wenn es wehtut']},
 everyman:{n:['普通人','Der Jedermann'],l:['大家在一起就好。','Hauptsache, wir gehören zusammen.'],g:['真正的归属感','echte Zugehörigkeit'],s:['为了合群，忘了自己','Anpassung, bis nichts Eigenes bleibt']},
 caregiver:{n:['照顾者','Die Fürsorgliche'],l:['你累了吧？我来。','Du bist müde? Ich mach das.'],g:['有界限的善良','Mitgefühl mit Grenzen'],s:['给得太多，心里又委屈','zu viel geben und heimlich grollen']},
 lover:{n:['爱人','Die Liebende'],l:['没有爱，别的都没有意思。','Ohne Liebe ist alles andere leer.'],g:['深爱别人，也尊重自己','Liebe mit Selbstachtung'],s:['在关系里失去自己','sich in der Nähe verlieren']},
 hero:{n:['英雄','Die Heldin'],l:['再难，我也要试一试。','Auch wenn es schwer ist: Ich versuche es.'],g:['勇气，也敢承认害怕','Mut, der auch Angst zugibt'],s:['骄傲，不肯求助','Stolz, der keine Hilfe annimmt']},
 explorer:{n:['探索者','Die Suchende'],l:['外面还有什么？','Was gibt es da draußen noch?'],g:['自由，也能留下来','Freiheit, die auch bleiben kann'],s:['一认真就想跑','fliehen, sobald es ernst wird']},
 sage:{n:['智者','Die Weise'],l:['等一下，我想弄明白。','Moment, ich will das verstehen.'],g:['有温度的智慧','Weisheit mit Wärme'],s:['只分析，不感受','analysieren statt fühlen']},
 rebel:{n:['反叛者','Die Rebellin'],l:['为什么一定要这样？','Warum muss das so sein?'],g:['为了对的事说“不”','Nein sagen für das Richtige'],s:['只有愤怒，只会破坏','nur Wut, nur Zerstörung']},
 magician:{n:['魔法师','Die Magierin'],l:['一切都可以变。','Alles lässt sich verwandeln.'],g:['把伤口变成帮助别人的力量','aus Wunden Heilkraft machen'],s:['悄悄地操控别人','andere heimlich lenken']},
 creator:{n:['创造者','Die Schöpferin'],l:['我得把它做出来。','Ich muss das erschaffen.'],g:['真实的创造','echtes Erschaffen'],s:['完美主义，永远不满意','Perfektionismus, nie zufrieden']},
 jester:{n:['小丑','Die Närrin'],l:['笑一笑，没那么严重。','Lach mal, so schlimm ist es nicht.'],g:['用玩笑说真话','Wahrheit mit Humor'],s:['一难过就开玩笑，躲过去','Witze machen, um auszuweichen']},
 ruler:{n:['统治者','Die Herrscherin'],l:['交给我，我来安排。','Lass mich das regeln.'],g:['让别人安心的秩序','Ordnung, die Halt gibt'],s:['什么都要控制','alles kontrollieren müssen']}
};
const FUN={Te:['外倾思维：把世界安排好','Extravertiertes Denken: die Welt ordnen'],Ti:['内倾思维：在心里把道理想清楚','Introvertiertes Denken: innere Logik'],Fe:['外倾情感：照顾大家的气氛','Extravertiertes Fühlen: für Harmonie in der Gruppe sorgen'],Fi:['内倾情感：忠于自己的价值','Introvertiertes Fühlen: den eigenen Werten treu sein'],Ne:['外倾直觉：到处看见可能性','Extravertierte Intuition: überall Möglichkeiten sehen'],Ni:['内倾直觉：看见背后的方向','Introvertierte Intuition: die Richtung dahinter sehen'],Se:['外倾感觉：活在眼前','Extravertiertes Empfinden: ganz im Moment leben'],Si:['内倾感觉：记得过去的经验','Introvertiertes Empfinden: auf Erfahrung bauen']};
const CTX={alltag:['平时','Im Alltag','#e8a317'],arbeit:['工作、上课的时候','Bei der Arbeit, im Unterricht','#b4490f'],familie:['跟家人在一起','Mit der Familie','#4f8d68'],stress:['压力大的时候','Unter Stress','#6f86b5']};
const SCALE=[['完全不像我','Gar nicht wie ich'],['不太像我','Eher nicht wie ich'],['一半一半','Halb, halb'],['有点像我','Ein bisschen wie ich'],['很像我','Genau wie ich']];

const SYS=[
 [['依恋类型','Bindungsstile'],['靠近别人的时候，我安全吗？','Fühle ich mich in der Nähe sicher?'],['看两件事：怕不怕被离开，怕不怕太近。在感情关系里，它比大五更能说明问题。','Misst zwei Dinge: Angst vor dem Verlassenwerden und Scheu vor Nähe. Für Liebesbeziehungen sagt das mehr aus als die Big Five.']],
 [['HEXACO 六因素','HEXACO'],['我诚实、谦虚吗？','Bin ich ehrlich und bescheiden?'],['大五再加一个：诚实与谦逊。很会说话、但是利用别人的人，就是这里分数低。','Die Big Five plus eine sechste Dimension: Ehrlichkeit und Bescheidenheit. Wer charmant ist und andere ausnutzt, hat hier niedrige Werte.']],
 [['中国人个性测量表','Chinese Personality Assessment Inventory'],['我怎么处理人情与和谐？','Wie gehe ich mit rénqíng und Harmonie um?'],['“人际关系性”跟大五的任何一个都对不上。说明西方的尺子量不到所有的东西。','Die „zwischenmenschliche Bezogenheit“ passt zu keiner der Big Five. Westliche Skalen messen also nicht alles.']],
 [['四种气质','Die vier Temperamente'],['我的底色是热还是冷？','Ist meine Grundstimmung warm oder kühl?'],['来自古希腊：多血质、胆汁质、黏液质、抑郁质。医学上早就过时了，可是说法还留在德语里。','Aus dem alten Griechenland: Sanguiniker, Choleriker, Phlegmatiker, Melancholiker. Medizinisch längst überholt, im Deutschen sagt man es noch.']],
 [['VIA 性格优势','VIA-Charakterstärken'],['我最好的地方是什么？','Was ist das Beste an mir?'],['二十四种优点，比如好奇、善良、幽默。不问你有什么问题，只问你有什么力量。','24 Stärken, zum Beispiel Neugier, Güte, Humor. Fragt nicht nach Problemen, sondern nach Kraft.']],
 [['DISC','DISC'],['我在工作中怎么跟人合作？','Wie arbeite ich mit anderen?'],['公司培训里很常见，四种颜色，容易记。适合聊天，不适合用来决定要不要一个人。','In Firmentrainings beliebt, vier Farben, leicht zu merken. Gut für Gespräche, nicht für Personalentscheidungen.']]
];
const GLOSS=[['人格','réngé','die Persönlichkeit','整个的你','der ganze Mensch'],['性格','xìnggé','der Charakter','平时说话用的词','das Alltagswort'],['原型','yuánxíng','der Archetyp','大家心里都有的形象','ein Urbild, das alle kennen'],['阴影','yīnyǐng','der Schatten','自己不承认的部分','was man an sich nicht zugibt'],['人格面具','réngé miànjù','die Persona','给别人看的样子','das Gesicht für andere'],['自性','zìxìng','das Selbst','整个人的中心','die Mitte der ganzen Person'],['自性化','zìxìnghuà','die Individuation','慢慢成为完整的自己','nach und nach ganz man selbst werden'],['集体无意识','jítǐ wúyìshí','das kollektive Unbewusste','人类共有的深层','die Tiefe, die alle Menschen teilen'],['投射','tóushè','die Projektion','在别人身上看见自己的东西','Eigenes im anderen sehen'],['内向 / 外向','nèixiàng / wàixiàng','introvertiert / extravertiert','从哪里得到力量','woher man Energie bekommt'],['直觉','zhíjué','die Intuition','不用证明就知道','wissen, ohne es zu beweisen'],['动机','dòngjī','das Motiv','为什么这样做','warum man etwas tut'],['九型人格','jiǔxíng réngé','das Enneagramm','九种动机','neun Motive'],['依恋','yīliàn','die Bindung','跟亲近的人的关系','die Beziehung zu nahen Menschen'],['开放性','kāifàngxìng','die Offenheit','喜欢新的想法','neugierig auf Neues'],['宜人性','yírénxìng','die Verträglichkeit','好相处、愿意帮人','freundlich und hilfsbereit'],['尽责性','jìnzéxìng','die Gewissenhaftigkeit','认真、有计划','sorgfältig und geplant'],['情绪稳定','qíngxù wěndìng','emotional stabil','不容易慌','nicht leicht aus der Ruhe zu bringen']];
const SRC=[
 ['Hook et al. 2021, The Enneagram: A systematic review','https://doi.org/10.1002/jclp.23097','九型人格的研究总结，也是对照表的来源','Forschungsüberblick zum Enneagramm, Quelle der Vergleichstabelle'],
 ['McCrae & Costa 1989, Reinterpreting the MBTI','https://pubmed.ncbi.nlm.nih.gov/2709300/','MBTI 和大五的关系','MBTI und Big Five'],
 ['ClearerThinking, Personality study','https://www.clearerthinking.org/personality-study','哪种测试最能预测生活（不是学术期刊）','Welcher Test sagt am meisten voraus (keine Fachzeitschrift)'],
 ['Zhou et al. 2021, CPAI-2 short forms','https://www.frontiersin.org/articles/10.3389/fpsyg.2021.709032/full','人际关系性和大五','Bezogenheit und Big Five'],
 ['Fleeson & Gallagher 2009','https://pmc.ncbi.nlm.nih.gov/articles/PMC2791901','同一个人每天的变化有多大','Wie stark ein Mensch von Tag zu Tag schwankt'],
 ['Noftle & Shaver 2006, Attachment dimensions and the Big Five','https://doi.org/10.1016/j.jrp.2004.11.003','依恋和大五，哪个更能说明感情关系','Bindung und Big Five in Beziehungen'],
 ['Roesler 2012, Are archetypes transmitted more by culture than biology?','https://doi.org/10.1111/j.1468-5922.2011.01963.x','原型是天生的吗？','Sind Archetypen angeboren?'],
 ['Psyche: For Jung, architecture was a tool to represent the psyche','https://psyche.co/ideas/for-jung-architecture-was-a-tool-to-represent-the-psyche','荣格的房子','Jung und das Haus'],
 ['Wikipedia: Myers–Briggs Type Indicator','https://en.wikipedia.org/wiki/Myers%E2%80%93Briggs_Type_Indicator','MBTI 的历史和重复测试','Geschichte und Wiederholungstests'],
 ['Wikipedia: Enneagram of Personality','https://en.wikipedia.org/wiki/Enneagram_of_Personality','九型的历史、害怕和愿望','Geschichte, Ängste und Wünsche']
];

/* maturity page */
const GRID=[
 [['角色少，中心弱','Wenige Rollen, schwache Mitte'],['容易慌','Leicht erschüttert'],['换一个地方，就不知道自己是谁了。','Ein neuer Ort, und man weiß nicht mehr, wer man ist.']],
 [['角色少，中心强','Wenige Rollen, starke Mitte'],['可靠，可是有点硬','Verlässlich, aber starr'],['你总是知道他会怎么做。可是世界变了，他不变。','Man weiß immer, woran man ist. Aber die Welt ändert sich, er nicht.']],
 [['角色多，中心弱','Viele Rollen, schwache Mitte'],['变色龙','Das Chamäleon'],['跟谁在一起，就像谁。孔子叫这种人“乡愿”：人人都喜欢他，可是他什么都不坚持。','Wird wie die Menschen um ihn herum. Konfuzius nannte so jemanden xiāngyuàn: Alle mögen ihn, aber er steht für nichts.']],
 [['角色多，中心强','Viele Rollen, starke Mitte'],['成熟','Reife'],['很会变，可是你认得出还是同一个人。《中庸》说：“君子而时中。”每个时候都找到那个中心。','Sehr wandelbar, und doch erkennt man denselben Menschen. Das Zhōngyōng sagt: Der Edle trifft in jedem Moment die Mitte.']]
];
const CONTRA=[
 [['人人都会变','Jeder ist wandelbar'],['同一个人今天外向，明天安静。这很普通，所以“会变”本身还不是成熟。','Derselbe Mensch ist heute gesellig und morgen still. Das ist normal. Wandelbar zu sein ist also noch keine Reife.']],
 [['骗子也很会变','Auch Betrüger sind wandelbar'],['会看人说话，可以用来帮人，也可以用来利用人。没有诚实，越灵活越危险。','Sich auf andere einzustellen kann helfen oder ausnutzen. Ohne Ehrlichkeit wird Wandelbarkeit gefährlich.']],
 [['变得太多，自己也累','Zu viel Wechsel tut weh'],['总结54组研究数据：觉得自己在每个角色里都完全不一样的人，常常过得没那么好。不过日本的学生几乎没有这个关系，所以这也跟文化有关。','Eine Übersicht über 54 Stichproben: Wer sich in jeder Rolle ganz anders erlebt, dem geht es oft weniger gut. Bei Studierenden in Japan gab es den Zusammenhang aber kaum. Es hängt also auch von der Kultur ab.']],
 [['选择，也是放下','Wählen heißt auch loslassen'],['什么都想当，就什么都没选。成熟的人可以看着没走的那条路，有点难过，然后继续走自己的路。','Wer alles sein will, hat nichts gewählt. Ein reifer Mensch kann auf den Weg schauen, den er nicht gegangen ist, ein wenig traurig sein und weitergehen.']]
];
const ASK=[['我换角色的时候，谁要付出代价？','Wenn ich die Rolle wechsle, wer zahlt dafür?'],['哪个角色，就算有用，我也不演？','Welche Rolle spiele ich nicht, auch wenn sie mir nützen würde?'],['最亲近的人在每个角色里，都认得出我吗？','Erkennen mich meine Liebsten in jeder Rolle wieder?']];
SRC.push(
 ['Bleidorn & Ködding 2013, The divided self and psychological (mal)adjustment','https://research.tilburguniversity.edu/en/publications/the-divided-self-and-psychological-mal-adjustment-a-meta-analytic/','在每个角色里都不一样，会怎么样（54组数据）','Was es bedeutet, in jeder Rolle anders zu sein (54 Stichproben)'],
 ['Church et al. 2008, Culture, cross-role consistency, and adjustment','https://pmc.ncbi.nlm.nih.gov/articles/PMC2552975','六个国家的比较，也有日本（没有中国）','Vergleich von sechs Ländern, auch Japan (ohne China)'],
 ['Kashdan & Rottenberg 2010, Psychological flexibility','https://pmc.ncbi.nlm.nih.gov/articles/PMC2998793','灵活和健康','Flexibilität und Gesundheit'],
 ['King & Hicks 2007, Regrets, happiness, and maturity','https://existentialpsych.sites.tamu.edu/wp-content/uploads/sites/152/2016/08/KingHicks2007AP.pdf','成熟，也要放下没有过上的生活','Reife und die nicht gelebten Leben']);
