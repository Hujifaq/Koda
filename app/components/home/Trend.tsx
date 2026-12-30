"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "./motion";

type Point = [number, number];
export interface Mark { key: string; x: number; y: number; text: string; below: boolean }

const STEPS = 180;
const DRAW = 2;

/* The smooth curve through the points, read off at evenly spaced x positions, so that any two
   datasets have the same number of values and one can be reshaped into the other. */
function sample(pts: Point[]) {
  const dense: Point[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], before = pts[i - 2] ?? a, after = pts[i + 1] ?? b;
    const c1 = [a[0] + (b[0] - before[0]) / 9, a[1] + (b[1] - before[1]) / 9];
    const c2 = [b[0] - (after[0] - a[0]) / 9, b[1] - (after[1] - a[1]) / 9];
    for (let s = 1; s <= 40; s++) {
      const t = s / 40, u = 1 - t;
      const at = (n: 0 | 1) => u * u * u * a[n] + 3 * u * u * t * c1[n] + 3 * u * t * t * c2[n] + t * t * t * b[n];
      dense.push([at(0), at(1)]);
    }
  }
  let j = 1;
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const x = (i / STEPS) * 100;
    while (j < dense.length - 1 && dense[j][0] < x) j++;
    const [x0, y0] = dense[j - 1], [x1, y1] = dense[j];
    return y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0 || 1)));
  });
}

/* When, as a share of the draw, a tween eased with power2.inOut reaches a share of the width. */
const reaches = (x: number) => (x < 0.5 ? Math.cbrt(x / 4) : 1 - Math.cbrt((1 - x) * 2) / 2);

