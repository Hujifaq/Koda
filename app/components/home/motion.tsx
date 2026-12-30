"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Lines of text split into masked words (or letters) for the rising reveal. */
export function Split({ lines, by = "word" }: { lines: string[]; by?: "word" | "char" }) {
  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line) => (
        <span key={line} aria-hidden className="block">
          {(by === "char" ? [...line] : line.split(" ")).map((bit, i, all) => (
            <span key={i}>
              <span className="home-mask">
                <span data-rise style={{ "--i": i } as CSSProperties}>{bit === " " ? "\u00a0" : bit}</span>
              </span>
              {by === "word" && i < all.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      ))}
    </>
  );
}

/** Heading whose words rise into place, left to right, as it enters the viewport. */
export function RiseHeading({ lines, by, className }: { lines: string[]; by?: "word" | "char"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-rise]", {
          yPercent: 115,
          duration: 1,
          ease: "power3.out",
          stagger: by === "char" ? 0.045 : 0.09,
          scrollTrigger: { trigger: ref.current, start: "top 90%" },
        });
      });
    },
    { scope: ref },
  );
  return (
    <h2 ref={ref} className={className}>
      <Split lines={lines} by={by} />
    </h2>
  );
}

export const h2 = "text-center text-[min(10vw,clamp(44px,4.6vw,76px))] leading-[.84]";


/** Pauses the looping CSS animations of any page section that is off screen. */
export function PauseOffscreen() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)), { rootMargin: "120px" });
    document.querySelectorAll(".home main > *").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
