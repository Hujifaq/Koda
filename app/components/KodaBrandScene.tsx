"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(MotionPathPlugin, useGSAP);

/*
 * Hero brand scene built from the real Koda mark (public/singlelogo.svg):
 * the blue four-lobed blob with the black five-petal flower. The mark pops in,
 * little Koda flowers in the site palette burst out of it, and brand stickers
 * slap on around it. A speech bubble says "Let's learn <word>!" and the
 * flower twirls each time the headline word changes (`index`).
 * Under prefers-reduced-motion the finished scene is shown without motion.
 */

// Paths from public/singlelogo.svg (1500 x 1500 canvas, drawn inside translate(44 44)).
const BLOB =
  "M 562.65625 261.398438 C 544.882812 305.363281 459.691406 351.195312 413.179688 341.957031 C 354.699219 330.339844 292.089844 338.199219 235.707031 368.488281 C 105.488281 438.4375 57.542969 600.113281 126.730469 728.90625 C 157.175781 785.585938 204.972656 826.753906 260.039062 849.382812 C 303.960938 867.4375 350.023438 953.171875 340.824219 999.761719 C 329.289062 1058.167969 337.222656 1120.753906 367.671875 1177.445312 C 436.859375 1306.242188 598.117188 1355.503906 728.335938 1285.554688 C 785.140625 1255.039062 826.277344 1206.367188 848.707031 1150.5625 C 866.328125 1106.714844 950.460938 1061.519531 996.757812 1070.976562 C 1055.816406 1083.042969 1119.414062 1075.476562 1176.851562 1044.621094 C 1305.945312 975.273438 1355.027344 813.019531 1285.839844 684.222656 C 1255.652344 628.019531 1208.613281 587.222656 1154.332031 564.449219 C 1110.144531 545.90625 1062.628906 456.734375 1071.5625 409.65625 C 1082.480469 352.136719 1074.394531 290.597656 1044.292969 234.5625 C 975.105469 105.765625 812.722656 57.105469 683.632812 126.453125 C 626.480469 157.152344 585.183594 205.667969 562.65625 261.398438 Z";
const FLOWER =
  "M 583.324219 384.492188 C 539.242188 415.554688 533.972656 505.363281 571.105469 592.671875 C 574.949219 601.707031 573.453125 605.464844 566.015625 605.464844 C 512.574219 605.464844 429.753906 656.503906 404.789062 704.816406 C 377.566406 757.503906 398.992188 826.011719 448.597656 844.898438 C 487.59375 859.742188 518.59375 851.765625 578.808594 811.394531 C 606.65625 792.71875 628.023438 782.222656 625.675781 788.367188 C 599.785156 856.101562 594.535156 956.875 614.929688 994.59375 C 660.617188 1079.074219 779.953125 1041.257812 819.175781 929.863281 C 843.382812 861.132812 822.625 790.382812 809.125 739.441406 L 829.441406 743.863281 C 869.335938 752.546875 942.453125 757.851562 960.402344 753.363281 C 991.261719 745.648438 1019.113281 711.910156 1019.113281 682.238281 C 1019.113281 634.390625 940.082031 583.257812 865.574219 582.9375 L 842.238281 582.9375 L 866.324219 563.8125 C 903.203125 534.601562 936.320312 479.527344 936.320312 447.410156 C 936.320312 390.207031 884.953125 361.148438 838.476562 392.058594 C 751.21875 450.09375 718.050781 540.574219 718.050781 510.632812 C 718.050781 478.269531 693.121094 413.445312 672.890625 393.21875 C 629.539062 349.863281 584.144531 384.492188 583.324219 384.492188 Z";
const CENTER =
  "M 664.167969 596.417969 C 637.957031 614.789062 641.589844 647.386719 672.445312 670.789062 C 704.058594 694.765625 710.132812 694.738281 729.566406 670.519531 C 750.101562 644.929688 749.484375 628.738281 727.046875 604.285156 C 693.058594 567.246094 667.375 596.417969 664.167969 596.417969 Z";
// The flower turns around its white centre, not its bounding-box middle.
const FLOWER_ORIGIN = "48.6% 39.2%";

const INK = "#1a1a1a";
const KODA_BLUE = "#3d98d6";
const PURPLE = "#7c5cff";
const LAVENDER = "#cfc4ff";
const MINT = "#5ef3b6";
const LIME = "#c2f866";
const ORANGE = "#f9a86e";
const YELLOW = "#ffd84d";

const BUBBLE =
  "M14 0 H184 a14 14 0 0 1 14 14 V40 a14 14 0 0 1 -14 14 H44 L22 74 L26 54 H14 a14 14 0 0 1 -14 -14 V14 a14 14 0 0 1 14 -14 Z";
const MARK = { cx: 300, cy: 272, size: 330 };
const ORBIT = "M40 272 A260 82 0 1 0 560 272 A260 82 0 1 0 40 272";

