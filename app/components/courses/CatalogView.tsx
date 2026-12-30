"use client";

import "../home/home.css";
import "./courses.css";
import Image from "next/image";
import { useState } from "react";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { FiSearch, FiX } from "react-icons/fi";
import { Footer } from "../Footer";
import { darker, thai } from "../font";
import { SiteNav } from "../SiteNav";
import { CourseCard } from "./CourseCard";
import { LoadError } from "./parts";
import { useCourses, type Course } from "./store";

const ALL = "All";
const matches = (c: Course, q: string) =>
  `${c.name} ${c.category} ${c.description} ${c.coursesDtl.map((l) => l.title).join(" ")}`.toLowerCase().includes(q);

/** Which cards are stretched so the grid (3 columns from xl, 2 from md) never ends in a gap. */
const spans = (n: number, i: number) => {
  const extra = (3 - (n % 3)) % 3;
  const wide = n === 1 || (extra > 0 && i === 0) || (extra > 1 && i === n - 1);
  const md = n % 2 && i === n - 1 ? "md:col-span-2" : "";
  return { wide, className: `${md} ${n === 1 ? "xl:col-span-3" : wide ? "xl:col-span-2" : "xl:col-span-1"}` };
};
const grid = "relative mt-[clamp(28px,3.6vw,52px)] grid grid-flow-dense gap-4 md:grid-cols-2 xl:grid-cols-3";

