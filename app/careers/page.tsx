import "../components/home/home.css";
import "../components/careers/careers.css";
import { darker } from "../components/font";
import { SiteNav } from "../components/SiteNav";
import { Footer } from "../components/Footer";
import { JellyCursor } from "../components/JellyCursor";
import SvgDraw from "../components/SvgDraw";
import { PauseOffscreen } from "../components/home/motion";
import { Voyage } from "../components/careers/Voyage";
import { Ideas } from "../components/careers/Ideas";
import { Apart } from "../components/careers/Apart";

export default function CareersPage() {
  return (
    <div className={`home ${darker.variable}`}>
      <JellyCursor />
      <SiteNav spacer={false} />
      <PauseOffscreen />
      {/* Above the footer, which it uncovers at the end. */}
      <main className="relative z-10 overflow-x-clip">
        <Voyage />
        <Ideas />
        <Apart />
        <SvgDraw />
      </main>
      <Footer lift />
    </div>
  );
}
