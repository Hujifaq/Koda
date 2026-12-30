// Draws the home page illustrations as SVG and renders each one to public/home/*.webp.
// Usage: node scripts/home-art.mjs [name ...]     (no names = everything)
// Needs Playwright; point PLAYWRIGHT_PATH at an install if it is not in node_modules.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { C, id, defs, lin, grain, p, line, poly, circ, rr, clip, g, dots, extrude, star, box } from "./art-kit.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? "playwright");
const OUT = new URL("../public/home/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

/* ---------- objects ---------- */
const art = {};

art.planet = [420, 420, () => {
  const b = circ(210, 210, 190);
  return p(b, C.blue)
    + grain(b, C.cream, [60, 90, 300, 260], [[0, 1], [.35, .75], [1, 0]])
    + grain(b, C.pink, [40, 330, 190, 210], [[0, .9], [1, 0]])
    + clip(b, p("M90 420C70 250 150 130 300 110C370 110 420 150 440 190V440Z", "#4353b4")
      + grain("M90 420C70 250 150 130 300 110C370 110 420 150 440 190V440Z", C.navy, [400, 400, 190, 160], [[0, 1], [.5, .45], [1, 0]])
      + p("M60 330C160 330 300 250 420 170V440H60Z", "#5a72d0", 'opacity=".75"')
      + dots(80, 200, 400, 400, 13, C.cream, (x, y) => (y > 345 - (x - 60) * .43 ? .85 - Math.hypot(x - 230, y - 310) / 170 : 0))
      + dots(250, 110, 410, 240, 17, C.navy, (x, y) => 1 - Math.hypot(x - 345, y - 165) / 80)
      + grain(b, C.navy, [330, 410, 250, 250], [[0, 1], [1, 0]]))
    + p(circ(140, 130, 21), "#4d2f9e") + p(circ(136, 126, 12), "#5a3bb0");
}];

const starBody = () => {
  const s = star(265, 235, 178, 92, -78);
  return extrude(s, -62, 92, C.red, 62, () => p(box, C.red)
      + grain(box, C.orange, [80, 120, 340, 420], [[0, 1], [.45, .8], [1, 0]])
      + grain(box, C.yellow, [40, 140, 190, 330], [[0, 1], [.35, .9], [1, 0]])
      + grain(box, C.maroon, [420, 520, 330, 380], [[0, .8], [1, 0]]))
    + `<path d="${s}" fill="${C.pink}" stroke="${C.cream}" stroke-width="65" stroke-linejoin="round"/><path d="${s}" fill="${C.pink}" stroke="${C.pink}" stroke-width="61" stroke-linejoin="round"/>`
    + (() => { const m = id("m"); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><path d="${s}" fill="#fff" stroke="#fff" stroke-width="61" stroke-linejoin="round"/></mask><g mask="url(#${m})">${p(box, C.pinkL, 'opacity="0"')}${grain(box, C.pinkL, [170, 40, 300, 330], [[0, 1], [.45, .85], [1, 0]])}</g>`; })()
    + `<path d="${star(258, 245, 104, 53, -78)}" fill="#e64fb9" stroke="#e64fb9" stroke-width="34" stroke-linejoin="round"/>`
    + `<path d="${star(265, 254, 90, 46, -78)}" fill="${C.navy}" stroke="${C.navy}" stroke-width="30" stroke-linejoin="round"/>`;
};
art.star = [520, 560, starBody];

art.slab = [470, 330, () => {
  const d = "M40 66L300 30Q318 28 332 40L440 128Q452 140 436 147L318 196L352 262Q356 284 334 278L236 236L196 254Q178 260 164 246L32 92Q22 72 40 66Z";
  return extrude(d, 8, 28, "#1c0a4e", 4, () => dots(20, 200, 360, 320, 11, C.gold, (x) => .6 - Math.abs(x - 180) / 170))
    + p(d, "#36217a") + grain(d, C.ink, [430, 240, 200, 90], [[0, .75], [1, 0]])
    + clip(d, dots(20, 40, 160, 190, 12, C.gold, (x, y) => .55 - Math.hypot(x - 45, y - 80) / 130) + dots(200, 180, 380, 300, 12, C.gold, (x, y) => .6 - Math.hypot(x - 330, y - 265) / 100))
    + g("matrix(.93 -.13 .62 .62 76 60)", line("M58 38L20 74L58 110M104 126L142 22M188 38L226 74L188 110", C.pinkL, 11));
}];

art.pencil = [340, 1180, () => {
  const L = 40, R = 300, a = L + 82, b = L + 176, top = 250, bot = 1010;
  const waves = `M${L} ${top + 24}Q${L + 18} ${top - 10} ${L + 38} ${top + 20}Q${a - 6} ${top - 38} ${(a + b) / 2} ${top + 22}Q${b} ${top - 46} ${b + 42} ${top + 22}Q${R - 26} ${top - 30} ${R} ${top + 24}V${bot}H${L}Z`;
  return p("M170 20L300 290H40Z", "#c74620")
    + grain("M170 20L300 290H40Z", C.orange, [40, 260, 190, 200], [[0, 1], [1, 0]])
    + p("M170 20L300 290H214Z", "#a02420") + p("M170 20L126 290H108Z", C.maroon)
    + p("M170 20L206 95Q190 82 172 97Q150 84 134 95Z", C.ink)
    + p(waves, C.cream)
    + grain(waves, C.yellow, [170, 900, 170, 320], [[0, 1], [.4, .8], [1, 0]], "grainL")
    + grain(waves, C.orange, [R + 10, 700, 170, 640], [[0, .75], [1, 0]], "grainL")
    + grain(waves, C.red, [170, bot, 170, 760], [[0, .8], [1, 0]], "grainL")
    + line(`M${a + 4} ${top - 4}V${bot}M${b + 10} ${top - 4}V${bot}`, C.red, 3)
    + p(`M${L} ${bot - 4}H${R}V1070H${L}Z`, C.blue) + grain(`M${L} ${bot - 4}H${R}V1070H${L}Z`, C.navy, [R, 0, L, 0], [[0, 1], [1, 0]])
    + line(`M${L} ${bot + 14}H${R}M${L} ${bot + 34}H${R}`, C.sky, 4)
    + p(`M${L} 1068H${R}V1106Q${R} 1164 170 1164Q${L} 1164 ${L} 1106Z`, C.pink)
    + grain(`M${L} 1068H${R}V1106Q${R} 1164 170 1164Q${L} 1164 ${L} 1106Z`, C.pinkL, [L, 0, 190, 0], [[0, 1], [1, 0]]);
}];

art.monitor = [650, 690, () => {
  const M = "matrix(.92 .3 .1 .98 90 40)";
  const face = rr(0, 0, 520, 470, 34);
  let rows = "";
  const spec = [[0, [90, C.pink], [140, C.cream]], [1, [70, C.gold], [110, C.sky], [60, C.cream]], [2, [150, C.sky], [44, C.orange]], [2, [60, C.pinkL], [120, C.violet]], [1, [100, C.cream]], [0, [50, C.pink]]];
  spec.forEach(([ind, ...bits], i) => { let x = 46 + ind * 34; bits.forEach(([w, c]) => { rows += p(rr(x, 88 + i * 34, w, 13, 6.5), c); x += w + 14; }); });
  return g(M, extrude(face, -46, 34, "#4b17a8", 2, () => grain(box, C.violet, [-60, 0, 60, 200], [[0, 1], [1, 0]]) + grain(box, C.ink, [300, 560, 300, 440], [[0, .8], [1, 0]]))
      + p(face, "#5b27b8") + grain(face, C.violet, [0, 0, 420, 420], [[0, 1], [.5, .6], [1, 0]])
      + line(face, "#6d22ff", 7)
      + p(rr(30, 30, 460, 350, 18), "#1d0068")
      + clip(rr(30, 30, 460, 350, 18),
        grain(rr(30, 30, 460, 350, 18), "#4310a0", [490, 380, 120, 60], [[0, .95], [1, 0]])
        + p(rr(30, 30, 460, 34, 0), "#34108a") + p(circ(52, 47, 6), C.red) + p(circ(72, 47, 6), C.gold) + p(circ(92, 47, 6), C.pink)
        + rows
        + dots(260, 220, 500, 390, 12, C.sky, (x, y) => (x + y - 560) / 330)
        + (() => { let d = ""; [[0, 0, 5], [1, 1, 7], [2, 2, 9], [3, 0, 12]].forEach(([r, o, n]) => { for (let i = 0; i < n; i++) if ((i * 7 + r * 3) % 5) d += `M${40 + (i + o * .4) * 24} ${310 + r * 22}h24v22h-24Z`; }); return p(d, C.blue); })())
      + p(rr(200, 412, 120, 16, 8), C.ink) + p(circ(440, 420, 11), C.yellow) + p(circ(470, 420, 7), C.cream));
}];

const cube = (s) => p(poly([[0, 34], [118, 0], [138, 72], [54, 112], [10, 92]].map(([x, y]) => [x * s, y * s])), "#4759a6")
  + grain(poly([[0, 34], [118, 0], [138, 72], [54, 112], [10, 92]].map(([x, y]) => [x * s, y * s])), C.navy, [60 * s, 120 * s, 60 * s, 30 * s], [[0, .85], [1, 0]])
  + p(poly([[118, 0], [184, 20], [198, 82], [134, 64]].map(([x, y]) => [x * s, y * s])), C.cream)
  + grain(poly([[118, 0], [184, 20], [198, 82], [134, 64]].map(([x, y]) => [x * s, y * s])), C.gold, [198 * s, 80 * s, 140 * s, 20 * s], [[0, .8], [1, 0]]);
art.cube = [310, 190, () => g("translate(6 8)", cube(1.5))];

art.ball = [960, 1040, () => {
  const b = circ(480, 560, 460), hi = circ(400, 640, 380);
  return p(b, C.blue)
    + grain(b, C.mint, [60, 240, 460, 470], [[0, 1], [.4, .85], [1, 0]])
    + clip(b,
      dots(20, 100, 960, 1030, 17, "#23107c", (x, y) => { const e = Math.hypot(x - 480, y - 560) / 460; const i = Math.hypot(x - 400, y - 640) / 380; return i > .97 ? (x - 330) / 620 * (1.25 - Math.abs(e - .8) * 2) : 0; })
      + p(hi, "#6c7fdc")
      + grain(hi, "#e4f0c4", [180, 330, 520, 720], [[0, 1], [.35, .75], [.75, .2], [1, 0]])
      + grain(hi, "#2b2496", [560, 1040, 400, 620], [[0, 1], [.4, .6], [1, 0]])
      + dots(250, 780, 800, 1020, 15, "#23107c", (x, y) => (y - 800) / 300 * (1 - Math.abs(x - 540) / 330))
      + grain(b, "#1b0a72", [760, 1000, 600, 700], [[0, .95], [1, 0]]));
}];

// Mortarboard: skull cap, board, button. The tassel is separate so it can swing.
art.cap = [760, 470, () => {
  const board = "M22 178Q8 168 26 158L372 24Q392 16 412 26L738 172Q752 182 736 190L400 332Q382 340 364 332Z";
  const skull = "M170 214V330Q180 420 392 424Q590 416 604 326V214Z";
  return p(skull, "#1d0068") + grain(skull, C.violet, [160, 0, 380, 0], [[0, .85], [1, 0]]) + clip(skull, dots(380, 230, 610, 430, 13, C.sky, (x) => (x - 420) / 260))
    + extrude(board, 0, 24, "#1a0058", 2, () => grain(box, C.pink, [20, 0, 330, 0], [[0, .55], [1, 0]]))
    + p(board, C.plum) + grain(board, "#7a5fd0", [60, 120, 430, 230], [[0, .9], [1, 0]]) + grain(board, C.ink, [720, 230, 430, 150], [[0, .75], [1, 0]])
    + line(board, "#7660bd", 2)
    + p(circ(384, 172, 26, 13), C.pink);
}];
art.tassel = [110, 330, () => line("M54 10C40 70 66 110 54 170", C.pink, 9)
  + p(rr(34, 158, 40, 34, 10), C.gold)
  + p("M36 188H72L88 312Q54 330 20 312Z", C.pink) + grain("M36 188H72L88 312Q54 330 20 312Z", C.pinkL, [20, 0, 62, 0], [[0, 1], [1, 0]])
  + line("M46 200L38 308M54 200V312M62 200L70 308", "#c93a9f", 2.5)];

const rocket = () => {
  const b = "M150 14C232 96 262 210 236 372H64C38 210 68 96 150 14Z";
  return p("M66 250C10 290 4 360 14 424L84 372Z", C.violet) + grain("M66 250C10 290 4 360 14 424L84 372Z", C.navy, [60, 420, 40, 270], [[0, 1], [1, 0]])
    + p("M234 250C290 290 296 360 286 424L216 372Z", "#3a0aa6") + grain("M234 250C290 290 296 360 286 424L216 372Z", C.ink, [280, 420, 240, 270], [[0, 1], [1, 0]])
    + p(b, C.red)
    + clip(b, p("M40 400C20 240 60 110 150 60C210 130 226 260 190 400Z", C.pink)
      + grain("M40 400C20 240 60 110 150 60C210 130 226 260 190 400Z", C.pinkL, [50, 120, 170, 260], [[0, 1], [1, 0]])
      + grain(b, C.maroon, [262, 330, 150, 210], [[0, 1], [1, 0]])
      + p("M60 0H240V112Q150 146 60 112Z", C.red) + grain("M60 0H240V112Q150 146 60 112Z", C.yellow, [90, 60, 180, 90], [[0, .95], [1, 0]]))
    + p(circ(146, 206, 42), C.ink) + line(circ(146, 206, 42), C.gold, 8) + line("M124 206A24 24 0 0 1 146 184", C.sky, 5)
    + p(rr(82, 366, 136, 28, 9), C.navy) + line("M150 290V424", C.cream, 6);
};
art.rocket = [300, 440, rocket];

art.books = [560, 260, () => {
  const book = (x, y, w, c, c2, h = 66) => p(rr(x, y, w, h, 12), c) + grain(rr(x, y, w, h, 12), c2, [x + w, y + h, x + w * .35, y], [[0, 1], [1, 0]])
    + p(`M${x + 34} ${y + 10}H${x + w}V${y + h - 10}H${x + 34}Q${x + 20} ${y + h / 2} ${x + 34} ${y + 10}Z`, C.cream)
    + line(`M${x + 44} ${y + 24}H${x + w}M${x + 42} ${y + h / 2}H${x + w}M${x + 44} ${y + h - 24}H${x + w}`, "#c9b7e8", 2);
  return book(50, 10, 420, C.pink, "#b3258c") + book(10, 80, 500, C.violet, C.navy, 72) + book(40, 156, 470, C.gold, C.orange, 80);
}];

art.cursors = [430, 170, () => {
  const c = "M12 8L92 62L58 70L78 112L60 120L40 78L14 102Z";
  return [[0, C.cream, C.gold], [140, C.red, C.orange], [280, C.maroon, "#4a0c14"]].map(([x, a, b], i) => g(`translate(${16 + x} ${16 + i * 5})`, p(c, a, `stroke="${a}" stroke-width="14" stroke-linejoin="round"`) + grain(c, b, [80, 110, 30, 30], [[0, .9], [1, 0]]))).join("");
}];

art.mug = [420, 440, () => {
  const b = "M70 150L300 118L322 372Q326 404 292 410L150 424Q116 428 108 396Z";
  return line("M306 178C392 160 410 290 316 304", C.maroon, 34) + line("M306 178C392 160 410 290 316 304", C.red, 24)
    + p(b, C.red) + grain(b, C.orange, [70, 160, 250, 260], [[0, 1], [.4, .8], [1, 0]]) + grain(b, C.gold, [60, 200, 150, 240], [[0, .95], [1, 0]]) + grain(b, C.maroon, [330, 400, 200, 260], [[0, 1], [1, 0]])
    + g("rotate(-8 185 134)", p(circ(185, 134, 116, 34), C.cream) + p(circ(185, 138, 98, 25), "#3a0c12") + p(circ(170, 140, 60, 12), "#6b2317"))
    + g("rotate(-7 200 280)", line("M172 244L136 280L172 316M196 332L222 230M246 244L282 280L246 316", C.cream, 13))
    + line("M140 84C116 56 164 44 142 12M196 74C172 46 222 36 200 4", C.navy, 9);
}];

art.bars = [440, 420, () => {
  const bar = (x, y, h, face, side, top, gc) => p(poly([[x, y], [x + 62, y + 20], [x + 62, y + h + 20], [x, y + h]]), face) + grain(poly([[x, y], [x + 62, y + 20], [x + 62, y + h + 20], [x, y + h]]), gc, [x, y + h, x + 30, y + h * .25], [[0, 1], [1, 0]])
    + p(poly([[x + 62, y + 20], [x + 104, y - 4], [x + 104, y + h - 4], [x + 62, y + h + 20]]), side) + p(poly([[x, y], [x + 42, y - 24], [x + 104, y - 4], [x + 62, y + 20]]), top);
  return bar(20, 220, 130, C.pink, "#a81f86", C.pinkL, C.red) + bar(130, 140, 240, C.gold, C.orange, C.cream, C.orange) + bar(244, 50, 350, C.sky, C.navy, "#c4cdfb", C.navy)
    + line("M40 150C120 130 150 60 300 20", C.cream, 4, 'stroke-dasharray="2 13"');
}];

art.book = [420, 330, () => {
  const L = "M206 80C160 40 90 34 26 62L48 268C110 240 168 246 220 286Z", R = "M206 80C240 34 306 14 380 26L400 232C330 222 268 238 220 286Z";
  return p("M14 74L38 290L218 306L412 252L392 34L206 96Z", C.ink)
    + p(L, "#5a22c4") + grain(L, C.violet, [30, 60, 180, 200], [[0, 1], [1, 0]]) + grain(L, C.ink, [222, 200, 120, 170], [[0, 1], [1, 0]])
    + p(R, C.bg) + grain(R, C.violet, [380, 30, 260, 200], [[0, .9], [1, 0]]) + grain(R, C.ink, [206, 180, 280, 160], [[0, .8], [1, 0]])
    + line("M58 104C100 90 140 92 180 116M64 146C106 132 146 136 186 160M70 188C104 178 130 178 160 192", C.cream, 4) + line("M246 112C280 82 316 72 356 74M250 154C284 126 320 116 360 118", C.pinkL, 4)
    + p(circ(318, 176, 19), C.yellow) + p("M330 24L352 22L360 96L345 84L334 100Z", C.pink);
}];

art.robot = [460, 480, () => {
  const head = rr(76, 136, 270, 236, 62), face = rr(106, 178, 210, 136, 44);
  return g("rotate(-7 230 260)", line("M212 140V72", C.navy, 13) + p(circ(212, 54, 29), C.pink) + grain(circ(212, 54, 29), C.red, [230, 86, 206, 50], [[0, 1], [1, 0]])
    + p(rr(40, 212, 56, 92, 22), C.orange) + grain(rr(40, 212, 56, 92, 22), C.red, [50, 310, 70, 220], [[0, 1], [1, 0]])
    + extrude(head, 44, 22, "#33309c", 2, () => grain(box, C.navy, [390, 420, 370, 160], [[0, 1], [1, 0]]))
    + p(rr(366, 226, 48, 88, 20), C.orange) + grain(rr(366, 226, 48, 88, 20), C.maroon, [410, 320, 370, 230], [[0, 1], [1, 0]])
    + p(head, C.sky) + grain(head, C.cream, [90, 130, 210, 290], [[0, 1], [.4, .6], [1, 0]]) + grain(head, "#2f2a9a", [320, 400, 230, 250], [[0, .9], [1, 0]])
    + p(face, C.ink) + clip(face, dots(200, 220, 330, 330, 13, C.violet, (x, y) => 1 - Math.hypot(x - 310, y - 310) / 110))
    + p(circ(164, 236, 17, 25), C.yellow) + p(circ(258, 236, 17, 25), C.yellow) + line("M184 276Q211 298 238 276", C.pinkL, 9)
    + line("M150 342H206", C.navy, 9) + p(circ(234, 342, 7), C.red) + p(circ(258, 342, 7), C.gold)
    + p("M150 398H290L308 440H132Z", C.pink) + grain("M150 398H290L308 440H132Z", C.red, [220, 396, 220, 440], [[0, 1], [1, 0]]));
}];

/* call-to-action piece: a tilted editor window that a rocket has looped around */
art.window = [560, 640, () => {
  const d = rr(110, 60, 330, 470, 38), T = "rotate(28 280 300)";
  const btn = (s, c) => `<g transform="translate(9 9)">${line(s, C.red, 22)}</g>${line(s, c, 22)}`;
  return g(T, extrude(d, 40, 22, "#33309c", 2, () => grain(box, C.cream, [470, 60, 470, 380], [[0, 1], [.5, .6], [1, 0]]))
    + p(d, "#5266cc") + grain(d, C.cream, [150, 40, 250, 260], [[0, .95], [.4, .5], [1, 0]]) + grain(d, "#2f2a9a", [400, 560, 230, 330], [[0, .95], [.5, .5], [1, 0]])
    + line("M112 128H438", C.navy, 3) + p(circ(148, 95, 10), C.red) + p(circ(180, 95, 10), C.yellow) + p(circ(212, 95, 10), C.navy)
    + btn("M232 196L176 246L232 296", C.navy) + btn("M262 336L302 206", C.yellow) + btn("M330 246L386 296L330 346", C.cream)
    + p(rr(156, 400, 190, 17, 8), C.navy) + p(rr(156, 434, 120, 17, 8), C.pink) + p(rr(290, 434, 70, 17, 8), C.navy));
}];
// The ribbon is a helix cut into lengths that pass in front of and behind the window.
const ribbonParts = {
  back: ["M540 540C570 440 200 330 170 230", "M660 380C720 320 690 240 650 170"],
  front: ["M230 770C120 690 -10 560 40 440C90 320 330 420 430 560C460 600 520 600 540 540", "M170 230C150 130 330 130 470 260C540 330 610 420 660 380"],
};
const ribbon = (which) => () => {
  const w = 60, [gr, def] = lin(C.bg, [40, 0, 700, 200], [[0, 1, C.bg], [.3, 1, "#6a1cc8"], [.5, 1, C.pink], [.68, 1, "#7a22d0"], [1, 1, C.bg]]);
  return def + ribbonParts[which].map((d) => {
    const m = id("m");
    const shade = which === "back" ? grain(box, C.ink, [300, 560, 420, 180], [[0, 1], [1, .5]]) : grain(box, C.ink, [420, 760, 330, 420], [[0, .95], [1, 0]]) + grain(box, C.pinkL, [120, 200, 420, 420], [[0, 0], [.45, .7], [1, 0]]);
    return line(d, `url(#${gr})`, w) + `<mask id="${m}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="1000" height="1000">${line(d, "#fff", w)}</mask><g mask="url(#${m})">${shade}${line(d, C.cream, 2, 'transform="translate(6 -14)" opacity=".6" stroke-dasharray="70 110"')}</g>`;
  }).join("");
};
art.ribbonBack = [720, 780, ribbon("back")];
art.ribbonFront = [720, 780, ribbon("front")];

/* ---------- backdrops ---------- */
const place = (name, x, y, w, rot = 0) => { const [W, H, f] = art[name]; const s = w / W; return g(`translate(${x} ${y}) rotate(${rot} ${w / 2} ${H * s / 2}) scale(${s})`, f()); };

art.scene = [1440, 2100, () => {
  const band = (y, h, c) => g(`translate(0 ${y}) rotate(21)`, p(rr(260, 0, 1500, h, h / 2), c));
  return p("M0 0H1440V2100H0Z", C.bg)
    + p("M430 900L1440 1290V1720L300 1240Z", "#3c089f") + grain("M430 900L1440 1290V1720L300 1240Z", C.ink, [600, 1300, 900, 1000], [[0, .8], [1, 0]])
    + band(690, 300, "#3a08a0") + g("translate(0 690) rotate(21)", grain(rr(260, 0, 1500, 300, 150), C.navy, [900, 330, 900, 40], [[0, 1], [1, 0]]) + line(rr(260, 0, 1500, 300, 150), C.violet, 2.5))
    + dots(1130, 1090, 1440, 1420, 13, C.violet, (x, y) => (x - 1110) / 520 * (1 - Math.abs(y - 1260) / 190))
    + line("M1440 700L1290 1040L1440 1100M330 560V1010M330 560L560 480", C.violet, 2)
    + p("M0 1880C400 1800 1050 1800 1440 1870V2100H0Z", "#3a07a2") + grain("M0 1880C400 1800 1050 1800 1440 1870V2100H0Z", C.ink, [700, 2100, 700, 1840], [[0, .9], [1, 0]])
    + p(circ(470, 1945, 430, 42), "#1d0068") + p(circ(1090, 1935, 330, 30), "#1d0068") + line(circ(1130, 1940, 420, 44), C.sky, 2)
    + line("M20 1000C-10 800 90 690 210 700M40 1040C60 1130 110 1200 150 1250", C.cream, 2.5) + line("M225 700C225 760 240 800 230 860", "#7a5cd0", 2);
}];
const tile = (bg, body) => [540, 500, () => p("M0 0H540V500H0Z", bg) + body()];
art.tileOne = tile(C.bg, () => p("M0 60C180 20 300 200 540 120V300C340 330 240 160 0 220Z", C.navy) + grain("M0 60C180 20 300 200 540 120V300C340 330 240 160 0 220Z", C.violet, [540, 100, 200, 220], [[0, .9], [1, 0]])
  + line("M-20 380C120 300 260 420 560 260", C.sky, 2) + line(circ(410, 130, 92, 34), C.cream, 2, 'transform="rotate(-20 410 130)"')
  + place("planet", 340, 60, 140) + place("star", 150, 190, 250, 14) + place("cube", 30, 70, 110, -10) + p(circ(500, 330, 9), C.yellow) + p(circ(80, 280, 6), C.pink));
art.tileTwo = tile(C.sky, () => p(circ(300, 520, 240, 70), C.bg) + p(circ(400, 110, 74), C.bg) + p(circ(120, 90, 15), C.yellow) + place("ribbonBack", 60, 40, 420) + place("window", 105, 50, 330) + place("ribbonFront", 60, 40, 420) + place("rocket", 366, 10, 92, -26));
art.tileThree = tile(C.navy, () => grain("M0 0H540V500H0Z", C.violet, [540, 0, 100, 420], [[0, .9], [1, 0]]) + p(circ(70, 110, 130), C.bg) + p(circ(70, 110, 88), "#5b27b8") + p(circ(70, 110, 38), C.cream)
  + place("ball", 330, 150, 330) + g("translate(440 330)", p(circ(-6, 0, 6, 14), "#0c0030") + p(circ(44, 0, 6, 14), "#0c0030") + line("M-14 34C0 66 44 66 56 30", "#0c0030", 5))
  + place("monitor", 60, 130, 290, -4) + place("pencil", 330, -50, 74, 38) + line("M20 460C180 380 300 520 520 440", C.cream, 2) + place("cursors", 190, 410, 150, -8));
art.ctaBack = [760, 800, () => p(circ(330, 190, 104), C.bg) + p(circ(162, 90, 23), C.yellow) + p(circ(400, 770, 270, 60), C.bg) + line("M640 640C660 600 662 560 650 520M560 736C590 730 612 710 624 690", C.cream, 2)];

// Still background of the course list. The middle stays quiet, because the title and search sit on it.
art.catalogBg = [1600, 800, () => {
  const back = "M0 250C260 130 520 330 820 250S1340 90 1600 210V800H0Z", mid = "M0 470C300 330 560 560 880 470S1380 330 1600 430V800H0Z", front = "M0 660C320 560 620 740 960 650S1420 560 1600 620V800H0Z";
  return p("M0 0H1600V800H0Z", C.bg)
    + p(back, "#3f09a8") + grain(back, C.violet, [1600, 120, 1000, 420], [[0, .75], [1, 0]])
    + p(mid, "#37089a") + grain(mid, C.violet, [0, 380, 420, 640], [[0, .8], [1, 0]])
    + p(front, "#2d0587") + grain(front, C.ink, [800, 800, 800, 620], [[0, .8], [1, 0]])
    + dots(1180, 420, 1600, 640, 14, C.violet, (x, y) => (x - 1160) / 520 * (1 - Math.abs(y - 530) / 120))
    + dots(0, 180, 340, 330, 14, C.violet, (x, y) => (330 - x) / 420 * (1 - Math.abs(y - 250) / 85))
    + line("M-20 560C140 430 260 640 420 560", C.sky, 2, 'opacity=".7"') + line("M1180 700C1320 600 1440 730 1620 620", C.sky, 2, 'opacity=".7"')
    + line(circ(1408, 268, 158, 48), C.pinkL, 2.5, 'transform="rotate(-20 1408 268)"') + place("planet", 1308, 168, 200)
    + place("star", 70, 300, 250, -8) + place("book", 250, 560, 190, -10) + place("rocket", 1240, 470, 130, 28) + place("cube", 60, 190, 110, -14)
    + [[400, 200, 6, C.yellow], [330, 480, 5, C.pink], [1230, 180, 6, C.pink], [1520, 460, 8, C.yellow], [470, 690, 5, C.cream], [760, 150, 4, C.sky], [980, 720, 4, C.sky], [40, 610, 7, C.orange]].map(([x, y, r, c]) => p(circ(x, y, r), c)).join("");
}];

/* ---------- render ---------- */
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(art);
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
await Promise.all(Array.from({ length: 2 }, async (_, k) => {
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (let i = k; i < names.length; i += 2) {
    const [w, h, f] = art[names[i]];
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<style>body{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${f()}</svg>`);
    // Large filtered layers can be captured half-painted without this.
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const png = await page.screenshot({ omitBackground: true, timeout: 60000 });
    const file = names[i].replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    const info = await sharp(png).webp({ quality: 76, alphaQuality: 90, effort: 4 }).toFile(`${OUT}${file}.webp`);
    console.log(file, w, h, `${Math.round(info.size / 1024)}kB`);
  }
}));
await browser.close();
