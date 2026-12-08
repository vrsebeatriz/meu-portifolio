"use client";

import { AnimatePresence, motion as m } from "framer-motion";
import { useEffect, useState } from "react";
import { usePrefs } from "./Preferences";

function Switch({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="label flex items-center gap-3">
      {label}
      <span className={`relative h-[18px] w-8 rounded-full border border-ink transition-colors ${on ? "bg-ink" : ""}`}>
        <span
          className={`absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full transition-all ${
            on ? "left-[15px] bg-paper" : "left-[2px] bg-ink"
          }`}
        />
      </span>
    </button>
  );
}

export default function Navbar() {
  const { t, lang, theme, motion, toggleLang, toggleTheme, toggleMotion } = usePrefs();
  const [pinned, setPinned] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setPinned(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = [
    { href: "#research", n: "01", label: t.nav.research },
    { href: "#work", n: "02", label: t.nav.work },
    { href: "#about", n: "03", label: t.nav.about },
    { href: "#contact", n: "04", label: t.nav.contact },
  ];

  return (
    <>
      {/* Barra do topo: rola junto com o hero. */}
      <header className="absolute inset-x-0 top-0 z-30">
        <nav className="flex items-start justify-between px-5 pt-8 md:px-14 md:pt-12" aria-label="Principal">
          <a href="#top" className="text-2xl uppercase leading-[1.05] tracking-[-0.01em] md:text-[1.9rem]">
            Ana
            <br />
            Beatriz
          </a>
          <div className="hidden items-center gap-10 pt-4 lg:flex">
            {items.map((i) => (
              <a key={i.href} href={i.href} className="label hover:opacity-60 transition-opacity">
                {i.label}
              </a>
            ))}
            <button type="button" onClick={toggleLang} className="label hover:opacity-60 transition-opacity" aria-label={t.toggles.lang}>
              {lang === "pt" ? "EN" : "PT"}
            </button>
            <Switch on={motion} onClick={toggleMotion} label={t.toggles.motion} />
          </div>
          <button type="button" className="label pt-2 lg:hidden" onClick={() => setOpen(true)} aria-expanded={open}>
            {t.nav.menu}
          </button>
        </nav>
      </header>

      {/* Pílula flutuante depois do hero. */}
      <AnimatePresence>
        {(pinned || open) && (
          <m.button
            type="button"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-panel"
            className="label fixed right-5 top-5 z-50 flex items-center gap-4 rounded-full bg-paper px-7 py-4 shadow-[0_6px_24px_rgba(0,0,0,0.08)] md:right-14 md:top-7"
          >
            {open ? t.nav.close : t.nav.menu}
            <span className="flex w-6 flex-col gap-[5px]" aria-hidden="true">
              <span className={`h-px bg-ink transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`} />
              <span className={`h-px bg-ink transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
            </span>
          </m.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <m.div
            id="menu-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-paper px-5 pb-10 pt-28 md:px-14"
          >
            <ul className="space-y-2">
              {items.map((i, idx) => (
                <m.li
                  key={i.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + idx * 0.06 }}
                >
                  <a href={i.href} onClick={() => setOpen(false)} className="group flex items-start gap-4">
                    <span className="label pt-3 opacity-50">{i.n}</span>
                    <span className="display text-[17vw] transition-opacity group-hover:opacity-50 md:text-[9vw]">{i.label}</span>
                  </a>
                </m.li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-ink/20 pt-6">
              <Switch on={motion} onClick={toggleMotion} label={t.toggles.motion} />
              <Switch on={theme === "dark"} onClick={toggleTheme} label={t.toggles.dark} />
              <button type="button" onClick={toggleLang} className="label">
                {t.toggles.lang}
              </button>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
