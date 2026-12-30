"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, Split, useGSAP } from "../home/motion";
import { KodaSignature } from "../KodaSignature";

// Inside of the "o" in KodaSignature, in its own viewBox (20 10 480 220), and a point clear of any stroke.
const HOLE = "M219 158C239 136 258 109 250 101C235 86 204 114 207 146C208 156 212 161 219 158Z";
const EYE = { x: (223 - 20) / 480, y: (131 - 10) / 220 };
const ZOOM = 120;

/**
 * Art met on the way through. `x`, `y`: direction from the centre (vw, svh) once level with the viewer;
 * `w`: width in vmax. `to`: how close it comes. 1 stays in view around the mission, more flies past.
 */
const flying = [
  { src: "cube", size: [620, 380], x: 9, y: -13, w: 7, at: 0.46, to: 6, turn: 60 },
  { src: "cursors", size: [860, 340], x: -13, y: 9, w: 9, at: 0.5, to: 6, turn: -20 },
  { src: "book", size: [840, 660], x: -8, y: -17, w: 9, at: 0.55, to: 6, turn: -50 },
  { src: "mug", size: [840, 880], x: 12, y: 15, w: 8, at: 0.6, to: 6, turn: 40 },
  { src: "planet", size: [420, 420], x: -37, y: -23, w: 13, at: 0.62, to: 1, turn: 70 },
  { src: "star", size: [520, 560], x: 37, y: 27, w: 14, at: 0.7, to: 1, turn: 30 },
  { src: "rocket", size: [600, 880], x: 37, y: -23, w: 8, at: 0.82, to: 1, turn: 24 },
  { src: "slab", size: [940, 660], x: -36, y: 29, w: 14, at: 0.88, to: 1, turn: -14 },
];

const values = [
  { title: ["Learn by", "Doing"], text: "We believe that the only way to master web development is to get your hands dirty building real, production-ready applications.", bg: "bg-[var(--h-orange)]", art: "pencil", size: [680, 2360], pos: "right-[17%] top-[-14%] w-[17%] rotate-[24deg] max-md:right-[15%] max-md:top-[34%] max-md:w-[19%] max-md:rotate-[38deg]", tilt: -4 },
  { title: ["Expert-Led", "Engineering"], text: "Every course is crafted by senior software engineers who bring real-world production experience straight to your screen.", bg: "bg-[var(--h-pink)]", art: "cap", size: [1520, 940], pos: "right-[-3%] top-[17%] w-[47%] rotate-[-10deg] max-md:right-[-6%] max-md:top-[43%] max-md:w-[74%]", tilt: 3 },
  { title: ["Developer", "Community"], text: "Join a thriving community of developers. Review code together, share bugs (and fixes), and build a network for your tech career.", bg: "bg-[var(--h-gold)]", art: "ball", size: [1920, 2080], pos: "right-[-5%] top-[14%] w-[46%] rotate-[8deg] max-md:right-[-14%] max-md:top-[38%] max-md:w-[78%]", tilt: -2 },
];

