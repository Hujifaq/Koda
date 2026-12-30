import Link from "next/link";
import { Arrow } from "../home/Topics";
import { hrefOf, lessonsOf, priceOf, topicOf } from "./catalog";
import { Cover, Text } from "./parts";
import type { Course } from "./store";

/** `wide`: the card spans several columns on large screens and lays its picture beside the text. */
export function CourseCard({ course, wide = false }: { course: Course; wide?: boolean }) {
  return (
    <Link href={hrefOf(course)} className={`group flex h-full flex-col rounded-[40px] bg-[var(--h-card)] p-4 transition-colors duration-300 hover:bg-[#f2f0f6] ${wide ? "xl:flex-row-reverse" : ""}`}>
      <div className={`relative aspect-[3/2] overflow-hidden rounded-[28px] bg-black/5 ${wide ? "xl:aspect-auto xl:min-h-[340px] xl:flex-[1.35]" : ""}`}>
        <Cover course={course} sizes={wide ? "(max-width: 768px) 92vw, 45vw" : "(max-width: 768px) 92vw, (max-width: 1280px) 45vw, 30vw"} className="transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        <span className={`absolute left-4 top-4 rounded-full px-4 pb-2 pt-1 text-[19px] leading-none ${topicOf(course.category)}`}>{course.category}</span>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-2 pt-5">
        <h3 className={`leading-[.88] ${wide ? "text-[clamp(30px,2.4vw,38px)] xl:text-[clamp(46px,3.9vw,64px)]" : "text-[clamp(30px,2.4vw,38px)]"}`}>{course.name}</h3>
        <p className={`mt-3 line-clamp-2 text-[21px] leading-[1.1] text-black/70 ${wide ? "xl:line-clamp-4" : ""}`}><Text>{course.description}</Text></p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-6 text-[20px] leading-none">
          <span>{[priceOf(course), course.length, lessonsOf(course)].filter(Boolean).join(", ")}</span>
          <Arrow className="mb-0.5" />
        </div>
      </div>
    </Link>
  );
}
