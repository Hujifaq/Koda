"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../home/motion";

const words = "Transform your ideas into reality. @star At Koda, we equip you with the modern development skills @pencil and practical experience needed to build the web of tomorrow. Whether you're landing your first junior role @planet or scaling complex architectures, our platform provides the exact roadmap you need for a thriving @rocket tech career.".split(" ");

/* Tiles around the gold one: offset from the centre (vw, svh), size, colour, and how fast they rush past. */
const tiles = [
  { x: -27.6, y: -7.6, w: 22.9, h: 42.3, zoom: 5, bg: "#450ab2", art: "rocket", size: [600, 880], fit: "w-[52%]" },
  { x: 5.4, y: -27.3, w: 38.1, h: 26, zoom: 5, bg: "#f357a8", art: "window", size: [560, 640], fit: "w-[30%] translate-y-[6%]" },
  { x: 27.6, y: 0, w: 25, h: 25, zoom: 5, bg: "#7183e8", art: "cap", size: [1520, 940], fit: "w-[52%]" },
  { x: -23.4, y: 29.7, w: 31.3, h: 26, zoom: 6, bg: "#f67a33", art: "books", size: [1120, 520], fit: "w-[62%]" },
  { x: 3.4, y: 29.7, w: 19.5, h: 26, zoom: 6, bg: "#6414fa", art: "bars", size: [440, 420], fit: "w-[58%]" },
  { x: 24.9, y: 29.7, w: 19.5, h: 26, zoom: 7, bg: "#f357a8", art: "mug", size: [840, 880], fit: "w-[48%]" },
];

/** A wall of tiles rushes past while the gold one in the middle opens to the full screen and tells the story word by word. */
export function Ideas() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ref.current, start: "top top", end: () => `+=${window.innerHeight * 2.9}`, scrub: true },
        });
        gsap.from("[data-tile]", { yPercent: (i) => 40 + (i % 3) * 45, rotation: (i) => (i % 2 ? 7 : -7), ease: "power1.out", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top top", scrub: true } });

        gsap.utils.toArray<HTMLElement>("[data-zoom]", ref.current).forEach((el, i) => {
          tl.to(el, { scale: tiles[i].zoom, duration: 1, ease: "power2.in" }, 0).set(el, { opacity: 0 }, 1);
        });
        tl.fromTo("[data-gold]", { clipPath: "inset(37.2svh 36.3vw 37.2svh 36.3vw round 28px)" }, { clipPath: "inset(0svh 0vw 0svh 0vw round 0px)", duration: 1, ease: "power2.in" }, 0)
          .to("[data-gold-art]", { scale: 4.5, rotation: 160, duration: 0.95, ease: "power2.in" }, 0)
          .to("[data-gold-art]", { opacity: 0, duration: 0.2 }, 0.72)
          .set("[data-gold-copy]", { visibility: "visible" }, 0.95)
          .from("[data-gold-copy]", { opacity: 0, y: () => window.innerHeight * 0.16, duration: 0.3, ease: "power2.out" }, 0.95)
          .fromTo("[data-w]", { opacity: 0.16 }, { opacity: 1, duration: 0.12, stagger: { amount: 1.45 } }, 1.2);
        // Each piece of art pops as the reading light reaches it.
        const all = gsap.utils.toArray<HTMLElement>("[data-w], [data-pop]", ref.current);
        const n = all.filter((e) => e.hasAttribute("data-w")).length;
        let seen = 0;
        all.forEach((el) => {
          if (el.hasAttribute("data-w")) seen++;
          else tl.from(el, { scale: 0, rotation: -140, duration: 0.18, ease: "back.out(1.8)" }, 1.2 + (seen / n) * 1.45);
        });
        tl.to({}, { duration: 0.01 }, 2.89);
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} data-sheet className="c-sheet c-track [--track:490svh]">
      <div data-nav-tint="#fbd62e" data-nav-ink="dark" aria-hidden className="pointer-events-none absolute bottom-[100svh] top-[92svh] w-px" />
      <div className="c-pane bg-[#fdfdfd]">
        <div aria-hidden className="c-tiles">
          {tiles.map((t) => (
            <div key={t.art} data-zoom className="c-fill">
              <div className="absolute" style={{ left: `${50 + t.x - t.w / 2}vw`, top: `${50 + t.y - t.h / 2}svh`, width: `${t.w}vw`, height: `${t.h}svh` }}>
                <div data-tile className="flex size-full items-center justify-center overflow-hidden rounded-[28px]" style={{ background: t.bg }}>
                  <Image src={`/home/${t.art}.webp`} alt="" width={t.size[0]} height={t.size[1]} sizes="24vw" className={`home-float h-auto max-h-[88%] object-contain ${t.fit}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div data-gold className="c-fill c-gold flex items-center justify-center bg-[var(--h-gold)]" style={{ clipPath: "inset(37.2svh 36.3vw 37.2svh 36.3vw round 28px)" }}>
          <div data-gold-art aria-hidden className="c-gold-art absolute left-1/2 top-1/2 w-[min(17svh,20vw)] -translate-x-1/2 -translate-y-1/2">
            <Image src="/home/star.webp" alt="" width={520} height={560} sizes="20vw" className="h-auto w-full" />
          </div>
          <div data-gold-copy className="c-gold-copy px-5">
            <p className="mx-auto max-w-[19em] text-balance pt-[5svh] text-center text-[min(clamp(33px,4.9vw,84px),8.6svh)] leading-[.92]">
              {words.map((w, i) =>
                w[0] === "@" ? (
                  <span key={i}><span data-pop aria-hidden className={`mx-[.06em] inline-block align-[-.12em] ${w === "@pencil" ? "ml-[.2em] mr-[.24em] w-[.25em] rotate-[24deg]" : w === "@rocket" ? "w-[.56em] rotate-[18deg]" : "w-[.76em]"}`}><Image src={`/home/${w.slice(1)}.webp`} alt="" width={420} height={420} sizes="90px" className="h-auto w-full" /></span> </span>
                ) : (
                  <span key={i} data-w>{w} </span>
                ),
              )}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
