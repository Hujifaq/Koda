"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import courseData from "@/data/courses.json";
import { RollingWord } from "./RollingWord";
import { KodaBrandScene } from "./KodaBrandScene";

// Each word has a matching course in data/courses.json.
const headlineWords = ["Next.js", "React", "Figma", "Python"];

type Course = (typeof courseData.courses)[number];

const courses: Course[] = courseData.courses;
const categories: string[] = courseData.categories;

const courseHref = (course: Course) =>
  `/courses/${course.category.toLowerCase().replace(/\s+/g, "-")}/${course.id}`;

const searchHref = (params: Record<string, string>) =>
  `/courses?${new URLSearchParams(params).toString()}`;

const avatars = [
  "https://images.unsplash.com/photo-1783881210962-1119b54ce6a4?w=120&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1785088559550-23875679b825?w=120&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1780676384896-6ff19e8631d1?w=120&auto=format&fit=crop&q=60",
];

/* ---------- typing placeholder ---------- */
function useTypingPlaceholder(words: string[], active: boolean) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (!active) return;
    let word = 0;
    let char = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = words[word];
      char += deleting ? -1 : 1;
      setText(current.slice(0, char));
      let delay = deleting ? 35 : 75;
      if (!deleting && char === current.length) {
        deleting = true;
        delay = 1600;
      } else if (deleting && char === 0) {
        deleting = false;
        word = (word + 1) % words.length;
        delay = 300;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [words, active]);
  return text;
}

