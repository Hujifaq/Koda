"use client";

import { useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { gsap, h2, MOTION_OK, RiseHeading, useGSAP } from "./motion";

const faqs = [
  { q: "Can I enroll in multiple courses at once?", a: "Yes. You can enroll in as many courses as you like and learn at your own pace." },
  { q: "Are there any prerequisites for specific courses?", a: "Most of our beginner courses have no prerequisites. Advanced courses list any required prior knowledge on their overview page." },
  { q: "How long do I have to complete a course?", a: "You have lifetime access to any course you enroll in, so you can take as long as you need to complete it." },
  { q: "Are the courses updated regularly?", a: "Yes. Our industry experts review and update the course materials regularly, so you learn current practices." },
  { q: "Can I access the course materials after I complete the course?", a: "Yes. Lifetime access means you can always return to the materials, even after you've finished the course." },
];

export function HomeFAQ() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from("[data-faq]", { y: (i) => 50 + i * 26, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: "[data-faqs]", start: "top 88%" } });
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} id="faq" className="px-5 py-[max(70px,min(12vh,12vw))] md:px-[5.6vw]">
      <RiseHeading lines={["Frequently Asked", "Questions"]} className={h2} />
      <div data-faqs className="mx-auto mt-12 max-w-[960px]">
        {faqs.map(({ q, a }, i) => {
          const on = open === i;
          return (
            <div key={q} data-faq className="border-b border-black/10">
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`home-faq-${i}`} onClick={() => setOpen(on ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(24px,1.9vw,29px)] leading-[.95]">
                  {q}
                  <FiChevronDown aria-hidden className={`shrink-0 text-[20px] transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <div id={`home-faq-${i}`} inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-400 ease-out ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden"><p className="max-w-[36em] pb-7 text-[22px] leading-[1.05] text-black/75">{a}</p></div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