export function CatalogView({ q, category }: { q: string; category: string }) {
  const lenis = useLenis();
  const { courses, status, retry } = useCourses();
  const [query, setQuery] = useState(q);
  const [picked, setPicked] = useState(category || ALL);
  // A new ?q= or ?category= link, for example from the navbar search, replaces what was typed here.
  const [link, setLink] = useState({ q, category });
  if (link.q !== q || link.category !== category) {
    setLink({ q, category });
    setQuery(q);
    setPicked(category || ALL);
  }

  const categories = [...new Set(courses.map((c) => c.category))];
  const filter = categories.includes(picked) ? picked : ALL;
  const needle = query.trim().toLowerCase();
  const found = courses.filter((c) => matches(c, needle));
  const shown = filter === ALL ? found : found.filter((c) => c.category === filter);
  const ready = status === "ready";

  const clear = () => {
    setQuery("");
    setPicked(ALL);
  };

  return (
    <div className={`home ${darker.variable} ${thai.variable}`}>
      <SiteNav spacer={false} />
      <main className="relative z-10 overflow-clip rounded-b-[48px] bg-[#fdfdfd]">
        <section className="relative bg-[var(--h-purple)] px-5 pb-[calc(56px+clamp(44px,8vh,88px))] pt-[calc(var(--nav-h)+clamp(24px,6vh,64px))] text-white">
          <Image src="/home/catalog-bg.webp" alt="" fill sizes="(max-aspect-ratio: 1/1) 220vw, 100vw" loading="eager" className="object-cover" />
          {/* The nav takes the hero's colours until the sheet, which overlaps the hero by 56px, reaches it. */}
          <div aria-hidden data-nav-tint="#450ab2" data-nav-ink="light" className="pointer-events-none absolute bottom-14 left-0 top-0 w-px" />
          <div className="relative flex flex-col items-center">
            <h1 className="text-center text-[min(14.2vw,17svh,clamp(100px,8.6vw,136px))] leading-[.8]">Find What You’ll<br />Build Next</h1>
            <p className="mt-[clamp(22px,3.4svh,34px)] max-w-[26em] text-balance text-center text-[clamp(21px,1.7vw,25px)] leading-none">Search by course or lesson, or pick a topic below.</p>
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                (document.activeElement as HTMLElement | null)?.blur();
                lenis?.scrollTo("#catalog", { offset: -88 });
              }}
              className="mt-[clamp(22px,3.4svh,34px)] flex h-[60px] w-full max-w-[600px] items-center gap-3 rounded-[18px] bg-white pl-5 pr-2 text-[23px] text-black ring-[var(--h-pink)] focus-within:ring-3"
            >
              <FiSearch aria-hidden className="shrink-0 text-[21px]" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses and lessons" aria-label="Search courses and lessons" className="h-full min-w-0 flex-1 bg-transparent pb-1 outline-none! placeholder:text-black/60 [&::-webkit-search-cancel-button]:hidden" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="flex size-11 items-center justify-center rounded-xl hover:bg-black/5"><FiX aria-hidden /></button>}
            </form>
          </div>
        </section>

        <section id="catalog" data-sheet className="relative z-10 -mt-14 min-h-[70svh] rounded-t-[56px] bg-[#fdfdfd] px-5 pb-[max(80px,14vh)] pt-[clamp(44px,6vw,84px)] md:px-[5.6vw]">
          <div className="mx-auto max-w-[1560px]">
            {status !== "error" && (
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <h2 className="text-[min(13vw,clamp(48px,5.2vw,84px))] leading-[.8]">{filter === ALL ? "All Courses" : filter}{ready && <span aria-hidden className="ml-3 text-[.5em] text-black/50">{shown.length}</span>}</h2>
                <p role="status" className="sr-only">{ready ? `${shown.length} ${shown.length === 1 ? "course" : "courses"} shown` : "Loading courses"}</p>
                {ready ? (
                  <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-y-1 self-start rounded-[27px] border border-black p-[3px] lg:self-auto">
                    {[ALL, ...categories].map((c) => (
                      <button key={c} type="button" aria-pressed={filter === c} onClick={() => setPicked(c)} className="relative min-h-11 flex-auto rounded-full px-[clamp(12px,1.3vw,20px)] pb-1 text-[21px] leading-none">
                        {filter === c && <motion.span layoutId="course-filter" transition={{ type: "spring", stiffness: 420, damping: 36 }} className="absolute inset-0 rounded-full bg-black" />}
                        <span className={`relative transition-colors ${filter === c ? "text-white" : ""}`}>{c}</span>
                      </button>
                    ))}
                  </div>
                ) : <div aria-hidden className="h-[52px] w-full max-w-[520px] rounded-full bg-black/5" />}
              </div>
            )}

            {status === "error" && <LoadError retry={retry} />}

            {status === "loading" && (
              <div aria-hidden className={grid}>
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="course-skeleton animate-pulse rounded-[40px] bg-[var(--h-card)] p-4">
                    <div className="aspect-[3/2] rounded-[28px] bg-black/8" />
                    <div className="mx-3 mt-6 h-8 w-2/3 rounded-xl bg-black/8" />
                    <div className="mx-3 mb-10 mt-4 h-5 rounded-xl bg-black/5" />
                  </div>
                ))}
              </div>
            )}

            {ready && (
              <MotionConfig reducedMotion="user">
                <ul className={grid}>
                  <AnimatePresence initial={false} mode="popLayout">
                    {shown.map((c, i) => {
                      const { wide, className } = spans(shown.length, i);
                      return (
                        <motion.li key={c.id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ type: "spring", stiffness: 260, damping: 32 }} className={className}>
                          <CourseCard course={c} wide={wide} />
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </MotionConfig>
            )}

            {ready && !shown.length && (
              <div className="flex flex-col items-center py-10 text-center">
                <Image src="/home/robot.webp" alt="" width={460} height={480} sizes="180px" className="h-auto w-[170px]" />
                <h3 className="mt-7 text-[clamp(38px,4vw,60px)] leading-[.85]">Nothing here for “{query.trim()}”</h3>
                <p className="mt-4 max-w-[26em] text-[22px] leading-[1.05] text-black/70">
                  {found.length ? `There ${found.length === 1 ? "is 1 match" : `are ${found.length} matches`} outside ${filter}.` : "Try a topic such as React, Figma or Python."}
                </p>
                <button type="button" onClick={found.length ? () => setPicked(ALL) : clear} className="home-btn mt-7 h-[54px] rounded-[14px] bg-[var(--h-violet)] px-8 pb-1 text-[21px] text-white">{found.length ? "Search all topics" : "Show all courses"}</button>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer lift />
    </div>
  );
}