/* ---------- search with live results ---------- */
function CourseSearch() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);

  const typed = useTypingPlaceholder(
    useMemo(() => courses.map((c) => c.name), []),
    !reduce && !focused && query === "",
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses.slice(0, 5);
    return courses
      .filter((c) => `${c.name} ${c.category} ${c.coursesDtl.map((l) => l.title).join(" ")}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [query]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const submit = () => {
    const chosen = results[active];
    if (open && chosen) router.push(courseHref(chosen));
    else router.push(query.trim() ? searchHref({ q: query.trim() }) : "/courses");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const showList = open && focused;

  return (
    <div ref={boxRef} className="relative z-30 w-full max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="group relative flex items-center gap-2 rounded-2xl border-2 border-[#1a1a1a]/10 bg-white p-1.5 pl-5 transition-colors hover:border-[#1a1a1a]/20 focus-within:border-[#7c5cff]"
      >
        <FiSearch aria-hidden className="shrink-0 text-xl text-[#7c5cff]" />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search courses
        </label>
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${listId}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${listId}-opt-${active}` : undefined}
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => {
            setFocused(true);
            setOpen(true);
          }}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
          placeholder={reduce ? "Search courses, e.g. Next.js" : `Try “${typed}”`}
          className="h-12 min-w-0 flex-1 bg-transparent text-base text-zinc-900 outline-none placeholder:text-zinc-400 sm:text-lg [&::-webkit-search-cancel-button]:hidden"
        />
        <button
          type="submit"
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-[#7c5cff] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6a4de0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#03a5fc] sm:px-6"
        >
          <span className="hidden sm:inline">Search</span>
          <FiArrowRight aria-hidden className="text-lg" />
          <span className="sr-only sm:hidden">Search</span>
        </button>
      </form>

      {showList && (
        <motion.ul
          id={`${listId}-list`}
          role="listbox"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="absolute left-0 right-0 top-[calc(100%+10px)] overflow-hidden rounded-2xl border-2 border-[#1a1a1a]/10 bg-white p-2 text-left"
        >
          <li className="px-3 pb-1.5 pt-1 text-xs font-medium text-zinc-500" role="presentation">
            {query.trim() ? `${results.length} matching course${results.length === 1 ? "" : "s"}` : "Popular right now"}
          </li>
          {results.map((c, i) => (
            <li
              key={c.id}
              id={`${listId}-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => {
                e.preventDefault();
                router.push(courseHref(c));
              }}
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                i === active ? "bg-[#7c5cff]/8" : ""
              }`}
            >
              <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                <Image src={c.image} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-zinc-900">{c.name}</span>
                <span className="block text-xs text-zinc-500">
                  {c.category} · {c.length} · {c.coursesDtl.length} lessons
                </span>
              </span>
              <span className="text-xs font-semibold text-[#03a5fc]">{c.price}</span>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-3 py-4 text-sm text-zinc-600" role="presentation">
              No course matches “{query}” yet.
            </li>
          )}
          <li role="presentation" className="mt-1 border-t border-zinc-100 pt-1">
            <Link
              href={query.trim() ? searchHref({ q: query.trim() }) : "/courses"}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-[#7c5cff] hover:bg-[#7c5cff]/8"
            >
              {query.trim() ? `See all results for “${query.trim()}”` : "Browse all courses"}
              <FiArrowRight aria-hidden />
            </Link>
          </li>
        </motion.ul>
      )}
    </div>
  );
}

/* ---------- hero ---------- */
export function HeroSearch() {
  const reduce = useReducedMotion() ?? false;
  const [wordIndex, setWordIndex] = useState(0);

  // Rotate the headline word; the illustration follows the same index.
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setWordIndex((i) => (i + 1) % headlineWords.length), 3200);
    return () => clearInterval(t);
  }, [reduce]);
  const categoryCount = (cat: string) => courses.filter((c) => c.category === cat).length;

  const rise = (d: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="relative isolate w-full overflow-hidden bg-[#fcfbf7]">
      {/* soft flat shapes in the site palette */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(rgba(124,92,255,0.18)_1.4px,transparent_1.4px)] [background-size:30px_30px] [mask-image:radial-gradient(ellipse_70%_60%_at_30%_30%,black,transparent)]" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-16 pt-[calc(72px+3rem)] sm:pt-[calc(72px+4rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pb-24 lg:pt-[calc(72px+4.5rem)]">
        {/* copy */}
        <div className="relative z-20 flex flex-col items-start">

          <motion.h1
            {...rise(0.05)}
            className="text-[2.7rem] font-semibold leading-[1.04] tracking-[-0.04em] text-[#1e1e1e] sm:text-6xl lg:text-[4.6rem]"
          >
            Level up your
            <br />
            skills, master
            <br />
            <RollingWord word={headlineWords[wordIndex]} />
            <span className="sr-only">{headlineWords.join(", ")}</span>
          </motion.h1>

          <motion.p {...rise(0.1)} className="mt-6 max-w-lg text-base leading-relaxed text-zinc-600 sm:text-lg">
            Practical, hands-on courses that teach you to build real apps, not copy-paste tutorials. Find yours and
            start today.
          </motion.p>

          <motion.div {...rise(0.18)} className="mt-8 w-full max-w-xl">
            <CourseSearch />
          </motion.div>

          <motion.div {...rise(0.24)} className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-1 text-zinc-500">Popular:</span>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={searchHref({ category: cat })}
                className="rounded-full border border-[#7c5cff]/20 bg-white/80 px-3.5 py-1.5 font-medium text-zinc-700 transition-colors hover:border-[#7c5cff] hover:bg-[#7c5cff] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c5cff]"
              >
                {cat} <span className="opacity-60">{categoryCount(cat)}</span>
              </Link>
            ))}
          </motion.div>

          <motion.div {...rise(0.3)} className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {avatars.map((src, i) => (
                <span
                  key={src}
                  className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-white"
                  style={{ zIndex: 3 - i }}
                >
                  <Image src={src} alt="" fill sizes="32px" className="object-cover" />
                </span>
              ))}
            </div>
            <p className="text-sm text-zinc-600">Trusted by over 200k users.</p>
          </motion.div>
        </div>

        {/* illustration */}
        <div className="relative z-10 mx-auto w-full max-w-[660px] lg:-mr-4">
          <KodaBrandScene words={headlineWords} index={wordIndex} className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
