"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { JellyCursor } from "../components/JellyCursor";
import TextGradientScroll from "../components/TextGradientScroll";
import SliderSection from "../components/SliderSection";
import SvgDraw from "../components/SvgDraw";
import { KodaSignature } from "../components/KodaSignature";
import { FiAward, FiCode, FiUsers } from "react-icons/fi";

// Dynamically import ZoomParallax to avoid SSR issues with framer-motion
const ZoomParallaxSection = dynamic(() => import("../components/ZoomParallax"), { ssr: false });

export default function CareersPage() {
  const text1Ref = useRef<HTMLDivElement>(null);
  const subTextRef = useRef<HTMLDivElement>(null);
  const maskContainerRef = useRef<HTMLDivElement>(null);
  const missionContainerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);
    
    const tl = gsap.timeline();

    
    tl.fromTo(
      text1Ref.current,
      { y: 150, opacity: 0, rotateZ: 5 },
      {
        y: 0,
        opacity: 1,
        rotateZ: 0,
        duration: 1.2,
        ease: "power4.out",
        delay: 0.2
      }
    )
    .fromTo(
        subTextRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out" },
        "-=0.6"
      );

  
    if (missionContainerRef.current) {
      
      gsap.fromTo(
        ".mission-path",
        { strokeDasharray: 500, strokeDashoffset: 500 },
        {
          strokeDashoffset: 0,
          duration: 2.5,
          delay: 0.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: missionContainerRef.current,
            start: "top 75%",
          }
        }
      );

    
      gsap.fromTo(
        ".mission-item",
        { y: 80, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.2,
          stagger: 0.15,
          ease: "back.out(1.5)",
          scrollTrigger: {
            trigger: missionContainerRef.current,
            start: "top 75%",
          }
        }
      );
    }
  });

  return (
    <div className="bg-[#f5f4ee] text-black relative">
      <JellyCursor />

      
      <div className="fixed top-0 left-0 right-0 z-[100]">
        <Navbar />
      </div>
      
     
      <div className="sticky top-0 w-full h-screen flex flex-col z-0 overflow-hidden bg-[#f5f4ee]">
        
        
        <div 
          ref={maskContainerRef}
          className="absolute inset-0 z-20 pointer-events-none bg-[#6c6bc2] flex flex-col overflow-hidden"
          style={{
            clipPath: "circle(var(--mask-radius, 0px) at var(--jelly-x, 50vw) var(--jelly-y, 50vh))",
            "--mask-radius": "0px"
          } as any}
        >
         
          <div className="opacity-0"><Navbar /></div>
          
          <div className="flex-1 flex flex-col items-center justify-center relative w-full px-6">
            <div className="text-center font-medium tracking-tight text-gray-700 leading-[1.05] z-10 flex flex-col items-center relative">
              <div className="overflow-hidden pb-2 md:pb-4 opacity-0 pointer-events-none">
                <div className="text-[4rem] md:text-[8rem] transform origin-bottom-left">
                  We are
                </div>
              </div>
              
            </div>
            
            <div className="mt-6 md:mt-10 max-w-md mx-auto text-[15px] md:text-[18px] opacity-0 pointer-events-none">
              Koda is a community-driven platform where passionate individuals learn, write code, and build software that shapes the future.
            </div>
          </div>
        </div>

     
        <div className="opacity-0 pointer-events-none"><Navbar /></div>

        <div className="flex-1 flex flex-col items-center justify-center relative w-full px-6 z-10">

       
          <div 
            className="text-center font-medium tracking-tight text-[#1a1a1a] leading-[1.05] flex flex-col items-center relative" >
            <div className="overflow-hidden pb-2 md:pb-4 pointer-events-none">
              <div ref={text1Ref} className="text-[4rem] md:text-[8rem] transform origin-bottom-left">
                We are
              </div>
            </div>
            <div className="pb-2 md:pb-4 pointer-events-none">
              <KodaSignature />
            </div>
          </div>

       
          <div
            ref={subTextRef}
            className="mt-6 md:mt-10 text-center text-zinc-600 text-[15px] md:text-[18px] max-w-md mx-auto leading-relaxed z-10"
          >
            Koda is a community-driven platform where passionate individuals learn, write code, and build software that shapes the future.
          </div>

        </div>
      </div>

    
      <div className="relative z-10 w-full bg-[#6ee7b7] rounded-t-[40px] rounded-b-[40px] md:rounded-t-[60px] -mt-6 md:-mt-12 shadow-[0_-20px_50px_rgba(0,0,0,0.1)]">
        
       
        

      
        <div ref={missionContainerRef} className="py-24 md:py-32 px-6 md:px-12 max-w-6xl mx-auto">
          <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-end md:gap-16">
            <h2 className="mission-item text-[2.75rem] md:text-[5rem] font-bold text-[#1a1a1a] leading-[1.02] tracking-[-0.03em]">
              Our <span className="relative inline-block">
                Mission
                <svg className="absolute w-full h-[16px] -bottom-2 left-0 z-[1]" viewBox="0 0 200 20" preserveAspectRatio="none" fill="none">
                  <path
                    className="mission-path"
                    d="M 5 15 Q 100 0 195 15"
                    stroke="#7c5cff"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
            <p className="mission-item text-[#1a1a1a]/80 text-[17px] md:text-[21px] leading-relaxed font-medium md:pb-2">
              We believe that learning to code shouldn&apos;t be confusing or isolating. Our platform breaks down complex concepts so you can focus on building.
            </p>
          </div>

          <div className="mt-16 md:mt-24 grid gap-8 md:grid-cols-3 md:gap-7">
            {[
              {
                title: "Learn by Doing",
                body: "We believe that the only way to master web development is to get your hands dirty building real, production-ready applications.",
                icon: <FiCode aria-hidden />,
                bg: "bg-[#ffd84d]",
                tilt: "md:-rotate-2",
                offset: "",
              },
              {
                title: "Expert-Led Engineering",
                body: "Every course is crafted by senior software engineers who bring real-world production experience straight to your screen.",
                icon: <FiAward aria-hidden />,
                bg: "bg-white",
                tilt: "md:rotate-1",
                offset: "md:mt-12",
              },
              {
                title: "Developer Community",
                body: "Join a thriving community of developers. Review code together, share bugs (and fixes), and build a network for your tech career.",
                icon: <FiUsers aria-hidden />,
                bg: "bg-[#cfc4ff]",
                tilt: "md:-rotate-1",
                offset: "md:mt-5",
              },
            ].map((item) => (
              <div key={item.title} className={`mission-item ${item.offset}`}>
                <div
                  className={`${item.bg} ${item.tilt} flex h-full flex-col gap-4 rounded-3xl border-[2.5px] border-[#1a1a1a] p-7 shadow-[6px_6px_0_#1a1a1a] transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-0 md:p-8`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[#1a1a1a] bg-[#6ee7b7] text-xl text-[#1a1a1a]">
                    {item.icon}
                  </span>
                  <h3 className="text-[1.4rem] font-bold leading-tight tracking-tight text-[#1a1a1a]">{item.title}</h3>
                  <p className="leading-relaxed text-[#1a1a1a]/75">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <ZoomParallaxSection />
        
       
        <TextGradientScroll text="Transform your ideas into reality. At Koda, we equip you with the modern development skills and practical experience needed to build the web of tomorrow. Whether you're landing your first junior role or scaling complex architectures, our platform provides the exact roadmap you need for a thriving tech career." /> 
        
      <SliderSection />
      </div>
      <SvgDraw />

     

      {/* FOOTER */}
      <div className="relative z-10 bg-white">
        <Footer />
      </div>

    </div>
  );
}
