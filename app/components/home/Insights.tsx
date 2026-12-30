"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { gsap, h2, RiseHeading, useGSAP } from "./motion";
import { useCourses } from "../courses/store";
import { formatMinutes, minutes } from "./data";
import { Trend } from "./Trend";

/* Resting pose of each tag: centre x / y (% of the panel) and tilt. First in, lands lowest. */
const tags = [
  { t: "Hooks", x: 40, y: 88, r: 4 }, { t: "Figma", x: 68, y: 89, r: -2 }, { t: "SEO", x: 17, y: 84, r: -34 },
  { t: "Pandas", x: 87, y: 80, r: 24 }, { t: "Prototyping", x: 47, y: 71, r: 5 }, { t: "React", x: 74, y: 69, r: 13 },
  { t: "Color", x: 27, y: 69, r: -16 }, { t: "Next.js", x: 10, y: 63, r: -38 }, { t: "Machine learning", x: 82, y: 53, r: 27 },
  { t: "Python", x: 36, y: 54, r: 6 }, { t: "Arrays", x: 57, y: 53, r: -20 }, { t: "Routing", x: 18, y: 47, r: 9 },
];

function FallingTags() {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  useGSAP(
    () => {
      if (reduce) return;
      gsap.utils.toArray<HTMLElement>("li", ref.current).forEach((el, i) => {
        const delay = 0.1 + i * 0.13;
        gsap.from(el, { y: -ref.current!.offsetHeight * 1.25, duration: 1.05, ease: "bounce.out", delay });
        gsap.from(el, { rotation: `+=${i % 2 ? 48 : -48}`, x: i % 2 ? 26 : -26, duration: 1.2, ease: "power2.out", delay });
      });
    },
    { scope: ref, dependencies: [reduce] },
  );
  return (
    <ul ref={ref} className="@container absolute inset-0 overflow-hidden">
      {tags.map((tag) => (
        <li key={tag.t} className="absolute w-max" style={{ left: `${tag.x}%`, top: `${tag.y}%`, transform: `translate(-50%, -50%) rotate(${tag.r}deg)` }}>
          <span className="block rounded-full border border-black bg-white px-[.72em] pb-[.3em] pt-[.14em] text-[clamp(15px,5cqw,27px)] leading-none">#{tag.t}</span>
        </li>
      ))}
    </ul>
  );
}

