/* The careers page people. Each one is a function of time that returns a flat list of shapes, always in the same
   order, on a 1000 × 1000 stage. Limbs are single outlines recomputed for every pose, so they bend without seams. */
export type Shape = { d: string; f?: string; s?: string; w?: number; t?: string };
export type Look = { x: number; y: number };
type P = [number, number];

const C = {
  ink: "#150046", navy: "#27007e", deep: "#450ab2", violet: "#6414fa", lilac: "#dcc2ff", pink: "#f566cf", blush: "#ffb3ea", red: "#f0432a",
  orange: "#ff8a3c", gold: "#fbd62e", cream: "#fff6d0", sky: "#5f8bff", ice: "#bcd0ff", mint: "#7fd6a0", peach: "#ffc2a1", brown: "#a9522c", white: "#ffffff",
};

/* ---------- geometry ---------- */
const n1 = (n: number) => Math.round(n * 10) / 10;
const wave = (t: number, period: number, phase = 0) => Math.sin(((t / period) + phase) * Math.PI * 2);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const at = (x: number, y: number, r = 0, sx = 1, sy = Math.abs(sx)) => `translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${sx} ${sy})`;
const fill = (d: string, f: string, t?: string): Shape => ({ d, f, t });
const ink = (d: string, s = C.ink, w = 4.5, t?: string): Shape => ({ d, s, w, t });
const group = (t: string, ...shapes: (Shape | Shape[])[]): Shape[] => shapes.flat().map((s) => ({ ...s, t: s.t ? `${t} ${s.t}` : t }));
const disc = (x: number, y: number, r: number, ry = r) => `M${n1(x - r)} ${n1(y)}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
const box = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** Point, unit normal and width at `u` (0..1) along a limb. */
function along(pts: P[], ws: number[], u: number) {
  const n = pts.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
  const pos = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  const vel = (k: 0 | 1) => 0.5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t);
  const vx = vel(0), vy = vel(1), l = Math.hypot(vx, vy) || 1;
  return { x: pos(0), y: pos(1), nx: -vy / l, ny: vx / l, w: mix(ws[i], ws[i + 1], t * t * (3 - 2 * t)) };
}
/** Outline of a limb through `pts`, `ws` wide; ends are round ("r") or cut with soft corners ("f"). */
function tube(pts: P[], ws: number[], ends = "rr") {
  const steps = (pts.length - 1) * 10, L: P[] = [], R: P[] = [];
  for (let i = 0; i <= steps; i++) {
    const { x, y, nx, ny, w } = along(pts, ws, i / steps), h = w / 2;
    L.push([x + nx * h, y + ny * h]);
    R.unshift([x - nx * h, y - ny * h]);
  }
  const xy = (p: P) => `${n1(p[0])} ${n1(p[1])}`;
  const side = (a: P[]) => a.slice(1, -1).map((p, i) => `Q${xy(p)} ${xy(i === a.length - 3 ? a[a.length - 1] : [(p[0] + a[i + 2][0]) / 2, (p[1] + a[i + 2][1]) / 2])}`).join("");
  const cap = (w: number, to: P, kind: string) => { const r = kind === "r" ? w / 2 : w * 1.6; return `A${n1(r)} ${n1(r)} 0 0 0 ${xy(to)}`; };
  return `M${xy(L[0])}${side(L)}${cap(ws[ws.length - 1], R[0], ends[1])}${side(R)}${cap(ws[0], L[0], ends[0])}Z`;
}
/** A filled limb. The outline stroke rounds its corners and closes the crook of a tight bend. */
const limb = (pts: P[], ws: number[], f: string, ends = "rf"): Shape => ({ d: tube(pts, ws.map((w) => w - 10), ends), f, s: f, w: 10 });
/** A crease: a short line that starts at the limb's edge and curls inwards. */
function fold(pts: P[], ws: number[], u: number, side: 1 | -1, len = 0.4, curl = 16) {
  const a = along(pts, ws, u), h = (a.w / 2) * side, e = h * (1 - len * 2);
  const tx = a.ny * curl, ty = -a.nx * curl;
  return ink(`M${n1(a.x + a.nx * h * 0.97)} ${n1(a.y + a.ny * h * 0.97)}Q${n1(a.x + a.nx * (h + e) / 2 + tx)} ${n1(a.y + a.ny * (h + e) / 2 + ty)} ${n1(a.x + a.nx * e)} ${n1(a.y + a.ny * e)}`);
}
/** Where the elbow or knee goes when a limb of two bones reaches from a to b. */
function bend(a: P, b: P, l1: number, l2: number, side: 1 | -1): P {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.985) || 1, k = Math.hypot(dx, dy) || 1;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * side;
  return [a[0] + (dx / k) * m - (dy / k) * h, a[1] + (dy / k) * m + (dx / k) * h];
}

/* ---------- hands, shoes, heads ---------- */
// Hands start at the wrist and point along +x.
const openHand = (skin: string, spread = 0): Shape[] => [
  { d: `M20 0L58 0M50 -30L${116} ${-58 - spread}M60 -10L138 ${-20 - spread / 3}M60 14L134 ${20 + spread / 3}M46 32L112 ${58 + spread}`, s: skin, w: 40 },
  fill(disc(48, 0, 54, 52), skin),
  { d: `M24 -34Q22 -70 ${44 - spread / 2} -96`, s: skin, w: 42 },
  ink("M84 -26L98 -31M90 2L106 1M82 28L96 34M30 14Q46 34 66 22"),
];
const fist = (skin: string): Shape[] => [
  fill("M-12 -40C10 -66 60 -72 92 -58C120 -46 122 34 96 52C62 68 10 62 -12 38Z", skin),
  ink("M58 -60C50 -52 50 -40 60 -32M60 -32H104M60 -4H112M60 24H106M60 -32V46"),
];
// Shoes start at the ankle with the toe along +x and the sole along +y.
const shoe = (main: string, sole: string, toe: string, tag: string): Shape[] => [
  fill("M-58 -34C-74 10 -80 60 -66 96H150C196 96 206 40 168 18C132 2 92 4 62 -40C30 -22 -26 -20 -58 -34Z", main),
  fill("M108 6C136 8 160 10 174 22C200 42 194 88 160 98H112C140 72 140 30 108 6Z", toe),
  fill("M-76 74C-84 124 -56 132 -20 130H140C196 130 216 84 192 52C186 82 164 92 130 92H-20C-50 92 -70 90 -76 74Z", sole),
  fill("M-30 20C-6 34 28 24 40 2C50 16 44 54 14 62C-12 68 -30 48 -30 20Z", tag),
  ink("M70 -14Q58 4 66 20M92 0Q80 16 86 32M-34 112H-6M14 112H30"),
];
// A foot kicked at the viewer: we see mostly the sole. Heel near 0,0, toe along +y.
const bigSole = (side: string, sole: string, mark: string): Shape[] => [
  fill("M-92 -66C-60 -128 70 -126 100 -52C122 6 96 62 112 128C132 218 84 304 -8 300C-104 296 -136 214 -112 128C-94 60 -122 -4 -92 -66Z", side),
  fill("M-62 -44C-36 -88 62 -88 84 -34C100 10 76 66 92 128C110 206 70 276 0 274C-76 270 -100 206 -80 132C-62 66 -88 4 -62 -44Z", sole),
  ink("M-46 -22Q8 -48 60 -20M-50 8Q8 -18 64 10M-48 208Q8 236 68 204M-58 176Q8 204 78 172", mark, 11),
  fill("M8 78L24 106L56 108L36 132L46 164L12 148L-20 166L-12 132L-34 108L-4 106Z", mark),
];
type Hair = (r: number) => { back?: Shape[]; front: Shape[] };
/** A ball of a head looking right. The features slide over it with `look`; `open` is how wide the mouth is. */
function head(x: number, y: number, tilt: number, flip: 1 | -1, skin: string, look: Look, open: number, blink: boolean, hair: Hair, cheek: string, size = 1.12): Shape[] {
  const r = 64, h = hair(r), T = at(x, y, tilt, size * flip, size);
  const face = at(8 + look.x * flip * 9, look.y * 9), o = 14 + open * 30;
  const eye = (ex: number) => (blink ? `M${ex - 7} -23h14` : `M${ex - 7} -20Q${ex} -34 ${ex + 7} -20`);
  return [
    ...(h.back ? group(T, h.back) : []),
    ...group(T, fill(disc(0, 0, r), skin), ...h.front.slice(0, 1)),
    ...group(`${T} ${face}`,
      fill(disc(-20, 8, 13, 10), cheek),
      ink(`${eye(6)}M34 -20Q46 -10 34 -4${eye(42).replace("M", "M")}`, C.ink, 4.6),
      fill(`M-6 8Q18 2 46 4Q50 ${n1(8 + o)} 20 ${n1(8 + o)}Q-6 ${n1(6 + o)} -6 8Z`, C.ink),
      fill(`M-1 9Q20 4 42 6Q42 ${n1(8 + o * 0.3)} 20 ${n1(8 + o * 0.34)}Q2 ${n1(8 + o * 0.3)} -1 9Z`, C.white),
      fill(`M4 ${n1(6 + o * 0.82)}Q20 ${n1(6 + o * 0.42)} 38 ${n1(6 + o * 0.78)}Q32 ${n1(6 + o)} 20 ${n1(6 + o)}Q8 ${n1(6 + o)} 4 ${n1(6 + o * 0.82)}Z`, C.red)),
    ...group(T, h.front.slice(1)),
  ];
}

/* ---------- things in the air ---------- */
const squiggle = "M-46 26C-60 4 -30 -4 -22 -12C-12 -24 6 -10 12 -22C20 -40 52 -42 48 -22C44 -4 20 -6 14 6C6 20 -8 8 -16 20C-24 34 -38 40 -46 26Z";
const bean = "M-34 10C-44 -8 -18 -22 0 -10C10 -22 38 -20 34 -2C30 14 8 12 0 6C-6 20 -26 24 -34 10Z";
const cloud = "M-110 40C-104 10 -84 14 -74 0C-66 -34 -28 -40 -14 -18C4 -40 40 -34 46 -10C74 -18 88 0 90 14C106 16 112 30 114 44C60 16 -40 14 -110 40Z";
const drift = (t: number, i: number, x: number, y: number, r: number, d: string, f: string, s = 1) => fill(d, f, at(x + wave(t, 5 + i, i * 0.3) * 8, y + wave(t, 3.4 + i * 0.5, i * 0.21) * 14, r + wave(t, 4 + i, i * 0.4) * 9, s));
const code = (s: string, w = 11, k = 1) => ink(`M${-20 * k} ${-16 * k}L${-38 * k} 0L${-20 * k} ${16 * k}M${-6 * k} ${21 * k}L${8 * k} ${-21 * k}M${22 * k} ${-16 * k}L${40 * k} 0L${22 * k} ${16 * k}`, s, w);
const shadow = (x: number, y: number, w: number): Shape => fill(disc(x, y, Math.round(w), 16), "#d9c8ff");
const blinks = (t: number, off: number) => (t + off) % 3.7 > 3.56;

/* ---------- people ---------- */
export type Pose = (t: number, look: Look) => Shape[];

/** Bounding along with a huge mug held high and a laptop trailing behind. */
const stride: Pose = (t, look) => {
  const s = wave(t, 1.5), c = wave(t, 1.5, 0.25), up = Math.abs(s) * -20;
  const hip: P = [468, 590 + up], chest: P = [452 + c * 4, 398 + up];
  const footA: P = [752 + c * 26, 660 + s * 26], kneeA = bend([510, 590 + up], footA, 226, 170, -1);
  const legA: P[] = [[498, 600 + up], kneeA, footA], wA = [176, 196, 150];
  const footB: P = [196 - c * 26, 776 - s * 30], legB: P[] = [[450, 600 + up], bend([450, 600 + up], footB, 206, 200, -1), footB], wB = [170, 176, 132];
  const handA: P = [700 + c * 8, 208 + up * 1.3 - s * 8], armA: P[] = [[520, 372 + up], bend([520, 372 + up], handA, 156, 150, 1), handA], wAA = [100, 104, 78];
  const handB: P = [196 - c * 14, 404 + up + s * 18], armB: P[] = [[388, 378 + up], bend([388, 378 + up], handB, 126, 124, 1), handB], wAB = [98, 100, 76];
  const hx = 446 + c * 5, hy = 236 + up, tail: P[] = [0, 1, 2, 3].map((i) => [hx - 44 - i * 62, hy - 34 + i * 10 + wave(t, 1.5, -0.12 * i) * (6 + i * 13)]);
  const tilt = -12 + s * 4, slosh = wave(t, 0.75) * 5;
  return [
    shadow(470, 958, 250 + s * 24),
    drift(t, 0, 868, 420, 20, squiggle, C.pink), drift(t, 1, 110, 590, -20, bean, C.orange), drift(t, 2, 300, 110, 0, cloud, "#e6dbff"), drift(t, 3, 560, 90, 0, disc(0, 0, 11), C.gold),
    // far side
    ...group(at(handB[0] - 10, handB[1] + 6, -24 + s * 7), fill(box(-196, -78, 220, 142, 20), C.navy), fill(box(-196, -84, 220, 138, 20), C.sky), ...group(at(-134, -14, 0, 0.9), code(C.cream))),
    ...group(at(handB[0], handB[1], 170 + s * 7, 0.86), fist(C.peach)),
    limb(armB, wAB, C.lilac), fold(armB, wAB, 0.52, 1, 0.3), fold(armB, wAB, 0.9, -1, 0.26, 8),
    limb([[footB[0] + 22, footB[1] - 8], [footB[0] - 34, footB[1] + 16]], [84, 80], C.pink, "rr"),
    ...group(at(footB[0] - 40, footB[1] + 14, 98 + s * 10, 0.86), shoe(C.red, C.navy, C.gold, C.cream)),
    limb(legB, wB, C.gold), fold(legB, wB, 0.5, 1, 0.3), fold(legB, wB, 0.9, -1, 0.42, 8),
    // hair, body
    fill(tube(tail, [48, 84, 112, 62]), C.red), ink(`M${n1(tail[1][0])} ${n1(tail[1][1] - 10)}Q${n1(tail[2][0] + 20)} ${n1(tail[2][1] - 14)} ${n1(tail[2][0] - 20)} ${n1(tail[2][1] + 4)}`),
    fill(tube([hip, [458, 496 + up], chest], [172, 178, 192]), C.lilac),
    ...group(at(hx, hy, tilt), []),
    ...head(hx, hy, tilt, 1, C.peach, look, 0.72 + s * 0.28, blinks(t, 0), () => ({
      front: [fill("M-64 4C-66 -40 -34 -66 4 -64C24 -62 38 -56 46 -44C20 -50 6 -40 -4 -30C-14 -22 -24 -24 -30 -10C-32 0 -44 8 -40 22C-44 34 -58 26 -64 4Z", C.red), fill(box(-62, -76, 30, 40, 14), C.gold, "rotate(-14 -46 -56)")],
    }), C.pink),
    fill(disc(438, 452 + up, 13), C.white), fill([0, 1, 2, 3, 4].map((i) => { const a = (i * 72 * Math.PI) / 180; return disc(438 + Math.cos(a) * 23, 452 + up + Math.sin(a) * 23, 14); }).join(""), C.violet), fill(disc(438, 452 + up, 11), C.gold),
    fill(disc(462, n1(598 + up), 88), C.gold),
    // near leg
    fill(tube([footA, [footA[0] + 24, footA[1] + 34]], [112, 116]), C.white),
    ...group(at(footA[0] + 30, footA[1] + 58, -22 + s * 8, 0.84), bigSole(C.navy, C.red, C.gold)),
    limb(legA, wA, C.gold), fold(legA, wA, 0.12, -1, 0.42), fold(legA, wA, 0.55, 1, 0.34), fold(legA, wA, 0.9, -1, 0.4, 8),
    // near arm and mug
    ...group(at(handA[0] + 6, handA[1] - 34, slosh + 6),
      ink("M66 -56C128 -66 136 22 62 22", C.pink, 26), fill("M-84 -112H78V20C78 58 58 70 34 70H-40C-66 70 -84 56 -84 20Z", C.pink), fill(disc(-3, -112, 81, 22), C.cream), fill(disc(-3, -108, 64, 14), C.brown),
      ink("M58 -64V-6", C.blush, 11)),
    drift(t * 1.5, 1, handA[0] - 74, handA[1] - 190, 0, disc(0, 0, 13), C.brown), drift(t * 1.5, 2, handA[0] + 40, handA[1] - 216, 0, disc(0, 0, 9), C.brown),
    ...group(at(handA[0] + 2, handA[1] + 24, -84 + slosh, 0.92), fist(C.peach)),
    limb(armA, wAA, C.lilac), fold(armA, wAA, 0.5, 1, 0.34), fold(armA, wAA, 0.9, -1, 0.28, 8), fold(armA, wAA, 0.06, -1, 0.3),
  ];
};

/** Sunk in a beanbag with her feet up, deep in a phone call. */
const call: Pose = (t, look) => {
  const b = wave(t, 3), talk = wave(t, 0.9) * 0.5 + wave(t, 0.37) * 0.3, g = wave(t, 1.8), k = wave(t, 1.3);
  const hip: P = [520, 668 + b * 3], chest: P = [672, 500 + b * 6];
  const footA: P = [196 + k * 10, 640 + k * 26], legA: P[] = [[530, 676 + b * 3], bend([530, 676], footA, 236, 196, 1), footA], wA = [178, 196, 146];
  const footB: P = [180 - k * 6, 384 - k * 16], legB: P[] = [[540, 640 + b * 3], [372, 520 + k * 4], footB], wB = [170, 180, 140];
  const handA: P = [812, 330 + b * 6], armA: P[] = [[728, 486 + b * 6], [866, 520 + b * 5], handA], wAA = [102, 112, 78];
  const handB: P = [476 + g * 18, 296 - g * 16], armB: P[] = [[630, 460 + b * 6], [500, 452 + g * 4], handB], wAB = [98, 100, 74];
  const hx = 706, hy = 338 + b * 7, puffs: [number, number, number][] = [[-52, -26, 46], [-40, -72, 48], [6, -98, 50], [54, -76, 46], [70, -28, 42]];
  return [
    shadow(540, 946, 390),
    drift(t, 0, 640, 150, 12, squiggle, C.gold), drift(t, 1, 930, 200, 0, bean, C.pink), drift(t, 2, 400, 90, 0, disc(0, 0, 12), C.red), drift(t, 3, 850, 90, 0, cloud, "#e6dbff", 0.9),
    fill(`M250 ${n1(800 - b * 3)}C250 700 380 640 520 640C600 ${n1(560 + b * 4)} 700 440 820 ${n1(440 + b * 4)}C940 450 968 640 960 780C954 910 880 946 620 946C380 946 250 930 250 ${n1(800 - b * 3)}Z`, C.violet),
    ink("M884 520C916 590 924 680 912 760M300 830C330 870 380 890 430 896", C.lilac, 6),
    limb([[footB[0] + 10, footB[1] + 8], [footB[0] - 32, footB[1] - 30]], [92, 88], C.pink, "rr"),
    ...group(at(footB[0] - 46, footB[1] - 46, 58 + k * 7, -0.9, 0.9), shoe(C.gold, C.red, C.orange, C.cream)),
    limb(legB, wB, "#3f6fe8"), fold(legB, wB, 0.9, 1, 0.4, 8),
    ...group(at(hx, hy, 10 + g * 3), ...puffs.map(([x, y, r], i) => fill(disc(x, y + wave(t, 1.8, i * 0.13) * 3, r), C.ink))),
    fill(tube([hip, [606, 596 + b * 4], chest], [178, 188, 196]), C.orange),
    ...head(hx, hy, 10 + g * 3, -1, C.brown, look, 0.55 + talk * 0.5, blinks(t, 1.3), () => ({
      front: [fill("M-64 0C-64 -44 -30 -66 6 -64C34 -62 54 -46 60 -22C40 -40 14 -44 -8 -34C-26 -26 -34 -10 -36 8C-44 20 -60 16 -64 0Z", C.ink), fill("M-62 -30C-40 -62 24 -78 62 -34L58 -14C28 -50 -28 -44 -58 -8Z", C.gold), ink(disc(-50, 38, 12), C.gold, 7)],
    }), C.red),
    ...group(at(handB[0], handB[1], -112 + g * 16, 0.92), openHand(C.brown, g * 9)),
    limb(armB, wAB, C.orange), fold(armB, wAB, 0.5, -1, 0.34), fold(armB, wAB, 0.9, 1, 0.3, 8),
    limb([[footA[0], footA[1] - 8], [footA[0] - 8, footA[1] + 46]], [94, 90], C.pink, "rr"), ink(`M${n1(footA[0] - 46)} ${n1(footA[1] + 18)}h84`, C.white, 9),
    ...group(at(footA[0] - 8, footA[1] + 78, 6 + k * 9, -1, 1), shoe(C.gold, C.red, C.orange, C.cream)),
    limb(legA, wA, C.sky), fold(legA, wA, 0.1, 1, 0.4), fold(legA, wA, 0.52, -1, 0.34), fold(legA, wA, 0.92, 1, 0.42, 8),
    ...group(at(handA[0] - 6, handA[1] - 22, 10 + g * 3), fill(box(-24, -92, 48, 150, 18), C.navy), fill(box(-32, -92, 46, 150, 18), C.pink)),
    ...group(at(handA[0] + 8, handA[1] + 14, -98 + g * 3, 0.82), fist(C.brown)),
    limb(armA, wAA, C.orange), fold(armA, wAA, 0.48, 1, 0.36), fold(armA, wAA, 0.9, -1, 0.3, 8), fold(armA, wAA, 0.08, -1, 0.3),
    // what she is saying
    ...group(at(196 + g * 5, 138 + b * 8, -5 + g * 2, 0.96), fill("M-110 -70H70Q104 -70 104 -38V26Q104 58 70 58H40L70 108L-10 58H-110Q-142 58 -142 26V-38Q-142 -70 -110 -70Z", C.navy),
      ...[-74, -18, 38].map((x, i) => fill(disc(x, -6 - Math.max(0, wave(t, 1.2, -i * 0.14)) * 22, 17), [C.pink, C.gold, C.cream][i]))),
  ];
};

const HAT = "translate(-10 -16) rotate(-10)";
/** Juggling the tools of the trade with enormous hands. */
const juggle: Pose = (t, look) => {
  const T = 3, one = T / 3, sway = wave(t, one * 2), dip = Math.abs(wave(t, one * 2));
  const dipL = Math.max(0, wave(t, one * 2, 0.25)) * 34, dipR = Math.max(0, wave(t, one * 2, 0.75)) * 34;
  const hip: P = [500 + sway * 16, 610 + dip * 12], chest: P = [500 + sway * 6, 428 + dip * 8];
  const footL: P = [296, 838], footR: P = [704, 838 - Math.max(0, sway) * 34];
  const legL: P[] = [[454 + sway * 16, 622 + dip * 12], bend([454 + sway * 16, 622 + dip * 12], footL, 166, 160, 1), footL], legR: P[] = [[546 + sway * 16, 622 + dip * 12], bend([546 + sway * 16, 622 + dip * 12], footR, 166, 160, -1), footR], w = [176, 190, 150];
  const handL: P = [212, 446 + dipL], handR: P = [788, 446 + dipR];
  const armL: P[] = [[420 + sway * 6, 408 + dip * 8], bend([420, 408], handL, 138, 136, -1), handL], armR: P[] = [[580 + sway * 6, 408 + dip * 8], bend([580, 408], handR, 138, 136, 1), handR], wa = [102, 108, 78];
  // Each piece crosses from one palm to the other in a high arc, then back.
  const toss = (i: number) => {
    const u = (t / T + i / 3) % 1, back = u > 0.5, v = (back ? u - 0.5 : u) * 2, x = back ? mix(772, 228, v) : mix(228, 772, v), h = 4 * v * (1 - v);
    return { x, y: 386 - h * 312 + (1 - h) * 14, r: (u * 720) % 360 };
  };
  const [p, q, r] = [toss(0), toss(1), toss(2)], top = [p, q, r].reduce((a, c) => (c.y < a.y ? c : a));
  const eyes = { x: mix(look.x, (top.x - 500) / 300, 0.6), y: mix(look.y, -0.5, 0.5) }, hy = 262 + dip * 9;
  return [
    shadow(500, 962, 370),
    drift(t, 0, 90, 700, 20, squiggle, C.gold), drift(t, 1, 930, 640, -14, squiggle, C.violet, 0.8), drift(t, 2, 90, 250, 0, bean, C.pink), drift(t, 3, 916, 236, 0, disc(0, 0, 12), C.red),
    limb([[footL[0], footL[1] - 12], [footL[0] - 2, footL[1] + 14]], [96, 92], C.pink, "rr"), ...group(at(footL[0] - 4, footL[1] - 2, 0, -0.98, 0.98), shoe(C.violet, C.gold, C.pink, C.cream)),
    limb([[footR[0], footR[1] - 12], [footR[0] + 2, footR[1] + 14]], [96, 92], C.pink, "rr"), ...group(at(footR[0] + 4, footR[1] - 2, -Math.max(0, sway) * 9, 0.98), shoe(C.violet, C.gold, C.pink, C.cream)),
    limb(legR, w, C.red), fold(legR, w, 0.5, 1, 0.32), fold(legR, w, 0.92, -1, 0.42, 8),
    limb(legL, w, C.red), fold(legL, w, 0.5, -1, 0.32), fold(legL, w, 0.92, 1, 0.42, 8), ink(`M${n1(500 + sway * 14)} ${n1(640 + dip * 12)}Q${n1(506 + sway * 12)} 676 ${n1(500 + sway * 10)} ${n1(704 + dip * 10)}`),
    fill(tube([hip, [500 + sway * 12, 520 + dip * 10], chest], [196, 200, 206]), C.gold),
    ...group(at(500 + sway * 9, 530 + dip * 10), fill("M-54 -30H54L66 30Q40 48 0 48Q-40 48 -66 30Z", C.orange), ink("M-54 -30L-66 30M54 -30L66 30")),
    ...group(at(handL[0], handL[1] + 4, -116 - dipL * 0.3, 0.98, -0.98), openHand(C.sky, 6 - dipL * 0.3)),
    limb(armL, wa, C.gold), fold(armL, wa, 0.5, -1, 0.34), fold(armL, wa, 0.9, 1, 0.3, 8),
    ...group(at(handR[0], handR[1] + 4, -64 + dipR * 0.3, 0.98), openHand(C.sky, 6 - dipR * 0.3)),
    limb(armR, wa, C.gold), fold(armR, wa, 0.5, 1, 0.34), fold(armR, wa, 0.9, -1, 0.3, 8),
    ...head(500 + sway * 8, hy, -6 + sway * 7, 1, C.sky, eyes, 0.6 + dip * 0.4, blinks(t, 2.1), () => ({
      front: [fill("M-63 -10C-60 -20 -50 -30 -40 -30C-40 -10 -30 0 -40 14C-42 30 -58 20 -63 -10Z", C.ink), fill("M-66 -18C-76 -84 44 -112 62 -30C30 -46 -24 -44 -66 -18Z", C.pink, HAT), fill("M-70 -14C-64 -46 40 -64 66 -34C70 -24 64 -16 58 -16C20 -34 -30 -26 -58 -2C-66 -2 -70 -6 -70 -14Z", C.violet, HAT), fill(disc(-14, -90, 17), C.gold, HAT)],
    }), C.pink),
    ...group(at(p.x, p.y, p.r * 0.5), fill(box(-66, -52, 132, 104, 30), C.navy), code(C.gold, 12, 1.1)),
    ...group(at(q.x, q.y, q.r), fill([0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return disc(Math.cos(a) * 44, Math.sin(a) * 44, 20); }).join("") + disc(0, 0, 46), C.pink), fill(disc(0, 0, 21), C.cream)),
    ...group(at(r.x, r.y, r.r), fill("M-14 -78L14 -78L20 40L0 78L-20 40Z", C.orange), fill("M-18 -78Q-18 -100 0 -100Q18 -100 18 -78V-62H-18Z", C.violet), fill("M-7 64L7 64L0 78Z", C.ink), ink("M0 -56V34", C.gold, 6)),
  ];
};

/** Floating cross-legged, headphones on, typing in time with the music. */
const float: Pose = (t, look) => {
  const y = wave(t, 3.6) * 16, n = Math.abs(wave(t, 1.2)), l = wave(t, 0.5), r = wave(t, 0.5, 0.37), k = wave(t, 3.6, 0.2) * 7;
  const wl = [170, 196, 156, 122];
  const legL: P[] = [[440, 692 + y], [226, 672 + y + k], [330, 806 + y], [556, 838 + y]], legR: P[] = [[560, 692 + y], [774, 672 + y + k], [670, 806 + y], [444, 838 + y]];
  const armL: P[] = [[410, 424 + y], [270, 546 + y + k], [356, 664 + y + l * 6]], armR: P[] = [[590, 424 + y], [730, 546 + y + k], [644, 664 + y + r * 6]], wa = [106, 114, 78];
  const hy = 268 + y + n * 9;
  return [
    shadow(500, 966, 300 - y * 2.4),
    drift(t, 0, 130, 420, 0, squiggle, C.orange), drift(t, 1, 900, 560, 24, bean, C.gold), drift(t, 2, 800, 150, 0, cloud, "#e6dbff"), drift(t, 3, 236, 200, 0, disc(0, 0, 12), C.pink),
    ...group(at(742 + wave(t, 2.4) * 8, 322 + wave(t, 1.2) * 12, 8 + wave(t, 2.4) * 8), ink("M-26 52V-46L46 -62V34", C.violet, 15), fill(disc(-46, 54, 30, 23), C.violet), fill(disc(26, 36, 30, 23), C.violet)),
    ...group(at(224 + wave(t, 2.4, 0.4) * 8, 330 + wave(t, 1.2, 0.3) * 10, -12 + wave(t, 2.4, 0.4) * 8), ink("M20 44V-54Q26 -26 50 -20", C.pink, 13), fill(disc(0, 46, 27, 21), C.pink)),
    // right leg, crossing behind
    ...group(at(420, 842 + y, 8, -0.94, 0.94), shoe(C.cream, C.violet, C.gold, C.red)),
    limb(legR, wl, "#e04bb8"), fold(legR, wl, 0.34, 1, 0.3),
    fill(tube([[500, 700 + y], [500, 560 + y], [500, 436 + y]], [214, 204, 216]), C.mint), ink(`M448 ${n1(352 + y)}Q500 ${n1(388 + y)} 552 ${n1(352 + y)}`, C.white, 9),
    fill(disc(500, n1(716 + y), 116, 92), C.pink),
    // left leg, crossing in front
    ...group(at(584, 838 + y, -8, 0.94), shoe(C.cream, C.violet, C.gold, C.red)),
    limb(legL, wl, C.pink), fold(legL, wl, 0.34, -1, 0.3), fold(legL, wl, 0.12, 1, 0.3), fold(legL, wl, 0.94, -1, 0.5, 8),
    ...head(500, hy, -4 + wave(t, 2.4) * 7, 1, C.lilac, look, 0.35 + n * 0.5, blinks(t, 0.7), () => ({
      front: [fill("M-64 2C-68 -36 -40 -66 0 -64C26 -64 50 -48 58 -26C40 -26 32 -38 18 -34C2 -24 -14 -38 -26 -24C-34 -14 -30 0 -40 6C-48 14 -62 14 -64 2Z", C.ink), fill("M-40 -50C-58 -96 -14 -98 -8 -78C0 -108 40 -104 38 -80C58 -88 72 -62 52 -44C24 -62 -14 -62 -40 -50Z", C.ink), ink("M-46 0C-62 -84 20 -108 50 -66", C.gold, 15), fill(box(-70, -26, 44, 64, 21), C.gold), fill(box(-76, -14, 18, 40, 9), C.orange)],
    }), C.pink),
    ...group(at(500, 640 + y + k * 0.3, wave(t, 3.6) * 1.5, 0.92), fill(box(-150, 78, 300, 26, 13), C.ink), fill("M-128 -84Q-130 -104 -110 -104H110Q130 -104 128 -84L138 84H-138Z", C.navy), ...group(at(0, -10), code(C.cream, 14, 1.4))),
    ...group(at(armL[2][0] - 6, armL[2][1] - 4, 26 + l * 6, 0.9), fist(C.lilac)), ...group(at(armR[2][0] + 6, armR[2][1] - 4, 154 + r * 6, 0.9, -0.9), fist(C.lilac)),
    limb(armL, wa, C.mint), fold(armL, wa, 0.5, -1, 0.34), fold(armL, wa, 0.9, 1, 0.3, 8), fold(armL, wa, 0.05, -1, 0.3),
    limb(armR, wa, C.mint), fold(armR, wa, 0.5, 1, 0.34), fold(armR, wa, 0.9, -1, 0.3, 8), fold(armR, wa, 0.05, 1, 0.3),
  ];
};

export const cast = { stride, call, juggle, float };
export type CastName = keyof typeof cast;
