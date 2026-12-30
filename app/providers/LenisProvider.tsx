"use client";

import "lenis/dist/lenis.css";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { ReactNode, useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ScrollManager() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lenis = useLenis(() => ScrollTrigger.update());

  // Prevent browser from jerking the scroll position on back/forward
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Handle route changes
  useEffect(() => {
    if (!lenis) return;

    // Reset scroll to top on route change
    lenis.scrollTo(0, { immediate: true });
    
    // Clear GSAP's scroll memory so it stops trying to jump back to the old page's scroll spot
    ScrollTrigger.clearScrollMemory("manual");
    window.scrollTo(0, 0);

    // The router swaps the page in 1-2 seconds later, and fonts or data can still change
    // its height. Recalculate only when that happens, not on a timer while the user scrolls.
    let height = document.body.offsetHeight;
    let timeoutId: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      }, 150);
    });
    observer.observe(document.body);

    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [pathname, searchParams, lenis]);

  return null;
}

export function LenisProvider({ children }: { children: ReactNode }) {
  const ref = useRef<LenisRef>(null);

  // One clock for both: Lenis moves the page, then GSAP draws that same position in the same frame.
  useEffect(() => {
    const raf = (time: number) => ref.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(raf, false, true);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return (
    // `lerp` only: with `duration` set as well, every wheel tick restarts a fixed-length ease.
    <ReactLenis root ref={ref} options={{ lerp: 0.12, autoRaf: false }}>
      <Suspense fallback={null}>
        <ScrollManager />
      </Suspense>
      {children}
    </ReactLenis>
  );
}
