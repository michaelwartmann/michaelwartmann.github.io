"""Builds de/index.html from ../index.html. Run after every change of the English page; it stops if a sentence has no German partner."""
import os,re,sys
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/../index.html',encoding='utf8').read()
T=r'''
<html lang="en">|||<html lang="de">
<title>El Rayo Negro</title>|||<title>El Rayo Negro (Deutsch)</title>
A black bike, a winter at BASF and a column you must not shake. Change one valve by a hair and watch what happens 30 hours later.|||Ein schwarzes Rad, ein Winter bei der BASF und eine Kolonne, an der man nicht wackeln darf. Dreh ein Ventil um eine Haaresbreite und schau, was 30 Stunden später passiert.
content="El Rayo Negro and the column you must not shake"|||content="El Rayo Negro und die Kolonne, an der man nicht wackeln darf"
content="Change one valve by a hair and watch what happens 30 hours later."|||content="Dreh ein Ventil um eine Haaresbreite und schau, was 30 Stunden später passiert."
property="og:url" content="https://xn--iqru82bwkw.xn--rhqv96g/rayo-negro/">|||property="og:url" content="https://xn--iqru82bwkw.xn--rhqv96g/rayo-negro/de/">
aria-label="A cyclist on a black and red bike rides past a chemical plant at dusk"|||aria-label="Ein Radfahrer auf einem schwarz-roten Rad fährt in der Dämmerung an einem Chemiewerk vorbei"
A black bike, a winter at BASF, and a column you must not shake.|||Ein schwarzes Rad, ein Winter bei der BASF und eine Kolonne, an der man nicht wackeln darf.
<a class="lang" href="de/" lang="de" hreflang="de">Deutsch</a>|||<a class="lang" href="./" lang="en" hreflang="en">English</a>
Ludwigshafen, September 2004 to February 2005|||Ludwigshafen, September 2004 bis Februar 2005
The dorm and the bike|||Das Wohnheim und das Rad
I was an intern at BASF and lived in a dorm for interns and thesis students. People came from India, from China, from all over Europe. We all lived together in that one place, and it really felt like a community. We partied in the cellar, and once BASF organized a go-kart race for us, with a podium at the end. It was a ton of fun.|||Ich war Praktikant bei der BASF und wohnte in einem Wohnheim für Praktikanten und Diplomanden. Die Leute kamen aus Indien, aus China, aus ganz Europa. Wir lebten alle an diesem einen Ort, und es fühlte sich wirklich wie eine Gemeinschaft an. Wir haben im Keller gefeiert, und einmal hat die BASF für uns ein Kartrennen organisiert, mit Siegertreppchen am Ende. Das hat riesigen Spaß gemacht.
In the mornings I cycled straight into the plant. My bike was black with red on it, and I had put a label on the frame: El Rayo Negro, the Black Lightning. I was insanely fast on it, or at least I remember it that way.|||Morgens bin ich mit dem Rad direkt ins Werk gefahren. Mein Rad war schwarz mit etwas Rot, und auf den Rahmen hatte ich ein Schild geklebt: El Rayo Negro, der schwarze Blitz. Ich war wahnsinnig schnell damit, zumindest habe ich es so in Erinnerung.
Drawing of a party in a cellar with pipes; nobody has a face|||Zeichnung einer Party in einem Keller mit Rohren; niemand hat ein Gesicht
A fun party in the dorm.|||Eine lustige Party im Wohnheim.
<h3>The column</h3>|||<h3>Die Kolonne</h3>
I worked in the lab of the Technische Entwicklung, in a blue lab coat, helmet, protective glasses and safety shoes. There I ran a demo distillation column for a European research project. Next to the ones outside in the plant it was small, but it was still much taller than me. The idea was to put a chemical reaction, two separations and a dividing wall into a single column. On paper that saves energy and steel. In practice you change one thing and everything else moves.|||Ich arbeitete im Labor der Technischen Entwicklung, mit blauem Laborkittel, Helm, Schutzbrille und Sicherheitsschuhen. Dort habe ich eine Demo-Destillationskolonne für ein europäisches Forschungsprojekt gefahren. Neben denen draußen im Werk war sie klein, aber immer noch viel größer als ich. Die Idee war, eine chemische Reaktion, zwei Trennungen und eine Trennwand in eine einzige Kolonne zu packen. Auf dem Papier spart das Energie und Stahl. In der Praxis änderst du eine Sache, und alles andere bewegt sich mit.
A lab technician had built that column, and she did a great job. I helped her with it, with the materials and all the insulation. But once it was finished, she was taken off it and I got to run it, the engineering student who needed a project. She was annoyed about how they did things, and rightfully so. We had some trouble in the beginning, and I understand her. She could probably have run that column just as well as I did, or even much better.|||Aufgebaut hatte die Kolonne eine Laborantin, und sie hat das großartig gemacht. Ich habe ihr geholfen, mit dem Material und der ganzen Isolierung. Aber als alles fertig war, wurde sie abgezogen, und ich durfte die Kolonne fahren, der Ingenieurstudent, der ein Projekt brauchte. Sie hat sich darüber geärgert, wie das lief, und das zu Recht. Am Anfang hatten wir etwas Ärger miteinander, und ich verstehe sie. Wahrscheinlich hätte sie die Kolonne genauso gut gefahren wie ich, oder sogar viel besser.
3D picture: a man in a blue lab coat and a white helmet between barrels, behind him the silver column|||3D-Bild: ein Mann mit blauem Laborkittel und weißem Helm zwischen Fässern, hinter ihm die silberne Kolonne
Blue coat, white helmet, and the column behind me.|||Blauer Kittel, weißer Helm, und hinter mir die Kolonne.
The barrels</h3>|||Die Fässer</h3>
The column also had to be fed and emptied, and that was my job too. The product room was too far away, so I had to roll the barrels over on a cart, which was a pain every time. I had to take samples from them as well. I was always in that room by myself, and once a barrel fell off the cart. Luckily it wasn't very full, so only a litre or two leaked out, but it was quite a spill, and I felt terrible. Still, the products smelled amazing, all of them.|||Die Kolonne musste auch gefüttert und geleert werden, und das war ebenfalls meine Aufgabe. Der Produktraum war zu weit weg, also musste ich die Fässer auf einem Wagen herüberrollen, jedes Mal eine Plackerei. Proben musste ich auch daraus nehmen. In dem Raum war ich immer allein, und einmal ist mir ein Fass vom Wagen gefallen. Zum Glück war es nicht sehr voll, es sind nur ein, zwei Liter ausgelaufen, aber es war eine ziemliche Sauerei, und ich habe mich furchtbar gefühlt. Trotzdem: Die Produkte haben fantastisch gerochen, alle.
3D picture: product room with a row of blue barrels, a yellow cart and a fallen barrel in a small puddle|||3D-Bild: Produktraum mit einer Reihe blauer Fässer, einem gelben Wagen und einem umgefallenen Fass in einer kleinen Pfütze
The product room, on the day of the spill.|||Der Produktraum am Tag, als das Fass fiel.
The catalyst that never came|||Der Katalysator, der nie kam
The plan was to turn one ester and one alcohol into another pair, all in one column, because that would save a lot of money. The heart of it was to be a catalyst packing from Sulzer: small acidic beads of resin, held in a metal packing, so that the liquids react while they are being distilled. Our partners at the University of Stuttgart tried it first, in an even smaller column, and I think Sulzer did too. I was in Ludwigshafen, so I only heard about it: the beads swell in our mixture.|||Der Plan war eine Umesterung: aus einem Ester und einem Alkohol ein anderes Paar machen, alles in einer Kolonne, denn das würde viel Geld sparen. Das Herzstück sollte eine Katalysatorpackung von Sulzer sein: kleine saure Harzkügelchen, gehalten von einer Metallpackung, damit die Flüssigkeiten reagieren, während sie destilliert werden. Unsere Partner an der Universität Stuttgart haben das zuerst ausprobiert, in einer noch kleineren Kolonne, und ich glaube, Sulzer auch. Ich war in Ludwigshafen, also habe ich nur davon gehört: In unserem Gemisch quellen die Kügelchen auf.
So my column ran without the catalyst, with plain packing only, and we used a trick. As far as I remember, we mixed what we expected to come out of the reaction, all four liquids, and fed that in where the catalyst would have been. The column only had to separate it. Later the project published the whole thing with another reaction, methyl acetate with water, first at BASF and then in a much bigger column at Sulzer.|||Meine Kolonne lief deshalb ohne Katalysator, nur mit normaler Packung, und wir haben uns mit einem Trick beholfen. Soweit ich mich erinnere, haben wir gemischt, was wir aus der Reaktion erwartet hätten, alle vier Flüssigkeiten, und das dort eingespeist, wo der Katalysator gewesen wäre. Die Kolonne musste es nur noch trennen. Später hat das Projekt das Ganze mit einer anderen Reaktion veröffentlicht, Methylacetat mit Wasser, zuerst bei der BASF und dann in einer viel größeren Kolonne bei Sulzer.
3D picture: two glass columns side by side without insulation, with coloured liquid inside|||3D-Bild: zwei Glaskolonnen nebeneinander ohne Isolierung, innen farbige Flüssigkeit
The two columns in the middle, without their insulation.|||Die beiden Kolonnen in der Mitte, ohne Isolierung.
Four hours</h3>|||Vier Stunden</h3>
Before we could run it properly, it had to be tuned. Peter, the control engineer, and I sat at the top together and watched what the column was doing, and he would adjust the PID controllers a bit, here and there. We made a lot of small changes. We even changed the control scheme: which flow to hold fixed, the reflux, the top, the side or the bottom, or to run them as ratios. Without that, the three products never stay steady enough, and the dividing wall makes it harder still. We never really found one best set-up.|||Bevor wir sie richtig fahren konnten, musste sie eingestellt werden. Peter, der Regelungstechniker, und ich saßen zusammen ganz oben und schauten, was die Kolonne macht, und er drehte hier und da ein bisschen an den PID-Reglern. Wir haben viele kleine Änderungen gemacht. Sogar das Regelungskonzept haben wir umgestellt: welchen Strom man festhält, den Rücklauf, oben, die Seite oder unten, oder ob man sie im Verhältnis fährt. Ohne das bleiben die drei Produkte nie stabil genug, und die Trennwand macht es noch schwieriger. Die eine beste Einstellung haben wir nie wirklich gefunden.
Then I would change a set point, and after about four hours the column looked steady. It wasn't. I kept telling my supervisor: look, it is still drifting. The beginning was a mess. But after a while I could feel the column and guess where it was heading. I made exactly the change it needed, let it level out, and in the end I got really good at putting it where I was asked to put it. I had a controller running in my head, but I couldn't write it down.|||Dann habe ich einen Sollwert geändert, und nach ungefähr vier Stunden sah die Kolonne stabil aus. War sie aber nicht. Ich habe meiner Betreuerin immer wieder gesagt: Schau, sie driftet noch. Der Anfang war ein Chaos. Aber mit der Zeit konnte ich die Kolonne spüren und ahnen, wohin sie will. Ich habe genau die Änderung gemacht, die sie brauchte, sie zur Ruhe kommen lassen, und am Ende war ich richtig gut darin, sie dorthin zu bringen, wo sie sein sollte. In meinem Kopf lief ein Regler, aber aufschreiben konnte ich ihn nicht.
On Christmas Eve 2026 I told Claude about it. By noon we had a virtual column with the reaction working, a controller that runs it, and a model that sees it tip over before it does.|||An Heiligabend 2026 habe ich Claude davon erzählt. Bis zum Mittag hatten wir eine virtuelle Kolonne, in der die Reaktion läuft, einen Regler, der sie fährt, und ein Modell, das sieht, dass sie kippt, bevor sie es tut.
3D picture: computer with two chairs on the top floor, next to it the top of the column|||3D-Bild: Computer mit zwei Stühlen im obersten Stock, daneben der Kopf der Kolonne
Two chairs at the top, one for Peter and one for me.|||Zwei Stühle ganz oben, einer für Peter und einer für mich.
What Peter and I were up against|||Womit Peter und ich es zu tun hatten
We rebuilt my version of the column: four premixed liquids and no catalyst. Then we gave it one small push and watched the methanol at the side for four days, with six ways to control it. I don't remember any more which ones Peter and I really used.|||Wir haben meine Version der Kolonne nachgebaut: vier vorgemischte Flüssigkeiten und kein Katalysator. Dann haben wir sie einmal leicht angestoßen und vier Tage lang auf das Methanol an der Seite geschaut, mit sechs Arten, sie zu regeln. Welche davon Peter und ich wirklich benutzt haben, weiß ich nicht mehr.
>A small set-point change</button>|||>Eine kleine Sollwertänderung</button>
>1% less feed arrives</button>|||>Es kommt 1 % weniger Zulauf an</button>
>5% less heat</button>|||>5 % weniger Wärme</button>
Purity of the methanol at the side over four days for six ways to control the column|||Reinheit des Methanols an der Seite über vier Tage für sechs Arten, die Kolonne zu regeln
<th>What is held</th><th>after 4 hours</th><th>lowest in 4 days</th>|||<th>Was festgehalten wird</th><th>nach 4 Stunden</th><th>tiefster Wert in 4 Tagen</th>
What saves it is one good thermometer on the feed side, where the temperature jumps. It sees the drift long before the purity does. It is a simulation with one run per case, not a measurement.|||Was sie rettet, ist ein gutes Thermometer auf der Zulaufseite, dort, wo die Temperatur springt. Es sieht das Driften lange vor der Reinheit. Das ist eine Simulation mit einem Lauf pro Fall, keine Messung.
The math, and all six schemes</a>|||Die Mathematik und alle sechs Regelungen</a>
['All flows','The reflux','The reflux ratio','A temperature, three ways']|||['Alle Ströme','Der Rücklauf','Das Rücklaufverhältnis','Eine Temperatur, auf drei Arten']
With the flows or the ratio held, nothing seems to happen for a whole day. Then the methanol is lost. That is the drift I kept talking about.|||Hält man die Ströme oder das Verhältnis fest, scheint einen ganzen Tag lang nichts zu passieren. Dann ist das Methanol verloren. Das ist das Driften, von dem ich immer geredet habe.
Nobody touched anything, only 1% less arrived. After four hours all of them look fine. Only the ones with a thermometer still are after four days.|||Niemand hat etwas angefasst, es kam nur 1 % weniger an. Nach vier Stunden sehen alle gut aus. Nach vier Tagen sind es nur noch die mit Thermometer.
With the reflux held, less heat ruins the methanol within an hour. With the ratio held, it even looks better for two days, and then it collapses.|||Hält man den Rücklauf fest, ruiniert weniger Wärme das Methanol innerhalb einer Stunde. Beim festen Verhältnis sieht es zwei Tage lang sogar besser aus, und dann bricht es ein.
>light: first 4 hours</text>|||>hell: erste 4 Stunden</text>
k==4?'day 4':k|||k==4?'Tag 4':k
y="17">methanol, %</text>|||y="17">Methanol, %</text>
const f=v=>v.toFixed(1)+'%',g=|||const f=v=>v.toFixed(1).replace('.',',')+' %',g=
One winter in seven pictures|||Ein Winter in sieben Bildern
The one in the red hat is me.|||Der mit der roten Mütze bin ich.
Seven drawings, scroll sideways|||Sieben Zeichnungen, seitwärts scrollen
Two people in helmets climb into a go-kart|||Zwei Leute mit Helm steigen in ein Kart
October. BASF organized a go-kart race for us.|||Oktober. Die BASF hat für uns ein Kartrennen organisiert.
Eight people with medals on a podium|||Acht Leute mit Medaillen auf dem Siegertreppchen
We won. Everybody got a medal anyway.|||Wir haben gewonnen. Eine Medaille bekamen trotzdem alle.
Seven friends in a small dorm room|||Sieben Freunde in einem kleinen Wohnheimzimmer
November. How many people fit into one dorm room?|||November. Wie viele Leute passen in ein Wohnheimzimmer?
Four friends from behind in signed T-shirts|||Vier Freunde von hinten in unterschriebenen T-Shirts
January, in the cellar. We signed each other's T-shirts.|||Januar, im Keller. Wir haben uns gegenseitig die T-Shirts unterschrieben.
A snowball fight at night|||Eine Schneeballschlacht bei Nacht
The same night it snowed.|||In derselben Nacht hat es geschneit.
Four friends with their arms in the air|||Vier Freunde mit den Armen in der Luft
February. No reason needed.|||Februar. Einfach so.
Colleagues eat cake in an office|||Kollegen essen Kuchen im Büro
The last day. Cake at the office, without me in the picture.|||Der letzte Tag. Kuchen im Büro, ich bin nicht auf dem Bild.
>Previous</button>|||>Zurück</button>
>Next</button>|||>Weiter</button>
Try not to shake it|||Bloß nicht wackeln
This is how I remember the plant: a silver column, I think through three floors, in walk-in fume hoods, with cables everywhere and full barrels to move every day. The computer stood at the very top. It was really four glass columns connected to each other: one at the bottom, two side by side, one on top. Together they behave like one column with a dividing wall. In this virtual version, methyl acetate and butanol really do react, in the left one of the two in the middle. Methanol should leave at the side and butyl acetate at the bottom, both at more than 99%. Change one thing and let 30 hours pass.|||So habe ich die Anlage in Erinnerung: eine silberne Kolonne, ich glaube über drei Stockwerke, in begehbaren Abzügen, überall Kabel und jeden Tag volle Fässer zu bewegen. Der Computer stand ganz oben. Eigentlich waren es vier Glaskolonnen, die miteinander verbunden waren: eine unten, zwei nebeneinander, eine oben. Zusammen verhalten sie sich wie eine Kolonne mit Trennwand. In dieser virtuellen Version reagieren Methylacetat und Butanol tatsächlich miteinander, in der linken der beiden mittleren Kolonnen. Methanol soll an der Seite herauskommen und Butylacetat unten, beide mit mehr als 99 %. Ändere eine Sache und lass 30 Stunden vergehen.
3D model of the mini-plant: an insulated column through three floors with feed and product drums and a control desk at the top|||3D-Modell der Mini-Plant: eine isolierte Kolonne über drei Stockwerke mit Fässern für Einsatzstoffe und Produkte und einem Computerplatz ganz oben
aria-label="Zoom in"|||aria-label="Vergrößern"
aria-label="Zoom out"|||aria-label="Verkleinern"
Drag to turn it, use + and − or two fingers to zoom. How big was it? I remember a full barrel almost every day, and that two hands went around the packing. With the 5 cm column from the paper, we calculate one barrel every three days. At 10 cm it is about one a day. So here it is 10 cm wide and about 7 m tall, built from memory and arithmetic, not from a drawing.|||Ziehen zum Drehen, mit + und − oder zwei Fingern zoomen. Wie groß war sie? Ich erinnere mich an fast jeden Tag ein volles Fass, und dass zwei Hände um die Packung passten. Mit der 5-cm-Kolonne aus der Veröffentlichung kommen wir rechnerisch auf ein Fass alle drei Tage. Bei 10 cm ist es ungefähr eins am Tag. Deshalb ist sie hier 10 cm breit und etwa 7 m hoch, gebaut aus Erinnerung und Rechnung, nicht nach einer Zeichnung.
since the change</span>|||seit der Änderung</span>
methanol, side</span>|||Methanol, Seite</span>
butyl acetate, bottom</span>|||Butylacetat, unten</span>
<button id="go">Run 30 hours|||<button id="go">30 Stunden laufen lassen
Hours since the change|||Stunden seit der Änderung
Loading the column…|||Die Kolonne lädt …
Let the controller help|||Den Regler helfen lassen
The column in a square|||Die Kolonne im Quadrat
Engineers like to draw a distillation as a path on a map. With four liquids and a reaction that map gets crowded, unless you use a trick by Michael Doherty and his students: don't count the molecules, count the parts that the reaction only swaps around. Then two numbers are enough. To the right there is more acetate, upwards there is more butyl. Every corner is one pure liquid. The textbook examples often came out as triangles. This one is a square, because two liquids go in and two others come out.|||Ingenieure zeichnen eine Destillation gern als Weg auf einer Karte. Mit vier Flüssigkeiten und einer Reaktion wird diese Karte schnell voll, es sei denn, man nimmt einen Trick von Michael Doherty und seinen Studenten: Zähle nicht die Moleküle, sondern die Bausteine, die von der Reaktion nur vertauscht werden. Dann reichen zwei Zahlen. Nach rechts gibt es mehr Acetat, nach oben mehr Butyl. Jede Ecke ist eine reine Flüssigkeit. Die Beispiele im Lehrbuch wurden oft Dreiecke. Das hier ist ein Quadrat, weil zwei Flüssigkeiten hineingehen und zwei andere herauskommen.
Square map with a pure liquid at each corner, thin boiling curves and the path of the column from the top to the boiler|||Quadratische Karte mit einer reinen Flüssigkeit an jeder Ecke, dünnen Siedekurven und dem Weg der Kolonne vom Kopf bis zum Verdampfer
Down past the catalyst|||Durch die Katalysatorseite
Down past the side draw|||Durch die Abzugsseite
Show the triangle</button>|||Dreieck zeigen</button>
Walk down the column|||Geh die Kolonne hinunter
<output id="sn" for="sv">The top|||<output id="sn" for="sv">Ganz oben
The thick line is the virtual column, one dot per stage, white where the catalyst is. The thin lines show where a mixture goes if you just boil it and the reaction always has time to finish. They all begin at the same point on the lower edge, where methyl acetate and methanol boil together as one. The top of the column ends up right next to it, and that is why the top product never gets pure.|||Die dicke Linie ist die virtuelle Kolonne, ein Punkt pro Trennstufe, weiß dort, wo der Katalysator ist. Die dünnen Linien zeigen, wohin ein Gemisch wandert, wenn man es einfach kocht und die Reaktion immer genug Zeit hat. Sie beginnen alle am selben Punkt auf der unteren Kante, wo Methylacetat und Methanol gemeinsam sieden wie eine einzige Flüssigkeit. Der Kopf der Kolonne landet direkt daneben, und deshalb wird das Kopfprodukt nie rein.
The corners of the triangle are the three products: top, side and bottom. All the feed together is the cross, and it has to lie inside. The closer it is to a corner, the more leaves there: 64% at the top, 30% at the bottom and only 6% at the side.|||Die Ecken des Dreiecks sind die drei Produkte: Kopf, Seite und Sumpf. Alles, was hineingeht, ist zusammen das Kreuz, und das muss innen liegen. Je näher es an einer Ecke liegt, desto mehr kommt dort heraus: 64 % oben, 30 % unten und nur 6 % an der Seite.
What the controller is worth|||Was der Regler wert ist
The heat and the methyl acetate are compared with the first set point that worked, not with a real plant. The off-spec hours come from the same six disturbances for all three. A cheap set point without the controller is a trap: it saves money until something changes.|||Wärme und Methylacetat sind mit dem ersten Betriebspunkt verglichen, der funktioniert hat, nicht mit einer echten Anlage. Die Stunden mit unreinem Produkt stammen bei allen dreien aus denselben sechs Störungen. Ein billiger Betriebspunkt ohne Regler ist eine Falle: Er spart Geld, bis sich etwas ändert.
Watch it learn|||Schau ihm beim Lernen zu
This model isn't what you'd find in industry. It is a full physical model, the kind a good engineer builds in months, and it knows from the start that it is looking at a column like this one. It starts with what a textbook knows: every molecule that enters must leave or react, and how four liquids boil. What a textbook doesn't know is this particular column. That is packed into 12 numbers, such as how well the packing separates, how active the catalyst is and how the vapour splits at the wall. They are hard to measure directly, so the model has to learn them.|||Dieses Modell ist nicht das, was man in der Industrie findet. Es ist ein vollständiges physikalisches Modell, wie es ein guter Ingenieur in Monaten baut, und es weiß von Anfang an, dass es eine Kolonne wie diese vor sich hat. Das Modell beginnt mit dem, was im Lehrbuch steht: Jedes Molekül, das hineingeht, muss wieder heraus oder reagieren, und wie vier Flüssigkeiten sieden. Was kein Lehrbuch weiß, ist diese eine Kolonne. Das steckt in 12 Zahlen, zum Beispiel wie gut die Packung trennt, wie aktiv der Katalysator ist und wie sich der Dampf an der Trennwand aufteilt. Direkt messen lassen sie sich schlecht, also muss das Modell sie lernen.
<b>Predict</b>Run the model over the hours that have been recorded.|||<b>Vorhersagen</b>Lass das Modell über die aufgezeichneten Stunden laufen.
<b>Compare</b>Hold it against the readings, one set every half hour.|||<b>Vergleichen</b>Halte es gegen die Messwerte, alle halbe Stunde ein Satz.
<b>Adjust</b>Move the 12 numbers a little, so that the misses get smaller. Moving far from the textbook costs extra.|||<b>Anpassen</b>Verschiebe die 12 Zahlen ein wenig, damit die Fehler kleiner werden. Weit weg vom Lehrbuch kostet extra.
<b>Test</b>Try it on days and step tests it has never seen. Only this counts.|||<b>Testen</b>Probier es an Tagen und Sprungversuchen, die es nie gesehen hat. Nur das zählt.
How much of the column has it seen?|||Wie viel hat es von der Kolonne gesehen?
<output id="so" for="st">nothing yet|||<output id="so" for="st">noch nichts
aria-live="polite">Loading…|||aria-live="polite">Lädt …
A step test it has never seen|||Ein Sprungversuch, den es nie gesehen hat
Purity of both products over 30 hours, real column and model|||Reinheit beider Produkte über 30 Stunden, Kolonne und Modell
A step test means: change one thing suddenly, leave everything else alone, and watch what happens. In the first three you change a setting yourself. The last one is a disturbance: it comes from outside. Pick one. The solid lines are the virtual column, the dotted ones are what the model expects.|||Sprungversuch heißt: eine Sache plötzlich ändern, alles andere in Ruhe lassen und zuschauen. Bei den ersten drei änderst du selbst eine Einstellung. Der letzte ist eine Störung: Sie kommt von außen. Such dir einen aus. Die durchgezogenen Linien sind die virtuelle Kolonne, die gepunkteten das, was das Modell erwartet.
How far off is it on eight normal days?|||Wie weit liegt es an acht normalen Tagen daneben?
Error in the butyl acetate impurity against hours of data, for two kinds of model|||Fehler bei der Verunreinigung im Butylacetat über der Datenmenge, für zwei Arten von Modell
Two models get the same data and learn from it. Then both have to predict eight normal days that they have never seen. The chart shows how far off they are on the butyl acetate impurity, so lower is better: 10× means ten times too high or too low. The yellow one starts with physics and chemistry. The red one knows none of that and only looks for patterns in the data. After four days the red one was worse than after two, probably because it had seen too few situations.|||Zwei Modelle bekommen dieselben Daten und lernen daraus. Dann müssen beide acht normale Tage vorhersagen, die sie nie gesehen haben. Das Bild zeigt, wie weit sie bei der Verunreinigung im Butylacetat danebenliegen, niedriger ist also besser: 10× heißt zehnmal zu hoch oder zu niedrig. Das gelbe beginnt mit Physik und Chemie. Das rote weiß davon nichts und sucht nur nach Mustern in den Daten. Nach vier Tagen war das rote schlechter als nach zwei, wahrscheinlich weil es zu wenige Situationen gesehen hatte.
Now let it steer|||Jetzt lass es steuern
This controller doesn't use the physical model. It works the way industry does: a linear model from step tests. Six days in which everything goes slowly wrong: the catalyst dies by a quarter, methanol gets into the feed, the vapour shifts, the feed drops. Nobody tells the controllers. How many hours is a product below 99.5%?|||Dieser Regler benutzt das physikalische Modell nicht. Er arbeitet, wie es in der Industrie üblich ist: mit einem linearen Modell aus Sprungtests. Sechs Tage, an denen langsam alles schiefgeht: Der Katalysator verliert ein Viertel, Methanol gerät in den Zulauf, der Dampf verschiebt sich, der Zulauf sinkt. Den Reglern sagt das niemand. Wie viele Stunden liegt ein Produkt unter 99,5 %?
The fixed controller. Once methanol is in the feed, it adds more and more heat until it hits its limit.|||Der feste Regler. Sobald Methanol im Zulauf ist, heizt er immer mehr, bis er an seine Grenze stößt.
The same controller with one extra line: never use more than 70% heat.|||Derselbe Regler mit einer Zeile mehr: nie mehr als 70 % Wärme.
The learning controller. Nobody gave it that line. It noticed that heat hurts the butyl acetate later on, more than the fixed one thinks.|||Der lernende Regler. Die Zeile hat ihm niemand gegeben. Er hat gemerkt, dass Wärme dem Butylacetat später schadet, mehr als der feste glaubt.
Butyl acetate purity and heat over six days for three controllers|||Reinheit des Butylacetats und Wärme über sechs Tage für drei Regler
The learning controller watches what its own moves do, and slowly changes how much it believes in each of them. When it isn't sure, it falls back on what the fixed one knows. It isn't always right: checked against the changed column, three of its six beliefs about its own moves were good or at least pointed the right way, and three were wrong. It was also too sure of itself. Its worst dip was also a little deeper.|||Der lernende Regler schaut, was seine eigenen Eingriffe bewirken, und ändert langsam, wie sehr er an jeden davon glaubt. Wenn er unsicher ist, greift er auf das zurück, was der feste weiß. Er hat nicht immer recht: An der veränderten Kolonne geprüft, waren drei seiner sechs Annahmen über die eigenen Eingriffe gut oder zeigten zumindest in die richtige Richtung, drei waren falsch. Er war sich auch zu sicher. Und sein schlimmster Einbruch war etwas tiefer.
Into the control room|||In die Messwarte
So far the column was too well behaved. Now the valves stick, thermocouples drift, the GC comes late and somebody changes the barrel. Three controllers run live on three identical columns, and you make the trouble.|||Bisher war die Kolonne zu brav. Jetzt klemmen die Ventile, Thermoelemente driften, der GC kommt zu spät und jemand wechselt das Fass. Drei Regler laufen live auf drei gleichen Kolonnen, und den Ärger machst du.
<a class="go" href="live/">Open the control room</a>|||<a class="go" href="live/de/">Messwarte öffnen</a>
So how good is it?|||Und wie gut ist es wirklich?
It saw the cliff before it learned anything|||Es sah den Abgrund, bevor es etwas gelernt hatte
We made ten small changes with all controls off, and seven of them ruined a product. The untaught textbook model already saw all seven coming, without a false alarm. The cliff is in the physics. The data-only model, a usual linear one, saw none after ten days of data.|||Wir haben zehn kleine Änderungen gemacht, alle Regler aus, und sieben davon haben ein Produkt ruiniert. Schon das ungelernte Lehrbuchmodell sah alle sieben kommen, ohne Fehlalarm. Der Abgrund steckt in der Physik. Das Modell, das nur Daten kennt, ein übliches lineares, sah nach zehn Tagen Daten keinen einzigen.
Learning makes it precise, not wise|||Lernen macht es genau, nicht weise
With ten days of data it is much closer on purities, and its warnings are typically 3 hours off instead of 6. But a little data can hurt: after two days it caught only five of the seven. After ten days it still gives one false alarm. And when you take 3% less off the top, it sees the butyl acetate go but not the methanol crash that follows.|||Mit zehn Tagen Daten liegt es bei den Reinheiten viel näher, und seine Warnungen sind typischerweise 3 statt 6 Stunden daneben. Aber wenig Daten können schaden: Nach zwei Tagen erkannte es nur fünf der sieben. Nach zehn Tagen gibt es immer noch einen Fehlalarm. Und wenn man oben 3 % weniger abzieht, sieht es zwar das Butylacetat kippen, aber nicht den Methanol-Absturz danach.
It notices when the column changes|||Es merkt, wenn sich die Kolonne verändert
We secretly shifted the vapour split by 0.019. After three days the model had found 0.022, from ordinary readings alone. When we secretly weakened the catalyst by 20%, it found only about half of that.|||Wir haben die Dampfaufteilung heimlich um 0,019 verschoben. Nach drei Tagen hatte das Modell 0,022 gefunden, nur aus gewöhnlichen Messwerten. Als wir den Katalysator heimlich um 20 % schwächten, fand es nur etwa die Hälfte davon.
Does it steer better?|||Steuert es besser?
When many things change, yes. But most of that gain also comes from one simple heat limit, which we only thought of after seeing the learning controller. On single upsets it had about as many bad hours as the fixed one, with 8% less heat. We also let it make small test moves to learn faster. They helped a little on single upsets and did harm on quiet days. And a real column would be a harder test than a simulated one.|||Wenn sich vieles ändert, ja. Aber der größte Teil dieses Gewinns kommt auch von einer einfachen Wärmegrenze, auf die wir erst kamen, als wir den lernenden Regler gesehen hatten. Bei einzelnen Störungen hatte er etwa so viele schlechte Stunden wie der feste, mit 8 % weniger Wärme. Wir haben ihn auch kleine Testbewegungen machen lassen, damit er schneller lernt. Die halfen bei einzelnen Störungen ein wenig und schadeten an ruhigen Tagen. Und eine echte Kolonne wäre eine härtere Prüfung als eine simulierte.
Everything here is calculated, nothing was measured. The column is a model built mostly from published data. Vapour pressures and heats have been checked against the NIST data: the pressures differ by at most 0.7%. Its size follows the laboratory column described in the 2006 INSERT paper. Number of stages, hold-ups and vapour split are assumptions, and the reaction rates were measured at much lower temperatures than the column runs at. The number of stages in the learning model was set after a first look at the training data, so its textbook start is not completely blind.|||Hier ist alles berechnet, nichts gemessen. Die Kolonne ist ein Modell, das überwiegend auf veröffentlichten Daten beruht. Dampfdrücke und Wärmewerte sind mit den Daten von NIST verglichen: Die Drücke weichen höchstens 0,7 % ab. Ihre Größe folgt der Laborkolonne aus der INSERT-Veröffentlichung von 2006. Stufenzahl, Flüssigkeitsinhalt und Dampfaufteilung sind Annahmen, und die Reaktionsgeschwindigkeiten wurden bei viel niedrigeren Temperaturen gemessen, als sie in der Kolonne herrschen. Die Stufenzahl im lernenden Modell wurde nach einem ersten Blick auf die Trainingsdaten festgelegt, sein Lehrbuchstart ist also nicht ganz blind.
Sources: Sander et al.|||Quellen: Sander et al.
Steinigeweg and Gmehling|||Steinigeweg und Gmehling
This page is private work and not connected to BASF.|||Diese Seite ist ein privates Projekt und steht in keiner Verbindung zur BASF.
The equations of this column</a>|||Die Gleichungen dieser Kolonne</a>
The math of the square</a>|||Die Mathematik des Quadrats</a>
The math of the controller</a>|||Die Mathematik des Reglers</a>
The math of the learning, and what it learned</a>|||Die Mathematik des Lernens, und was es gelernt hat</a>
The math of the learning controller</a>|||Die Mathematik des lernenden Reglers</a>
All equations and parameters</a>|||Alle Gleichungen und Parameter</a>
Simulation, 3D model, drawings and first draft of the text: Claude, with Michael Wartmann.|||Simulation, 3D-Modell, Zeichnungen und erster Textentwurf: Claude, mit Michael Wartmann.
'Heat, compared with the first set point'|||'Wärme, verglichen mit dem ersten Betriebspunkt'
'42% less'|||'42 % weniger'
'Methyl acetate feed'|||'Zulauf an Methylacetat'
'18% less'|||'18 % weniger'
'Hours with an impure product, out of 324: with the controller'|||'Stunden mit unreinem Produkt, von 324: mit Regler'
'The same cheap set point without the controller'|||'Derselbe billige Betriebspunkt ohne Regler'
'The expensive first set point'|||'Der teure erste Betriebspunkt'
'You change something'|||'Du änderst etwas'
'Take 3% less off the top'|||'Oben 3 % weniger abziehen'
'Take 3% more off the top'|||'Oben 3 % mehr abziehen'
'Liquid split from 0.31 to 0.32'|||'Flüssigkeitsaufteilung von 0,31 auf 0,32'
'Liquid split from 0.31 to 0.30'|||'Flüssigkeitsaufteilung von 0,31 auf 0,30'
'Heat down 5%'|||'5 % weniger heizen'
'Heat up 5%'|||'5 % mehr heizen'
'Something happens to you'|||'Dir passiert etwas'
'3% more methyl acetate arrives'|||'Es kommt 3 % mehr Methylacetat an'
'3% less methyl acetate arrives'|||'Es kommt 3 % weniger Methylacetat an'
'The vapour splits 5% differently'|||'Der Dampf teilt sich 5 % anders auf'
NAME=['methyl acetate','butanol','butyl acetate','methanol']|||NAME=['Methylacetat','Butanol','Butylacetat','Methanol']
'Whole plant'|||'Ganze Anlage'
'Ground floor'|||'Erdgeschoss'
'First floor'|||'Erster Stock'
'Top floor'|||'Oberster Stock'
'Boiler'|||'Verdampfer'
'Product room'|||'Produktraum'
'The two in the middle'|||'Die zwei in der Mitte'
'Inside the packing'|||'In der Packung'
aria-pressed="false">Take the insulation off</button>|||aria-pressed="false">Isolierung abnehmen</button>
'Put the insulation on':'Take the insulation off'|||'Isolierung anbringen':'Isolierung abnehmen'
['excess,','recycled']|||['Überschuss,','zurück']
['methanol',y[0].toFixed(1)+'%']|||['Methanol',y[0].toFixed(1).replace('.',',')+' %']
['butyl','acetate',y[1].toFixed(1)+'%']:['butyl acetate',y[1].toFixed(1)+'%']|||['Butyl-','acetat',y[1].toFixed(1).replace('.',',')+' %']:['Butylacetat',y[1].toFixed(1).replace('.',',')+' %']
['butanol'],'right',1|||['Butanol'],'right',1
['methyl','acetate'],'right',1|||['Methyl-','acetat'],'right',1
g.fillText('reaction'|||g.fillText('Reaktion'
(j/2).toFixed(j%2?1:0)+' h'|||(j/2).toFixed(j%2?1:0).replace('.',',')+' h'
$('m').textContent=y[0].toFixed(1)+'%';$('b').textContent=y[1].toFixed(1)+'%'|||$('m').textContent=y[0].toFixed(1).replace('.',',')+' %';$('b').textContent=y[1].toFixed(1).replace('.',',')+' %'
'The controller is on. Press run.':'The column is calm. Press run.'|||'Der Regler ist an. Lass laufen.':'Die Kolonne ist ruhig. Lass laufen.'
`Both products are ruined. It started after ${f/2} hours.`|||`Beide Produkte sind ruiniert. Es begann nach ${(''+f/2).replace('.',',')} Stunden.`
`${y[0]<99?'The methanol':'The butyl acetate'} is off. It started after ${f/2} hours.`|||`${y[0]<99?'Das Methanol':'Das Butylacetat'} ist verdorben. Es begann nach ${(''+f/2).replace('.',',')} Stunden.`
'Thirty hours and nobody noticed anything. That is what a controller is for.':'You got away with it.'|||'Dreißig Stunden, und niemand hat etwas gemerkt. Genau dafür ist ein Regler da.':'Glück gehabt.'
'Looks fine so far. Watch the colours, not the numbers.':'Looks fine so far.'|||'Sieht noch gut aus. Achte auf die Farben, nicht auf die Zahlen.':'Sieht noch gut aus.'
'Pause':j>=60?'Run again':j?'Continue':'Run 30 hours'|||'Pause':j>=60?'Noch einmal':j?'Weiter':'30 Stunden laufen lassen'
The column data did not load. Please reload the page.|||Die Daten der Kolonne wurden nicht geladen. Bitte lade die Seite neu.
dm:'3% less off the top',dp:'3% more off the top',sp:'Liquid split 0.31 to 0.32',fp:'5% more butanol arrives'|||dm:'Oben 3 % weniger',dp:'Oben 3 % mehr',sp:'Flüssigkeit 0,31 auf 0,32',fp:'Es kommt 5 % mehr Butanol an'
['nothing yet','6 hours','12 hours','1 day','2 days','4 days','10 days']|||['noch nichts','6 Stunden','12 Stunden','1 Tag','2 Tage','4 Tage','10 Tage']
['0','6 h','12 h','1 d','2 d','4 d','10 d']|||['0','6 h','12 h','1 T','2 T','4 T','10 T']
const f=v=>v>=10?Math.round(v):v.toFixed(1),tr=bad(r),tm=bad(m);|||const f=v=>v>=10?Math.round(v):v.toFixed(1).replace('.',','),k_=v=>(''+v).replace('.',','),tr=bad(r),tm=bad(m);
`On normal days its butyl acetate impurity is off by a factor of ${f(L.phys[n])}.`:`Textbook guesses only: its butyl acetate impurity is off by a factor of ${f(L.phys[0])}.`|||`An normalen Tagen liegt es bei der Verunreinigung im Butylacetat um den Faktor ${f(L.phys[n])} daneben.`:`Nur Lehrbuch: Bei der Verunreinigung im Butylacetat liegt es um den Faktor ${f(L.phys[0])} daneben.`
' In this step test '|||' In diesem Sprungversuch '
'nothing happens, and the model agrees.':'nothing happens, but the model expects trouble. A false alarm.'|||'passiert nichts, und das Modell sieht es auch so.':'passiert nichts, aber das Modell erwartet Ärger. Ein Fehlalarm.'
'a product goes bad, and the model misses it.':`the first product starts to go bad after ${tr} h. The model says ${tm} h.`|||'verdirbt ein Produkt, und das Modell übersieht es.':`verdirbt das erste Produkt nach ${k_(tr)} h. Das Modell sagt ${k_(tm)} h.`
h==30?' hours':''|||h==30?' Std.':''
y="20">purity, %</text>|||y="20">Reinheit, %</text>
y="5">column</text>|||y="5">Kolonne</text>
y="27">model</text>|||y="27">Modell</text>
font-weight:700">methanol</tspan>  <tspan|||font-weight:700">Methanol</tspan>  <tspan
font-weight:700">butyl acetate</tspan>|||font-weight:700">Butylacetat</tspan>
times too high or too low</text>|||mal zu hoch oder zu niedrig</text>
>knows physics</text>|||>kennt Physik</text>
>data only</text>|||>nur Daten</text>
The learning data did not load. Please reload the page.|||Die Lerndaten wurden nicht geladen. Bitte lade die Seite neu.
MN=['Methyl acetate','Butanol','Butyl acetate','Methanol']|||MN=['Methylacetat','Butanol','Butylacetat','Methanol']
>boils at ${|||>siedet bei ${
${sm?'acetate →':'more acetate →'}|||${sm?'Acetat →':'mehr Acetat →'}
>more butyl →<|||>mehr Butyl →<
'start','feed']|||'start','Zulauf']
'end','top']|||'end','Kopf']
'start','side']|||'start','Seite']
'end','bottom']|||'end','Sumpf']
'The top':n<16?'Upper column'|||'Ganz oben':n<16?'Obere Kolonne'
'In the catalyst':'Catalyst side of the wall'|||'Im Katalysator':'Katalysatorseite'
'At the side draw':'Side draw side of the wall'|||'Am Seitenabzug':'Abzugsseite'
'Lower column':'The boiler'|||'Untere Kolonne':'Im Verdampfer'
.05?'<1':Math.round(r[i])}%</b>|||.05?'<1':Math.round(r[i])} %</b>
tri?'Hide the triangle':'Show the triangle'|||tri?'Dreieck ausblenden':'Dreieck zeigen'
CN={fixed:'fixed',cap:'heat limit',learn:'learning'}|||CN={fixed:'fest',cap:'Wärmegrenze',learn:'lernend'}
[[6,'catalyst fades'],[48,'methanol in feed'],[96,'vapour shifts'],[120,'less feed']]|||[[6,'Katalysator lässt nach'],[48,'Methanol im Zulauf'],[96,'Dampf verschiebt sich'],[120,'weniger Zulauf']]
d==6?'day 6':d|||d==6?'Tag 6':d
A: catalyst fades. B: methanol in the feed. C: vapour shifts. D: less feed. |||A: Katalysator lässt nach. B: Methanol im Zulauf. C: Dampf verschiebt sich. D: weniger Zulauf. 
y="${A[1]-8}">butyl acetate, %</text>|||y="${A[1]-8}">Butylacetat, %</text>
>too dirty</text>|||>zu unrein</text>
heat, % of the first set point</text>|||Wärme, % des ersten Betriebspunkts</text>
'text-anchor="end">${v}</text>`);|||'text-anchor="end">${v}</text>`);
'''
miss=[]
for l in T.strip('\n').split('\n'):
    if '|||' not in l:continue
    a,b=l.split('|||')
    if a==b:continue
    if a not in s:miss.append(a[:90]);continue
    s=s.replace(a,b)
# 3D labels, paths, pictures with German labels
s=s.replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="../">',1)
s=s.replace('<script src="plant3d.js">','<script>window.T3={"Methyl acetate":"Methylacetat","Butyl acetate":"Butylacetat","Product room":"Produktraum","Top product":"Kopfprodukt","feed":"Einsatzstoff","feed, 200 L":"Einsatz, 200 L","full, 162 kg":"voll, 162 kg","full, 186 kg":"voll, 186 kg","product":"Produkt","product, 200 L":"Produkt, 200 L","side draw":"Seitenabzug"}</script>\n<script src="plant3d.js">')
s=s.replace('src="pics/','src="pics/de-').replace('href="math/','href="math/de/')
if miss:sys.exit('no match for:\n'+'\n'.join(miss))
open(H+'/index.html','w',encoding='utf8').write(s);print('ok',len(s))
