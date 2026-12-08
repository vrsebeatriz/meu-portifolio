"use client";

import { useEffect, useRef } from "react";
import { usePrefs } from "./Preferences";

const INTERACTIVE = "a, button, [role='button'], label, summary, select";

/**
 * Cursor no estilo terminal: um bloco do tamanho de uma célula de texto que
 * inverte as cores por baixo e pisca quando o mouse para. Sobre links e
 * botões, vira colchetes "[ ]". Só em mouse/trackpad; no toque nada muda.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const { motion } = usePrefs();
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf = 0;
    let idle = 0;

    const place = () => {
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    };
    const loop = () => {
      // Segue o mouse com um pequeno atraso (instantâneo sem animações).
      const k = motionRef.current ? 0.38 : 1;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      place();
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x = e.clientX;
      y = e.clientY;
      el.dataset.visible = "true";
      el.dataset.idle = "false";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (el.dataset.idle = "true"), 900);
      const target = e.target as Element | null;
      el.dataset.mode = target?.closest?.(INTERACTIVE) ? "link" : "block";
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onDown = () => (el.dataset.down = "true");
    const onUp = () => (el.dataset.down = "false");
    const onLeave = () => (el.dataset.visible = "false");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className="cursor" data-mode="block" data-visible="false" aria-hidden="true">
      <span className="cursor-block" />
      <span className="cursor-bracket cursor-bracket-l">[</span>
      <span className="cursor-bracket cursor-bracket-r">]</span>
    </div>
  );
}
