"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../home/motion";
import { cast, type CastName, type Shape } from "./cast";

const still = { x: 0, y: 0 };
const REST = 0.2;

/** Copies one frame's shapes onto the paths, touching only what changed. */
function paint(paths: SVGPathElement[], prev: Shape[], next: Shape[]) {
  next.forEach((s, i) => {
    if (s.d !== prev[i].d) paths[i].setAttribute("d", s.d);
    if (s.t && s.t !== prev[i].t) paths[i].setAttribute("transform", s.t);
  });
}

/** One of the people in cast.ts. They spring in on arrival, never stop moving while on screen, look at the mouse,
    and speed up when it is over them or the page is scrolling. */
export default function Character({ name, label, className = "" }: { name: CastName; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pose = cast[name];

  useGSAP(
    () => {
      const el = ref.current!, paths = [...el.querySelectorAll("path")];
      gsap.matchMedia().add(MOTION_OK, () => {
        const enter = { trigger: el, start: "top 80%" };
        gsap.from("[data-stand]", { scale: 0.6, yPercent: 18, rotation: -8, transformOrigin: "50% 95%", duration: 1.4, ease: "elastic.out(1, .55)", scrollTrigger: enter });
        gsap.from("[data-stand]", { autoAlpha: 0, duration: 0.2, ease: "none", scrollTrigger: enter });

        let shapes = pose(REST, still), time = REST, speed = 1, seen = false, over = false, lastY = window.scrollY;
        const look = { x: 0, y: 0 }, mouse = { x: 0, y: 0 };
        const tick = (_: number, ms: number) => {
          const dt = Math.min(ms, 50) / 1000, y = window.scrollY, scroll = Math.min(1, Math.abs(y - lastY) / dt / 2500);
          lastY = y;
          speed += (1 + (over ? 0.8 : 0) + scroll * 0.7 - speed) * Math.min(1, dt * 5);
          time += dt * speed;
          look.x += (mouse.x - look.x) * Math.min(1, dt * 7);
          look.y += (mouse.y - look.y) * Math.min(1, dt * 7);
          const next = pose(time, look);
          paint(paths, shapes, next);
          shapes = next;
        };
        const io = new IntersectionObserver(([e]) => {
          if (e.isIntersecting === seen) return;
          seen = e.isIntersecting;
          lastY = window.scrollY;
          if (seen) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
        });
        io.observe(el);
        const move = (e: PointerEvent) => {
          if (!seen || e.pointerType !== "mouse") return;
          const b = el.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * 0.28), far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 200) / far;
          mouse.x = dx * k;
          mouse.y = dy * k;
          over = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom;
        };
        window.addEventListener("pointermove", move, { passive: true });
        return () => {
          io.disconnect();
          gsap.ticker.remove(tick);
          window.removeEventListener("pointermove", move);
        };
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={`aspect-square ${className}`}>
      <svg data-stand role="img" aria-label={label} viewBox="0 0 1000 1000" className="block size-full overflow-visible will-change-transform">
        {pose(REST, still).map((s, i) => (
          <path key={i} d={s.d} fill={s.f ?? "none"} stroke={s.s} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" transform={s.t} />
        ))}
      </svg>
    </div>
  );
}
