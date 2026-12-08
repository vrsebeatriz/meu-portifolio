"use client";

import { motion as m, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { usePrefs } from "../Preferences";

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <m.span style={{ opacity }}>{word} </m.span>;
}

/** Frase central que vai "acendendo" palavra por palavra com a rolagem. */
export default function Statement() {
  const { t, motion } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const words = t.statement.split(" ");

  return (
    <section className="px-5 py-32 md:py-48">
      <div ref={ref} className="mx-auto max-w-[56rem] text-center">
        <p className="text-[clamp(1.7rem,3.9vw,3.4rem)] uppercase leading-[1.12] tracking-[-0.01em]">
          {motion
            ? words.map((w, i) => (
                <Word key={`${w}-${i}`} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
              ))
            : t.statement}
        </p>
        <div className="mx-auto mt-24 h-px w-32 bg-ink/20" aria-hidden="true">
          <m.div className="h-px bg-ink" style={{ width: motion ? bar : "100%" }} />
        </div>
      </div>
    </section>
  );
}
