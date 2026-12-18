"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Shows `word` and, when it changes, rolls the letters: the old word's
 * letters slide up and out one by one while the new word's letters rise in
 * from below with a little tilt, then a mint underline sweeps across.
 * The parent owns the timing; decorative only (aria-hidden), so give the
 * heading a text alternative.
 */
export function RollingWord({ word, color = "#7c5cff" }: { word: string; color?: string }) {
  const reduce = useReducedMotion();
  const letters = Array.from(word);

  return (
    <span aria-hidden className="relative inline-flex -my-[0.12em] overflow-hidden py-[0.12em] align-bottom">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={word}
          className="relative inline-flex whitespace-pre"
          style={{ color }}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block"
              variants={
                reduce
                  ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
                  : {
                      enter: { y: "105%", rotate: 12, opacity: 0 },
                      center: {
                        y: "0%",
                        rotate: 0,
                        opacity: 1,
                        transition: { type: "spring", stiffness: 320, damping: 22, delay: 0.12 + i * 0.045 },
                      },
                      exit: {
                        y: "-105%",
                        rotate: -10,
                        opacity: 0,
                        transition: { duration: 0.32, ease: [0.55, 0, 0.75, 0.2], delay: i * 0.03 },
                      },
                    }
              }
            >
              {ch}
            </motion.span>
          ))}
          <motion.svg
            aria-hidden
            className="absolute -bottom-[0.1em] left-0 h-[0.16em] w-full origin-left overflow-visible"
            viewBox="0 0 200 20"
            preserveAspectRatio="none"
            fill="none"
            variants={
              reduce
                ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
                : {
                    enter: { scaleX: 0 },
                    center: {
                      scaleX: 1,
                      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.2 + letters.length * 0.045 },
                    },
                    exit: { scaleX: 0, transformOrigin: "100% 50%", transition: { duration: 0.25, ease: "easeIn" } },
                  }
            }
          >
            <path
              d="M5 13 Q 100 1 195 12"
              stroke="#5ef3b6"
              strokeWidth="7"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </motion.svg>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
