import type { Course } from "../courses/store";

export const categoryHref = (c: string) => `/courses?category=${encodeURIComponent(c)}`;

/** "2h 15m" -> 135 */
export const minutes = (length: string) => {
  const [, h = "0", m = "0"] = length.match(/(?:(\d+)h)?\s*(?:(\d+)m)?/) ?? [];
  return Number(h) * 60 + Number(m);
};
export const formatMinutes = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;

export const totalsOf = (courses: Course[]) => ({
  enrolled: courses.reduce((n, c) => n + (c.enrolled ?? 0), 0),
  lessons: courses.reduce((n, c) => n + c.coursesDtl.length, 0),
  hours: Math.floor(courses.reduce((n, c) => n + minutes(c.length ?? ""), 0) / 60),
});