function Face() {
  return (
    <svg aria-hidden viewBox="0 0 960 1040" className="absolute inset-0 size-full overflow-visible">
      <g fill="#0c0030"><ellipse className="home-blink" cx="330" cy="560" rx="13" ry="31" transform="rotate(8 330 560)" /><ellipse className="home-blink" cx="450" cy="560" rx="13" ry="31" transform="rotate(8 450 560)" /></g>
      <path d="M232 620C246 780 420 860 532 640" fill="none" stroke="#0c0030" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

/** Hero to mission: the camera dives through the "o" of the signature into the purple world, where the three values are dealt. */
export function Voyage() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const root = ref.current!;
        const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T & HTMLElement>(s)!;
        const cam = $("[data-cam]"), sign = $("[data-sign]"), world = $("[data-world]");
        const eye = { x: 0, y: 0, dx: 0, dy: 0 };
        const dive = { k: 0 };

        const look = () => {
          const { k } = dive;
          const move = k * k * (3 - 2 * k);
          cam.style.transform = k ? `translate(${eye.dx * move}px, ${eye.dy * move}px) scale(${ZOOM ** k})` : "none";
        };
        const measure = () => {
          cam.style.transform = "none";
          const a = cam.getBoundingClientRect(), b = sign.getBoundingClientRect();
          eye.x = b.left - a.left + b.width * EYE.x;
          eye.y = b.top - a.top + b.height * EYE.y;
          eye.dx = a.width / 2 - eye.x;
          eye.dy = a.height / 2 - eye.y;
          cam.style.transformOrigin = `${eye.x}px ${eye.y}px`;
          look();
        };
        measure();

        // Times are in screens of scrolling.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top top", end: () => `+=${window.innerHeight * 4.55}`, scrub: true, onRefresh: measure },
        });

        tl.to(dive, { k: 1, duration: 1.2, ease: "sine.in", onUpdate: look }, 0)
          .fromTo("[data-hole]", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.02)
          .to("[data-words]", { opacity: 0, duration: 0.2 }, 0.42)
          .set(world, { visibility: "visible" }, 0.48)
          .set(world, { backgroundColor: "#450ab2" }, 1.2)
          .set(cam, { visibility: "hidden" }, 1.21);

        // Distance shrinks at a constant rate, so size grows exponentially, like moving past real objects.
        gsap.utils.toArray<HTMLElement>("[data-fly]", root).forEach((el, i) => {
          const f = flying[i];
          const z = { n: Math.log(0.02) };
          const place = () => {
            const s = Math.exp(z.n);
            el.style.transform = `translate(${f.x * s}vw, ${f.y * s}svh) scale(${s}) rotate(${(1 - Math.min(s, 1.4)) * f.turn}deg)`;
          };
          place();
          tl.to(z, { n: Math.log(f.to), duration: f.to > 1 ? 1.15 : 0.95, ease: f.to > 1 ? "none" : "sine.out", onUpdate: place }, f.at);
          if (f.to > 1) tl.set(el, { opacity: 0 }, f.at + 1.15);
          else tl.to(z, { n: Math.log(1.9), duration: 1.6, ease: "sine.in", onUpdate: place }, 2.25);
        });
        tl.fromTo("[data-orbit]", { scale: 0.02, transformOrigin: "50% 50%" }, { scale: 1, duration: 1, ease: "sine.out", stagger: 0.12 }, 0.6)
          .to("[data-orbit]", { scale: 1.5, duration: 2.2, stagger: 0.1 }, 2.25);

        tl.from("[data-mission] [data-rise]", { yPercent: 118, duration: 0.4, ease: "power2.out", stagger: 0.025 }, 0.98)
          .from("[data-mission] p", { opacity: 0, y: 40, duration: 0.3, ease: "power2.out" }, 1.55)
          .to("[data-mission]", { scale: 0.72, y: () => -window.innerHeight * 0.16, opacity: 0, duration: 0.5, ease: "power1.in" }, 2.25);

        // Values: each card is dealt from below and pushes the previous ones back into a fan.
        const deck = gsap.utils.toArray<HTMLElement>("[data-value]", root);
        deck.forEach((card, i) => {
          const t = 2.3 + i * 0.75;
          tl.fromTo(card, { y: () => window.innerHeight * 1.05, rotation: i % 2 ? -16 : 16 }, { y: 0, rotation: values[i].tilt, duration: 0.6, ease: "power2.out" }, t)
            .from(card.querySelector("[data-value-art]"), { yPercent: 45, rotation: i % 2 ? 40 : -40, duration: 0.7, ease: "power2.out" }, t + 0.1);
          deck.slice(0, i).forEach((under, j) => {
            const depth = i - j;
            tl.to(under, { scale: 1 - depth * 0.05, y: () => -window.innerHeight * 0.045 * depth, rotation: values[j].tilt * (1 + depth * 0.9), duration: 0.55, ease: "power1.inOut" }, t + 0.05);
          });
        });
        tl.to({}, { duration: 0.01 }, 4.54);

        // The cursor dot is purple; make it gold while it is over the purple world.
        const tint = (c: string) => gsap.to(document.getElementById("jelly-cursor"), { backgroundColor: c, duration: 0.4, overwrite: "auto" });
        gsap.timeline({ scrollTrigger: { trigger: "[data-voyage-dark]", start: "top 50%", end: "bottom 50%", onEnter: () => tint("#fbd62e"), onEnterBack: () => tint("#fbd62e"), onLeave: () => tint("#6c6bc2"), onLeaveBack: () => tint("#6c6bc2") } });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="c-track [--track:655svh]">
      <div data-voyage-dark data-nav-tint="#450ab2" data-nav-ink="light" aria-hidden className="pointer-events-none absolute bottom-[100svh] top-[108svh] w-px" />
      <div className="c-pane">
        <div data-cam className="c-fill c-hero flex flex-col items-center justify-center px-5 pt-[7svh]">
          <h1 data-words className="text-[clamp(84px,12vw,190px)] leading-[.8]"><Split lines={["We are"]} /></h1>
          <div data-sign className="c-sign relative mt-[1svh] text-[var(--h-ink)] [&>svg]:w-[min(80vw,620px,74svh)]">
            <svg aria-hidden viewBox="20 10 480 220" className="c-hole absolute inset-0 size-full overflow-visible"><path data-hole d={HOLE} fill="#450ab2" opacity={0} /></svg>
            <div className="relative [&>svg]:w-[min(80vw,620px,74svh)]"><KodaSignature /></div>
          </div>
          <p data-words className="mt-[4.5svh] max-w-[25em] text-center text-[clamp(20px,1.7vw,26px)] leading-[1]"><span className="c-lede block">Koda is a community-driven platform where passionate individuals learn, write code, and build software that shapes the future.</span></p>
        </div>

        <div data-world className="c-fill c-world bg-transparent motion-reduce:bg-[#450ab2]">
          <svg aria-hidden viewBox="-720 -450 1440 900" preserveAspectRatio="xMidYMid slice" className="c-fly c-fill size-full" fill="none" stroke="#8d6be0" strokeWidth="1.6">
            {[250, 430, 640].map((r) => (
              <g key={r} data-orbit><g className="home-spin" style={{ animationDuration: `${r / 9}s` }}><circle r={r} /><circle cx={r} r="8" fill={r === 430 ? "#f566cf" : "#fbd62e"} stroke="none" /></g></g>
            ))}
          </svg>
          {flying.map((f) => (
            <div key={f.src} data-fly className="c-fly absolute left-1/2 top-1/2 size-0 will-change-transform">
              <div style={{ width: `${f.w}vmax` }} className="absolute -translate-x-1/2 -translate-y-1/2">
                <Image src={`/home/${f.src}.webp`} alt="" width={f.size[0]} height={f.size[1]} sizes="24vw" loading="eager" className="home-float h-auto w-full" />
              </div>
            </div>
          ))}

          <div data-mission className="c-fill c-mission flex flex-col items-center justify-center px-5 text-center text-white">
            <h2 className="text-[min(17.5vw,clamp(84px,13.4vw,230px))] leading-[.78]"><Split lines={["Our Mission"]} by="char" /></h2>
            <p className="mt-[3.5svh] max-w-[25em] text-[clamp(22px,2.1vw,34px)] leading-[1]">We believe that learning to code shouldn&apos;t be confusing or isolating. Our platform breaks down complex concepts so you can focus on building.</p>
          </div>

          <div className="c-fill c-deck">
            {values.map((v) => (
              <article key={v.art} data-value className={`c-card absolute inset-0 m-auto translate-y-[5.5svh] overflow-hidden rounded-[clamp(40px,5vw,76px)] ${v.bg} text-black will-change-transform`}>
                <div className={`absolute ${v.pos}`}><div data-value-art><Image src={`/home/${v.art}.webp`} alt="" width={v.size[0]} height={v.size[1]} sizes="(max-width: 768px) 70vw, 40vw" className="h-auto w-full" />{v.art === "ball" && <Face />}</div></div>
                <div className="relative flex h-full flex-col justify-between p-[clamp(26px,4vw,60px)]">
                  <h3 className="text-[clamp(58px,8.4vw,136px)] leading-[.78]">{v.title[0]}<br />{v.title[1]}</h3>
                  <p className="max-w-[21em] text-[clamp(19px,1.8vw,27px)] leading-[1] max-md:rounded-[22px] max-md:bg-white max-md:p-4">{v.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
