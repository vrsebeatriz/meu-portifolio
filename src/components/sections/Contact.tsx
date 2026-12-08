"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { links } from "@/content/content";
import AsciiField, { ASCII_PULSE_EVENT } from "../AsciiField";
import { usePrefs } from "../Preferences";
import Scramble from "../Scramble";

export default function Contact() {
  const { t, motion } = usePrefs();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  const rows = [
    {
      label: t.contact.email,
      value: links.email,
      action: (
        <button type="button" onClick={copy} className="label pill px-4 py-1.5" aria-live="polite">
          {copied ? t.contact.copied : t.contact.copy}
        </button>
      ),
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/ana-beatriz-araujo-silva",
      action: (
        <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="label pill px-4 py-1.5">
          {t.contact.open} <ArrowUpRight className="h-3 w-3" />
        </a>
      ),
    },
    {
      label: "GitHub",
      value: "github.com/vrsebeatriz",
      action: (
        <a href={links.github} target="_blank" rel="noopener noreferrer" className="label pill px-4 py-1.5">
          {t.contact.open} <ArrowUpRight className="h-3 w-3" />
        </a>
      ),
    },
  ];

  return (
    <footer id="contact" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-paper-deep px-5 pb-8 pt-10 md:px-14 md:pt-12">
      <AsciiField alpha={0.32} />

      <div className="relative z-10 flex items-start justify-between">
        <p className="text-2xl uppercase leading-[1.05] tracking-[-0.01em] md:text-[1.9rem]">
          Ana
          <br />
          Beatriz
        </p>
        <a
          href="#top"
          onClick={(e) => {
            if (!motion) return;
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="label mt-24 inline-flex items-center gap-1.5 hover:opacity-60 transition-opacity md:mt-16"
        >
          {t.contact.top} <ArrowUp className="h-3 w-3" />
        </a>
      </div>

      <h2 className="display relative z-10 flex flex-1 flex-col justify-center py-10 text-[clamp(3.4rem,13vw,13.5rem)]">
        <span className="block">
          <Scramble text={t.contact.lines[0]} intro={false} />
        </span>
        <span className="block self-end">
          <Scramble text={t.contact.lines[1]} intro={false} />
        </span>
      </h2>

      <dl className="relative z-10 ml-auto w-full max-w-xl border-t border-ink/25">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[6rem_1fr_auto] items-center gap-4 border-b border-ink/25 py-3">
            <dt className="label">{r.label}</dt>
            <dd className="truncate">{r.value}</dd>
            <dd>{r.action}</dd>
          </div>
        ))}
      </dl>

      <div className="relative z-10 mt-12 grid grid-cols-2 items-center gap-4 md:grid-cols-3">
        <span className="label">{t.contact.place}</span>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(ASCII_PULSE_EVENT))}
          className="hidden text-sm hover:opacity-60 transition-opacity md:block"
        >
          {t.contact.drop}
        </button>
        <span className="label justify-self-end">© 2026</span>
      </div>
    </footer>
  );
}
