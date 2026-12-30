"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, MOTION_OK, RiseHeading, useGSAP } from "./motion";

// Positions are percentages of the 760 x 800 art box.
const layers = [
  { src: "cta-back", w: 760, h: 800, box: "inset-0 w-full" },
  { src: "ribbon-back", w: 720, h: 780, box: "left-[8%] top-[12%] w-[80%]", part: true },
  { src: "window", w: 560, h: 640, box: "left-[16.6%] top-[13.7%] w-[62.9%]", part: true },
  { src: "ribbon-front", w: 720, h: 780, box: "left-[8%] top-[12%] w-[80%]", part: true },
];

export function HomeEnd() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const st = { trigger: "[data-banner]", start: "top bottom", end: "top 22%", scrub: true };
        gsap.from("[data-banner]", { scale: 0.88, ease: "none", scrollTrigger: st });
        gsap.timeline({ scrollTrigger: st })
          .from("[data-part]", { yPercent: 24, rotation: 14, ease: "power1.out", duration: 1 }, 0)
          .from("[data-rocket]", { xPercent: -190, yPercent: 330, rotation: 60, ease: "power2.out", duration: 1 }, 0);
      });
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="px-5 pb-[10vh] pt-[10vh] md:px-[5.6vw]">
      <section data-banner className="relative mx-auto flex max-w-[1560px] flex-col overflow-hidden rounded-[56px] bg-[var(--h-sky)] md:h-[400px] md:flex-row lg:aspect-[1280/540] lg:h-auto md:rounded-[72px]">
        <div className="z-10 flex flex-col items-center justify-center px-6 pt-14 md:w-[58%] md:pb-14 md:pl-[5%]">
          <RiseHeading lines={["Start Building", "Your Tech Career", "Today."]} className="text-center text-[min(11.4vw,clamp(52px,5vw,86px))] leading-[.84] text-black" />
          <Link href="/courses" className="home-btn mt-7 flex h-[52px] shrink-0 items-center rounded-[13px] border border-black px-9 text-[20px] leading-none text-black hover:bg-black hover:text-white">View our courses</Link>
        </div>
        <div className="relative mx-auto aspect-[760/800] w-[92%] max-w-[460px] md:absolute md:bottom-0 md:right-[2%] lg:right-[7%] md:mx-0 md:h-full md:w-auto md:max-w-none">
          {layers.map((l) => (
            <div key={l.src} data-part={l.part ? "" : undefined} className={`absolute ${l.box}`}>
              <Image src={`/home/${l.src}.webp`} alt="" width={l.w} height={l.h} sizes="(max-width: 768px) 92vw, 38vw" className="h-auto w-full" />
            </div>
          ))}
          <div data-rocket className="absolute left-[66%] top-[5%] w-[17.5%]">
            <div className="-rotate-[26deg]"><Image src="/home/rocket.webp" alt="" width={300} height={440} sizes="12vw" className="home-thrust h-auto w-full" /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
