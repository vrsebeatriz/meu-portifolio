"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { dict, type Dict, type Lang } from "@/content/content";

type Theme = "light" | "dark";

type Prefs = {
  lang: Lang;
  t: Dict;
  theme: Theme;
  motion: boolean;
  toggleLang: () => void;
  toggleTheme: () => void;
  toggleMotion: () => void;
};

const PrefsContext = createContext<Prefs | null>(null);

// Roda antes da pintura (injetado no <head>) para não piscar o tema errado.
// O padrão é o claro (papel); o escuro só entra se a pessoa escolher.
export const themeBootScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.classList.add('dark');var l=localStorage.getItem('lang');if(l==='en')document.documentElement.lang='en';}catch(e){}})();`;

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("pt");
  const [theme, setTheme] = useState<Theme>("light");
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const storedLang = localStorage.getItem("lang");
    if (storedLang === "en" || storedLang === "pt") setLang(storedLang);
    else if (!navigator.language.toLowerCase().startsWith("pt")) setLang("en");

    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");

    const storedMotion = localStorage.getItem("motion");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMotion(storedMotion ? storedMotion === "on" : !reduced);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("no-motion", !motion);
  }, [motion]);

  const toggleLang = useCallback(() => {
    setLang((l) => {
      const next = l === "pt" ? "en" : "pt";
      localStorage.setItem("lang", next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((th) => {
      const next = th === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const toggleMotion = useCallback(() => {
    setMotion((m) => {
      localStorage.setItem("motion", m ? "off" : "on");
      return !m;
    });
  }, []);

  return (
    <PrefsContext.Provider
      value={{ lang, t: dict[lang], theme, motion, toggleLang, toggleTheme, toggleMotion }}
    >
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs precisa estar dentro de <PreferencesProvider>");
  return ctx;
}
