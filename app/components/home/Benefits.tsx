"use client";

import Link from "next/link";
import { useRef } from "react";
import { FiAward, FiCloudOff, FiCompass, FiMessageCircle, FiRefreshCw, FiThumbsUp } from "react-icons/fi";
import { gsap, h2, MOTION_OK, RiseHeading, useGSAP } from "./motion";

const items = [
  { Icon: FiMessageCircle, title: "Instant code reviews", text: "Get code reviews and debugging help from our dedicated mentors whenever you get stuck." },
  { Icon: FiAward, title: "Built by senior engineers", text: "They designed the curriculum using best practices from top tech companies." },
  { Icon: FiCloudOff, title: "Offline access", text: "Download video tutorials and code snippets to keep learning without an internet connection." },
  { Icon: FiRefreshCw, title: "Lifetime updates", text: "Course materials are updated as frameworks change, and you keep access to all of them." },
  { Icon: FiThumbsUp, title: "Beginner to advanced", text: "Follow a structured path, whether you are writing “Hello World” or deploying microservices." },
  { Icon: FiCompass, title: "Not sure where to start?", text: "Look through the full catalog and pick the course that fits what you want to make.", href: "/courses", cta: "Browse courses" },
];

export function Benefits() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-benefit]", { y: 120, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.09, scrollTrigger: { trigger: "[data-benefits]", start: "top 88%" } });
      });
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        gsap.to("[data-mid]", { y: -70, ease: "none", scrollTrigger: { trigger: "[data-benefits]", start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: ref },
  );
  return (
    <section ref={ref} className="px-5 py-[max(80px,min(14vh,14vw))] md:px-[5.6vw]">
      <RiseHeading lines={["Everything You Need to", "Become a Developer"]} className={h2} />
      <div data-benefits className="mx-auto mt-16 grid max-w-[960px] gap-4 md:grid-cols-3">
        {[0, 1, 2].map((col) => (
          <div key={col} data-mid={col === 1 ? "" : undefined} className={`flex flex-col gap-4 ${col === 1 ? "" : "md:mt-[74px]"}`}>
            {[items[col], items[col + 3]].map(({ Icon, title, text, href, cta }) => (
              <article key={title} data-benefit className="flex min-h-[230px] flex-col rounded-[36px] bg-[var(--h-card)] p-7 md:min-h-[320px] md:max-lg:p-5">
                <Icon aria-hidden className="text-[34px] text-[var(--h-violet)]" />
                <p className="mt-5 text-[23px] leading-[.98]">{text}</p>
                <div className="mt-auto pt-8">
                  <h3 className="text-[23px] leading-none">{title}</h3>
                  {href && <Link href={href} className="mt-3 inline-block py-1 text-[21px] text-[var(--h-violet)] underline underline-offset-4">{cta}</Link>}
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
