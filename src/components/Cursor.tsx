"use client";

import { useEffect, useRef } from "react";
import { usePrefs } from "./Preferences";

const INTERACTIVE = "a, button, [role='button'], label, summary, select";
const PAD = 8; // folga entre o texto e os colchetes, em px
// Botões em pílula já se destacam sozinhos (preenchem no hover) e ficam lado
// a lado: neles os colchetes cobririam o vizinho, então só fica o marcador.
const NO_FRAME = ".pill, [data-cursor='plain']";

/**
 * Cursor no estilo terminal: um bloco do tamanho de uma célula de texto que
 * inverte as cores por baixo e pisca quando o mouse para. Sobre links e
 * botões, o bloco some e dois colchetes "[ ]" envolvem o elemento, com a
 * largura e a altura dele. Só em mouse/trackpad; no toque nada muda.
 */
export default function Cursor() {
  const blockRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { motion } = usePrefs();
  const motionRef = useRef(motion);
  motionRef.current = motion;

  useEffect(() => {
    const el = blockRef.current;
    const frame = frameRef.current;
    if (!el || !frame || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let raf = 0;
    let idle = 0;
    let target: Element | null = null;

    const loop = () => {
      // Segue o mouse com um pequeno atraso (instantâneo sem animações).
      const k = motionRef.current ? 0.38 : 1;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };

    // Coloca os colchetes em volta do elemento (acompanha rolagem e tamanho).
    const wrap = () => {
      if (!target) return;
      const r = target.getBoundingClientRect();
      const h = Math.min(Math.max(r.height, 16), 72);
      frame.style.transform = `translate3d(${r.left - PAD}px, ${r.top + r.height / 2}px, 0)`;
      frame.style.width = `${r.width + PAD * 2}px`;
      frame.style.fontSize = `${Math.round(h * 1.15)}px`;
    };

    const setTarget = (next: Element | null) => {
      if (next === target) return;
      // "Do nada" também quando o alvo anterior não tinha colchetes.
      const fromNothing = !target || target.matches(NO_FRAME);
      target = next;
      const framed = !!next && !next.matches(NO_FRAME);
      el.dataset.mode = next ? "link" : "block";
      frame.dataset.active = framed ? "true" : "false";
      if (fromNothing && framed) {
        // Primeiro link: aparece já no lugar, sem deslizar de onde estava.
        frame.style.transition = "opacity 0.15s";
        wrap();
        void frame.offsetWidth;
        frame.style.transition = "";
      } else {
        wrap();
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      x = e.clientX;
      y = e.clientY;
      el.dataset.visible = "true";
      el.dataset.idle = "false";
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (el.dataset.idle = "true"), 900);
      setTarget((e.target as Element | null)?.closest?.(INTERACTIVE) ?? null);
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onDown = () => {
      el.dataset.down = "true";
      frame.dataset.down = "true";
    };
    const onUp = () => {
      el.dataset.down = "false";
      frame.dataset.down = "false";
    };
    const onLeave = () => {
      el.dataset.visible = "false";
      setTarget(null);
    };
    // O que está sob o mouse muda sem ele se mexer (rolagem, menu abrindo,
    // elemento removido): pergunta de novo ao documento.
    const recheck = () => {
      if (el.dataset.visible !== "true") return;
      const under = document.elementFromPoint(x, y);
      setTarget(under?.closest(INTERACTIVE) ?? null);
      wrap();
    };
    const onScroll = () => recheck();
    // Depois do clique, confere de novo (logo e após animações como a do menu).
    let afterClick: number[] = [];
    const onClick = () => {
      afterClick.forEach((id) => window.clearTimeout(id));
      afterClick = [80, 450].map((ms) => window.setTimeout(recheck, ms));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onClick);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick);
      afterClick.forEach((id) => window.clearTimeout(id));
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div ref={blockRef} className="cursor" data-mode="block" data-visible="false" aria-hidden="true">
        <span className="cursor-block" />
      </div>
      <div ref={frameRef} className="cursor-frame" data-active="false" aria-hidden="true">
        <span className="cursor-bracket cursor-bracket-l">[</span>
        <span className="cursor-bracket cursor-bracket-r">]</span>
      </div>
    </>
  );
}
