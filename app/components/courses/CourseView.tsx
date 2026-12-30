"use client";

import "../home/home.css";
import "./courses.css";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { FiBookOpen, FiCheck, FiChevronDown, FiClock, FiUsers } from "react-icons/fi";
import { Footer } from "../Footer";
import { darker, thai } from "../font";
import { SiteNav } from "../SiteNav";
import { categoryHref } from "../home/data";
import { enrolledOf, hrefOf, lessonsOf, priceOf, topicOf, useProgress } from "./catalog";
import { Cover, LoadError, Text } from "./parts";
import { useCourses, type Course } from "./store";

const heading = "text-[clamp(36px,3vw,46px)] leading-[.9]";

function EnrollButton({ course, done }: { course: Course; done: string[] | null }) {
  const router = useRouter();
  const { status } = useSession();
  const finished = !!done && course.coursesDtl.length > 0 && done.length === course.coursesDtl.length;
  return (
    <button
      type="button"
      disabled={status === "loading"}
      onClick={() => router.push(status === "authenticated" ? hrefOf(course).replace("/courses/", "/learn/") : "/login")}
      className="h-[60px] w-full rounded-[16px] bg-[var(--h-violet)] pb-1 text-[25px] leading-none text-white transition-colors hover:bg-[var(--h-purple)] disabled:opacity-70"
    >
      {status === "loading" ? "Loading…" : finished ? "Review course" : done ? "Continue course" : "Enroll now"}
    </button>
  );
}