function EnrollmentBars() {
  const { courses } = useCourses();
  const ranked = [...courses].sort((a, b) => (b.enrolled ?? 0) - (a.enrolled ?? 0)).slice(0, 6);
  return (
    <ul className="absolute inset-0 flex flex-col justify-between px-[6%] py-[6%] text-[17px] leading-none">
      {ranked.map((c, i) => (
        <li key={c.id} className="flex items-center gap-3">
          <motion.span
            initial={{ width: "12%" }}
            animate={{ width: `${((c.enrolled ?? 0) / (ranked[0].enrolled || 1)) * 56}%` }}
            transition={{ duration: 1.3, delay: i * 0.07, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex h-[34px] shrink-0 justify-end overflow-hidden rounded-lg bg-[#f58fc4]"
          >
            <span className="flex w-[52px] items-center justify-center rounded-lg bg-[var(--h-pink)] text-black">{c.enrolled}</span>
          </motion.span>
          <span>{c.name}</span>
        </li>
      ))}
    </ul>
  );
}

/** Smooth path through points (Catmull-Rom as cubic Beziers). */
const curve = (pts: [number, number][]) =>
  pts.slice(1).reduce((d, p, i) => {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p3 = pts[i + 2] ?? p;
    return `${d}C${p1[0] + (p[0] - p0[0]) / 6} ${p1[1] + (p[1] - p0[1]) / 6} ${p[0] - (p3[0] - p1[0]) / 6} ${p[1] - (p3[1] - p1[1]) / 6} ${p[0]} ${p[1]}`;
  }, `M${pts[0][0]} ${pts[0][1]}`);

function LengthCurve() {
  const { courses } = useCourses();
  const [at, setAt] = useState(0);
  const byLength = courses.map((c) => ({ name: c.name, m: minutes(c.length ?? "") }));
  const maxLen = Math.max(...byLength.map((c) => c.m));
  const minLen = Math.min(...byLength.map((c) => c.m));
  if (byLength.length < 2) return null;
  const pts = byLength.map((c, i): [number, number] => [6 + (i * 88) / (byLength.length - 1), 74 - ((c.m - minLen) / (maxLen - minLen || 1)) * 40]);
  const [x, y] = pts[at];
  return (
    <div
      className="absolute inset-0"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const px = ((e.clientX - box.left) / box.width) * 100;
        setAt(pts.reduce((best, p, i) => (Math.abs(p[0] - px) < Math.abs(pts[best][0] - px) ? i : best), 0));
      }}
    >
      <p className="absolute left-[6%] top-[7%] rounded-full bg-black px-4 pb-1.5 pt-1 text-[17px] leading-none text-white">{byLength[at].name}</p>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <motion.path d={curve(pts)} fill="none" stroke="var(--h-gold)" strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} />
      </svg>
      <motion.div className="absolute top-0 h-full" animate={{ left: `${x}%` }} transition={{ type: "spring", stiffness: 200, damping: 26 }}>
        <motion.div className="absolute bottom-[14%] border-l-2 border-dotted border-[var(--h-gold)]" animate={{ top: `${y}%` }} />
        <motion.div className="absolute" animate={{ top: `${y}%` }}>
          <span className="absolute -left-[7px] -top-[7px] size-[14px] rounded-full bg-[var(--h-gold)]" />
          <span className="absolute -top-11 left-0 w-max -translate-x-1/2 rounded-full bg-black px-3 pb-1.5 pt-1 text-[17px] leading-none text-white">{formatMinutes(byLength[at].m)}</span>
        </motion.div>
      </motion.div>
      <p className="sr-only">{byLength.map((c) => `${c.name}: ${formatMinutes(c.m)}`).join(", ")}</p>
    </div>
  );
}

const slides = [
  { title: "Topics You Can Learn", color: "var(--h-violet)", View: FallingTags },
  { title: "Most Popular Courses", color: "var(--h-pink)", View: EnrollmentBars },
  { title: "Course Length", color: "var(--h-gold)", View: LengthCurve },
];
const SLIDE_MS = 5000;

