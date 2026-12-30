// Palette, grain and drawing helpers shared by the art generators.
export const C = {
  bg: "#450ab2", violet: "#6414fa", navy: "#27007e", ink: "#150046", plum: "#4d3893",
  pink: "#f566cf", pinkL: "#f9a2f6", red: "#dd360a", orange: "#f47b30", maroon: "#8c1f12",
  yellow: "#fff200", gold: "#fbd62e", cream: "#fff6d0", blue: "#4a60c6", sky: "#7183e8", mint: "#b9d79a",
};

/* ---------- drawing helpers ---------- */
let uid = 0;
export const id = (p) => `${p}${++uid}`;
export const f1 = (n) => +n.toFixed(1);

// Turns a soft gradient's alpha into ink-like speckle.
export const defs = `<defs>${[["grain", 0.62], ["grainL", 0.42]].map(([n, bf]) => `
<filter id="${n}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${bf}" numOctaves="2" seed="7" result="n"/>
  <feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.6 0 0 0 -.8" result="na"/>
  <feColorMatrix in="SourceGraphic" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="sa"/>
  <feComposite in="sa" in2="na" operator="arithmetic" k2="1" k3="1" k4="-1" result="s"/>
  <feComponentTransfer in="s" result="st"><feFuncA type="linear" slope="6"/></feComponentTransfer>
  <feComponentTransfer in="SourceGraphic" result="op"><feFuncA type="linear" slope="40"/></feComponentTransfer>
  <feComposite in="op" in2="st" operator="in"/>
</filter>`).join("")}</defs>`;

export const lin = (color, [x1, y1, x2, y2], stops) => {
  const g = id("l");
  return [g, `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, a, c]) => `<stop offset="${o}" stop-color="${c ?? color}" stop-opacity="${a}"/>`).join("")}</linearGradient>`];
};
export const rad = (color, [cx, cy, r], stops) => {
  const g = id("r");
  return [g, `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, a, c]) => `<stop offset="${o}" stop-color="${c ?? color}" stop-opacity="${a}"/>`).join("")}</radialGradient>`];
};
export const grain = (d, color, line, stops = [[0, 1], [1, 0]], f = "grain") => {
  const [g, def] = line.length === 4 ? lin(color, line, stops) : rad(color, line, stops);
  return `${def}<path d="${d}" fill="url(#${g})" filter="url(#${f})"/>`;
};
export const p = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, color = C.cream, w = 2, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const poly = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}Z`;
export const circ = (x, y, r, ry = r) => `M${f1(x - r)} ${f1(y)}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0Z`;
export const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
export const clip = (d, body) => { const c = id("c"); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${body}</g>`; };
export const g = (t, body) => `<g transform="${t}">${body}</g>`;
// Halftone field: size(x, y) returns 0..1.
export const dots = (x0, y0, x1, y1, step, color, size, max = 0.52) => {
  let d = "";
  for (let j = 0, y = y0; y < y1; y += step * 0.72, j++)
    for (let x = x0 + (j % 2 ? step / 2 : 0); x < x1; x += step) {
      const r = Math.min(1, size(x, y)) * step * max;
      if (r > 0.45) d += circ(x, y, f1(r));
    }
  return p(d, color);
};
// Sweeps a shape along (dx, dy); `shade` paints over the swept side only.
export const extrude = (d, dx, dy, side, sw, shade = () => "") => {
  const n = Math.ceil(Math.hypot(dx, dy) / 1.5), m = id("m");
  const copies = (c) => Array.from({ length: n + 1 }, (_, i) => `<path d="${d}" transform="translate(${f1(dx * i / n)} ${f1(dy * i / n)})" fill="${c}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round"/>`).join("");
  return `${copies(side)}<mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="3000" height="3000">${copies("#fff")}</mask><g mask="url(#${m})">${shade()}</g>`;
};
export const star = (cx, cy, R, r, rot = -90) => poly(Array.from({ length: 10 }, (_, i) => {
  const a = ((rot + i * 36) * Math.PI) / 180, q = i % 2 ? r : R;
  return [cx + q * Math.cos(a), cy + q * Math.sin(a)];
}));
export const box = "M-200-200H3000V3000H-200Z";