function CourseBody({ course }: { course: Course }) {
  const done = useProgress(course.id);
  const learn = course.whatYouWillLearn ?? [];
  const facts = [
    { Icon: FiClock, text: course.length },
    { Icon: FiBookOpen, text: lessonsOf(course) },
    { Icon: FiUsers, text: enrolledOf(course) },
  ].filter((f) => f.text);

  return (
    <div className="mx-auto grid max-w-[1320px] gap-x-[clamp(40px,6vw,96px)] gap-y-9 lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_1fr]">
      <header>
        <nav aria-label="Breadcrumb" className="flex gap-2 text-[21px] leading-none text-black/70">
          <Link href="/courses" className="underline-offset-4 hover:underline">Courses</Link>
          <span aria-hidden>/</span>
          <Link href={categoryHref(course.category)} className="underline-offset-4 hover:underline">{course.category}</Link>
        </nav>
        <h1 className="mt-6 text-[min(14vw,clamp(56px,6vw,92px))] leading-[.82]">{course.name}</h1>
        <p className="mt-6 max-w-[30em] text-pretty text-[clamp(23px,1.8vw,27px)] leading-[1.1] text-black/80"><Text>{course.description}</Text></p>
      </header>

      {/* Everything needed to decide and enroll, kept in view next to the details on large screens. */}
      <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div className="rounded-[36px] bg-[#f5f5f5] p-4 lg:sticky lg:top-[calc(var(--nav-h)+8px)]">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[24px] bg-black/5">
            <Cover course={course} sizes="(max-width: 1024px) 92vw, 400px" eager />
            <span className={`absolute left-4 top-4 rounded-full px-4 pb-2 pt-1 text-[19px] leading-none ${topicOf(course.category)}`}>{course.category}</span>
          </div>
          <div className="px-3 pb-3 pt-5">
            <p className="text-[46px] leading-[.8]">{priceOf(course)}{typeof course.price === "number" && <span className="ml-2 text-[19px] text-black/70">excl. taxes</span>}</p>
            <ul className="my-6 flex flex-col gap-3 text-[22px] leading-none">
              {facts.map(({ Icon, text }) => <li key={text} className="flex items-center gap-3"><Icon aria-hidden className="mt-1 text-[19px]" />{text}</li>)}
            </ul>
            <EnrollButton course={course} done={done} />
          </div>
        </div>
      </aside>

      <div className="flex flex-col gap-[clamp(44px,5vw,68px)] max-lg:mt-5">
        <section>
          <h2 className={heading}>About This Course</h2>
          <p className="mt-5 max-w-[36em] text-[24px] leading-[1.15] text-black/80"><Text>{course.about || course.description}</Text></p>
        </section>

        {learn.length > 0 && (
          <section>
            <h2 className={heading}>What You’ll Learn</h2>
            <ul className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
              {learn.map((item) => (
                <li key={item} className="flex gap-3 text-[23px] leading-[1.1]">
                  <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--h-violet)] text-[14px] text-white"><FiCheck aria-hidden /></span>
                  <span><Text>{item}</Text></span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className={heading}>Syllabus</h2>
          <ol className="mt-4">
            {course.coursesDtl.map((l, i) => (
              <li key={l.id} className="flex items-baseline gap-5 border-b border-black/12 py-5 leading-none">
                <span className="w-5 text-[22px] text-black/60">{i + 1}</span>
                <h3 className="flex-1 text-[clamp(25px,2vw,30px)] leading-[.95]">{l.title}</h3>
                {done?.includes(l.id) && <span className="flex items-center gap-1.5 text-[20px] text-[var(--h-violet)]"><FiCheck aria-hidden className="mt-1" />Finished</span>}
                <span className="whitespace-nowrap text-[21px] text-black/70">{l.duration}</span>
              </li>
            ))}
          </ol>
        </section>

        {!!course.faqs?.length && (
          <section>
            <h2 className={heading}>Frequently Asked Questions</h2>
            <div className="mt-4">
              {course.faqs.map((f) => (
                <details key={f.question} className="course-faq border-b border-black/12">
                  <summary className="flex cursor-pointer items-center justify-between gap-5 py-4 text-[25px] leading-[1.05]"><Text>{f.question}</Text><FiChevronDown aria-hidden className="shrink-0 text-[20px]" /></summary>
                  <p className="max-w-[34em] pb-6 text-[23px] leading-[1.1] text-black/75"><Text>{f.answer}</Text></p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div role="status" className="course-skeleton mx-auto grid max-w-[1320px] animate-pulse gap-x-[clamp(40px,6vw,96px)] gap-y-9 lg:grid-cols-[minmax(0,1fr)_400px]">
      <span className="sr-only">Loading course</span>
      <div>
        <div className="h-5 w-48 rounded-lg bg-black/6" />
        <div className="mt-7 h-[clamp(56px,6vw,92px)] w-4/5 rounded-2xl bg-black/8" />
        <div className="mt-7 h-6 w-3/5 rounded-lg bg-black/6" />
      </div>
      <div className="h-[540px] rounded-[36px] bg-black/5" />
    </div>
  );
}

export function CourseView({ id }: { id: string }) {
  const { courses, status, retry } = useCourses();
  const course = courses.find((c) => c.id === id);
  return (
    <div className={`home ${darker.variable} ${thai.variable}`}>
      <SiteNav />
      <main className="relative z-10 min-h-[80svh] rounded-b-[48px] bg-[#fdfdfd] px-5 pb-[clamp(72px,9vw,130px)] pt-[clamp(16px,2.4vw,36px)] md:px-[5.6vw]">
        {status === "loading" && <Skeleton />}
        {status === "error" && <LoadError retry={retry} />}
        {status === "ready" && (course ? <CourseBody course={course} /> : (
          <div className="flex flex-col items-center py-10 text-center">
            <Image src="/home/robot.webp" alt="" width={460} height={480} sizes="180px" className="h-auto w-[170px]" />
            <h1 className="mt-7 text-[min(13vw,80px)] leading-[.82]">Course Not Found</h1>
            <Link href="/courses" className="mt-8 flex h-[56px] items-center rounded-[15px] bg-[var(--h-violet)] px-8 pb-1 text-[22px] text-white">View all courses</Link>
          </div>
        ))}
      </main>
      <Footer lift />
    </div>
  );
}
