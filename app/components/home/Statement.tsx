"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "./motion";

const words = "Koda Courses Are Built by Senior Engineers, @star With Code Reviews, Offline Lessons @planet and Lifetime Updates".split(" ");

const STAR = "M12 1.6l3 6.5 7.1.9-5.2 4.9 1.3 7L12 17.5l-6.2 3.4 1.3-7L1.9 9l7.1-.9z";
const COLORS = ["#fbd62e", "#f357a8", "#6414fa", "#f67a33", "#7183e8"];

/** Slowly spinning artwork inside the headline; pointing at it (or tapping) pops out a burst of stars. */
function PopArt({ src, reverse }: { src: string; reverse: boolean }) {
  const art = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLSpanElement>(null);

  const pop = () => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const size = art.current!.offsetWidth;
    gsap.fromTo(art.current, { scale: 0.78 }, { scale: 1, duration: 0.9, ease: "elastic.out(1.3, .4)", overwrite: true });

    const count = 16;
    for (let i = 0; i < count; i++) {
      const star = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      star.setAttribute("viewBox", "0 0 24 24");
      star.innerHTML = `<path d="${STAR}" fill="${COLORS[i % COLORS.length]}" stroke="${COLORS[i % COLORS.length]}" stroke-width="2.4" stroke-linejoin="round"/>`;
      const w = size * gsap.utils.random(0.13, 0.32);
      star.style.cssText = `position:absolute;left:${-w / 2}px;top:${-w / 2}px;width:${w}px;height:${w}px`;
      layer.current!.append(star);

      const angle = ((i + gsap.utils.random(-0.35, 0.35)) / count) * Math.PI * 2;
      const reach = size * gsap.utils.random(0.95, 1.9);
      const life = gsap.utils.random(0.8, 1.25);
      gsap.timeline({ onComplete: () => star.remove() })
        .fromTo(star, { scale: 0 }, { scale: 1, duration: life * 0.25, ease: "back.out(2)" }, 0)
        .to(star, { x: Math.cos(angle) * reach, duration: life, ease: "power3.out" }, 0)
        .to(star, { y: Math.sin(angle) * reach, duration: life * 0.6, ease: "power3.out" }, 0)
        .to(star, { y: `+=${size * 0.5}`, duration: life * 0.5, ease: "power1.in" }, life * 0.5)
        .to(star, { rotation: gsap.utils.random(-260, 260), duration: life, ease: "power1.out" }, 0)
        .to(star, { scale: 0, duration: life * 0.4, ease: "power2.in" }, life * 0.6);
    }
  };

  return (
    <span data-pop onPointerEnter={pop} className="relative z-10 mx-[.04em] inline-block w-[.72em] align-[-.1em]">
      <span ref={art} className="block">
        <span className="home-spin block" style={{ animationDuration: "11s", animationDirection: reverse ? "reverse" : "normal" }}>
          <Image src={`/home/${src}.webp`} alt="" width={420} height={420} sizes="110px" className="h-auto w-full" />
        </span>
      </span>
      <span ref={layer} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2" />
    </span>
  );
}

export function Statement() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 78%", end: "center 56%", scrub: true } })
          .from("[data-rise]", { yPercent: 118, duration: 1, ease: "power2.out", stagger: 0.16 })
          .from("[data-pop]", { scale: 0, rotation: -120, duration: 1, ease: "back.out(1.6)", stagger: 0.9 }, 1.1);
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} className="overflow-x-clip px-5 py-[max(90px,min(20vh,20vw))]">
      <p className="mx-auto max-w-[13.2em] text-balance text-center text-[clamp(52px,6.4vw,112px)] leading-[.86]">
        {words.map((w, i) =>
          w[0] === "@" ? (
            <span key={i}><PopArt src={w.slice(1)} reverse={w === "@planet"} /> </span>
          ) : (
            <span key={i}><span className="home-mask"><span data-rise>{w}</span></span> </span>
          ),
        )}
      </p>
    </section>
  );
}