export function Trend({ points, marks }: { points: Point[]; marks: Mark[] }) {
  const id = useId();
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [seen, setSeen] = useState(false);
  const values = useRef<number[]>([]);
  const drawn = useRef(false);
  const shown = useRef("");
  const signature = JSON.stringify(points);

  useEffect(() => {
    const el = box.current!;
    const resize = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); view.disconnect(); } }, { threshold: 0.6 });
    resize.observe(el);
    view.observe(el);
    return () => { resize.disconnect(); view.disconnect(); };
  }, []);

  useLayoutEffect(() => {
    const el = box.current!;
    const { w, h } = size;
    if (!w || !h) return;
    const q = gsap.utils.selector(el);
    const target = sample(JSON.parse(signature));

    const paint = (ys: number[]) => {
      values.current = ys;
      const line = ys.map((y, i) => `${i ? "L" : "M"}${((i / STEPS) * w).toFixed(1)} ${((y / 100) * h).toFixed(1)}`).join("");
      q("[data-line]").forEach((p) => p.setAttribute("d", line));
      q("[data-area]")[0].setAttribute("d", `${line}L${w} ${h}L0 ${h}Z`);
    };
    const wipe = (x: number) => q("[data-wipe]")[0].setAttribute("width", String(x));

    /* A point lands: the dot pops, a ring spreads, the guide drops and the label springs up. */
    const land = (tl: gsap.core.Timeline, when: (x: number) => number) => {
      q("[data-mark]").forEach((m) => {
        const t = when(Number(m.getAttribute("data-x")) / 100);
        const part = (name: string) => m.querySelector(`[data-${name}]`);
        tl.fromTo(part("dot"), { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, t)
          .fromTo(part("ring"), { scale: 1, opacity: 0.6 }, { scale: 4, opacity: 0, duration: 0.8, ease: "power2.out", immediateRender: false }, t)
          .fromTo(part("drop"), { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.6, ease: "power2.out" }, t + 0.05)
          .fromTo(part("tag"), { y: 16, scale: 0.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.55, ease: "back.out(2)" }, t + 0.08);
      });
    };

    const tl = gsap.timeline();
    if (!drawn.current) {
      paint(target);
      wipe(0);
      gsap.set(q("[data-dot], [data-ring]"), { scale: 0 });
      gsap.set(q("[data-tag]"), { opacity: 0 });
      gsap.set(q("[data-drop]"), { clipPath: "inset(0 0 100% 0)" });
      gsap.set(q("[data-grid]"), { scaleX: 0 });
      if (seen) {
        const pen = q("[data-pen]")[0];
        const at = { p: 0 };
        tl.to(q("[data-grid]"), { scaleX: 1, duration: 0.7, stagger: 0.1, ease: "power3.out" }, 0)
          .set(pen, { opacity: 1, scale: 1 }, 0.25)
          .to(at, {
            p: 1,
            duration: DRAW,
            ease: "power2.inOut",
            onUpdate: () => {
              const x = at.p * w;
              wipe(x);
              pen.setAttribute("transform", `translate(${x} ${(target[Math.round(at.p * STEPS)] / 100) * h})`);
            },
          }, 0.25)
          .to(pen, { opacity: 0, duration: 0.3 }, 0.25 + DRAW - 0.15)
          .call(() => { drawn.current = true; shown.current = signature; });
        land(tl, (x) => 0.25 + reaches(x) * DRAW);
      }
    } else {
      wipe(w + 10);
      gsap.set(q("[data-grid]"), { scaleX: 1 });
      if (shown.current !== signature) {
        shown.current = signature;
        const from = values.current.slice();
        const at = { p: 0 };
        paint(from);
        tl.to(at, { p: 1, duration: 0.9, ease: "expo.inOut", onUpdate: () => paint(target.map((y, i) => from[i] + (y - from[i]) * at.p)) }, 0);
        land(tl, (x) => 0.6 + x * 0.25);
      } else {
        paint(target);
        land(tl, () => 0);
        tl.progress(1);
      }
    }
    if (reduce && seen) tl.progress(1);
    return () => { tl.kill(); };
  }, [signature, size, seen, reduce]);

  return (
    <div ref={box} className="absolute inset-0">
      {[22, 55, 88].map((t) => <span key={t} data-grid className="absolute inset-x-0 origin-left border-t border-dotted border-black/20" style={{ top: `${t}%` }} />)}
      <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient id={`${id}line`} gradientUnits="userSpaceOnUse" x1="0" x2={size.w * 0.6 || 1}><stop stopColor="#f357a8" stopOpacity=".1" /><stop offset="1" stopColor="#f357a8" /></linearGradient>
          <linearGradient id={`${id}area`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f357a8" stopOpacity=".2" /><stop offset="1" stopColor="#f357a8" stopOpacity="0" /></linearGradient>
          <clipPath id={`${id}wipe`}><rect data-wipe x="-10" y="-40" width="0" height={size.h + 80} /></clipPath>
        </defs>
        <g clipPath={`url(#${id}wipe)`}>
          <path data-area fill={`url(#${id}area)`} />
          <path data-line fill="none" stroke={`url(#${id}line)`} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g data-pen opacity="0"><circle r="14" fill="#f357a8" opacity=".25" /><circle r="6" fill="#f357a8" stroke="#fff" strokeWidth="2" /></g>
      </svg>
      {/* Each label is shifted by its own position, so it can never stick out of the chart. */}
      {marks.map((m) => (
        <div key={m.key} data-mark data-x={m.x} className="absolute bottom-0" style={{ left: `${m.x}%`, top: `${m.y}%` }}>
          <span data-drop className="absolute inset-y-0 left-0 border-l-2 border-dotted border-[var(--h-pink)]" />
          <span data-ring className="absolute -left-[7px] -top-[7px] size-[14px] rounded-full border-2 border-[var(--h-pink)] opacity-0" />
          <span data-dot className="absolute -left-[7px] -top-[7px] size-[14px] rounded-full bg-[var(--h-pink)]" />
          <span className={`absolute left-0 w-max ${m.below ? "top-4" : "-top-11"}`} style={{ transform: `translateX(-${m.x}%)` }}>
            <span data-tag className="block rounded-full bg-black px-3 pb-1.5 pt-1 text-[17px] leading-none text-white">{m.text}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
