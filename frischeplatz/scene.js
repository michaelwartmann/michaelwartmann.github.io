// Frischeplatz: the kitchen, 400 x 400. Fridge on the left, worktop on the right, the cool dark cellar below.
const R = (x, y, w, h, c, r = 0, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${o}/>`;
const ROOMART = (() => {
  const tiles = [...Array(5)].map((_, i) => line(`M184 ${92 + i * 18}H400`, "#ecd3ab", 1)).join("") + [...Array(12)].map((_, i) => line(`M${194 + i * 18} 92V182`, "#ecd3ab", 1)).join("");
  const stones = [[0, 272, 62], [66, 272, 80], [150, 272, 58], [212, 272, 84], [300, 272, 100], [0, 296, 34], [38, 296, 72], [114, 296, 92], [210, 296, 56], [270, 296, 88], [362, 296, 38], [0, 320, 70], [74, 320, 60], [138, 320, 84], [226, 320, 70], [300, 320, 100], [0, 344, 44], [48, 344, 86], [138, 344, 60], [202, 344, 90], [296, 344, 70], [370, 344, 30], [0, 368, 80], [84, 368, 70], [158, 368, 90], [252, 368, 60], [316, 368, 84]].map(([x, y, w], i) => R(x, y, w, 20, ["#5d5049", "#64564e", "#574a44"][i % 3], 5)).join("");
  return `<g data-z="t">${R(0, 0, 400, 252, "url(#gW)")}${R(184, 92, 216, 92, "#fbe9cb")}${tiles}
${R(330, 14, 60, 74, "#fffaf0", 5)}${R(335, 19, 50, 64, "url(#gS)", 2)}<circle cx="371" cy="36" r="9" fill="#ffd64f"/>${fill("M335 70C345 58 356 62 364 70C372 62 380 62 385 66V83H335Z", "#7db35c")}${line("M360 19V83M335 51H385", "#fffaf0", 3.4)}
${R(206, 52, 116, 8, "#b9814a", 2)}${R(206, 58, 116, 3, "#8f5f31", 1)}${line("M218 60v9M310 60v9", "#8f5f31", 3)}
${R(212, 26, 18, 26, "#e9eef0", 4)}${R(212, 34, 18, 18, "#d9a24b", 3)}${R(210, 22, 22, 6, "#8f5f31", 2)}${R(236, 32, 16, 20, "#e9eef0", 4)}${R(236, 40, 16, 12, "#a9473a", 3)}${R(234, 28, 20, 6, "#8f5f31", 2)}
${fill("M290 52l-3-16h20l-3 16Z", "#cf7048")}${big(297, 38, .34, -30, "#5f9a3c", "#9dcb7d")}${big(297, 38, .38, 0, "#6bab46", "#a9d78a")}${big(297, 38, .34, 30, "#5f9a3c", "#9dcb7d")}
${R(184, 182, 216, 10, "#c58f56", 0)}${R(184, 190, 216, 4, "#94632f")}${R(184, 194, 216, 58, "#5e8a76")}${R(192, 201, 62, 44, "#6d9b86", 3)}${R(261, 201, 62, 44, "#6d9b86", 3)}${R(330, 201, 62, 44, "#6d9b86", 3)}${R(214, 207, 18, 4, "#f0d9a8", 2)}${R(283, 207, 18, 4, "#f0d9a8", 2)}${R(352, 207, 18, 4, "#f0d9a8", 2)}</g>
<g data-z="f">${R(12, 8, 174, 243, "#8fa5ad", 14)}${R(12, 8, 170, 243, "#e4ecef", 14)}${R(24, 20, 148, 218, "url(#gF)", 7)}${R(88, 20, 22, 4, "#fffbe0", 2)}
${R(24, 78, 148, 5, "#ffffff", 1)}${R(24, 82, 148, 2, "#9dbfce")}
${fill("M36 78V44l5-9h15l5 9v34Z", "#fffdf8")}${R(36, 54, 25, 13, "#4e8fc0")}${R(41, 31, 15, 5, "#4e8fc0", 1)}
${fill("M72 78V62L108 54V78Z", "#f8cd55")}${fill("M72 62L108 54L104 50L74 58Z", "#ffe08c")}<circle cx="84" cy="70" r="3" fill="#dca72f"/><circle cx="98" cy="65" r="4" fill="#dca72f"/><circle cx="99" cy="74" r="2" fill="#dca72f"/>
${R(120, 48, 20, 30, "#c8453b", 4)}${R(119, 43, 22, 7, "#f0e2c2", 2)}${R(122, 57, 16, 12, "#fff6e4", 2)}${R(146, 54, 16, 24, "#8fb06a", 4)}${R(145, 49, 18, 7, "#f0e2c2", 2)}
${R(24, 154, 148, 5, "#ffffff", 1)}${R(24, 158, 148, 2, "#9dbfce")}</g>
<g data-z="g">${R(24, 162, 148, 76, "#d3e9d4", 0)}${R(24, 162, 148, 10, "#b5d6bb")}</g>
${R(0, 251, 400, 15, "#b98a58")}${R(0, 263, 400, 5, "#7d5630")}
<g data-z="k">${R(0, 268, 400, 132, "#453a35")}${stones}${R(0, 268, 400, 132, "url(#gC)")}
<circle cx="250" cy="304" r="64" fill="url(#gL)"/>${line("M250 268V294", "#2b2320", 2)}<circle cx="250" cy="300" r="7" fill="#ffe3a0"/>
${fill("M400 268H346V292H364V318H382V344H400Z", "#8b6a45")}${fill("M346 292H364V297H346ZM364 318H382V323H364ZM382 344H400V349H382Z", "#5f452b")}
${R(16, 384, 326, 8, "#a57444", 1)}${R(16, 390, 326, 4, "#6d4925")}
${R(28, 352, 20, 32, "#d9e4e0", 5)}${R(28, 362, 20, 22, "#b3402f", 4)}${R(26, 347, 24, 7, "#c9a15c", 2)}${R(54, 356, 18, 28, "#d9e4e0", 5)}${R(54, 364, 18, 20, "#d9912f", 4)}${R(52, 351, 22, 7, "#c9a15c", 2)}
${fill("M284 384V352C284 344 288 342 288 336V324H296V336C296 342 300 344 300 352V384Z", "#35563f")}${R(286, 358, 12, 14, "#efe3c8", 1)}${fill("M308 384V352C308 344 312 342 312 336V324H320V336C320 342 324 344 324 352V384Z", "#6b2f3c")}${R(310, 358, 12, 14, "#efe3c8", 1)}</g>`;
})();
const DRAWER = `<g data-z="g">${R(19, 224, 158, 22, "#7fb793", 5)}${R(19, 221, 158, 21, "#bfe3c8", 5)}${R(19, 221, 158, 5, "#e4f5e6", 3)}${R(78, 230, 40, 6, "#f7fff8", 3)}</g>`;
{ const d = document.createElement("div"); d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gW" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fde8c4"/><stop offset="1" stop-color="#f6d6a4"/></linearGradient><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f3fbff"/><stop offset="1" stop-color="#c9e4f0"/></linearGradient><linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fd0ee"/><stop offset="1" stop-color="#d9f0f7"/></linearGradient><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2b2320" stop-opacity=".62"/><stop offset=".5" stop-color="#2b2320" stop-opacity=".18"/><stop offset="1" stop-color="#2b2320" stop-opacity=".45"/></linearGradient><radialGradient id="gL"><stop stop-color="#ffd98a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs></svg>`; document.body.prepend(d.firstChild); }
// where the food stands: centre, base line, size, and the square the picture zooms to
const SPOT = { f: [98, 154, 66, [36, 50, 124]], g: [98, 227, 66, [35, 126, 126]], t: [264, 182, 80, [200, 58, 130]], k: [166, 384, 84, [101, 270, 130]] };