function RotatingCard() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [held, setHeld] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const progress = useRef(0);

  if (seen && !started) setStarted(true);

  useEffect(() => {
    const paint = () => bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleX(${i < index ? 1 : i > index ? 0 : reduce ? 1 : progress.current})`; });
    paint();
    if (!seen || held || reduce) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      progress.current += (now - last) / SLIDE_MS;
      last = now;
      if (progress.current >= 1) {
        progress.current = 0;
        setIndex((i) => (i + 1) % slides.length);
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [index, seen, held, reduce]);

  const { title, View } = slides[index];
  return (
    <div
      ref={ref}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="flex flex-col rounded-[40px] bg-[var(--h-card)] p-5 xl:w-[41.5%]"
    >
      <motion.h3 key={title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5 mt-1 text-[clamp(30px,2.5vw,40px)] leading-none">{title}</motion.h3>
      <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-[28px] bg-white">
        {started && <motion.div key={index} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="absolute inset-0"><View /></motion.div>}
      </div>
      <div className="mt-2 flex gap-2">
        {slides.map((s, i) => (
          <button key={s.title} type="button" aria-label={`Show ${s.title.toLowerCase()}`} aria-pressed={i === index} onClick={() => { progress.current = 0; setIndex(i); }} className="flex h-8 flex-1 items-center rounded-lg">
            <span className="relative h-[7px] w-full overflow-hidden rounded-full">
              <span className="absolute inset-0 opacity-30" style={{ background: s.color }} />
              <span ref={(el) => { bars.current[i] = el; }} className="absolute inset-0 origin-left rounded-full" style={{ background: s.color, transform: "scaleX(0)" }} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Count({ to, run }: { to: number; run: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const value = useRef({ n: 0 });
  const reduce = useReducedMotion();
  useGSAP(() => {
    if (!run) return;
    gsap.to(value.current, {
      n: to,
      duration: reduce ? 0 : 1.1,
      ease: "power2.out",
      onUpdate: () => { if (ref.current) ref.current.textContent = Math.round(value.current.n).toLocaleString("en-US"); },
    });
  }, [to, run, reduce]);
  return <span ref={ref}>0</span>;
}

function CatalogCard() {
  const { courses, status, retry } = useCourses();
  const categories = [...new Set(courses.map((c) => c.category))];
  const ref = useRef<HTMLDivElement>(null);
  const run = useInView(ref, { once: true, amount: 0.4 });
  const [filter, setFilter] = useState("All");
  const list = (filter === "All" ? courses : courses.filter((c) => c.category === filter)).map((c) => ({ ...c, enrolled: c.enrolled ?? 0 }));
  const hi = Math.max(1, ...courses.map((c) => c.enrolled ?? 0));
  const y = (n: number) => 88 - (n / hi) * 66;
  const xAt = (i: number) => (list.length === 1 ? 50 : 10 + (i * 78) / (list.length - 1));
  const pts = list.map((c, i): [number, number] => [xAt(i), y(c.enrolled)]);
  const best = list.reduce((b, c, i) => (c.enrolled > list[b].enrolled ? i : b), 0);
  const least = list.reduce((b, c, i) => (c.enrolled < list[b].enrolled ? i : b), 0);
  const labelled = list.length ? [...new Set([best, least])] : [];

  return (
    <div ref={ref} className="flex flex-1 flex-col rounded-[40px] bg-[var(--h-card)] p-5">
      <h3 className="mb-5 mt-1 text-[clamp(30px,2.5vw,40px)] leading-none">Inside the Catalog</h3>
      <div className="flex flex-1 flex-col gap-6 md:flex-row">
        <div className="grid grid-cols-2 gap-3 md:w-[190px] md:shrink-0 md:grid-cols-1">
          {[{ label: "Courses", n: list.length, bg: "bg-[var(--h-gold)]" }, { label: "Enrollments", n: list.reduce((n, c) => n + c.enrolled, 0), bg: "bg-[var(--h-pink)]" }].map((t) => (
            <div key={t.label} className={`flex min-h-[150px] flex-col justify-between rounded-[28px] p-4 pb-3 ${t.bg}`}>
              <span className="text-[19px] leading-none">{t.label}</span>
              <span className="text-[clamp(44px,13vw,64px)] md:text-[clamp(54px,4.7vw,76px)] leading-[.8]"><Count to={t.n} run={run} /></span>
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-y-1 rounded-[24px] border border-black p-[3px]">
            {["All", ...categories].map((c) => (
              <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)} className="relative min-h-9 flex-auto rounded-full px-2.5 text-[18px] leading-none">
                {filter === c && <motion.span layoutId="catalog-filter" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-black" />}
                <span className={`relative transition-colors ${filter === c ? "text-white" : ""}`}>{c}</span>
              </button>
            ))}
          </div>
          <div className="relative mt-4 min-h-[230px] flex-1">
            {status === "error" && (
              <p role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-[21px]">
                The course list could not be loaded.
                <button type="button" onClick={retry} className="rounded-xl bg-black px-5 pb-2 pt-1.5 text-white">Try again</button>
              </p>
            )}
            {list.length > 0 && (
              <Trend
                // Run the line in from the left and out to the right of the first and last course.
                points={[[0, 92], ...pts, [100, Math.max(6, (pts.at(-1)?.[1] ?? 92) - 14)]]}
                marks={labelled.map((i) => ({ key: `${filter}-${list[i].id}`, x: pts[i][0], y: pts[i][1], text: `${list[i].name}: ${list[i].enrolled}`, below: i === least && i !== best }))}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Insights() {
  return (
    <section data-sheet className="relative z-10 -mt-[100svh] rounded-t-[56px] bg-[#fdfdfd] px-5 pb-[16vh] pt-[clamp(120px,17vh,190px)] md:px-[5.6vw]">
      <RiseHeading lines={["See What You Can", "Learn on Koda"]} className={h2} />
      <div className="mx-auto mt-14 flex max-w-[1560px] flex-col gap-4 xl:min-h-[470px] xl:flex-row">
        <RotatingCard />
        <CatalogCard />
      </div>
    </section>
  );
}
