"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { glyphFont, glyphWords } from "./drawTextGlyphs";

gsap.registerPlugin(DrawSVGPlugin);

const em = (units: number) => `${units / glyphFont.upm}em`;
const LINE = glyphFont.ascender - glyphFont.descender;
const OUTLINE = glyphFont.upm * 0.026; // a fine pen line, ~2px at display size

/**
 * Cycles through `words`, hand-drawing each one with GSAP DrawSVG.
 * Every letter is a real Inter SemiBold outline (see drawTextGlyphs.ts):
 * the pen traces each letter's contour, the colour settles in behind the
 * line, the outline lifts away and an underline swooshes in. After a hold
 * the same timeline runs backwards to erase, and the next word is drawn.
 * `onWordChange(index)` fires as each word starts drawing.
 */
export function DrawText({
  words,
  color = "#1e1e1e",
  underline = "#5ef3b6",
  hold = 2,
  onWordChange,
}: {
  words: string[];
  color?: string;
  underline?: string | null;
  hold?: number;
  onWordChange?: (index: number) => void;
}) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const onChangeRef = useRef(onWordChange);
  useEffect(() => {
    onChangeRef.current = onWordChange;
  }, [onWordChange]);
  const list = words.filter((w) => glyphWords[w]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || list.length === 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const svgs = Array.from(wrap.querySelectorAll<SVGSVGElement>("svg[data-word]"));
    const swoosh = wrap.querySelector<SVGPathElement>("[data-swoosh]");
    let master: gsap.core.Timeline | undefined;

    const ctx = gsap.context(() => {
      gsap.set(svgs, { autoAlpha: 0 });
      gsap.set(wrap, { width: em(glyphWords[list[0]].width) });

      if (reduce) {
        gsap.set(svgs[0], { autoAlpha: 1 });
        gsap.set(svgs[0].querySelectorAll("[data-fill]"), { fillOpacity: 1 });
        gsap.set(svgs[0].querySelectorAll("[data-line]"), { autoAlpha: 0 });
        if (swoosh) gsap.set(swoosh, { drawSVG: "100%" });
        onChangeRef.current?.(0);
        return;
      }

      if (swoosh) gsap.set(swoosh, { drawSVG: "0%" });
      const loop = gsap.timeline({ repeat: -1, delay: 0.35 });
      master = loop;

      svgs.forEach((svg, i) => {
        const lines = svg.querySelectorAll("[data-line]");
        const fills = svg.querySelectorAll("[data-fill]");
        const n = lines.length;
        const step = Math.min(0.09, 0.55 / n);

        const draw = gsap
          .timeline({ paused: true })
          // 1. the pen traces each letter
          .fromTo(lines, { drawSVG: "0%", autoAlpha: 1 }, { drawSVG: "100%", duration: 0.85, stagger: step, ease: "power2.inOut" })
          // 2. colour settles in behind the line, nudging up into place
          .fromTo(
            fills,
            { fillOpacity: 0, y: 60 },
            { fillOpacity: 1, y: 0, duration: 0.5, stagger: step, ease: "back.out(2)" },
            0.55,
          )
          // 3. the outline lifts away, leaving a crisp solid word
          .to(lines, { autoAlpha: 0, duration: 0.35, stagger: step }, 0.95);
        if (swoosh) draw.fromTo(swoosh, { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.55, ease: "power3.out" }, 1.05);
        const length = draw.duration();

        loop
          .call(() => onChangeRef.current?.(i))
          .to(wrap, { width: em(glyphWords[list[i]].width), duration: 0.5, ease: "power3.inOut" })
          .set(svg, { autoAlpha: 1 }, "<0.1")
          .add(draw.tweenFromTo(0, length, { ease: "none" }), "<")
          // erase: the same drawing, played backwards a little quicker
          .add(draw.tweenFromTo(length, 0, { duration: length / 1.7, ease: "power1.in" }), `+=${hold}`)
          .set(svg, { autoAlpha: 0 });
      });
    }, wrap);

    // Save work while the headline is off-screen.
    const io = new IntersectionObserver(([entry]) => master?.paused(!entry.isIntersecting));
    io.observe(wrap);

    return () => {
      io.disconnect();
      ctx.revert();
    };
    // list is derived from words; re-run only when the words change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words.join("|"), hold]);

  return (
    <span
      ref={wrapRef}
      aria-hidden
      className="relative inline-block align-baseline"
      style={{ height: "0.75em", width: em(glyphWords[list[0]]?.width ?? 0) }}
    >
      {list.map((word, i) => {
        const glyph = glyphWords[word];
        return (
          <svg
            key={word}
            data-word={i}
            viewBox={`0 ${-glyphFont.ascender} ${glyph.width} ${LINE}`}
            className="absolute left-0 overflow-visible"
            style={{ bottom: em(glyphFont.descender), width: em(glyph.width), height: em(LINE), visibility: "hidden" }}
            shapeRendering="geometricPrecision"
          >
            {glyph.paths.map((d, j) => (
              <path key={`f${j}`} data-fill d={d} fill={color} fillOpacity={0} />
            ))}
            {glyph.paths.map((d, j) => (
              <path
                key={`l${j}`}
                data-line
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={OUTLINE}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ strokeDasharray: "0 999999" }}
              />
            ))}
          </svg>
        );
      })}
      {underline && (
        <svg
          className="pointer-events-none absolute -bottom-[0.16em] left-0 h-[0.2em] w-full overflow-visible"
          viewBox="0 0 200 20"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            data-swoosh
            d="M 5 14 Q 100 2 195 13"
            stroke={underline}
            strokeWidth="9"
            strokeLinecap="round"
            style={{ strokeDasharray: "0 999999" }}
          />
        </svg>
      )}
    </span>
  );
}
