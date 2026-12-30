"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, MOTION_OK, Split, useGSAP } from "./motion";

const W = 1440;
const H = 2100;

/**
 * One object in the scene, positioned in 1440 x 2100 artwork units.
 * `drift` / `turn`: how far it travels (units) and rotates (deg) over the scroll.
 */
function Layer({ src, x, y, w, h, rot = 0, drift = 0, turn = 0, idle = "home-float", delay = 0, eager, children }: {
  src: string; x: number; y: number; w: number; h: number; rot?: number; drift?: number; turn?: number;
  idle?: string; delay?: number; eager?: boolean; children?: ReactNode;
}) {
  return (
    <div
      data-layer
      data-drift={drift}
      data-turn={turn}
      className="absolute"
      style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, aspectRatio: `${w} / ${h}` }}
    >
      <div style={{ rotate: `${rot}deg` }} className="size-full">
        <div className={`relative size-full ${idle}`} style={{ animationDelay: `${-delay}s` }}>
          <Image src={`/home/${src}.webp`} alt="" fill sizes={`${Math.ceil((w / W) * 110)}vw`} loading="eager" fetchPriority={eager ? "high" : "auto"} />
          {children}
        </div>
      </div>
    </div>
  );
}

const overlay = "absolute inset-0 size-full overflow-visible";
const ink = { fill: "none", stroke: "#fff6d0", strokeWidth: 2.4, strokeLinecap: "round" as const };

function Scene() {
  return (
    <>
      <Image src="/home/scene.webp" alt="" fill sizes="100vw" loading="eager" fetchPriority="high" />

      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className={overlay}>
        <g className="home-spin"><ellipse cx="575" cy="150" rx="128" ry="136" {...ink} strokeWidth={1.8} /><circle cx="575" cy="14" r="7" fill="#fff200" /></g>
        <g className="home-spin" style={{ animationDuration: "44s", animationDirection: "reverse" }}><ellipse cx="560" cy="150" rx="212" ry="204" {...ink} /><circle cx="772" cy="150" r="10" fill="#f566cf" /></g>
        <g fill="none" stroke="#8d6be0" strokeWidth="1.6"><ellipse cx="225" cy="250" rx="13" ry="8" /><ellipse cx="312" cy="318" rx="9" ry="6" /><ellipse cx="336" cy="386" rx="7" ry="5" /></g>
        <path data-draw pathLength={1} d="M742 232C790 244 830 262 872 282M1030 372C1090 420 1140 470 1180 540" {...ink} />
        <path data-draw pathLength={1} d="M1100 486H1240Q1250 486 1250 496V586Q1250 596 1240 596H1142L1090 640V496Q1090 486 1100 486Z" {...ink} />
        <path data-draw pathLength={1} d="M1090 640C1020 690 1080 810 1190 780C1270 756 1290 680 1240 596" {...ink} />
      </svg>

      <Layer src="planet" x={480} y={55} w={190} h={190} turn={70} drift={-30} eager />
      <Layer src="star" x={850} y={30} w={330} h={355} turn={26} drift={40} delay={2} eager />
      <Layer src="slab" x={165} y={420} w={350} h={246} drift={-60} turn={-8} delay={1} />
      <Layer src="monitor" x={830} y={800} w={560} h={594} drift={-40} turn={-3} delay={3} />
      <Layer src="pencil" x={606} y={270} w={219} h={760} rot={38} drift={-70} turn={-5} idle="" />
      <Layer src="cursors" x={985} y={500} w={215} h={85} drift={-20} idle="home-hop" />
      <Layer src="cube" x={1170} y={730} w={215} h={132} drift={-150} turn={14} delay={2.5} />
      <Layer src="cube" x={742} y={1075} w={130} h={80} drift={-190} turn={-20} delay={.8} />

      <Layer src="ball" x={-60} y={1170} w={790} h={856} turn={9} idle="">
        <svg aria-hidden viewBox="0 0 960 1040" className={overlay}>
          <g fill="#0c0030"><ellipse className="home-blink" cx="330" cy="560" rx="11" ry="27" transform="rotate(8 330 560)" /><ellipse className="home-blink" cx="432" cy="560" rx="11" ry="27" transform="rotate(8 432 560)" /></g>
          <path d="M232 620C246 780 420 860 532 640" fill="none" stroke="#0c0030" strokeWidth="6" strokeLinecap="round" />
        </svg>
      </Layer>
      <Layer src="cap" x={20} y={985} w={640} h={396} rot={-9} drift={-14} turn={9} idle="">
        <div className="home-sway absolute left-[44%] top-[36%] w-[13%]">
          <Image src="/home/tassel.webp" alt="" width={110} height={330} sizes="9vw" loading="eager" className="h-auto w-full" />
        </div>
      </Layer>
      <Layer src="books" x={775} y={1785} w={400} h={186} idle="" />
      <Layer src="rocket" x={850} y={1405} w={262} h={384} drift={-60} turn={5} idle="home-thrust" />

      <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className={overlay}>
        <path data-draw pathLength={1} d="M30 1395C220 1420 380 1560 500 1690C600 1800 690 1880 800 1840" {...ink} />
      </svg>
    </>
  );
}

// `hide`: offset (vw, svh) that tucks a card squarely behind the purple one until the reveal.
const cards = [
  { color: "var(--h-gold)", x: 0, y: 0.635, rotation: -0.6, hide: [0, 1.5] },
  { color: "var(--h-pink)", x: -2.6, y: 0.665, rotation: -4.6, hide: [2.6, -1.5] },
  { color: "var(--h-purple)", x: -3.3, y: 0.685, rotation: -9, hide: [3.3, -5] },
];

