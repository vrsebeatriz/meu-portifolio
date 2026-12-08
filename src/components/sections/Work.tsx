"use client";

import {
  AnimatePresence,
  motion as m,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { projects, type Project } from "@/content/content";
import { usePrefs } from "../Preferences";
import ProjectSymbol from "../ProjectSymbol";
import { Rich } from "../Reveal";
import Scramble from "../Scramble";

const pad = (n: number) => String(n).padStart(2, "0");

function Links({ p }: { p: Project }) {
  const { t, lang } = usePrefs();
  const href = p.link ?? p.github!;
  return (
    <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="label link-line"
      >
        {p.link ? t.work.site : t.work.code}{" "}
        <ArrowRight className="h-3.5 w-3.5" />
      </a>
      {p.link && p.github && (
        <a
          href={p.github}
          target="_blank"
          rel="noopener noreferrer"
          className="label link-line"
        >
          {t.work.code} <ArrowRight className="h-3.5 w-3.5" />
        </a>
      )}
      {p.paper && (
        <a
          href={p.paper[lang]}
          target="_blank"
          rel="noopener noreferrer"
          className="label link-line"
        >
          {t.work.paper} <ArrowRight className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

function Meta({ p }: { p: Project }) {
  const { t, lang } = usePrefs();
  return (
    <p className="label flex items-center gap-3 text-ink-soft">
      {p.role[lang]}
      {p.link && (
        <>
          <span
            className="h-1.5 w-1.5 rounded-full bg-ink-soft"
            aria-hidden="true"
          />
          {t.work.live}
        </>
      )}
    </p>
  );
}

function Details({
  p,
  title = true,
  stack = false,
}: {
  p: Project;
  title?: boolean;
  stack?: boolean;
}) {
  const { lang } = usePrefs();
  return (
    <>
      {title && (
        <h3 className="display mb-6 text-[clamp(2.2rem,5vw,5.6rem)] [overflow-wrap:break-word]">
          <Scramble text={p.title} duration={900} />
        </h3>
      )}
      <Meta p={p} />
      <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed">
        <Rich text={p.summary[lang]} />
      </p>
      {stack && (
        <ul className="mt-6 flex max-w-md flex-wrap gap-2">
          {p.stack.map((s) => (
            <li
              key={s}
              className="label rounded-full border border-ink/30 px-3 py-1.5"
            >
              {s}
            </li>
          ))}
        </ul>
      )}
      <Links p={p} />
    </>
  );
}

function TabBar({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const n = projects.length;
  const width = useTransform(
    progress,
    (v) => `${Math.min(Math.max(v * n - i, 0), 1) * 100}%`,
  );
  return (
    <span className="block h-px w-full bg-ink/15">
      <m.span className="block h-px bg-ink" style={{ width }} />
    </span>
  );
}

/** Detalhes à esquerda; à direita, o símbolo do projeto em caracteres. */
function Stage({ active }: { active: number }) {
  const p = projects[active];
  const { motion } = usePrefs();
  const fade = motion
    ? {
        initial: { opacity: 0, filter: "blur(14px)" },
        animate: { opacity: 1, filter: "blur(0px)" },
        exit: { opacity: 0, filter: "blur(14px)" },
        transition: { duration: 0.55, ease: [0.3, 0.6, 0.2, 1] },
      }
    : {};

  return (
    <div className="grid flex-1 grid-cols-12 items-center gap-8 py-8">
      <div className="col-span-5">
        <AnimatePresence mode="wait">
          <m.div key={p.slug} {...fade}>
            <Details p={p} stack />
          </m.div>
        </AnimatePresence>
      </div>
      <div className="relative col-span-7 h-full max-h-[62vh]">
        <ProjectSymbol slug={p.slug} stack={p.stack} label={p.title} />
      </div>
    </div>
  );
}

export default function Work() {
  const { t, motion } = usePrefs();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = projects.length;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(n - 1, Math.max(0, Math.floor(v * n))));
  });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: el.offsetTop + (travel * (i + 0.5)) / n,
      behavior: motion ? "smooth" : "auto",
    });
  };

  return (
    <div id="work">
      {/* Desktop: a tela trava e os projetos trocam com a rolagem. */}
      <section
        ref={ref}
        className="relative hidden lg:block"
        style={{ height: `${n * 100}vh` }}
      >
        <div className="sticky top-0 flex h-screen flex-col px-14 pb-10 pt-10">
          <p className="label flex items-center gap-4">
            <span className="h-px w-10 bg-ink" aria-hidden="true" />
            {t.work.label}
            <span className="ml-6 tabular-nums">
              {pad(active + 1)} / {pad(n)}
            </span>
          </p>

          <Stage active={active} />

          <ol
            className="grid gap-7"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {projects.map((proj, i) => (
              <li key={proj.slug}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active}
                  className={`label w-full text-left transition-opacity ${i === active ? "" : "opacity-45 hover:opacity-80"}`}
                >
                  <TabBar i={i} progress={scrollYProgress} />
                  <span className="mt-3 flex gap-3">
                    <span className="opacity-60">{pad(i + 1)}</span>
                    {proj.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Celular e tablet: lista simples. */}
      <section className="px-5 py-16 md:px-14 md:py-24 lg:hidden">
        <p className="label mb-10 flex items-center gap-4">
          <span className="h-px w-10 bg-ink" aria-hidden="true" />
          {t.work.label}
        </p>
        <ol className="space-y-20">
          {projects.map((proj, i) => (
            <li key={proj.slug} className="md:grid md:grid-cols-2 md:items-center md:gap-10">
              <div>
                <p className="label mb-4 opacity-60">
                  {pad(i + 1)} / {pad(n)}
                </p>
                <div className="relative mb-8 aspect-square max-w-sm md:mb-0 md:max-w-none">
                  <ProjectSymbol slug={proj.slug} stack={proj.stack} label={proj.title} />
                </div>
              </div>
              <div>
                <Details p={proj} stack />
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
