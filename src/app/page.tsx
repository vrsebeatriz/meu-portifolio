"use client";

import Navbar from "@/components/Navbar";
import { usePrefs } from "@/components/Preferences";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Research from "@/components/sections/Research";
import Statement from "@/components/sections/Statement";
import Work from "@/components/sections/Work";

export default function Home() {
  const { t } = usePrefs();
  return (
    <>
      <a
        href="#main"
        className="label sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        {t.skip}
      </a>
      <Navbar />
      <Hero />
      <main id="main">
        <Statement />
        <Research />
        <Work />
        <Marquee />
        <About />
      </main>
      <Contact />
    </>
  );
}