/** Share of the opening scroll after which the cards are square, centred and stacked. */
const SQUARE = 0.45;

export function HomeHero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current!;
      const scene = root.querySelector<HTMLElement>("[data-scene]")!;
      const vh = () => window.innerHeight;
      const phase = () => vh() * 0.9;

      // 1. The fan closes: the cards straighten and slide to the centre, the back two ending up out of sight behind
      //    the purple one, which then grows until it fills the screen.
      const open = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: () => `+=${phase()}`, scrub: true, invalidateOnRefresh: true },
      });
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((el, i) => {
        const { x, y, rotation } = cards[i], back = i < cards.length - 1;
        // All three share the purple card's fall; yPercent holds each one's own offset from it (cards are 150svh tall).
        open
          .fromTo(el, { x: 0, y: () => vh() * cards[2].y }, { x: 0, y: 0, duration: 1, ease: "power1.in" }, 0)
          .fromTo(el, { xPercent: x, yPercent: ((y - cards[2].y) / 1.5) * 100, rotation }, { xPercent: 0, yPercent: back ? 0.5 : 0, rotation: 0, duration: SQUARE, ease: "sine.inOut" }, 0)
          .fromTo(el, { scale: 0.826, borderRadius: 76 }, { scale: 1, borderRadius: 0, duration: 1 - SQUARE, ease: "power1.in" }, SQUARE);
        // Hidden once covered, so no coloured rim can show around the purple edge.
        if (back) open.fromTo(el, { opacity: 1 }, { opacity: 0, duration: 0.001 }, SQUARE);
      });
      open
        .to("[data-copy]", { y: () => -vh() * 0.07, duration: 0.42 }, 0)
        .to("[data-out]", { yPercent: -116, duration: 0.24, ease: "power1.in" }, 0.16)
        .to("[data-cta]", { scale: 0, duration: 0.3, ease: "power1.in" }, 0.08);

      // 2. The view travels down the scene while each object drifts at its own rate.
      const travel = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          trigger: root,
          start: () => `top+=${phase()} top`,
          end: () => `+=${scene.offsetHeight - vh() * 0.6}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      travel.to(scene, { y: () => -(scene.offsetHeight - vh()) }, 0);

      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-layer]").forEach((el) => {
          gsap.to(el, {
            y: () => (Number(el.dataset.drift) / W) * scene.offsetWidth,
            rotation: Number(el.dataset.turn),
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: () => `+=${phase() + scene.offsetHeight - vh() * 0.6}`, scrub: true, invalidateOnRefresh: true },
          });
        });
        gsap.utils.toArray<SVGPathElement>("[data-draw]").forEach((path, i) => {
          gsap.fromTo(path, { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: { trigger: root, start: () => `top+=${[0.1, 0.55, 0.8, 1.35][i] * vh()} top`, end: () => `+=${vh() * 0.7}`, scrub: true, invalidateOnRefresh: true },
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} data-hero className="home-hero relative">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div data-copy className="flex flex-col items-center px-5 pt-[clamp(120px,20.5svh,190px)] [@media(max-height:500px)]:pt-[82px]">
          <h1 className="text-center text-[min(13vw,clamp(56px,5.9vw,104px))] leading-[.8] [@media(max-height:500px)]:text-[46px]">
            <span className="block overflow-hidden pb-[.16em]"><span data-out className="block"><Split lines={["Build Your Tech"]} /></span></span>
            <span className="-mt-[.16em] block overflow-hidden pb-[.16em]"><span data-out className="block" style={{ "--line": 3 } as CSSProperties}><Split lines={["Career With Koda"]} /></span></span>
          </h1>
          <div className="mt-5 flex flex-wrap [@media(max-height:500px)]:mt-1 justify-center gap-3 text-[20px] leading-none sm:gap-4">
            <div data-cta><div className="home-cta-in">
              <Link href="/courses" className="home-btn flex h-[50px] [@media(max-height:500px)]:h-[40px] items-center rounded-[13px] bg-[var(--h-violet)] px-9 text-white hover:bg-[var(--h-purple)]">Browse courses</Link>
            </div></div>
            <div data-cta><div className="home-cta-in">
              <Link href="/signup" className="home-btn flex h-[50px] [@media(max-height:500px)]:h-[40px] items-center rounded-[13px] border border-black/15 bg-white px-5 hover:border-black">Create free account</Link>
            </div></div>
          </div>
        </div>

        <div className="home-cards-in pointer-events-none absolute inset-0">
        {cards.map((c, i) => (
          <div key={c.color}
            className="home-card-in absolute inset-0"
            style={{
              transformOrigin: `${50 + c.x}% ${c.y * 100}svh`, // the card's own top centre
              "--unfan": `${-c.rotation}deg`,
              "--hide-x": `${c.hide[0]}vw`,
              "--hide-y": `${c.hide[1]}svh`,
              "--lag": `${(cards.length - 1 - i) * 0.06}s`,
            } as CSSProperties}
          >
            <div
              data-card
              className="absolute inset-x-0 top-0 h-[150svh] origin-top overflow-hidden will-change-transform"
              style={{ background: c.color, transform: `translate(${c.x}%, ${c.y * 100}svh) rotate(${c.rotation}deg) scale(.826)`, borderRadius: 76 }}
            >
              {i === 2 && (
                <div data-scene className="home-scene absolute left-1/2 top-0 -ml-[calc(var(--art-w)/2)] will-change-transform">
                  <Scene />
                </div>
              )}
            </div>
          </div>
        ))}
        </div>
      </div>
    </section>
  );
}
