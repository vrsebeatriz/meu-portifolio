"use client";

import { useEffect, useRef } from "react";
import { AsciiField as Field, cssColor } from "@/lib/ascii";
import { usePrefs } from "./Preferences";

// Um símbolo por projeto, em traços de 24×24 (estilo ícone).
const SYMBOLS: Record<string, string[]> = {
  // Robô: loja de eletrônica e robótica.
  robonorte: ["M12 8V4H8", "M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z", "M2 14h2", "M20 14h2", "M15 13v2", "M9 13v2"],
  // Escudo: segurança.
  cypherguard: [
    "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
    "M9 12l2 2 4-4",
  ],
  // Moldura com imagem: portfólio e galeria.
  jarlyne: ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M9 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4z", "M21 15l-3.1-3.1a2 2 0 0 0-2.8 0L6 21"],
  // Checklist: tarefas e hábitos.
  taskflow: ["M3 17l2 2 4-4", "M3 7l2 2 4-4", "M13 6h8", "M13 12h8", "M13 18h8"],
};

/** Desenha o símbolo e mede quanto de cada célula ficou coberto (0..1). */
function rasterize(slug: string, cols: number, rows: number, cellAspect: number) {
  const sub = 6; // amostras por célula na horizontal
  const w = cols * sub;
  const h = Math.round(rows * sub * cellAspect);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const s = (Math.min(w, h) * 0.88) / 24;
  ctx.translate(w / 2 - 12 * s, h / 2 - 12 * s);
  ctx.scale(s, s);
  ctx.lineWidth = 2.7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#fff";
  for (const d of SYMBOLS[slug] ?? SYMBOLS.taskflow) ctx.stroke(new Path2D(d));
  const px = ctx.getImageData(0, 0, w, h).data;
  const out = new Float32Array(cols * rows);
  const ch = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      let sum = 0;
      let n = 0;
      for (let y = Math.floor(r * ch); y < Math.floor((r + 1) * ch); y++) {
        for (let x = col * sub; x < (col + 1) * sub; x++) {
          sum += px[(y * w + x) * 4 + 3];
          n++;
        }
      }
      out[r * cols + col] = n ? sum / (n * 255) : 0;
    }
  }
  return out;
}

/**
 * O símbolo do projeto desenhado em caracteres. Uma faixa de luz passa por
 * ele sem parar; na troca, as células embaralham do símbolo antigo para o novo;
 * o cursor revela o stack do projeto.
 */
export default function ProjectSymbol({ slug, stack, label }: { slug: string; stack: string[]; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme, motion } = usePrefs();
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const api = useRef<{ show: (slug: string, stack: string[]) => void; recolor: () => void } | null>(null);
  const initial = useRef({ slug, stack });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const field = Field.create(canvas, [9, 15]);
    if (!field) {
      canvas.style.display = "none";
      return;
    }
    field.ink = cssColor("--ink");
    field.alpha = 0.95;

    let cur = initial.current.slug;
    let prev = cur;
    let curMask = new Float32Array(1);
    let prevMask = new Float32Array(1);
    let rand = new Float32Array(1);
    let swapStart = -Infinity;
    let bytes = new Uint8Array(1);
    let raf = 0;
    let visible = false;
    let last: { x: number; y: number } | null = null;

    const rebuild = () => {
      const { cols, rows } = field.heat;
      curMask = rasterize(cur, cols, rows, field.cellAspect);
      prevMask = rasterize(prev, cols, rows, field.cellAspect);
      rand = Float32Array.from({ length: cols * rows }, () => Math.random());
      bytes = new Uint8Array(cols * rows);
    };
    rebuild();
    field.setText([initial.current.stack.join(" · ") + " · "]);

    const frame = (now: number) => {
      const { cols, rows } = field.heat;
      const t = now / 1000;
      const p = motionRef.current ? Math.min(1, (now - swapStart) / 900) : 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c;
          // Cada célula troca num momento; perto da sua vez, embaralha.
          const edge = p - rand[k];
          let v = edge > 0 ? curMask[k] : prevMask[k];
          if (Math.abs(edge) < 0.12 && (curMask[k] > 0.05 || prevMask[k] > 0.05)) v = 0.2 + Math.random() * 0.8;
          if (v > 0.04) {
            // Faixa de luz na diagonal, como um reflexo passando.
            const band = motionRef.current ? Math.sin((c * 0.6 - r * 1.0) * 0.18 - t * 2.2) : 0;
            v = Math.min(1, v * (0.55 + 0.45 * Math.max(0, band) ** 3 + 0.25));
          }
          bytes[k] = v > 0.04 ? Math.max(5, Math.round(v * 255)) : 0;
        }
      }
      field.setShape(bytes);
      field.heat.update(0.93);
      field.render();
    };

    const loop = (now: number) => {
      raf = 0;
      if (!visible || !motionRef.current) return;
      frame(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && motionRef.current) raf = requestAnimationFrame(loop);
    };
    frame(performance.now());

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !motionRef.current) return;
      const pt = field.toCell(e.clientX, e.clientY);
      const from = last ?? pt;
      const steps = Math.max(1, Math.ceil(Math.hypot(pt.x - from.x, pt.y - from.y)));
      for (let s = 1; s <= steps; s++) {
        field.heat.add(from.x + ((pt.x - from.x) * s) / steps, from.y + ((pt.y - from.y) * s) / steps, 3, 0.4);
      }
      last = pt;
    };
    const onLeave = () => {
      last = null;
    };

    const ro = new ResizeObserver(() => {
      if (field.resize()) rebuild();
      frame(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    api.current = {
      show: (next, stack) => {
        if (next === cur) return;
        prev = cur;
        cur = next;
        rebuild();
        field.setText([stack.join(" · ") + " · "]);
        swapStart = performance.now();
        frame(performance.now());
        start();
      },
      recolor: () => {
        field.ink = cssColor("--ink");
        frame(performance.now());
        start();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      api.current = null;
    };
  }, []);

  useEffect(() => {
    api.current?.show(slug, stack);
  }, [slug, stack]);

  useEffect(() => {
    api.current?.recolor();
  }, [theme, motion]);

  return <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />;
}
