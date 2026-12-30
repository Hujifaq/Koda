"use client";

import Image from "next/image";
import { useRef } from "react";
import type { CSSProperties } from "react";
import { gsap, MOTION_OK, RiseHeading, useGSAP } from "../home/motion";

const items = [
  { title: ["Real-World", "Projects"], text: "Forget boring theory. You'll build production-ready applications from day one, adding impressive, functional projects to your portfolio.", bg: "#6414fa", light: true, art: "window", size: [560, 640], w: "w-[50%]" },
  { title: ["Senior Engineer", "Mentorship"], text: "Get instant feedback and code reviews from industry professionals who have shipped code at top tech companies.", bg: "#fbd62e", art: "cap", size: [1520, 940], w: "w-[72%]" },
  { title: ["Modern Tech", "Stack"], text: "Learn the tools that are actually in demand. Master React, Next.js, Node, and TypeScript to stay ahead of the curve.", bg: "#f357a8", art: "monitor", size: [1120, 1188], w: "w-[58%]" },
  { title: ["Thriving", "Community"], text: "Join thousands of passionate developers. Share your progress, debug together, and build a network for your entire career.", bg: "#7183e8", art: "cursors", size: [860, 340], w: "w-[78%]" },
  { title: ["Lifetime", "Access"], text: "Pay once, learn forever. Get unlimited access to course updates so your skills never become obsolete as frameworks evolve.", bg: "#f67a33", art: "planet", size: [420, 420], w: "w-[48%]" },
  { title: ["Career", "Guidance"], text: "We don't just teach code; we help you get hired. Receive resume reviews, interview prep, and portfolio building strategies.", bg: "#450ab2", light: true, art: "rocket", size: [600, 880], w: "w-[36%] rotate-[24deg]" },
  { title: ["Flexible", "Learning"], text: "Learn at your own pace, on your own schedule. Download courses for offline access and fit coding into your busy life.", bg: "#fbd62e", art: "mug", size: [840, 880], w: "w-[48%]" },
  { title: ["Interactive", "Challenges"], text: "Test your knowledge with bite-sized coding exercises and algorithm challenges designed to sharpen your problem-solving skills.", bg: "#f357a8", art: "bars", size: [440, 420], w: "w-[52%]" },
];

/** Eight reasons on the rim of a giant wheel that turns as you scroll. */
export function Apart() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const wheel = ref.current!.querySelector<HTMLElement>("[data-wheel]")!;
        const step = () => Number(getComputedStyle(wheel).getPropertyValue("--step"));
        const st = { trigger: ref.current, start: "top 70%", end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
        gsap.fromTo(wheel, { rotation: () => step() * 2.4 }, { rotation: () => -step() * (items.length - 1), ease: "none", scrollTrigger: st });
        gsap.fromTo("[data-wheel-art]", { rotation: 34 }, { rotation: -34, ease: "none", stagger: 0.12, scrollTrigger: st });
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} data-sheet className="c-sheet c-track [--track:430svh]">
      <div className="c-pane bg-[#fdfdfd]">
        <RiseHeading lines={["What Sets Us Apart"]} className="px-5 pt-[clamp(104px,17svh,170px)] text-center text-[min(11vw,clamp(48px,6.4vw,112px),13svh)] leading-[.84]" />
        <ul data-wheel className="c-wheel">
          {items.map((it, i) => (
            <li key={it.art} style={{ "--i": i } as CSSProperties}>
              <article className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[40px] p-7 ${it.light ? "text-white" : "text-black"}`} style={{ background: it.bg }}>
                <h3 className="relative z-10 text-[clamp(38px,3.2vw,50px)] leading-[.82]">{it.title[0]}<br />{it.title[1]}</h3>
                <div className="absolute inset-x-0 bottom-[34%] top-[24%] flex items-center justify-center">
                  <div data-wheel-art className={`flex h-full items-center justify-center ${it.w}`}><Image src={`/home/${it.art}.webp`} alt="" width={it.size[0]} height={it.size[1]} sizes="260px" className="max-h-full w-full object-contain" /></div>
                </div>
                <p className="relative z-10 text-[20px] leading-[.98]">{it.text}</p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
