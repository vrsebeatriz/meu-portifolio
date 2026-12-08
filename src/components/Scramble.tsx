"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefs } from "./Preferences";

const GLYPHS = "!<>-_/[]{}=+*^?#$@%&01";
const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
// Hover: quanto tempo cada letra fica embaralhada e de quanto em quanto troca.
const HOVER_MIN_MS = 450;
const HOVER_EXTRA_MS = 450;
const HOVER_SWAP_MS = 130;

type Props = {
  text: string;
  /** Embaralha ao aparecer (carregamento ou troca de texto). */
  intro?: boolean;
  delay?: number;
  duration?: number;
};

/**
 * Texto que se "decifra": ao aparecer, cada letra embaralha e se resolve da
 * esquerda para a direita; com o mouse por cima, as letras perto do cursor
 * viram caracteres por um instante. A letra final fica sempre no lugar
 * (invisível enquanto embaralha), então a largura e a quebra de linha nunca
 * mudam. Leitores de tela recebem o texto final desde o início.
 */
export default function Scramble({ text, intro = true, delay = 0, duration = 700 }: Props) {
  const { motion } = usePrefs();
  const chars = Array.from(text);
  // Para cada letra: o caractere sorteado, "" (oculta) ou null (resolvida).
  // Com entrada, o texto já nasce oculto (mantendo o espaço): assim ele não
  // aparece pronto antes de o JavaScript começar a embaralhar.
  const [noise, setNoise] = useState<(string | null)[]>(() => chars.map((ch) => (intro && ch !== " " ? "" : null)));
  const boxRef = useRef<HTMLSpanElement>(null);
  // O laço lê o texto atual daqui: se o texto muda no meio, não usa o antigo.
  const textRef = useRef(text);
  textRef.current = text;
  const state = useRef({ ends: [] as number[], t0: 0, hot: new Map<number, number>(), raf: 0, glyph: new Map<number, { ch: string; next: number }>() });

  // Um único laço anima a entrada e o hover; para sozinho quando tudo resolve.
  const run = useCallback(() => {
    const s = state.current;
    if (s.raf) return;
    const tick = (now: number) => {
      s.raf = 0;
      const list = Array.from(textRef.current);
      const t = now - s.t0;
      let active = false;
      const next = list.map((ch, i) => {
        if (ch === " ") return null;
        const entering = t < (s.ends[i] ?? -Infinity);
        const hovered = (s.hot.get(i) ?? 0) > now;
        if (!entering && !hovered) {
          s.glyph.delete(i);
          return null;
        }
        active = true;
        if (entering) return randomGlyph();
        // No hover o caractere troca mais devagar, para o efeito ficar calmo.
        const g = s.glyph.get(i);
        if (g && g.next > now) return g.ch;
        const fresh = randomGlyph();
        s.glyph.set(i, { ch: fresh, next: now + HOVER_SWAP_MS });
        return fresh;
      });
      s.hot.forEach((until, i) => until <= now && s.hot.delete(i));
      setNoise(next);
      if (active) s.raf = requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, []);

  // Entrada.
  useEffect(() => {
    const s = state.current;
    const list = Array.from(text);
    // Texto novo: o embaralhamento do cursor era das letras antigas.
    s.hot.clear();
    s.glyph.clear();
    if (!motion || !intro) {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.ends = [];
      setNoise(list.map(() => null));
      return;
    }
    s.ends = list.map((_, i) => (i / Math.max(1, list.length - 1)) * duration * 0.75 + Math.random() * duration * 0.25);
    s.t0 = performance.now() + delay;
    run();
  }, [text, motion, intro, delay, duration, run]);

  // Hover: as letras a menos de ~1 letra do cursor embaralham por um instante.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || !motion) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const fs = parseFloat(getComputedStyle(box).fontSize) || 16;
      const now = performance.now();
      const s = state.current;
      const list = Array.from(textRef.current);
      Array.from(box.children).forEach((child, i) => {
        if (list[i] === " ") return;
        const r = child.getBoundingClientRect();
        const dx = Math.abs(r.left + r.width / 2 - e.clientX);
        const dy = Math.abs(r.top + r.height / 2 - e.clientY);
        if (dx < fs * 0.7 && dy < fs * 0.55) s.hot.set(i, Math.max(s.hot.get(i) ?? 0, now + HOVER_MIN_MS + Math.random() * HOVER_EXTRA_MS));
      });
      run();
    };
    box.addEventListener("pointermove", onMove);
    return () => box.removeEventListener("pointermove", onMove);
  }, [motion, run]);

  useEffect(() => {
    const s = state.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={boxRef} aria-hidden="true">
        {chars.map((ch, i) => {
          const n = noise[i];
          if (n === null || n === undefined) return <span key={i}>{ch}</span>;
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
