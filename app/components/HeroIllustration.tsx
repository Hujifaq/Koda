"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { TextPlugin } from "gsap/TextPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin, TextPlugin, useGSAP);

/*
 * Hero scene: a code editor desk that assembles itself with GSAP. The
 * monitor rises in, the cards swing in from the sides, the bulb drops and
 * lights up. The editor, the "Now learning" card and the checklist all
 * follow the headline: when the hero switches the headline word, `index` changes and
 * the editor retypes it, the progress bar refills and the checklist reticks.
 * Under prefers-reduced-motion the finished scene is shown without motion.
 */

const INK = "#1a1a1a";
const PURPLE = "#7c5cff";
const LAVENDER = "#b9a8ff";
const MIST = "#efebff";
const MINT = "#5ef3b6";
const BLUE = "#03a5fc";
const LIME = "#c2f866";
const ORANGE = "#f9a86e";
const YELLOW = "#ffd84d";
const EDITOR = "#221d38";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const PROGRESS = [72, 86, 64, 78];
const TASKS = ["Components", "Routing", "Deploy"];
const BAR = 138;
const ORBIT = "M20 300 A280 92 0 1 0 580 300 A280 92 0 1 0 20 300";
const SQUIGGLE =
  "M360 512 C 384 482 404 540 432 508 S 478 478 504 510 S 548 540 574 500";

