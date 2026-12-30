import Image from "next/image";
import { coverOf } from "./catalog";
import type { Course } from "./store";

/** Course copy, set in the Thai typeface when it contains Thai. */
export function Text({ children }: { children: string }) {
  return /[\u0e00-\u0e7f]/.test(children) ? <span lang="th" className="thai">{children}</span> : <>{children}</>;
}

/** The course's own cover picture, filling its (positioned) parent. */
export function Cover({ course, sizes, eager, className = "" }: { course: Course; sizes: string; eager?: boolean; className?: string }) {
  const cover = coverOf(course);
  return cover && <Image {...cover} alt="" fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={`object-cover ${className}`} />;
}

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center py-10 text-center">
      <Image src="/home/robot.webp" alt="" width={460} height={480} sizes="180px" className="h-auto w-[170px]" />
      <h2 className="mt-7 text-[clamp(38px,4vw,56px)] leading-[.85]">Courses could not be loaded</h2>
      <p className="mt-4 text-[22px] leading-[1.05] text-black/70">Check your connection and try again.</p>
      <button type="button" onClick={retry} className="mt-7 h-[54px] rounded-[14px] bg-[var(--h-violet)] px-8 pb-1 text-[21px] text-white">Try again</button>
    </div>
  );
}