const use = (k, x = 0, y = 0, s = 100) => `<use href="#f-${k}" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const holes = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#7fa7b5" opacity=".75"/>`).join("");
const ground = (w = 40) => `<ellipse cx="50" cy="93" rx="${w}" ry="4" fill="#000" opacity=".2"/>`;
// container drawings, in the food's own 100 x 100 box
const HOLD = {
  none: k => ground() + use(k, 0, k === "cucumber" || k === "courgette" ? 14 : 0),
  bowl: k => ground(32) + use(k, 9, -12, 58) + use(k, 34, -14, 58) + use(k, 20, 0, 62) + body("M-4 48H104C102 76 82 88 66 89V94H34V89C18 88-2 76-4 48Z", "#4f86a8", "#356684", -5, -3) + line("M-4 48H104", "#a9d0e3", 4) + line("M6 62C30 70 70 70 94 62", "#a9d0e3", 2.6),
  hook: k => line("M50-59V-26C58-26 60-14 50-12C46-11 43-13 42-17", "#59636a", 4) + use(k, -8, -19, 116),
  box: k => `<rect x="-6" y="24" width="112" height="69" rx="9" fill="#fff" opacity=".6"/>` + use(k, 13, 25, 73) + `<rect x="-6" y="24" width="112" height="69" rx="9" fill="#bfe3f2" fill-opacity=".12" stroke="#7fb2c8" stroke-width="2.4"/>` + line("M4 38V76", "#fff", 5) + R(-11, 15, 122, 13, "#3f86b0", 5) + R(-11, 15, 122, 5, "#6fb0d3", 3),
  cloth: k => ground(46) + use(k, 5, k === "radish" ? -26 : -13, 90) + body("M-8 56C6 48 16 60 30 54C44 48 54 62 70 54C84 48 96 54 108 58C104 72 108 84 102 92C80 96 20 96 -2 92C-8 82-4 70-8 56Z", "#eaf3f6", "#b7d0da", -5, -2) + line("M-5 66C12 60 22 70 38 64C52 60 64 72 80 64C90 60 98 62 105 66M-3 82C20 77 40 86 60 80C78 76 92 80 103 82", "#6fa6c4", 2.6) + [[14, 76], [48, 73], [80, 74]].map(([x, y]) => fill(`M${x} ${y - 6}C${x + 5} ${y} ${x + 4} ${y + 5} ${x} ${y + 5}C${x - 4} ${y + 5} ${x - 5} ${y} ${x} ${y - 6}Z`, "#3f8fc0")).join(""),
  paper: k => ground(40) + use(k, 2, -16, 52) + use(k, 42, -18, 54) + use(k, 22, -8, 56) + body("M8 40L16 33L24 40L33 33L42 40L50 33L58 40L67 33L76 40L84 33L92 40L89 93H11Z", "#cfa26b", "#a67a45", -5, 0) + line("M26 48L28 88M74 48L72 88", "#a67a45", 2),
  apple: k => ground(40) + use(k, -4, -20, 68) + use("apple", 48, -12, 52) + body("M4 40L13 33L22 40L32 33L41 40L50 33L59 40L68 33L78 40L87 33L96 40L93 93H7Z", "#cfa26b", "#a67a45", -5, 0) + line("M24 48L26 88M76 48L74 88", "#a67a45", 2),
  pbag: k => ground(44) + use(k, 9, 14, 82) + `<path d="M34 14C40 20 60 20 66 14L70 24C96 34 102 60 96 88C80 95 20 95 4 88C-2 60 4 34 30 24Z" fill="#e6f5fa" fill-opacity=".2" stroke="#8fb9c9" stroke-width="2.4"/>` + line("M33 24H67", "#d1543f", 5) + line("M14 48C16 42 20 38 24 36", "#fff", 5) + holes([[14, 66], [24, 84], [50, 87], [76, 84], [87, 66], [84, 48], [12, 78]]),
  basket: k => ground(46) + use(k, -2, -6, 58) + use(k, 46, -6, 58) + use(k, 20, -14, 62) + body("M-6 48H106L96 93H4Z", "#c69352", "#96682f", -4, 0) + [58, 69, 80].map(y => line(`M${-3 + (y - 48) * .2} ${y}H${103 - (y - 48) * .2}`, "#96682f", 2)).join("") + [12, 28, 44, 60, 76, 92].map(x => line(`M${x} 50L${50 + (x - 50) * .86} 91`, "#96682f", 2)).join("") + line("M-7 48H107", "#e0b675", 6),
  crate: k => ground(52) + R(-10, 40, 120, 20, "#5b3d20", 2) + use(k, -8, 0, 60) + use(k, 48, 0, 60) + use(k, 20, -8, 62) + R(-12, 52, 124, 12, "#c08a4d", 2) + R(-12, 67, 124, 12, "#b37d42", 2) + R(-12, 82, 124, 11, "#a87238", 2) + R(-14, 46, 10, 48, "#8f5f31", 2) + R(104, 46, 10, 48, "#8f5f31", 2) + body("M-16 18C4 6 34 12 46 8C56 10 54 26 50 34C46 44 50 54 44 60C28 56 8 64-16 58Z", "#6d6a7c", "#4b4858", -4, -2) + line("M-8 26C8 20 24 24 38 18M-10 44C8 38 26 46 42 40", "#8d8a9c", 2.4),
  glass: k => ground(26) + use(k, 0, -30) + `<path d="M28 44H72L67 93H33Z" fill="#d8eef6" opacity=".55" stroke="#8fb9c9" stroke-width="2.4"/><path d="M30 60H70L67 92H33Z" fill="#6bb4d8" opacity=".5"/>` + line("M35 50L38 84", "#fff", 4)
};
// cut in half: the right part is gone, a pale cut face shows. [flesh, rim, x, y, rx, ry]
const FACE = { lemon: ["#fff2b0", "#f3cf3c", 58, 60, 8, 24], mango: ["#ffc44d", "#e58a2b", 58, 55, 9, 32], papaya: ["#f58a4b", "#e6b13c", 38, 56, 9, 34], pineapple: ["#ffe07a", "#b47517", 58, 64, 8, 27], melon: ["#f9b56a", "#c7d08a", 56, 56, 10, 34], cabbage: ["#eef6d2", "#8fbf64", 58, 56, 10, 35], tomato: ["#f58a72", "#c9321f", 58, 58, 9, 31], cucumber: ["#e2f0bd", "#2e6a2b", 58, 52, 7, 16], pepper: ["#f58a72", "#b72a1c", 58, 60, 9, 30], courgette: ["#f0f3cd", "#37702d", 58, 52, 7, 16], onion: ["#fbf4e6", "#d9b98a", 58, 60, 9, 30], pumpkin: ["#ffc067", "#c5640f", 58, 60, 9, 30] };
const cutArt = k => { const f = FACE[k]; if (!f) return use(k, 13, 25, 73); // avocado is already drawn halved
  return `<g transform="translate(13 23) scale(.75)"><clipPath id="hc"><rect x="-20" y="-20" width="${f[2] + 20}" height="140"/></clipPath><g clip-path="url(#hc)">${use(k)}</g><ellipse cx="${f[2]}" cy="${f[3]}" rx="${f[4]}" ry="${f[5]}" fill="${f[0]}" stroke="${f[1]}" stroke-width="3"/>${line(`M${f[2]} ${f[3] - f[5] * .5}V${f[3] + f[5] * .5}`, f[1], 1.6)}</g>`; };
function put(k, hold, place, cut) {
  const [cx, base, s] = SPOT[place], z = s / 100;
  let art = HOLD[hold](k);
  if (cut) art = art.replace(use(k, 13, 25, 73), cutArt(k));
  return `<g transform="translate(${cx - s / 2} ${base - s * .92}) scale(${z})"><g class="drop">${art}</g></g>`;
}
