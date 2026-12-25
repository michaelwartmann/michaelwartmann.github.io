const R = (x, y, w, h, c, r = 0, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${o}/>`;
// The stage. recipe.js describes each picture as a list of plain objects ("a pot at x, these things fall in"); draw() turns that into an animated SVG.
// Every animation starts from "not there yet" and ends in the resting picture, so without motion the finished picture is shown.
const VIEW = { stove: { img: "stove.webp", box: [35, 5, 330, 300], y: 274 }, table: { img: "table.webp", box: [35, 72, 330, 300], y: 342 } };
const use = (k, x = 0, y = 0, s = 100) => `<use href="#f-${k}" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const wrap = (cls, d, s, more = "") => `<g class="${cls}" style="animation-delay:${d}s${more}">${s}</g>`;
// one ingredient, its middle at x/y
const thing = (a, x, y, s, d = 0, r = 0, how = "fall") => `<g transform="translate(${x} ${y}) rotate(${r})">${wrap(how, d, use(a, -s / 2, -s / 2, s))}</g>`;
const steam = (x, y, w, d = 0) => `<g opacity=".34">${[-.28, 0, .28].map((k, i) => `<g transform="translate(${x + k * w} ${y})">${wrap("steam", d + i * .9, line("M0 0C-9-12 9-22 0-34C-9-46 9-56 0-68", "#fff", 11))}</g>`).join("")}</g>`;

const METAL = { pot: ["#aebabd", "#7f8d91", "#e7edee"], hot: ["#d3a03e", "#94691d", "#f6e3b4"], pan: ["#50565a", "#33383b", "#d9d2c6"], bowl: ["#f7f4ec", "#c9c6ba", "#fffdf6"], small: ["#4f86a8", "#356684", "#e8f1f5"] };
const TOOL = {
  spoon: line("M4-14L26-128", "#7d512a", 9) + line("M3-14L25-128", "#b07a42", 6) + fill("M-11 0C-12-14 0-26 8-22C16-18 14-2 6 6C-2 12-10 8-11 0Z", "#a56f39") + fill("M-7-1C-7-11 1-19 6-17C10-14 9-3 4 2C-1 6-6 5-7-1Z", "#c08a50"),
  whisk: line("M0-52L10-120", "#7f8d91", 10) + [-15, -8, 0, 8, 15].map(k => line(`M0-52C${k * 1.5 - 4}-34 ${k * 1.3 - 4}-6 -3 0`, "#8e9b9f", 2.4)).join(""),
  blender: line("M0-60V-12", "#aab5b8", 11) + fill("M-14 2C-14-10-8-15 0-15C8-15 14-10 14 2Z", "#8a979b") + body("M-13-134H13C17-110 14-80 9-58H-9C-14-80-17-110-13-134Z", "#f3f0e8", "#c9c4b6", -4, 0) + fill(E(0, -112, 4), "#c8321f"),
  knife: body("M-62-9H30V13H-34C-48 13-58 4-62-9Z", "#e3eaec", "#aab7bc", 0, -5) + body("M30-10H78C84-8 84 6 78 8H30Z", "#6a452a", "#45290f", 0, -4) + fill(E(44, -1, 2) + E(62, -1, 2), "#d9c6a0"),
  ladle: line("M12-8V-122", "#8e9b9f", 6) + body("M-16-12H16C16 6 8 14 0 14C-8 14-16 6-16-12Z", "#c3cdd0", "#8e9b9f", -4, -2),
  sticks: line("M-3 0L52-118", "#6b2f1a", 6) + line("M5 2L74-112", "#8a4226", 6),
  scraper: body("M-24-30H24V0H-24Z", "#dfe6e8", "#aab7bc", -3, -3) + body("M-26-42H26V-28H-26Z", "#a56f39", "#6e4620", 0, -4)
};
const tool = o => `<g transform="translate(${o.x} ${o.y}) rotate(${o.r || 0})">${wrap("come", o.d || 0, `<g class="m-${o.move}">${TOOL[o.a]}</g>`)}</g>`;

// a vessel seen cut open from the front. in: [art, across 0-1, up from the bottom 0-1, size, falls in after s, angle, melts away after s]
let vN = 0;
function vessel(o, Y) {
  const { x, w, h, liq, lvl = .7 } = o, kind = o.kind || "pot", y = o.y || Y, [m, md, inner] = METAL[kind], round = kind === "bowl" || kind === "small";
  const L = x - w / 2, R0 = x + w / 2, T = y - h, t = round ? 6 : 8, id = "v" + vN++;
  const shape = i => round ? `M${L + i} ${T}C${L + i + 2} ${y - h * .3} ${L + w * .22} ${y - i} ${x} ${y - i}C${R0 - w * .22} ${y - i} ${R0 - i - 2} ${y - h * .3} ${R0 - i} ${T}Z` : `M${L + i} ${T}V${y - 20}C${L + i} ${y - 8 - i / 2} ${L + 14} ${y - i} ${L + 24} ${y - i}H${R0 - 24}C${R0 - 14} ${y - i} ${R0 - i} ${y - 8 - i / 2} ${R0 - i} ${y - 20}V${T}Z`;
  const ih = h - t, top = y - t - ih * lvl, px = a => L + t + a * (w - 2 * t), py = b => y - t - b * ih;
  const fillY = (c, x0, x1, op, cls = "", st = "") => c ? `<g ${cls ? `class="${cls}" style="${st}"` : ""}><rect x="${x0}" y="${top}" width="${x1 - x0}" height="${ih * lvl + 2}" fill="${c}" opacity="${op}"/><path d="M${x0} ${top}q${(x1 - x0) / 8}-5 ${(x1 - x0) / 4} 0t${(x1 - x0) / 4} 0t${(x1 - x0) / 4} 0t${(x1 - x0) / 4} 0" fill="none" stroke="#fff" stroke-width="2.4" opacity="${op * .5}"/></g>` : "";
  const f = o.fill, rise = f ? ["rise", `animation-delay:${f[0]}s;animation-duration:${f[1]}s`] : ["", ""], f2 = o.fill2 || f, rise2 = f2 ? ["rise", `animation-delay:${f2[0]}s;animation-duration:${f2[1]}s`] : ["", ""];
  const turn = ["tint", `animation-delay:${o.at || 0}s`];
  const swirl = (c, op) => `<g class="${rise[0]}" style="${rise[1]}"><path d="M${L} ${top}H${x + 4}C${x + 34} ${top + ih * lvl * .34} ${x - 34} ${top + ih * lvl * .62} ${x + 2} ${y}H${L}Z" fill="${c}" opacity="${op}"/></g>`;
  const liquid = op => o.liq2 && !o.split ? fillY(o.liq2, L, R0, op, ...rise2) + swirl(liq, op) : o.liq2 ? fillY(liq, L, x, op, ...rise) + fillY(o.liq2, x, R0, op, ...rise2) : fillY(liq, L, R0, op, ...rise) + fillY(o.to, L, R0, op, ...turn);
  const things = (o.in || []).map(([a, rx, ry, s, d, r, melt]) => { const g = thing(a, px(rx), py(ry), s, d, r); return melt ? wrap("melt", melt, g) : g; }).join("");
  const bub = o.boil ? [...Array(Math.round(w / 15))].map((_, i) => { const bx = L + 14 + (i * 37 % (w - 28)); return `<circle class="bub" cx="${bx}" cy="${y - t - 4}" r="${2 + i % 3}" fill="#fff" opacity="0" style="--h:${-(ih * lvl - 8)}px;animation-delay:${(o.boilAt || 0) + i * .37 % 2.2}s"/>`; }).join("") : "";
  const ear = round ? "" : kind === "pan" ? body(`M${R0 - 4} ${T + 8}L${R0 + 62} ${T - 6}V${T + 5}L${R0 - 4} ${T + 24}Z`, m, md, 0, -4) : [[L, -1], [R0, 1]].map(([a, k]) => line(`M${a} ${T + 14}C${a + 22 * k} ${T + 10} ${a + 22 * k} ${T + 34} ${a} ${T + 32}`, md, 8) + line(`M${a} ${T + 13}C${a + 21 * k} ${T + 9} ${a + 21 * k} ${T + 32} ${a} ${T + 31}`, m, 4)).join("");
  return `<ellipse cx="${x}" cy="${y + 1}" rx="${w * (round ? .32 : .5)}" ry="6" fill="#000" opacity=".28"/>` + ear + `<path d="${shape(0)}" fill="${inner}"/><clipPath id="${id}"><path d="${shape(t - 1)}"/></clipPath><path d="M${L} ${T}H${R0}V${T + 16}H${L}Z" fill="#000" opacity=".07" clip-path="url(#${id})"/><g clip-path="url(#${id})">${liquid(1)}</g>`
    + (o.split ? R(x - 3.5, T + 2, 7, h - 6, md) + R(x - 3.5, T + 2, 4, h - 6, m) : "") + (o.pour || []).map(p => pour(p, px(p.x), top, T)).join("") + things + (o.tool ? tool({ ...o.tool, x: px(o.tool.x), y: py(o.tool.up) }) : "") + `<g clip-path="url(#${id})">${liquid(.2)}${bub}</g>`
    + `<path d="${shape(0)}${shape(t)}" fill="${m}" fill-rule="evenodd"/>` + line(shape(t / 2).replace("Z", "").replace(/^M\S+ \S+/, s => s), md, 1.2) + R(L - 4, T - 4, w + 8, 8, m, 4) + R(L - 4, T, w + 8, 4, md, 2)
    + (kind === "bowl" ? line(`M${L + 16} ${y - h * .36}C${L + w * .3} ${y - 12} ${R0 - w * .3} ${y - 12} ${R0 - 16} ${y - h * .36}`, "#4f86a8", 2.4) : "") + (o.boil ? steam(x, T - 8, w, o.boilAt || 0) : "");
}
// a jug, bottle or ladle comes, tips and pours
function pour(p, x, top, T) {
  const y = T - 34, s = p.s || 62, len = top - y, lad = p.a === "ladle";
  return wrap("jug", p.d, `<g transform="translate(${x + (lad ? 14 : s * .4)} ${y - (lad ? 0 : s * .06)}) rotate(${lad ? -38 : -72})">${lad ? TOOL.ladle : use(p.a, -s / 2, -s / 2 - 4, s)}</g>`, `;animation-duration:${p.t + .8}s`) + `<rect class="stream" x="${x - (p.w || 7) / 2}" y="${y}" width="${p.w || 7}" height="${len}" rx="3" fill="${p.c}" style="animation-delay:${p.d + .45}s;animation-duration:${p.t}s"/>`;
}
const ITEM = {
  vessel, tool, steam: o => steam(o.x, o.y, o.w || 60, o.d),
  put: o => thing(o.a, o.x, o.y, o.s || 50, o.d, o.r, o.how || "pop"),
  board: o => { const l = o.x - o.w / 2, r = o.x + o.w / 2; return `<ellipse cx="${o.x}" cy="${o.y + 12}" rx="${o.w * .5}" ry="5" fill="#000" opacity=".3"/>` + fill(`M${l + 20} ${o.y - 24}H${r - 20}L${r} ${o.y + 2}H${l}Z`, "#e3b77a") + line(`M${l + 40} ${o.y - 16}H${r - 70}M${l + 60} ${o.y - 6}H${r - 40}`, "#d09f5c", 1.6) + fill(`M${l} ${o.y + 2}H${r}V${o.y + 11}H${l}Z`, "#a87238"); },
  // Spätzle: the dough on its board, the scraper pushing it over the edge
  scrape: o => `<g transform="translate(${o.x} ${o.y}) rotate(${o.r || -24})">${wrap("come", 0, body("M-8 0H120V9H-8Z", "#c98f4e", "#946028", 0, -3) + use("dough", 14, -50, 62) + `<g class="m-scrape"><g transform="translate(20 -2) rotate(14)">${TOOL.scraper}</g></g>`)}</g>`,
  // chopsticks lifting noodles, or carrying a piece to the pot
  lift: o => `<g transform="translate(${o.x} ${o.y})">${wrap("come", o.d || 0, `<g class="m-lift">${use("noodle", -26, -12, 50)}${line("M-14 20C-18 40-8 52-13 74M0 22C4 40-6 56 0 78M13 20C18 38 8 52 14 72", "#d7a83f", 7) + line("M-14 20C-18 40-8 52-13 74M0 22C4 40-6 56 0 78M13 20C18 38 8 52 14 72", "#fbe08b", 4.4)}${TOOL.sticks}</g>`)}</g>`,
  word: o => `<g transform="translate(${o.x} ${o.y})">${wrap("pop", o.d, `<circle r="25" fill="${o.c}"/><circle r="25" fill="none" stroke="#fff" stroke-width="2.5" opacity=".7"/><text y="8" text-anchor="middle" font-size="25" font-weight="700" fill="${o.k || "#fff"}">${o.t}</text><text y="19" text-anchor="middle" font-size="9.5" font-weight="700" fill="${o.k || "#fff"}">${o.p}</text>`)}</g>`
};
const draw = s => { const v = VIEW[s.at]; return `<image href="${v.img}" width="400" height="400"/>` + s.show.map(o => ITEM[o.v](o, v.y)).join(""); };
