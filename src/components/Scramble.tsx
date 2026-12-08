"use client";

import { useEffect, useState } from "react";
import { usePrefs } from "./Preferences";

const GLYPHS = "!<>-_/[]{}=+*^?#$@%&01";

/**
 * Texto que se "decifra": cada letra embaralha e se resolve, da esquerda
 * para a direita. A letra final fica sempre no lugar (invisível enquanto
 * embaralha), então a largura e a quebra de linha nunca mudam.
 * Leitores de tela recebem o texto final desde o início.
 */
export default function Scramble({ text, delay = 0, duration = 700 }: { text: string; delay?: number; duration?: number }) {
  const { motion } = usePrefs();
  const chars = Array.from(text);
  // Para cada letra: o caractere sorteado, ou null quando já resolveu.
  const [noise, setNoise] = useState<(string | null)[]>(() => chars.map(() => null));

  useEffect(() => {
    const list = Array.from(text);
    if (!motion) {
      setNoise(list.map(() => null));
      return;
    }
    // Cada letra resolve num momento um pouco diferente.
    const ends = list.map((_, i) => (i / Math.max(1, list.length - 1)) * duration * 0.75 + Math.random() * duration * 0.25);
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const t = now - t0;
      let done = true;
      const next = list.map((ch, i) => {
        if (ch === " " || t >= ends[i]) return null;
        done = false;
        return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      });
      setNoise(next);
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, motion, delay, duration]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((ch, i) => {
          const n = noise[i];
          if (!n) return <span key={i}>{ch}</span>;
          return (
            <span key={i} className="relative">
              <span className="invisible">{ch}</span>
              <span className="absolute inset-x-0 top-0 text-center">{n}</span>
            </span>
          );
        })}
      </span>
    </>
  );
}
