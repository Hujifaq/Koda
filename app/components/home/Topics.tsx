"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, MOTION_OK, Split, useGSAP } from "./motion";
import { useCourses } from "../courses/store";
import { categoryHref } from "./data";

const cards = [
  { category: "Programming", title: ["Build Sites and Apps", "From the First Line"], bg: "bg-[var(--h-orange)]", art: "mug", size: [420, 440], pos: "right-[-7%] top-[-4%] w-[40%] rotate-[8deg]", text: "text-black" },
  { category: "Design", title: ["Plan, Draw and", "Prototype Interfaces"], bg: "bg-[var(--h-pink)]", art: "star", size: [520, 560], pos: "right-[-7%] top-[-9%] w-[43%] rotate-[6deg]", text: "text-black" },
  { category: "Data Science", title: ["Turn Raw Numbers", "Into Clear Answers"], bg: "bg-[var(--h-violet)]", art: "bars", size: [440, 420], pos: "right-[-3%] top-[12%] w-[41%] rotate-[4deg]", text: "text-white" },
];

export function Arrow({ className = "absolute bottom-5 right-5" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 16" className={`${className} w-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1.5`} fill="currentColor">
      <rect y="6.4" width="7" height="3.4" rx="1.7" /><path d="M10 2.4Q10 0 12.4 1L22 6.3Q24.6 8 22 9.7L12.4 15Q10 16 10 13.6Z" />
    </svg>
  );
}

export function Topics() {
  const { courses } = useCourses();
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.timeline({ scrollTrigger: { trigger: "[data-word]", start: "top 82%" } })
          .from("[data-rise]", { yPercent: 120, duration: 1.1, ease: "power3.out", stagger: 0.06 })
          .from("[data-badge]", { width: 0, marginLeft: 0, duration: 0.9, ease: "back.out(1.3)" }, 0.75)
          .from("[data-badge-in]", { scale: 0, duration: 0.9, ease: "back.out(1.4)" }, 0.75)
          .from("[data-book]", { scale: 0, rotation: 50, duration: 1, ease: "back.out(1.7)" }, 0.7);

        gsap.utils.toArray<HTMLElement>("[data-topic]").forEach((el, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-topics]", start: "top 96%", end: "top 38%", scrub: true } });
          tl.from(el, { y: 150 + [70, 0, 130][i], scale: 0.86, duration: 1, ease: "power2.out" }, 0)
            .from(el.querySelector("[data-art]"), { scale: 0.35, rotation: -30, duration: 0.8, ease: "power2.out" }, 0.2);
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="topics" className="relative overflow-hidden px-5 pb-[14vh] pt-[12vh] md:px-[5.6vw]">
      <div data-word className="relative mx-auto flex w-fit flex-wrap items-center justify-center">
        <div data-book className="absolute -left-[2vw] -top-[4vw] w-[clamp(70px,9vw,150px)] -rotate-12 md:-left-[7vw]">
          <Image src="/home/book.webp" alt="" width={420} height={330} sizes="12vw" className="home-float h-auto w-full" />
        </div>
        <h2 className="text-[clamp(96px,12.6vw,220px)] leading-[.85]"><Split lines={["Topics"]} by="char" /></h2>
        <div data-badge className="ml-[2.4vw] max-sm:mt-8 w-[clamp(130px,15.4vw,270px)]">
          <div data-badge-in aria-hidden className="h-[clamp(72px,8.6vw,150px)] overflow-hidden rounded-[clamp(14px,1.6vw,26px)] bg-[var(--h-gold)] text-[#fdeb97]">
            <div className="home-marquee flex h-full w-max items-center text-[clamp(84px,10.4vw,184px)] font-extrabold leading-none">
              {Array.from({ length: 4 }, (_, i) => <span key={i} className="-mt-[.18em] pr-[.25em]">koda</span>)}
            </div>
          </div>
        </div>
      </div>

      <div data-topics className="mx-auto mt-[max(56px,min(18vh,12vw))] grid max-w-[1300px] gap-4 md:grid-cols-3">
        {cards.map((c, i) => {
          const n = courses.filter((x) => x.category === c.category).length;
          return (
            <div key={c.category} data-topic className={i === 1 ? "" : "md:mt-[74px]"}>
              <Link href={categoryHref(c.category)} className="group block rounded-[40px] bg-[var(--h-card)] p-4">
                <h3 className="px-5 pb-[clamp(36px,5vw,84px)] pt-4 text-[clamp(20px,2vw,32px)] leading-[.86] md:max-lg:px-2">{c.title[0]}<br />{c.title[1]}</h3>
                <div className={`@container relative aspect-[334/209] overflow-hidden rounded-[28px] ${c.bg} ${c.text}`}>
                  <div className={`absolute ${c.pos}`}>
                    <div data-art>
                      <Image src={`/home/${c.art}.webp`} alt="" width={c.size[0]} height={c.size[1]} sizes="(max-width: 768px) 40vw, 15vw" className="h-auto w-full transition-transform duration-500 ease-[cubic-bezier(.2,.9,.3,1.4)] group-hover:-rotate-12 group-hover:scale-110" />
                    </div>
                  </div>
                  <span className="absolute left-[6cqw] top-[6cqw] text-[clamp(17px,6.5cqw,26px)] leading-none">{c.category}</span>
                  <span className="absolute bottom-[3.6cqw] left-[4.8cqw] text-[46cqw] leading-[.68]">
                    {n > 0 && n}<span className={`ml-2 text-[clamp(16px,6.5cqw,26px)] ${n ? "" : "opacity-0"}`}>{n === 1 ? "course" : "courses"}</span>
                  </span>
                  <Arrow />
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
