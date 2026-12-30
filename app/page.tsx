import "./components/home/home.css";
import { Footer } from "./components/Footer";
import { darker } from "./components/font";
import { SiteNav } from "./components/SiteNav";
import { PauseOffscreen } from "./components/home/motion";
import { HomeHero } from "./components/home/HomeHero";
import { Insights } from "./components/home/Insights";
import { Topics } from "./components/home/Topics";
import { Statement } from "./components/home/Statement";
import { Stats } from "./components/home/Stats";
import { Benefits } from "./components/home/Benefits";
import { HomeFAQ } from "./components/home/HomeFAQ";
import { HomeEnd } from "./components/home/HomeEnd";

export default function Home() {
  return (
    <div className={`home ${darker.variable}`}>
      <SiteNav spacer={false} />
      <PauseOffscreen />
      {/* Opaque and above the footer, which it uncovers at the end. */}
      <main className="relative z-10 rounded-b-[48px] bg-[#fdfdfd]">
        <HomeHero />
        <Insights />
        <Topics />
        <Statement />
        <Stats />
        <Benefits />
        <HomeFAQ />
        <HomeEnd />
      </main>
      <Footer lift />
    </div>
  );
}
