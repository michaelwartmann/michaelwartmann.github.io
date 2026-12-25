// The drawings: every ingredient is one symbol in a 100 x 100 box, standing on y = 92. The way of drawing (body, ball, shine ...) and five foods come from Frischeplatz.
// To add an ingredient, add a line to ART. recipe.js names it by its key.
let clipN = 0;
const body = (d, base, shade, dx = -7, dy = -4) => { const i = "c" + clipN++;
  return `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})"><path d="${d}" fill="${shade}"/><path d="${d}" fill="${base}" transform="translate(${dx} ${dy})"/></g>`; };
const E = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const ball = (x, y, r, a, b) => body(E(x, y, r), a, b, -r * .18, -r * .14);
const shine = (x, y, a, b, r = -30, o = .45) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity="${o}"/>`;
const line = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c) => `<path d="${d}" fill="${c}"/>`;
const rot = (s, a, x = 50, y = 50) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
const at = (s, x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
const leaf = (x, y, k, a, c = "#5f9a3c", v = "#3f7429") => at(fill("M0 0C6-14 24-18 36-8C28 6 12 10 0 0Z", c) + line("M3-1C13-5 22-7 30-7", v, 1.6), x, y, k, a);
const big = (x, y, k, a, c, v) => at(fill("M0 0C-20-14-22-44 0-62C22-44 20-14 0 0Z", c) + line("M0 0V-50M0-14L-9-24M0-14L9-24M0-28L-8-37M0-28L8-37", v, 1.8), x, y, k, a);
const carrot = (x, a) => rot(body(`M${x} 26C${x + 11} 26 ${x + 12} 34 ${x + 9} 48C${x + 6} 66 ${x + 3} 82 ${x} 95C${x - 3} 82 ${x - 6} 66 ${x - 9} 48C${x - 12} 34 ${x - 11} 26 ${x} 26Z`, "#f08a2c", "#c9611a", -4, 0) + line(`M${x - 8} 42h6M${x + 1} 54h6M${x - 6} 66h5`, "#c9611a", 1.8) + line(`M${x - 3} 26l-3-9M${x} 26v-11M${x + 3} 26l3-9`, "#5f9a3c", 3.4), a, x, 60);
const bodyG = (d, c) => `<path d="${d}" fill="${c}" opacity=".7"/>`;
const jar = (c, lid, inside) => `<path d="M24 34H76C80 40 80 46 80 52V84C80 90 76 92 72 92H28C24 92 20 90 20 84V52C20 46 20 40 24 34Z" fill="${c}"/>` + inside + line("M27 46V80", "#fff", 4) + body("M22 18H78V34H22Z", lid, "#0003", -3, -4) + `<path d="M22 18H78V34H22Z" fill="${lid}" opacity=".82"/>`;
const bottle = (c, cap, label) => body("M42 26H58V38C70 44 72 52 72 60V86C72 90 70 92 66 92H34C30 92 28 90 28 86V60C28 52 30 44 42 38Z", c, "#0004", -5, 0) + `<path d="M42 26H58V38C70 44 72 52 72 60V86C72 90 70 92 66 92H34C30 92 28 90 28 86V60C28 52 30 44 42 38Z" fill="${c}" opacity=".8"/>` + fill("M40 14H60V28H40Z", cap) + fill("M30 60H70V80H30Z", label) + line("M35 52V56", "#fff", 4);

const ART = {
apple: body("M50 31C38 21 14 27 14 53C14 77 32 92 42 92C47 92 48 90 50 90C52 90 53 92 58 92C68 92 86 77 86 53C86 27 62 21 50 31Z", "#d8392f", "#a3211f") + fill("M38 32C44 37 56 37 62 32C56 29 44 29 38 32Z", "#8c1a1a") + line("M50 33C50 23 52 17 56 11", "#6b4a2b", 4) + leaf(53, 22, .9, 4) + shine(28, 47, 5, 11, 24),
mushroom: body("M40 54H62C61 68 66 80 64 88C60 93 42 93 38 88C36 80 41 68 40 54Z", "#f3e8d4", "#d2c1a2") + body("M50 18C74 18 88 36 88 52C88 60 74 62 50 62C26 62 12 60 12 52C12 36 26 18 50 18Z", "#d9b58a", "#ab8458") + fill("M18 57C30 62 70 62 82 57C74 66 62 68 50 68C38 68 26 66 18 57Z", "#8c684a") + shine(32, 36, 5, 11, 50, .4),
onion: line("M42 91l-3 6M50 92v6M58 91l3 6", "#c9b48a", 2.4) + body("M50 8C52 22 58 28 70 36C86 46 90 60 82 74C74 88 62 92 50 92C38 92 26 88 18 74C10 60 14 46 30 36C42 28 48 22 50 8Z", "#d08a35", "#a05f1c") + line("M50 20C40 40 34 66 44 90M50 20C60 40 66 66 56 90M44 32C24 46 20 68 30 84M56 32C76 46 80 68 70 84", "#b56f22", 2) + shine(28, 58, 3, 10, 14, .4),
garlic: line("M44 91l-2 5M50 92v5M56 91l2 5", "#c9b48a", 2) + body("M46 8H55C54 24 60 32 72 42C88 56 84 82 68 90C58 94 42 94 32 90C16 82 12 56 28 42C40 32 47 24 46 8Z", "#f7efe2", "#d3c3b8") + line("M50 26C42 44 38 70 44 90M50 26C58 44 62 70 56 90M46 34C28 50 22 70 30 86M54 34C72 50 78 70 70 86", "#c9b1ba", 2) + fill("M46 8H55L54 18H47Z", "#d9c6a0"),
orange: ball(41, 56, 35, "#f28e1c", "#cf6b10") + [[26, 50], [36, 72], [48, 40], [54, 62], [30, 62], [44, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#cf6b10"/>`).join("") + fill("M38 23l3-5l3 5l5 1l-8 5l-8-5Z", "#5f9a3c") + shine(23, 42, 4, 9, 34) + ball(74, 71, 21, "#f28e1c", "#cf6b10") + fill(E(74, 71, 18), "#fff0d2") + [...Array(8)].map((_, i) => rot(fill("M74 69L69 57C72 55 76 55 79 57Z", "#f9a63a"), i * 45, 74, 71)).join(""),
"carrot": rot(carrot(50, 0), 24, 50, 60),
cabbage: body("M50 6C66 8 80 26 80 46C80 70 70 92 50 92C30 92 20 70 20 46C20 26 34 8 50 6Z", "#bcd98a", "#84ad55") + body("M50 26C60 34 64 52 62 72C61 84 58 92 50 92C42 92 39 84 38 72C36 52 40 34 50 26Z", "#f6f7e6", "#d5dfb6", -3, 0) + line("M50 30V88M50 44L36 30M50 44L64 30M50 58L30 44M50 58L70 44M50 72L28 60M50 72L72 60", "#dfeabf", 2.4) + shine(30, 36, 3, 9, 16, .4),
leafcut: body("M8 78C10 52 28 32 52 30C76 32 90 52 92 78C76 90 24 90 8 78Z", "#cfe39f", "#94b965", -3, -3) + line("M50 84V40M50 66L28 52M50 66L72 52", "#f4f7df", 5),
lotus: ball(50, 56, 37, "#f3e3cf", "#d0b093") + fill(E(48, 54, 31), "#fbf1e2") + [0, 1, 2, 3, 4, 5, 6].map(i => rot(fill("M48 29C54 29 55 42 48 44C41 42 42 29 48 29Z", "#a67c5f"), i * 51.4, 48, 54)).join("") + fill(E(48, 54, 3.4), "#a67c5f"),
daikon: rot(body("M50 24C66 24 70 36 68 52C66 74 58 92 50 99C42 92 34 74 32 52C30 36 34 24 50 24Z", "#fbf8ee", "#d8d6c4", -4, 0) + fill("M33 40C36 26 64 26 67 40C62 34 38 34 33 40Z", "#cfe0a4") + line("M42 25L32 4M48 24L46 2M54 24L60 3M59 26L74 9", "#6aa84a", 5), 28, 50, 56),
disc: ball(50, 58, 34, "#fdfbf3", "#d5d3c0") + fill(E(47, 55, 26), "#f4f2e4") + line("M47 36V44M47 66V74M28 55H36M58 55H66", "#e2e0cd", 2.4),
tofu: fill("M12 40L48 24L90 36L54 54Z", "#fffdf3") + fill("M12 40L54 54V92L12 76Z", "#f1e9d2") + fill("M54 54L90 36V74L54 92Z", "#dcd0b0") + line("M20 52l5 2M34 66l5 2M24 70l4 1M66 62l5-3M78 66l4-2", "#cbbd99", 2),
dried: body("M50 26C74 26 90 42 90 56C90 66 74 70 50 70C26 70 10 66 10 56C10 42 26 26 50 26Z", "#8a5a3a", "#5a3822") + line("M30 38l12 9 12-8 14 9M24 54l14 4 14-6 16 7M50 28v10", "#d5b48a", 3.4) + body("M42 68H58C58 78 60 84 56 90H44C40 84 42 78 42 68Z", "#b58e65", "#8a6643"),
ginger: body("M10 66C6 52 18 44 28 48C28 34 38 26 46 32C52 36 50 44 50 48C58 42 72 40 76 48C88 44 98 54 92 66C88 76 76 74 70 72C66 84 50 84 46 76C36 88 14 82 10 66Z", "#dcb274", "#ad8045") + line("M28 48C26 54 28 60 32 62M50 48C48 54 50 60 54 62M76 48C73 54 74 58 78 62", "#ad8045", 2.4) + shine(30, 56, 3, 7, 40, .35),
gslice: body(E(50, 58, 36, 28), "#eecb7d", "#b98c46") + fill(E(48, 55, 29, 21), "#f7df9f") + line("M34 52C42 46 54 46 62 52M38 62C46 58 54 58 60 62", "#dcb866", 2.4),
chili: rot(body("M30 26C44 20 56 30 60 46C64 62 74 74 90 78C74 88 48 80 38 62C30 48 26 36 30 26Z", "#c92a1e", "#8a1712", -3, -3) + line("M32 27C28 20 24 16 18 14", "#7d8a35", 6) + shine(42, 42, 2.6, 9, -24, .4), 6),
anise: [0, 1, 2, 3, 4, 5, 6, 7].map(i => rot(body("M50 56C43 44 44 24 50 14C56 24 57 44 50 56Z", "#a0582a", "#6c3716", -2, 0) + fill(E(50, 32, 3, 5), "#e0a659"), i * 45, 50, 56)).join("") + fill(E(50, 56, 6), "#5d2f12"),
pepper: [[30, 70, 11], [52, 76, 12], [73, 70, 11], [42, 54, 11], [63, 54, 11], [52, 38, 10]].map(([x, y, r]) => ball(x, y, r, "#a5402e", "#6d2418") + line(`M${x - 5} ${y - 4}C${x} ${y} ${x + 2} ${y} ${x + 5} ${y - 4}`, "#f1d7a8", 2)).join(""),
cinnamon: rot(body("M38 8H62V92H38Z", "#b06a35", "#7c4520", -6, 0) + line("M50 12V88", "#7c4520", 3) + fill("M38 8C42 2 48 2 50 8C52 2 58 2 62 8L58 13H42Z", "#d99a5f"), 32),
choco: body("M12 34L66 20L90 68L34 86Z", "#5d3420", "#38190c", -3, -3) + line("M30 30L52 80M48 25L70 74M20 51L74 36M27 68L82 52", "#38190c", 3) + shine(32, 40, 2, 7, 70, .3),
peel: line("M22 24C52 14 72 30 54 44C36 56 26 66 46 74C62 80 78 72 84 84", "#d86f10", 15) + line("M22 22C52 12 70 29 52 42C34 54 24 65 46 72C62 77 78 70 84 82", "#f7952a", 10),
chestnut: body("M50 18C58 30 86 38 86 64C86 82 70 90 50 90C30 90 14 82 14 64C14 38 42 30 50 18Z", "#7d3f1d", "#4e220d") + fill("M20 74C32 82 68 82 80 74C74 88 62 90 50 90C38 90 26 88 20 74Z", "#d3aa75") + shine(32, 50, 4, 11, 32, .45),
kraut: body("M8 82C8 60 28 48 50 48C72 48 92 60 92 82C78 94 22 94 8 82Z", "#eedf9f", "#c8b266", -3, -3) + line("M16 78C26 60 40 70 50 58M30 86C40 66 56 84 66 62M50 86C58 70 74 82 84 72M20 66C34 56 44 64 60 52M40 78C52 72 62 76 78 62", "#fbf4cd", 4) + line("M24 84C34 74 46 82 58 72M60 82C66 76 74 78 80 80", "#c8b266", 2.4),
furu: body("M20 34L52 24L84 34V72L52 86L20 72Z", "#f0e2b6", "#c9b478", -3, -3) + fill("M20 34L52 24L84 34L52 46Z", "#fbf3d6") + line("M52 46V84", "#d9c78f", 2.4) + [[32, 52], [40, 64], [66, 56], [74, 48], [62, 70]].map(([x, y]) => fill(E(x, y, 2.4), "#c9b478")).join(""),
furujar: jar("#f4e6bc", "#c0392b", [[32, 48], [50, 46], [36, 64], [55, 66], [42, 80]].map(([x, y]) => `<rect x="${x}" y="${y}" width="15" height="13" rx="2" fill="#fffaf0" stroke="#d9c78f" stroke-width="1.6"/>`).join("")),
paste: jar("#a81f14", "#e0a32b", line("M28 56C40 50 60 62 72 54M28 72C42 66 58 78 72 70", "#7a120b", 4) + [[36, 64], [58, 48], [62, 82]].map(([x, y]) => fill(E(x, y, 3), "#f0c06a")).join("")),
blob: body("M12 78C12 60 26 62 32 52C40 40 60 42 66 54C76 58 90 66 88 80C78 92 22 92 12 78Z", "#b3241a", "#7a120b") + [[34, 70], [50, 60], [64, 74], [46, 80]].map(([x, y]) => fill(E(x, y, 2.6), "#f0b46a")).join("") + shine(40, 56, 3, 8, 60, .4),
sesame: jar("#b98a4d", "#5a6b3a", line("M26 50C40 56 58 44 74 50", "#e0b981", 5)),
miso: jar("#ead29a", "#2f5d47", ""),
oil: bottle("#f0c440", "#8a6a2c", "#fffaf0"), soy: bottle("#3b1c12", "#b3241a", "#f3dfb0"), vinegar: bottle("#5b2a1c", "#2b2b2b", "#e8c9a0"),
water: bodyG("M24 26H72L68 92H28Z", "#d8eef6") + fill("M26 46H70L67 91H29Z", "#7fc0de") + line("M72 38C92 36 90 70 69 68", "#8fb9c9", 6) + line("M32 34L35 84", "#fff", 4) + line("M24 26H72", "#8fb9c9", 3),
stock: bodyG("M24 26H72L68 92H28Z", "#efe4cf") + fill("M26 44H70L67 91H29Z", "#c08a4d") + line("M72 38C92 36 90 70 69 68", "#a8957a", 6) + line("M32 34L35 84", "#fff", 4) + line("M24 26H72", "#a8957a", 3),
flour: body("M20 26L30 18H70L80 26V92H20Z", "#f5ead3", "#d3bf98", -4, 0) + line("M20 28H80", "#d3bf98", 3) + body("M30 46H70V78H30Z", "#d9b45b", "#b98f36", -3, 0) + line("M50 74V52M50 58L42 51M50 58L58 51M50 66L41 59M50 66L59 59", "#fff6dc", 3),
egg: body("M50 18C68 18 80 46 80 62C80 80 67 92 50 92C33 92 20 80 20 62C20 46 32 18 50 18Z", "#f1cfa6", "#cf9f70") + shine(36, 46, 5, 12, 20, .5),
yolk: fill("M8 64C8 50 28 40 50 42C76 40 94 54 92 68C88 84 68 88 48 86C26 88 8 80 8 64Z", "#fffdf4") + ball(50, 62, 18, "#f6b02c", "#dc8a14") + shine(43, 54, 3, 6, 50, .7),
butter: fill("M10 50L54 36L92 48L48 64Z", "#fff0a8") + fill("M10 50L48 64V86L10 72Z", "#f7d862") + fill("M48 64L92 48V70L48 86Z", "#e0b93c"),
salt: body("M34 34H66L72 92H28Z", "#eef4f6", "#bccdd4", -4, 0) + body("M34 34C34 16 66 16 66 34Z", "#9aa9b0", "#6d7c84") + [42, 50, 58].map(x => fill(E(x, 26, 2), "#3f4a50")).join("") + `<text x="49" y="72" text-anchor="middle" font-size="26" font-weight="700" fill="#5c6f78">S</text>`,
sugar: body("M14 56H86C86 78 70 92 50 92C30 92 14 78 14 56Z", "#4f86a8", "#356684", -5, -3) + body("M18 56C24 34 76 34 82 56Z", "#fffefb", "#dfe3e4") + line("M14 56H86", "#a9d0e3", 4),
scallion: line("M30 92C34 70 36 60 38 50M44 94C46 74 48 60 48 50M58 93C56 74 56 62 56 50", "#fbf9ec", 7) + line("M38 52C38 34 30 20 20 10M48 52C50 34 48 18 44 6M56 52C60 34 70 20 82 12M52 40C58 26 60 16 62 6", "#5f9a3c", 7),
slice: body("M16 34C40 14 78 28 86 62C74 84 40 88 26 80C38 66 34 46 16 34Z", "#fdf3cf", "#e6d28f", -2, -2) + line("M16 34C40 14 78 28 86 62C74 84 40 88 26 80", "#cf3a2c", 5) + fill(E(48, 56, 3, 5), "#6b3a1c"),
dough: body("M8 78C6 58 22 44 42 46C52 36 82 42 90 62C96 80 82 90 52 90C28 92 10 90 8 78Z", "#f8dc8c", "#d7ae52") + shine(34, 58, 4, 10, 60, .5),
noodle: line("M8 34C26 22 36 46 54 34C68 26 78 40 92 32M12 56C30 46 42 68 58 56C72 48 82 62 90 54M8 78C28 68 38 90 56 78C70 70 80 84 94 74", "#d7a83f", 11) + line("M8 32C26 20 36 44 54 32C68 24 78 38 92 30M12 54C30 44 42 66 58 54C72 46 82 60 90 52M8 76C28 66 38 88 56 76C70 68 80 82 94 72", "#fbe08b", 7.4)
};
{ const s = document.createElement("div");
  s.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ART).map(([k, v]) => `<symbol id="f-${k}" viewBox="0 0 100 100" overflow="visible">${v}</symbol>`).join("")}</svg>`;
  document.body.prepend(s.firstChild); }
