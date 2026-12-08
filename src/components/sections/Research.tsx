"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefs } from "../Preferences";
import Scramble from "../Scramble";
import { Reveal } from "../Reveal";

const TOTAL = 116;
const GLYPHS = "!<>-_/[]{}=+*^?#$%&01";
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 116 caracteres, um por criança da base. Ao entrar na tela, cada um
 * embaralha e se fixa em "@"; o cursor por cima mostra o número do registro.
 */
function Cohort() {
  const { motion } = usePrefs();
  const ref = useRef<HTMLDivElement>(null);
  const [cells, setCells] = useState<string[]>(() => Array(TOTAL).fill("@"));
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !motion) {
      setCells(Array(TOTAL).fill("@"));
      return;
    }
    setCells(Array.from({ length: TOTAL }, () => "·"));
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const ends = Array.from({ length: TOTAL }, (_, i) => 200 + i * 9 + Math.random() * 500);
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = now - t0;
          let done = true;
          setCells(
            ends.map((end) => {
              if (t >= end) return "@";
              done = false;
              return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }),
          );
          if (!done) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [motion]);

  return (
    <div ref={ref} onMouseLeave={() => setHover(null)}>
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-y-1 font-mono text-[clamp(0.8rem,1.15vw,1.05rem)] leading-none" aria-hidden="true">
        {cells.map((c, i) => (
          <span
            key={i}
            onMouseEnter={() => setHover(i)}
            className={`text-center transition-opacity ${hover === null || hover === i ? "" : "opacity-30"}`}
          >
            {c}
          </span>
        ))}
      </div>
      <p className="label mt-4 h-4 tabular-nums text-ink-soft" aria-hidden="true">
        {hover !== null ? `#${String(hover + 1).padStart(3, "0")} / ${TOTAL}` : ""}
      </p>
    </div>
  );
}

export default function Research() {
  const { t } = usePrefs();
  const r = t.research;

  return (
    <section id="research" className="px-5 py-28 md:px-14 md:py-40">
      <p className="label mb-16 flex flex-wrap items-center gap-4">
        <span className="h-px w-10 bg-ink" aria-hidden="true" />
        {r.label}
        <span className="text-ink-soft md:ml-6">{r.kicker}</span>
      </p>

      <h2 className="display text-[9.8vw] max-md:leading-[0.98] md:text-[clamp(2.8rem,8.5vw,9rem)]">
        {r.lines.map((line, i) => (
          <Reveal key={line} delay={i * 0.08}>
            <span className={`block ${i === 1 ? "md:pl-[16%]" : i === 2 ? "text-right" : ""}`}>
              <Scramble text={line} intro={false} />
            </span>
          </Reveal>
        ))}
      </h2>

      <div className="mt-20 grid gap-16 md:mt-24 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5 lg:col-start-2">
          <Reveal>
            <p className="text-lg leading-relaxed">{r.intro}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ol className="mt-12 border-t border-ink/20">
              {r.steps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[3rem_7rem_1fr] gap-4 border-b border-ink/20 py-5 max-sm:grid-cols-[2.5rem_1fr]">
                  <span className="label pt-1 tabular-nums text-ink-soft">{pad(i + 1)}</span>
                  <span className="label pt-1 max-sm:col-start-2">{s.title}</span>
                  <p className="text-sm leading-relaxed text-ink-soft max-sm:col-start-2">{s.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className="max-w-xl lg:col-span-5 lg:col-start-8 lg:max-w-none" delay={0.15}>
          <p className="display text-[clamp(4.5rem,9vw,9rem)] leading-none">{TOTAL}</p>
          <p className="label mb-8 mt-3">{r.stat}</p>
          <Cohort />
          <p className="mt-2 text-sm text-ink-soft">{r.statNote}</p>

          <div className="mt-12 flex items-baseline gap-5 border-t border-ink/20 pt-6">
            <span className="display text-5xl leading-none">2</span>
            <span className="label">{r.models}</span>
            <span className="label ml-auto text-ink-soft">Llama 3 · Mistral</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
