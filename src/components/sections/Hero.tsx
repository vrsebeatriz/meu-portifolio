"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AsciiField from "../AsciiField";
import Scramble from "../Scramble";
import { usePrefs } from "../Preferences";

export default function Hero() {
  const { t } = usePrefs();
  const [touch, setTouch] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const mobileTitleRef = useRef<HTMLHeadingElement>(null);
  // Onde o título do celular termina (fração da altura): o toro começa ali.
  const [below, setBelow] = useState<number | undefined>(undefined);

  useEffect(() => {
    const section = sectionRef.current;
    const title = mobileTitleRef.current;
    if (!section || !title) return;
    const measure = () => {
      const s = section.getBoundingClientRect();
      const t = title.getBoundingClientRect();
      setBelow(t.height && s.height ? (t.bottom - s.top) / s.height : undefined);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(title);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  const [first, second] = t.hero.lines;

  return (
    <section ref={sectionRef} id="top" className="relative flex h-[100svh] min-h-[560px] flex-col overflow-hidden">
      <AsciiField shape="torus" center={[0.72, 0.52]} size={0.34} alpha={0.5} below={below} />

      {/* Celular: título e toro formam um bloco centralizado entre o
          cabeçalho e o rodapé. O toro (no canvas) começa onde o título
          termina; a caixa vazia reserva a altura dele (~83% da largura). */}
      <div className="flex flex-1 flex-col justify-center pt-24 md:hidden">
        <h1 ref={mobileTitleRef} className="display relative z-10 flex flex-col px-5 text-[13.2vw]">
          <span className="rise block" style={{ animationDelay: "0.1s" }}>
            <Scramble text={first} delay={150} duration={1100} />
          </span>
          {second.split(" ").map((word, i, all) => (
            <span
              key={word + i}
              className={`rise block ${i === all.length - 1 ? "self-end" : "pl-[18%]"}`}
              style={{ animationDelay: `${0.2 + i * 0.1}s` }}
            >
              <Scramble text={word} delay={300 + i * 120} duration={1000} />
            </span>
          ))}
        </h1>
        <div className="h-[84vw] shrink-0" aria-hidden="true" />
      </div>

      <h1 className="display relative z-10 hidden flex-1 flex-col justify-center px-14 pt-16 text-[clamp(2.4rem,11.5vw,13rem)] md:flex">
        <span className="rise block" style={{ animationDelay: "0.1s" }}>
          <Scramble text={first} delay={150} duration={1100} />
        </span>
        <span className="rise block self-end text-right" style={{ animationDelay: "0.25s" }}>
          <Scramble text={second} delay={350} duration={1100} />
        </span>
      </h1>

      <div className="relative z-10 grid grid-cols-[1fr_auto] items-end gap-6 px-5 pb-8 md:px-14 md:pb-12 lg:grid-cols-3">
        <p className="label leading-relaxed">
          {t.hero.meta[0]}
          <br />
          {t.hero.meta[1]}
        </p>
        <p className="hidden text-center text-sm lg:block">{touch ? t.hero.hintTouch : t.hero.hint}</p>
        <a href="#work" className="label inline-flex items-center gap-2 justify-self-end hover:opacity-60 transition-opacity">
          {t.hero.scroll} <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
