"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./motion";
import { useCourses } from "../courses/store";
import { totalsOf } from "./data";

const copy = [
  { art: "tile-one", key: "enrolled", pre: "+", post: "", tag: "Enrollments", color: "bg-[var(--h-orange)] text-black", text: "Learners have joined Koda courses across programming, design, data science and marketing." },
  { art: "tile-two", key: "lessons", pre: "", post: "", tag: "Lessons", color: "bg-[var(--h-pink)] text-black", text: "Each course is split into short lessons, so you always know what you are building next." },
  { art: "tile-three", key: "hours", pre: "+", post: "h", tag: "Of course time", color: "bg-[var(--h-violet)] text-white", text: "Work through the material at your own pace, and return to it whenever you need a refresher." },
] as const;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export function Stats() {
  const { courses, status } = useCourses();
  const totals = totalsOf(courses);
  const rows = copy.map((r) => ({ ...r, n: totals[r.key] }));
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) => {
          const q = gsap.utils.selector(row);
          const out = q("[data-n]")[0] as HTMLElement;
          const v = { n: rows[i].n * 0.72 };
          gsap.timeline({ scrollTrigger: { trigger: row, start: "top 94%", end: "top 42%", scrub: true } })
            .from(q("[data-img]"), { scale: 0.34, duration: 1, ease: "power2.out" }, 0)
            .from(q("[data-zoom]"), { scale: 1.7, rotation: 12, duration: 1.4, ease: "power1.out" }, 0)
            .from(q("[data-num]"), { opacity: 0.25, scale: 0.9, duration: 0.8 }, 0)
            .to(v, { n: rows[i].n, duration: 1.4, ease: "none", onUpdate: () => { out.textContent = fmt(v.n); } }, 0)
            .from(q("[data-tag]"), { scale: 0, rotation: 16, duration: 0.5, ease: "back.out(1.8)" }, 0.7)
            .from(q("[data-text]"), { opacity: 0, duration: 0.7 }, 0.4);
        });
      });
    },
    { scope: ref, dependencies: [courses], revertOnUpdate: true },
  );
  if (status === "error") return null;
  return (
    <section ref={ref} aria-label="Koda in numbers" className="mx-auto max-w-[1560px] px-5 py-[8vh] md:px-[5.6vw]">
      {rows.map((r) => (
        <div key={`${r.tag} ${r.n}`} data-row className="grid items-end gap-x-[4vw] gap-y-10 border-b border-black/10 py-12 last:border-0 md:grid-cols-[30%_1fr] md:gap-y-6 lg:grid-cols-[21%_1fr_21%]">
          <div data-img className="aspect-[16/11] w-full overflow-hidden rounded-[26px] md:aspect-[540/500]">
            <Image data-zoom src={`/home/${r.art}.webp`} alt="" width={540} height={500} sizes="(max-width: 768px) 92vw, 30vw" className="size-full object-cover" />
          </div>
          <div className="relative w-fit">
            <p data-num className="origin-left whitespace-nowrap text-[min(33vw,clamp(150px,17.6vw,310px))] leading-[.74] tabular-nums">
              {r.pre}<span data-n>{fmt(r.n)}</span>{r.post}
            </p>
            <span data-tag className={`absolute left-[8%] top-[-24px] -rotate-[8deg] whitespace-nowrap rounded-[12px] px-4 pb-2 pt-1.5 text-[18px] md:left-[14%] md:top-[-10px] md:-rotate-[10deg] lg:top-[clamp(-6px,1.5vw,28px)] lg:px-7 lg:pb-3 lg:pt-2 lg:text-[22px] leading-none ${r.color}`}>{r.tag}</span>
          </div>
          <p data-text className="-mt-3 max-w-[24em] text-[21px] leading-[1.02] md:col-start-2 md:mt-0 lg:col-start-3 lg:max-w-[19em] lg:leading-[.98]">{r.text}</p>
        </div>
      ))}
    </section>
  );
}
