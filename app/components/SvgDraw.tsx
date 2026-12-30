"use client";

import React, { useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { RiseHeading } from './home/motion'
import Character from './careers/Character'

function SvgDraw() {

    gsap.registerPlugin(ScrollTrigger);

    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(() => {
        if (!containerRef.current) return;

        // Grab elements only within this component to avoid cross-page transition conflicts
        const path = containerRef.current.querySelector("#stroke-path") as SVGPathElement | null;
        const spotlightSection = containerRef.current.querySelector(".spotlight");

        if (path && spotlightSection) {
            const pathLength = path.getTotalLength();
            path.style.strokeDasharray = `${pathLength}`;
            path.style.strokeDashoffset = `${pathLength}`;

            gsap.to(path, {
                strokeDashoffset: 0,
                ease: 'none',
                scrollTrigger: {
                    trigger: spotlightSection,
                    start: "top 20%",
                    end: "90% bottom",
                    scrub: true,
                },
            });
        }

        // The line of text flies along its curve with the rocket leading it, and stops on its last words.
        const curve = containerRef.current.querySelector('#text-curve') as SVGPathElement | null;
        const textPath = containerRef.current.querySelector<SVGTextPathElement>('.anim-text-path');
        const rocket = containerRef.current.querySelector<SVGGElement>('[data-text-rocket]');
        const textPathSection = containerRef.current.querySelector('.text-path-section');

        if (curve && textPath && rocket && textPathSection) {
            const total = curve.getTotalLength();
            const fly = { t: 0 };
            const place = () => {
                const half = textPath.getComputedTextLength() / 2;
                const from = total + half + 160, to = total * 0.8 - half;
                const centre = from + (to - from) * fly.t;
                textPath.setAttribute("startOffset", `${centre}`);
                // Past either end of the curve, carry on in a straight line.
                const at = centre - half - 85;
                const on = gsap.utils.clamp(2, total - 2, at);
                const p = curve.getPointAtLength(on), a = curve.getPointAtLength(on + 2), b = curve.getPointAtLength(on - 2);
                const dx = (b.x - a.x) / 4, dy = (b.y - a.y) / 4;
                rocket.setAttribute("transform", `translate(${p.x + dx * (on - at)} ${p.y + dy * (on - at)}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI + 90})`);
            };
            if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                textPath.setAttribute("startOffset", "50%");
                rocket.style.display = "none";
            } else {
                place();
                gsap.to(fly, {
                    t: 1,
                    ease: "none",
                    onUpdate: place,
                    scrollTrigger: { trigger: textPathSection, start: "top 70%", end: "bottom bottom", scrub: true },
                });
            }
        }

        const handleMouseEnter = () => {
            const cursor = document.getElementById('jelly-cursor');
            if (cursor) {
                gsap.to(cursor, {
                    backgroundColor: '#00afa6ff', // yellow-400
                    width: '2rem',
                    height: '2rem',
                    duration: 1.2,
                    ease: 'elastic.out(1, 0.3)',
                    overwrite: 'auto'
                });
            }
        };

        const handleMouseLeave = () => {
            const cursor = document.getElementById('jelly-cursor');
            if (cursor) {
                gsap.to(cursor, {
                    backgroundColor: '#6c6bc2',
                    width: '1rem',
                    height: '1rem',
                    duration: 0.5,
                    ease: 'power2.out',
                    overwrite: 'auto'
                });
            }
        };

        const container = containerRef.current;
        let mouseX = -1000;
        let mouseY = -1000;
        let isHovering = false;

        const updateCursorState = () => {
            if (!container) return;
            const rect = container.getBoundingClientRect();
            const isInside = (
                mouseX >= rect.left &&
                mouseX <= rect.right &&
                mouseY >= rect.top &&
                mouseY <= rect.bottom
            );

            if (isInside && !isHovering) {
                isHovering = true;
                handleMouseEnter();
            } else if (!isInside && isHovering) {
                isHovering = false;
                handleMouseLeave();
            }
        };

        const onMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            updateCursorState();
        };

        const onScroll = () => {
            updateCursorState();
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('scroll', onScroll);
        };
    }, { scope: containerRef });


    return (
        <div ref={containerRef} className='relative z-20 svgdraw-container'>
            <div className='w-full min-h-screen'>
                <section className="relative w-full h-[100svh] p-5 flex justify-center items-center overflow-hidden">
                    <RiseHeading lines={["Curriculums designed", "to make complex coding", "concepts click"]} className="text-center text-[min(9.6vw,clamp(44px,7vw,124px))] leading-[.84]" />
                </section>

                <section className="relative z-0 w-full p-8 flex flex-col gap-40 max-[1000px]:gap-20 spotlight">
                    <div className="relative z-10 flex flex-col items-center gap-12">
                        <div className="w-[80%] max-[1000px]:w-full flex justify-center">
                            <Character name="stride" label="A woman bounding along with a giant mug of coffee and a laptop" className="w-[min(100%,680px,86svh)]" />
                        </div>
                    </div>

                    <div className="relative z-10 flex justify-center gap-8 max-[1000px]:flex-col">
                        <div className="flex-1 flex flex-col justify-center">
                            <div className="w-[75%] max-[1000px]:w-full mx-auto p-8 md:p-10 bg-[var(--h-gold)] rounded-[40px] flex flex-col gap-5">
                                <h2 className="text-[clamp(40px,4.4vw,76px)] leading-[.84]">Learn by building real-world projects</h2>
                                <p className="text-[clamp(20px,1.7vw,26px)] leading-[1]">
                                    Forget boring lectures. At Koda, you&apos;ll learn by building actual applications—from dynamic frontends to robust APIs—so you&apos;re ready for the job market.
                                </p>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                            <div>
                                <Character name="call" label="A woman lying back in a beanbag, chatting on the phone" className="mx-auto w-[min(100%,660px)]" />
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 flex justify-center gap-8 max-[1000px]:flex-col">
                        <div className="flex-1 flex flex-col justify-center">
                            <div>
                                <Character name="juggle" label="A man juggling a code block, a flower and a pencil" className="mx-auto w-[min(100%,660px)]" />
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-center">
                            <div className="w-[75%] max-[1000px]:w-full mx-auto p-8 md:p-10 bg-[var(--h-pink)] rounded-[40px] flex flex-col gap-5">
                                <h2 className="text-[clamp(40px,4.4vw,76px)] leading-[.84]">Master the tools that matter</h2>
                                <p className="text-[clamp(20px,1.7vw,26px)] leading-[1]">
                                    Stop wasting time on outdated tech. We constantly update our curriculum to focus on modern frameworks like Next.js, React, and TypeScript so your skills remain highly relevant.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="relative z-10 mb-[5rem] sm:mb-0 flex justify-center gap-8 max-[1000px]:flex-col">
                        <div className="w-full"><Character name="float" label="A man in headphones floating cross-legged while he codes" className="mx-auto w-[min(100%,720px,88svh)]" /></div>

                    </div>

                    <div className="absolute top-[25svh] max-[1000px]:top-[15svh] left-1/2 -translate-x-1/2 w-[90%] max-[1000px]:w-[275%] h-full -z-[1] svg-path">
                        <svg className="w-[100%] sm:w-full h-[85%] md:h-[85%]" width="350" height="600" viewBox="0 0 291 559" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path id="stroke-path" d="M127.938 22.504C127.938 22.504 51.9378 36.504 59.9378 119.504C67.9378 202.504 243.16 120.618 264.938 204.504C286.67 288.215 179.938 370.504 145.938 385.504C111.938 400.504 76.9378 399.504 42.9378 370.504C8.93781 341.504 21.1162 293.981 51.9378 268.504C81.8115 243.81 125.938 242.504 150.938 257.504C175.938 272.504 244.938 338.504 233.938 410.504C222.938 482.504 150.938 536.504 150.938 536.504" stroke="#9C56FF" strokeWidth="45" strokeLinecap="round" />
                        </svg>

                    </div>
                </section>

                <section data-nav-tint="#450ab2" data-nav-ink="light" className="text-path-section relative h-[260svh] w-full rounded-t-[56px] rounded-b-[48px] bg-[#450ab2] motion-reduce:h-[100svh]">
                    <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden rounded-b-[48px]">
                        <svg className="h-auto w-full shrink-0 overflow-visible max-md:w-[230%]" viewBox="0 0 1000 300">
                            <path id="text-curve" d="M -200 150 C 200 450, 800 -150, 1200 150" fill="none" stroke="#6414fa" strokeWidth="96" strokeLinecap="round" />
                            <text className="fill-white text-[74px]" dominantBaseline="middle">
                                <textPath className="anim-text-path" href="#text-curve" startOffset="50%" textAnchor="middle">
                                    Write cleaner code. Build faster apps. Shape the future.
                                </textPath>
                            </text>
                            <g data-text-rocket><image href="/home/rocket.webp" x="-41" y="-60" width="82" height="120" /></g>
                        </svg>
                    </div>
                </section>

            </div>
        </div>
    )
}

export default SvgDraw 