"use client";

import { useEffect, useRef } from "react";
import { AsciiField as Field, Torus, cssColor } from "@/lib/ascii";
import { usePrefs } from "./Preferences";

export const ASCII_PULSE_EVENT = "ascii:pulse";

// O que o cursor "lê" por baixo do campo.
const CODE = [
  "const ana = new Engineer({ city: 'Mossoro', stack: ['react', 'next', 'python'] });",
  "await supabase.from('orders').select('*').eq('status', 'paid'); // RLS on",
  "for (const vuln of semgrep.scan(repo)) llm.verify(vuln).then(report);",
  "git commit -m 'feat: ship it' && git push origin main",
  "SELECT title FROM projects WHERE shipped = true ORDER BY year DESC;",
  "export default function Portfolio() { return <Work projects={projects} />; }",
  "if (curious && coffee > 0) { learn(); build(); repeat(); }",
  "def audit(path): return [cve for cve in osv.query(deps(path)) if cve.fixed]",
];

type Props = {
  cell?: [number, number];
  alpha?: number;
  /** "torus" = o donut.c girando; "noise" = formas de ruído. */
  shape?: "torus" | "noise";
  /** Posição do toro (fração da área) e tamanho (fração da altura). */
  center?: [number, number];
  size?: number;
  /** Tela estreita: fração da altura onde o título termina; o toro começa logo abaixo. */
  below?: number;
};

/**
 * Campo de caracteres que cobre o elemento pai (que precisa ser `relative`).
 * O cursor revela o código escondido; o clique solta uma onda.
 */
export default function AsciiField({ cell = [10, 17], alpha = 0.42, shape = "noise", center = [0.5, 0.5], size = 0.4, below }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<Field | null>(null);
  const { theme, motion } = usePrefs();
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const belowRef = useRef(below);
  belowRef.current = below;
  const startRef = useRef<() => void>(() => {});
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    const field = Field.create(canvas, cell);
    if (!field) {
      canvas.style.display = "none";
      return;
    }
    fieldRef.current = field;
    field.ink = cssColor("--ink");
    field.alpha = alpha;
    field.setText(CODE);

    // Estado do toro: ângulos, velocidade (o clique dá um giro) e luz (segue o cursor).
    const torus = shape === "torus" ? new Torus() : null;
    let A = 0.6;
    let B = 0.3;
    let spin = 0;
    const light: [number, number, number] = [0, 1, 1];
    const lightGoal: [number, number, number] = [0, 1, 1];
    let lastT = performance.now();

    let torusCenter: [number, number] = center;
    const drawTorus = () => {
      if (!torus) return;
      const { cols, rows } = field.heat;
      // Em telas estreitas (retrato), centraliza e limita o tamanho pela largura.
      const narrow = cols * 1.0 < rows * field.cellAspect * 1.1;
      // Em tela estreita (celular) o título fica no alto: o toro ocupa o vão
      // entre ele e o rodapé.
      const fit = (0.46 * cols) / (rows * field.cellAspect);
      let r = Math.min(size, narrow ? fit * 0.86 : fit);
      let c: [number, number] = center;
      if (narrow) {
        c = [0.5, 0.62];
        const b = belowRef.current;
        if (b !== undefined) {
          // Cabe entre o fim do título e o rodapé (~88% da altura), colado no título.
          r = Math.min(r, (0.88 - b) / 2.1);
          c = [0.5, b + 0.01 + r * 1.05];
        }
      }
      torusCenter = c;
      field.setShape(torus.render(cols, rows, field.cellAspect, A, B, light, c, r));
    };

    let raf = 0;
    let visible = false;
    let last: { x: number; y: number } | null = null;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      if (torus) {
        A += dt * (0.55 + spin);
        B += dt * (0.3 + spin * 0.5);
        spin *= Math.pow(0.12, dt);
        for (let i = 0; i < 3; i++) light[i] += (lightGoal[i] - light[i]) * Math.min(1, dt * 4);
        drawTorus();
      }
      field.heat.update(0.9);
      field.render();
    };
    const loop = () => {
      raf = 0;
      if (!visible || !motionRef.current) return;
      frame();
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      lastT = performance.now();
      if (!raf && visible && motionRef.current) raf = requestAnimationFrame(loop);
    };
    const drawStatic = () => {
      drawTorus();
      field.render();
    };
    startRef.current = start;
    drawRef.current = drawStatic;
    drawStatic();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !motionRef.current) return;
      const p = field.toCell(e.clientX, e.clientY);
      // Preenche o caminho entre dois eventos para o rastro não falhar.
      const from = last ?? p;
      const steps = Math.max(1, Math.ceil(Math.hypot(p.x - from.x, p.y - from.y)));
      for (let s = 1; s <= steps; s++) {
        field.heat.add(from.x + ((p.x - from.x) * s) / steps, from.y + ((p.y - from.y) * s) / steps, 2, 0.4);
      }
      last = p;
      // A luz vem de onde o cursor está, em relação ao centro do toro.
      const { cols, rows } = field.heat;
      lightGoal[0] = ((p.x - cols * torusCenter[0]) / cols) * 3;
      lightGoal[1] = ((rows * torusCenter[1] - p.y) / rows) * 3;
      lightGoal[2] = 1;
    };
    const onLeave = () => {
      last = null;
      lightGoal[0] = 0;
      lightGoal[1] = 1;
      lightGoal[2] = 1;
    };
    const burst = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button") || !motionRef.current) return;
      const p = field.toCell(e.clientX, e.clientY);
      field.heat.ripple(p.x, p.y);
      spin += 5;
    };
    // No toque, o dedo que encosta para rolar a página não pode girar o toro:
    // só conta um toque curto, sem arrastar (ao rolar, o navegador cancela
    // o gesto e o pointerup nem chega).
    let touch: { x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        touch = { x: e.clientX, y: e.clientY, t: performance.now() };
        return;
      }
      burst(e);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || !touch) return;
      const tap = Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 10 && performance.now() - touch.t < 350;
      touch = null;
      if (tap) burst(e);
    };
    const onCancel = () => {
      touch = null;
    };
    const onPulse = () => {
      if (!visible || !motionRef.current) return;
      field.heat.ripple(field.heat.cols * (0.3 + Math.random() * 0.4), field.heat.rows * (0.3 + Math.random() * 0.4));
      spin += 5;
    };

    const ro = new ResizeObserver(() => {
      field.resize();
      if (!motionRef.current) drawStatic();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(host);

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onCancel);
    window.addEventListener(ASCII_PULSE_EVENT, onPulse);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onCancel);
      window.removeEventListener(ASCII_PULSE_EVENT, onPulse);
      fieldRef.current = null;
    };
    // As props são fixas por instância.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tema: relê a cor da tinta das variáveis CSS (o .dark já foi aplicado no <html>).
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    field.ink = cssColor("--ink");
    drawRef.current();
  }, [theme]);

  useEffect(() => {
    if (motion) startRef.current();
    else drawRef.current();
  }, [motion]);

  useEffect(() => {
    drawRef.current();
  }, [below]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
