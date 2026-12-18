"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { Marquee } from "./components/Marquee";
import { Popular } from "./components/Popular";
import { NewCourses } from "./components/NewCourses";
import { Curated } from "./components/Curated";
import { Features } from "./components/Features";
import { FAQ } from "./components/FAQ";
import { CTABanner } from "./components/CTABanner";
import { Footer } from "./components/Footer";
import { HeroSearch } from "./components/HeroSearch";


gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  return (
    <div className="bg-[#fcfbf7] text-black">
      <Navbar overlay />
      <main>
        <HeroSearch />
        <Marquee />
        <Popular />
        <NewCourses />
        <Curated />
        <Features />
        <FAQ />
        <CTABanner />
       
        <Footer />
      </main>
    </div>
  );
}