// Stroke props for drawable shapes.
const ln = {
  stroke: INK,
  strokeWidth: 2.5,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

function Sparkle({
  x,
  y,
  r,
  fill,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
}) {
  const k = r * 0.3;
  return (
    <g data-sparkle>
      <path
        {...ln}
        strokeWidth={2}
        fill={fill}
        d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`}
      />
    </g>
  );
}

export function HeroIllustration({
  words,
  index,
  className = "",
}: {
  words: string[];
  index: number;
  className?: string;
}) {
  const root = useRef<SVGSVGElement>(null);
  const ready = useRef(false);
  const reduce = useRef(false);

  /* ---------- intro + ambient loops ---------- */
  useGSAP(
    () => {
      const svg = root.current!;
      const q = gsap.utils.selector(svg);
      reduce.current = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduce.current) {
        gsap.set(q("[data-bulb-glow]"), { autoAlpha: 0.5 });
        gsap.set(q("[data-bulb]"), { fill: YELLOW });
        gsap.set(q("[data-check]"), { drawSVG: "100%" });
        gsap.set(q("[data-ray]"), { autoAlpha: 1 });
        gsap.set(q("[data-box]"), { fill: MINT });
        gsap.set(q("[data-squiggle]"), { drawSVG: "100%" });
        gsap.set(q("[data-pencil]"), { autoAlpha: 0 });
        gsap.set(svg, { autoAlpha: 1 });
        ready.current = true;
        return;
      }

      const part = (name: string) => q(`[data-part="${name}"]`);
      gsap.set(q("[data-pop]"), {
        autoAlpha: 0,
        scale: 0.6,
        transformOrigin: "50% 50%",
      });
      gsap.set(q("[data-code]"), { autoAlpha: 0, x: -10 });
      gsap.set(q("[data-ray]"), {
        autoAlpha: 0,
        scale: 0,
        transformOrigin: "50% 50%",
      });
      gsap.set(q("[data-squiggle], [data-steam], [data-check]"), {
        drawSVG: "0%",
      });
      gsap.set(q("[data-pencil], [data-orbit-dot]"), { autoAlpha: 0 });
      gsap.set(svg, { autoAlpha: 1 });

      const tl = gsap.timeline({
        defaults: { ease: "back.out(1.7)" },
        delay: 0.15,
      });
      tl.from(
        q("[data-blob]"),
        { scale: 0.4, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.9 },
        0,
      )
        .from(
          q("[data-orbit]"),
          {
            autoAlpha: 0,
            scale: 0.8,
            transformOrigin: "50% 50%",
            duration: 0.9,
            ease: "power3.out",
          },
          0.25,
        )
        .to(
          q("[data-orbit-dot]"),
          { autoAlpha: 1, duration: 0.3, stagger: 0.1 },
          1,
        )
        // the editor rises up onto the desk
        .from(
          part("monitor"),
          {
            y: "+=70",
            scale: 0.85,
            autoAlpha: 0,
            transformOrigin: "50% 100%",
            duration: 0.9,
          },
          0.2,
        )
        .to(
          q("[data-code]"),
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.4,
            stagger: 0.07,
            ease: "power3.out",
          },
          0.75,
        )
        // cards swing in from the sides
        .from(
          part("tasks"),
          {
            x: "-=80",
            rotate: -14,
            autoAlpha: 0,
            transformOrigin: "50% 50%",
            duration: 0.8,
          },
          0.7,
        )
        .from(
          part("progress"),
          {
            x: "+=80",
            rotate: 14,
            autoAlpha: 0,
            transformOrigin: "50% 50%",
            duration: 0.8,
          },
          0.85,
        )
        .from(
          part("badge"),
          {
            scale: 0,
            rotate: -120,
            transformOrigin: "50% 50%",
            duration: 0.8,
            ease: "back.out(2.6)",
          },
          1,
        )
        // the bulb drops in and bounces, the mug slides up
        .from(
          part("bulb"),
          { y: "-=120", autoAlpha: 0, duration: 1, ease: "bounce.out" },
          0.9,
        )
        .from(
          part("chip"),
          {
            scale: 0,
            rotate: 40,
            transformOrigin: "50% 50%",
            duration: 0.7,
            ease: "back.out(2.4)",
          },
          1.15,
        )
        .from(
          part("mug"),
          {
            y: "+=60",
            scale: 0.6,
            autoAlpha: 0,
            transformOrigin: "50% 100%",
            duration: 0.7,
          },
          1.1,
        )
        .from(
          q('[data-part="shapes"] > *, [data-sparkle]'),
          {
            scale: 0,
            rotate: 90,
            transformOrigin: "50% 50%",
            duration: 0.6,
            stagger: 0.08,
            ease: "back.out(3)",
          },
          1.2,
        )
        .to(
          q("[data-pop]"),
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.45,
            stagger: 0.04,
            ease: "back.out(2.4)",
          },
          1.1,
        )
        // the bulb switches on
        .to(q("[data-bulb]"), { fill: YELLOW, duration: 0.2 }, 1.9)
        .fromTo(
          q("[data-bulb-glow]"),
          { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%" },
          { autoAlpha: 0.55, scale: 1, duration: 0.6, ease: "back.out(2)" },
          1.9,
        )
        .to(
          q("[data-ray]"),
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.35,
            stagger: 0.05,
            ease: "back.out(3)",
          },
          1.95,
        )
        .add(() => {
          ready.current = true;
        }, 2);

      /* ambient life */
      q("[data-float]").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 ? 9 : -9,
          rotate: i % 2 ? -3 : 3,
          transformOrigin: "50% 50%",
          duration: 2.6 + i * 0.35,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 2 + i * 0.2,
        });
      });
      gsap.fromTo(
        q("[data-swing]"),
        { rotate: -7 },
        {
          rotate: 7,
          transformOrigin: "50% 0%",
          duration: 1.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 2.2,
        },
      );
      gsap.to(q('[data-part="badge"] [data-pop]'), {
        rotate: 360,
        transformOrigin: "50% 50%",
        duration: 1,
        ease: "back.inOut(1.6)",
        repeat: -1,
        repeatDelay: 4,
        delay: 4,
      });
      q("[data-orbit-dot]").forEach((dot, i) => {
        gsap.to(dot, {
          motionPath: { path: ORBIT, start: i / 3, end: i / 3 + 1 },
          duration: 24,
          ease: "none",
          repeat: -1,
        });
      });
      gsap.to(q("[data-bulb-glow]"), {
        scale: 1.18,
        autoAlpha: 0.28,
        duration: 1.4,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 3,
      });
      q("[data-steam]").forEach((s, i) => {
        gsap
          .timeline({ repeat: -1, delay: 2.2 + i * 0.7, repeatDelay: 0.3 })
          .fromTo(
            s,
            { drawSVG: "0% 0%" },
            { drawSVG: "0% 100%", duration: 1, ease: "sine.inOut" },
          )
          .to(s, { drawSVG: "100% 100%", duration: 1, ease: "sine.inOut" });
      });
      gsap.to(q("[data-sparkle]"), {
        scale: 0.55,
        rotate: 45,
        transformOrigin: "50% 50%",
        duration: 1.1,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        stagger: { each: 0.5, from: "random" },
        delay: 2.6,
      });
      gsap.to(q("[data-spin]"), {
        rotate: 360,
        transformOrigin: "50% 50%",
        duration: 18,
        ease: "none",
        repeat: -1,
      });
      gsap.to(q("[data-caret]"), {
        autoAlpha: 0,
        duration: 0.5,
        ease: "steps(1)",
        yoyo: true,
        repeat: -1,
      });

      // the pencil sketches a squiggle, lifts away, the line erases, repeat
      const pencil = q("[data-pencil]")[0];
      const squiggle = q("[data-squiggle]")[0];
      gsap
        .timeline({ repeat: -1, delay: 2.4, repeatDelay: 1.2 })
        .set(pencil, { autoAlpha: 1, y: 0 })
        .to(pencil, {
          motionPath: { path: SQUIGGLE },
          duration: 2.2,
          ease: "power1.inOut",
        })
        .fromTo(
          squiggle,
          { drawSVG: "0%" },
          { drawSVG: "100%", duration: 2.2, ease: "power1.inOut" },
          "<",
        )
        .to(
          pencil,
          { y: "-=26", autoAlpha: 0, duration: 0.4, ease: "power2.in" },
          "+=0.2",
        )
        .to(
          squiggle,
          { drawSVG: "100% 100%", duration: 0.9, ease: "power2.inOut" },
          "+=1.6",
        );
    },
    { scope: root },
  );

  /* ---------- follow the headline word ---------- */
  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const q = gsap.utils.selector(svg);
    const word = words[index] ?? words[0];
    const pct = PROGRESS[index % PROGRESS.length];
    const skill = q("[data-skill]")[0];
    const label = q("[data-label]")[0];
    const pctText = q("[data-pct]")[0];
    const bar = q("[data-bar]")[0];
    const checks = q("[data-check]");
    const boxes = q("[data-box]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      skill.textContent = word;
      label.textContent = word;
      pctText.textContent = `${pct}%`;
      bar.setAttribute("width", String((BAR * pct) / 100));
      return;
    }

    const counter = { v: 0 };
    const tl = gsap.timeline({ delay: ready.current ? 0 : 1.9 }); // first word waits for the intro
    tl.to(skill, {
      text: "",
      duration: Math.max(0.15, (skill.textContent?.length ?? 0) * 0.035),
      ease: "none",
    })
      .to(skill, { text: word, duration: word.length * 0.07, ease: "none" })
      .to(label, { autoAlpha: 0, y: -4, duration: 0.15 }, 0)
      .set(label, { textContent: word, y: 4 })
      .to(label, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" })
      .to(checks, { drawSVG: "0%", duration: 0.2 }, 0)
      .to(boxes, { fill: "#ffffff", duration: 0.2 }, 0)
      .fromTo(
        bar,
        { attr: { width: 0 } },
        {
          attr: { width: (BAR * pct) / 100 },
          duration: 1.1,
          ease: "power3.out",
        },
        0.3,
      )
      .fromTo(
        counter,
        { v: 0 },
        {
          v: pct,
          duration: 1.1,
          ease: "power3.out",
          onUpdate: () => {
            pctText.textContent = `${Math.round(counter.v)}%`;
          },
        },
        0.3,
      );
    checks.forEach((c, i) => {
      tl.to(boxes[i], { fill: MINT, duration: 0.15 }, 0.6 + i * 0.35).to(
        c,
        { drawSVG: "100%", duration: 0.3, ease: "power2.out" },
        "<",
      );
    });
    return () => {
      tl.kill();
    };
  }, [index, words]);

  return (
    <svg
      ref={root}
      viewBox="0 0 600 560"
      className={`overflow-visible ${className}`}
      style={{ visibility: "hidden" }}
      aria-hidden
      focusable="false"
      fontFamily="var(--font-inter), sans-serif"
    >
      {/* ---------- back layer ---------- */}
      <g>
        <path
          data-blob
          d="M112 250 C 102 146 200 74 312 72 C 436 70 528 140 534 252 C 540 356 482 452 360 472 C 248 490 124 430 114 340 C 110 300 114 282 112 250 Z"
          fill={MIST}
        />
        <g transform="rotate(-12 300 300)">
          <path
            data-orbit
            d={ORBIT}
            fill="none"
            stroke={LAVENDER}
            strokeWidth="2"
            strokeDasharray="2 9"
            strokeLinecap="round"
          />
          <circle
            data-orbit-dot
            r="8"
            fill={MINT}
            stroke={INK}
            strokeWidth="2.5"
          />
          <circle
            data-orbit-dot
            r="6"
            fill={ORANGE}
            stroke={INK}
            strokeWidth="2.5"
          />
          <circle
            data-orbit-dot
            r="7"
            fill={BLUE}
            stroke={INK}
            strokeWidth="2.5"
          />
        </g>
        <g data-part="shapes">
          <g data-float>
            <g data-spin>
              <path {...ln} d="M232 44 L252 78 L212 78 Z" fill={LIME} />
            </g>
          </g>
          <g data-float>
            <circle
              {...ln}
              cx="560"
              cy="70"
              r="13"
              fill="none"
              stroke={PURPLE}
              strokeWidth="4"
            />
          </g>
          <path
            {...ln}
            d="M36 168 h18 M45 159 v18"
            stroke={PURPLE}
            strokeWidth="4"
            fill="none"
          />
        </g>
      </g>

      {/* ---------- editor ---------- */}
      <g data-part="monitor">
        <path
          {...ln}
          d="M272 408 L328 408 L340 456 L260 456 Z"
          fill="#ddd4ff"
        />
        <rect
          {...ln}
          x="222"
          y="452"
          width="156"
          height="16"
          rx="8"
          fill={LAVENDER}
        />
        {/* stacked slab peeking out behind the screen */}
        <rect
          {...ln}
          x="118"
          y="148"
          width="364"
          height="262"
          rx="20"
          fill={MINT}
          transform="rotate(5 300 279)"
        />
        <g transform="rotate(-4 300 279)">
          <rect
            {...ln}
            x="118"
            y="148"
            width="364"
            height="262"
            rx="20"
            fill="#ffffff"
          />
          <rect
            {...ln}
            x="134"
            y="164"
            width="332"
            height="214"
            rx="10"
            fill={EDITOR}
          />
          <circle
            {...ln}
            cx="300"
            cy="394"
            r="5"
            fill={LAVENDER}
            strokeWidth="2"
          />

          {/* title bar */}
          <circle cx="153" cy="182" r="5" fill={ORANGE} data-pop />
          <circle cx="169" cy="182" r="5" fill={YELLOW} data-pop />
          <circle cx="185" cy="182" r="5" fill={MINT} data-pop />
          <g data-pop>
            <rect
              x="204"
              y="173"
              width="84"
              height="18"
              rx="6"
              fill="#2f2850"
            />
            <text
              x="246"
              y="186"
              textAnchor="middle"
              fontSize="10.5"
              fill={LAVENDER}
              fontFamily={MONO}
            >
              app.tsx
            </text>
          </g>
          <line
            x1="134"
            y1="198"
            x2="466"
            y2="198"
            stroke="#2f2850"
            strokeWidth="1.5"
            data-code
          />
          {/* active line */}
          <rect
            x="135"
            y="280"
            width="330"
            height="22"
            fill="#2c2549"
            data-code
          />

          <g fontFamily={MONO} fontSize="13">
            {[1, 2, 3, 4, 5, 6].map((n, i) => (
              <text
                key={n}
                x="156"
                y={222 + i * 26}
                textAnchor="end"
                fill="#5c5480"
                data-code
              >
                {n}
              </text>
            ))}
            <text x="170" y="222" data-code xmlSpace="preserve">
              <tspan fill={LAVENDER}>import</tspan>
              <tspan fill="#ffffff">{" { Koda } "}</tspan>
              <tspan fill={LAVENDER}>from</tspan>
              <tspan fill={MINT}>{' "learn"'}</tspan>
              <tspan fill="#8b84a8">;</tspan>
            </text>
            <text x="170" y="274" data-code>
              <tspan fill="#8b84a8">{"<"}</tspan>
              <tspan fill="#6fd0ff">Koda.Course</tspan>
            </text>
            <text x="170" y="296" data-code xmlSpace="preserve">
              <tspan fill={ORANGE}>{"  skill"}</tspan>
              <tspan fill="#8b84a8">=</tspan>
              <tspan fill={YELLOW}>{'"'}</tspan>
              <tspan fill={YELLOW} data-skill>
                {words[0]}
              </tspan>
              <tspan fill={YELLOW}>{'"'}</tspan>
              <tspan fill={MINT} data-caret>
                ▍
              </tspan>
            </text>
            <text x="170" y="322" data-code xmlSpace="preserve">
              <tspan fill={ORANGE}>{"  level"}</tspan>
              <tspan fill="#8b84a8">=</tspan>
              <tspan fill={YELLOW}>{'"pro"'}</tspan>
              <tspan fill="#8b84a8">{" />"}</tspan>
            </text>
            <text x="170" y="352" fill="#5c5480" data-code>
              {"// keep building"}
            </text>
          </g>
        </g>
      </g>

      {/* ---------- floating cards ---------- */}
      <g>
        {/* checklist */}
        <g data-float>
          <g data-part="tasks" transform="translate(-14 236)">
            <rect
              {...ln}
              x="0"
              y="0"
              width="150"
              height="122"
              rx="16"
              fill={LIME}
              transform="rotate(6 75 61)"
            />
            <g transform="rotate(-8 75 61)">
              <rect
                {...ln}
                x="0"
                y="0"
                width="150"
                height="122"
                rx="16"
                fill="#ffffff"
              />
              <text
                x="16"
                y="28"
                fontSize="13"
                fontWeight="700"
                fill={INK}
                data-pop
              >
                Today
              </text>
              <circle cx="132" cy="24" r="5" fill={ORANGE} data-pop />
              {TASKS.map((t, i) => {
                const y = 52 + i * 24;
                return (
                  <g key={t}>
                    <rect
                      {...ln}
                      data-box
                      x="16"
                      y={y - 11}
                      width="16"
                      height="16"
                      rx="5"
                      fill="#ffffff"
                      strokeWidth="2"
                    />
                    <path
                      data-check
                      d={`M19.5 ${y - 3} l3.6 3.6 l6 -7`}
                      fill="none"
                      stroke={INK}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <text
                      x="42"
                      y={y + 2}
                      fontSize="11.5"
                      fontWeight="500"
                      fill="#4a4560"
                      data-pop
                    >
                      {t}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </g>

        {/* now learning */}
        <g data-float>
          <g data-part="progress" transform="translate(376 340)">
            <rect
              {...ln}
              x="0"
              y="0"
              width="172"
              height="98"
              rx="16"
              fill={ORANGE}
              transform="rotate(-6 86 49)"
            />
            <g transform="rotate(7 86 49)">
              <rect
                {...ln}
                x="0"
                y="0"
                width="172"
                height="98"
                rx="16"
                fill="#ffffff"
              />
              <circle {...ln} cx="28" cy="30" r="15" fill={MINT} />
              <path d="M24 23 L35 30 L24 37 Z" fill={INK} data-pop />
              <text
                x="52"
                y="25"
                fontSize="10.5"
                fontWeight="500"
                fill="#7a7590"
                data-pop
              >
                Now learning
              </text>
              <text
                x="52"
                y="43"
                fontSize="15"
                fontWeight="700"
                fill={INK}
                data-label
                data-pop
              >
                {words[0]}
              </text>
              <rect
                {...ln}
                x="16"
                y="64"
                width="140"
                height="14"
                rx="7"
                fill={MIST}
                strokeWidth="2"
              />
              <rect
                data-bar
                x="17"
                y="65"
                width="0"
                height="12"
                rx="6"
                fill={PURPLE}
              />
              <text
                x="156"
                y="43"
                textAnchor="end"
                fontSize="12"
                fontWeight="700"
                fill={PURPLE}
                data-pct
                data-pop
              >
                0%
              </text>
            </g>
          </g>
        </g>

        {/* terminal sticker */}
        <g data-float>
          <g data-part="chip" transform="translate(-26 -2) rotate(-10 374 110)">
            <rect
              {...ln}
              x="318"
              y="96"
              width="114"
              height="30"
              rx="15"
              fill={YELLOW}
            />
            <text
              x="375"
              y="116"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill={INK}
              fontFamily={MONO}
            >
              $ npm run dev
            </text>
          </g>
        </g>

        {/* code badge */}
        <g data-float>
          <g data-part="badge" transform="rotate(14 500 122)">
            <circle {...ln} cx="500" cy="122" r="32" fill={PURPLE} />
            <g data-pop>
              <text
                x="500"
                y="129"
                textAnchor="middle"
                fontSize="19"
                fontWeight="700"
                fill="#ffffff"
                fontFamily={MONO}
              >
                {"</>"}
              </text>
            </g>
          </g>
        </g>
      </g>

      {/* ---------- foreground props ---------- */}
      <g>
        {/* light bulb */}
        <g data-float>
          <g data-part="bulb">
            <g data-swing>
              <g transform="rotate(-16 96 100)">
                <circle
                  data-bulb-glow
                  cx="96"
                  cy="88"
                  r="46"
                  fill={YELLOW}
                  opacity="0"
                />
                {[-160, -125, -90, -55, -20].map((a) => {
                  const r = (a * Math.PI) / 180;
                  return (
                    <line
                      key={a}
                      data-ray
                      x1={(96 + Math.cos(r) * 40).toFixed(2)}
                      y1={(88 + Math.sin(r) * 40).toFixed(2)}
                      x2={(96 + Math.cos(r) * 54).toFixed(2)}
                      y2={(88 + Math.sin(r) * 54).toFixed(2)}
                      stroke={INK}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  );
                })}
                <path
                  {...ln}
                  data-bulb
                  d="M70 88 a26 26 0 1 1 52 0 c0 12 -8 18 -11 27 h-30 c-3 -9 -11 -15 -11 -27z"
                  fill="#ffffff"
                />
                <path
                  {...ln}
                  d="M88 100 l4 -8 l4 8 l4 -8"
                  fill="none"
                  strokeWidth="2"
                />
                <rect
                  {...ln}
                  x="83"
                  y="115"
                  width="26"
                  height="16"
                  rx="4"
                  fill={LAVENDER}
                />
                <path {...ln} d="M86 123 h20" fill="none" strokeWidth="2" />
              </g>
            </g>
          </g>
        </g>

        {/* mug */}
        <g data-part="mug" transform="rotate(9 90 446)">
          <path
            data-steam
            d="M78 404 c-7 -9 7 -15 0 -24 c-7 -9 7 -15 0 -24"
            fill="none"
            stroke={LAVENDER}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            data-steam
            d="M100 404 c-7 -9 7 -15 0 -24 c-7 -9 7 -15 0 -24"
            fill="none"
            stroke={LAVENDER}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            {...ln}
            d="M124 432 a13 13 0 0 1 0 26"
            fill="none"
            strokeWidth="5"
          />
          <path
            {...ln}
            d="M56 416 h68 v44 a16 16 0 0 1 -16 16 h-36 a16 16 0 0 1 -16 -16z"
            fill={ORANGE}
          />
          <text
            x="90"
            y="452"
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill={INK}
            fontFamily={MONO}
            data-pop
          >
            {"{ }"}
          </text>
        </g>

        <Sparkle x={540} y={226} r={12} fill={YELLOW} />
        <Sparkle x={60} y={190} r={9} fill={MINT} />
        <Sparkle x={300} y={40} r={10} fill={ORANGE} />

        {/* pencil sketching a squiggle */}
        <path
          data-squiggle
          d={SQUIGGLE}
          fill="none"
          stroke={PURPLE}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <g data-pencil>
          <g transform="rotate(-50)">
            <polygon points="0,0 12,-5 12,5" fill={INK} />
            <polygon
              points="10,-7 26,-9 26,9 10,7"
              fill="#f6dcbc"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect
              x="26"
              y="-9"
              width="70"
              height="18"
              fill={YELLOW}
              stroke={INK}
              strokeWidth="2"
            />
            <rect
              x="96"
              y="-9"
              width="10"
              height="18"
              fill="#d0cbe0"
              stroke={INK}
              strokeWidth="2"
            />
            <rect
              x="106"
              y="-9"
              width="14"
              height="18"
              rx="4"
              fill={ORANGE}
              stroke={INK}
              strokeWidth="2"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
