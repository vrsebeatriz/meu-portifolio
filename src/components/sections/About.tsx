"use client";

import { ArrowUpRight } from "lucide-react";
import { experience, links, skills } from "@/content/content";
import { usePrefs } from "../Preferences";
import Scramble from "../Scramble";
import { Reveal } from "../Reveal";

export default function About() {
  const { t, lang } = usePrefs();

  return (
    <section id="about" className="px-5 py-28 md:px-14 md:py-40">
      <p className="label mb-16 flex items-center gap-4 lg:ml-[8%]">
        <span className="h-px w-10 bg-ink" aria-hidden="true" />
        {t.about.label}
      </p>

      <h2 className="display text-[clamp(3.2rem,11vw,11.5rem)]">
        <Reveal>
          <span className="block">
            <Scramble text={t.about.hi} intro={false} />
          </span>
        </Reveal>
        <Reveal delay={0.1}>
          <span className="block text-right">
            <Scramble text={t.about.name} intro={false} />
          </span>
        </Reveal>
      </h2>

      <div className="mt-24 grid gap-16 lg:grid-cols-12 lg:gap-8">
        <Reveal className="space-y-6 text-lg leading-relaxed lg:col-span-5 lg:col-start-2">
          {t.about.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </Reveal>

        <Reveal className="lg:col-span-4 lg:col-start-8" delay={0.1}>
          <p className="leading-relaxed">{t.about.side}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${links.email}`} className="label pill">
              Email <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="label pill">
              LinkedIn <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a href={links.github} target="_blank" rel="noopener noreferrer" className="label pill">
              GitHub <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </Reveal>
      </div>

      <div className="mt-28 grid gap-16 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-6 lg:col-start-2">
          <h3 className="label mb-6 text-ink-soft">{t.about.path}</h3>
          <ol className="border-t border-ink/20">
            {experience.map((e) => (
              <li key={e.title.pt} className="grid grid-cols-1 gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-4 border-b border-ink/20 py-5">
                <span className="label pt-1 text-ink-soft">{e.period[lang]}</span>
                <div>
                  <p className="font-medium">
                    {e.title[lang]} <span className="font-normal text-ink-soft">· {e.org}</span>
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{e.note[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="lg:col-span-4 lg:col-start-8" delay={0.1}>
          <h3 className="label mb-6 text-ink-soft">{t.about.skills}</h3>
          <dl className="border-t border-ink/20">
            {skills.map((s) => (
              <div key={s.area.pt} className="border-b border-ink/20 py-4 text-sm">
                <dt className="label text-ink-soft">{s.area[lang]}</dt>
                <dd className="mt-1">{s.items}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-ink-soft">{t.about.langs}</p>
        </Reveal>
      </div>
    </section>
  );
}
