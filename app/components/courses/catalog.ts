import { useSyncExternalStore } from "react";
import type { Course } from "./store";

const onStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/** Ids of finished lessons saved by the lesson page, or null when the course was never started. */
export function useProgress(id: string): string[] | null {
  const raw = useSyncExternalStore(onStorage, () => localStorage.getItem(`koda_progress_${id}`), () => null);
  if (!raw) return null;
  try {
    const done = JSON.parse(raw);
    return Array.isArray(done) ? done : [];
  } catch {
    return [];
  }
}

/** Every topic owns a colour, the same ones as on the home page. */
const topics: Record<string, string> = {
  Programming: "bg-[#f67a33] text-black",
  Design: "bg-[#f357a8] text-black",
  "Data Science": "bg-[#6414fa] text-white",
  Marketing: "bg-[#7183e8] text-black",
};
export const topicOf = (category: string) => topics[category] ?? "bg-[#450ab2] text-white";

/** The API links its covers at 400px wide; ask Unsplash for the same photo large enough to stay sharp. */
export const coverOf = (c: Course) => {
  try {
    const url = new URL(c.image);
    if (url.hostname !== "images.unsplash.com") return { src: c.image, unoptimized: true };
    url.searchParams.set("w", "1400");
    return { src: url.href };
  } catch {
    return null;
  }
};

export const hrefOf = (c: Course) => `/courses/${c.category.toLowerCase().replace(/\s+/g, "-")}/${c.id}`;
export const priceOf = (c: Course) => (typeof c.price === "number" ? `฿${c.price.toLocaleString("en-US")}` : c.price);
export const lessonsOf = (c: Course) => `${c.coursesDtl.length} ${c.coursesDtl.length === 1 ? "lesson" : "lessons"}`;
export const enrolledOf = (c: Course) => c.enrolled && `${c.enrolled.toLocaleString("en-US")} enrolled`;