const minis = [
  { x: 84, y: 96, size: 62, color: PURPLE, rot: -16 },
  { x: 300, y: 44, size: 34, color: ORANGE, rot: 24 },
  { x: 568, y: 408, size: 52, color: MINT, rot: -28 },
  { x: 42, y: 398, size: 42, color: YELLOW, rot: 12 },
  { x: 330, y: 522, size: 30, color: LIME, rot: 34 },
];

const stickers = [
  { label: "learn", x: 70, y: 262, w: 86, color: YELLOW, rot: -12 },
  { label: "build", x: 545, y: 258, w: 82, color: LAVENDER, rot: 10 },
  { label: "ship it", x: 468, y: 476, w: 100, color: MINT, rot: -7 },
];

/** A small Koda flower (petals + centre) centred on its own origin. */
function MiniFlower({ size, color }: { size: number; color: string }) {
  const k = size / 700;
  return (
    <g transform={`scale(${k}) translate(-708 -711)`}>
      <path d={FLOWER} fill={color} stroke={INK} strokeWidth={2.5 / k} strokeLinejoin="round" />
      <path d={CENTER} fill="#ffffff" />
    </g>
  );
}

function Sparkle({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) {
  const k = r * 0.3;
  return (
    <path
      data-sparkle
      d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`}
      fill={fill}
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  );
}

export function KodaBrandScene({ words, index, className = "" }: { words: string[]; index: number; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const ready = useRef(false);

  /* ---------- entrance + ambient life ---------- */
  useGSAP(
    () => {
      const svg = root.current!;
      const q = gsap.utils.selector(svg);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(svg, { autoAlpha: 1 });
        ready.current = true;
        return;
      }
      gsap.set(svg, { autoAlpha: 1 });

      const tl = gsap.timeline({ defaults: { ease: "back.out(1.8)" }, delay: 0.15 });
      tl.from(q("[data-orbit]"), { autoAlpha: 0, scale: 0.7, transformOrigin: "50% 50%", duration: 0.9, ease: "power3.out" }, 0)
        // the mark pops in with a spin
        .from(q("[data-mark]"), { scale: 0, rotate: -120, transformOrigin: "50% 50%", duration: 1.1, ease: "back.out(1.5)" }, 0.1)
        .from(q("[data-flower]"), { scale: 0, rotate: -200, transformOrigin: FLOWER_ORIGIN, duration: 1, ease: "back.out(2)" }, 0.45)
        .from(q("[data-ground]"), { scale: 0, transformOrigin: "50% 50%", duration: 0.8, ease: "power3.out" }, 0.3)
        // little flowers burst out of the mark
        .add(() => {}, 0.8);
      q("[data-mini]").forEach((el, i) => {
        const m = minis[i];
        tl.from(
          el,
          { x: `+=${MARK.cx - m.x}`, y: `+=${MARK.cy - m.y}`, scale: 0, rotate: `-=180`, duration: 0.9, ease: "back.out(1.6)" },
          0.8 + i * 0.07,
        );
      });
      // stickers slap on
      tl.from(
        q("[data-sticker]"),
        { scale: 1.8, autoAlpha: 0, rotate: "+=20", transformOrigin: "50% 50%", duration: 0.5, stagger: 0.12, ease: "back.out(2.2)" },
        1.05,
      )
        .from(q("[data-bubble]"), { scale: 0, autoAlpha: 0, transformOrigin: "10% 100%", duration: 0.6, ease: "back.out(2.6)" }, 1.4)
        .from(q("[data-sparkle]"), { scale: 0, rotate: 90, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.08, ease: "back.out(3)" }, 1.3)
        .add(() => {
          ready.current = true;
        }, 1.6);

      /* ambient */
      // the mark floats and its shadow on the ground breathes with it
      gsap.to(q("[data-mark-float]"), { y: -10, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6 });
      gsap.to(q("[data-ground]"), { scaleX: 0.86, opacity: 0.05, transformOrigin: "50% 50%", duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.6 });
      // the blob squishes gently
      gsap.to(q("[data-blob]"), {
        scaleX: 1.03,
        scaleY: 0.97,
        rotate: 3,
        transformOrigin: "50% 50%",
        duration: 1.8,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 1.8,
      });
      // the white centre pulses
      gsap.to(q("[data-center]"), { scale: 1.25, transformOrigin: "50% 50%", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
      // little flowers drift and spin
      q("[data-mini-spin]").forEach((el, i) => {
        gsap.to(el, { rotate: i % 2 ? -360 : 360, transformOrigin: "50% 50%", duration: 14 + i * 3, ease: "none", repeat: -1 });
      });
      q("[data-float]").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 ? 8 : -8,
          rotate: i % 2 ? -4 : 4,
          transformOrigin: "50% 50%",
          duration: 2.4 + (i % 4) * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.6 + i * 0.15,
        });
      });
      q("[data-orbit-dot]").forEach((dot, i) => {
        gsap.to(dot, { motionPath: { path: ORBIT, start: i / 3, end: i / 3 + 1 }, duration: 20, ease: "none", repeat: -1 });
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
        delay: 2.2,
      });
    },
    { scope: root },
  );

  /* ---------- follow the headline word ---------- */
  useEffect(() => {
    const svg = root.current;
    if (!svg) return;
    const q = gsap.utils.selector(svg);
    const word = words[index] ?? words[0];
    const label = q("[data-word]")[0];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      label.textContent = word;
      return;
    }
    const tl = gsap.timeline({ delay: ready.current ? 0 : 1.7 });
    tl.to(label, { opacity: 0, duration: 0.15 })
      .set(label, { textContent: word })
      .to(label, { opacity: 1, duration: 0.25 })
      .fromTo(q("[data-bubble]"), { scale: 0.88 }, { scale: 1, transformOrigin: "10% 100%", duration: 0.5, ease: "back.out(3)" }, 0.15)
      // the flower twirls two petals' worth
      .to(q("[data-flower]"), { rotate: "+=144", transformOrigin: FLOWER_ORIGIN, duration: 1.1, ease: "back.inOut(1.6)" }, 0);
    return () => {
      tl.kill();
    };
  }, [index, words]);

  const k = MARK.size / 1500;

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
      {/* soft backdrop + orbit */}
      <circle cx={MARK.cx} cy={MARK.cy} r="205" fill="#efebff" />
      <g data-orbit transform={`rotate(-14 ${MARK.cx} ${MARK.cy})`}>
        <path d={ORBIT} fill="none" stroke="#b9a8ff" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
        <circle data-orbit-dot r="7" fill={MINT} stroke={INK} strokeWidth="2.5" />
        <circle data-orbit-dot r="5.5" fill={ORANGE} stroke={INK} strokeWidth="2.5" />
        <circle data-orbit-dot r="6.5" fill={PURPLE} stroke={INK} strokeWidth="2.5" />
      </g>

      {/* ground shadow */}
      <ellipse data-ground cx={MARK.cx} cy="476" rx="118" ry="13" fill={INK} opacity="0.1" />

      {/* ---------- the Koda mark ---------- */}
      <g data-mark-float>
        <g data-mark transform={`translate(${MARK.cx - MARK.size / 2} ${MARK.cy - MARK.size / 2}) scale(${k})`}>
          <g transform="translate(44 44)">
            <g data-blob>
              {/* sticker-style offset shadow */}
              <path d={BLOB} fill={INK} transform="translate(46 46)" />
              <path d={BLOB} fill={KODA_BLUE} stroke={INK} strokeWidth="11" strokeLinejoin="round" />
            </g>
            <g data-flower>
              <path d={FLOWER} fill="#1e1e1e" />
              <path data-center d={CENTER} fill="#ffffff" />
            </g>
          </g>
        </g>
      </g>

      {/* ---------- little Koda flowers ---------- */}
      {minis.map((m, i) => (
        <g key={i} data-mini transform={`translate(${m.x} ${m.y}) rotate(${m.rot})`}>
          <g data-float>
            <g data-mini-spin>
              <MiniFlower size={m.size} color={m.color} />
            </g>
          </g>
        </g>
      ))}

      {/* ---------- brand stickers ---------- */}
      {stickers.map((s) => (
        <g key={s.label} data-float>
          <g data-sticker transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
            <rect x={-s.w / 2 + 4} y={-18 + 4} width={s.w} height="36" rx="18" fill={INK} />
            <rect x={-s.w / 2} y={-18} width={s.w} height="36" rx="18" fill={s.color} stroke={INK} strokeWidth="2.5" />
            <text x="0" y="6" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>
              {s.label}
            </text>
          </g>
        </g>
      ))}

      {/* wordmark card */}
      <g data-float>
        <g data-sticker transform="translate(150 486) rotate(-6)">
          <rect x={-80 + 5} y={-28 + 5} width="160" height="56" rx="14" fill={INK} />
          <rect x="-80" y="-28" width="160" height="56" rx="14" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
          {/* kodalogo.svg is a square canvas: show only its wordmark band */}
          <svg x="-62" y="-17" width="124" height="34" viewBox="27 455 1446 402">
            <image href="/kodalogo.svg" width="1500" height="1500" />
          </svg>
        </g>
      </g>

      {/* ---------- speech bubble ---------- */}
      <g data-float>
        <g data-bubble transform="translate(404 40) rotate(4)">
          <path d={BUBBLE} fill={INK} transform="translate(4 4)" />
          <path
            d={BUBBLE}
            fill="#ffffff"
            stroke={INK}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <text x="99" y="33" textAnchor="middle" fontSize="15" fontWeight="600" fill={INK}>
            Let&apos;s learn{" "}
            <tspan data-word fill={PURPLE} fontWeight="800">
              {words[0]}
            </tspan>
            !
          </text>
        </g>
      </g>

      <Sparkle x={228} y={70} r={11} fill={YELLOW} />
      <Sparkle x={588} y={336} r={10} fill={PURPLE} />
      <Sparkle x={236} y={528} r={9} fill={MINT} />
      <Sparkle x={30} y={180} r={8} fill={ORANGE} />
    </svg>
  );
}
