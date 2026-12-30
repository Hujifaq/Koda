"use client";

import { useEffect, useSyncExternalStore } from "react";

const API = "https://course-api-983j.onrender.com/courses";

export interface Course {
  id: string;
  name: string;
  description: string;
  category: string;
  image: string;
  coursesDtl: { id: string; title: string; duration: string }[];
  enrolled?: number;
  price?: number | string;
  length?: string;
  about?: string;
  whatYouWillLearn?: string[];
  faqs?: { question: string; answer: string }[];
}

interface State {
  courses: Course[];
  status: "loading" | "ready" | "error";
}

/* One request to the course API per visit, shared by every part of the site that shows courses. */
const initial: State = { courses: [], status: "loading" };
let state = initial;
let started = false;
const listeners = new Set<() => void>();
const set = (next: State) => {
  state = next;
  listeners.forEach((l) => l());
};

/* The API sleeps when idle. While it wakes it can turn requests away, which the browser reports
   as "Failed to fetch", so wait and ask again before giving up. */
const WAITS = [2_000, 4_000, 8_000, 16_000, 30_000];

async function request() {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(API, { signal: AbortSignal.timeout(90_000) });
      if (!res.ok) throw new Error(`Course API answered ${res.status}`);
      return (await res.json()) as Course[];
    } catch (error) {
      if (attempt >= WAITS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, WAITS[attempt]));
    }
  }
}

async function load() {
  started = true;
  try {
    set({ courses: await request(), status: "ready" });
  } catch (error) {
    console.warn("Could not load courses:", error);
    set({ courses: [], status: "error" });
  }
}

const retry = () => {
  set(initial);
  load();
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The live course list. `enabled: false` waits with the request until the list is needed. */
export function useCourses(enabled = true) {
  const current = useSyncExternalStore(subscribe, () => state, () => initial);
  useEffect(() => {
    if (enabled && !started) load();
  }, [enabled]);
  return { ...current, retry };
}
