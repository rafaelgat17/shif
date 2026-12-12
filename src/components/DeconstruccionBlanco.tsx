import React, { useEffect, useRef } from "react";

interface DeconstruccionBlancoProps {
  activa: boolean;
  onTerminar: () => void;
  tamanoBloque?: number;
  pausaCenitMs?: number;
  duracionDisolucionMs?: number;
}

export const DeconstruccionBlanco: React.FC<DeconstruccionBlancoProps> = ({
  activa,
  onTerminar,
  tamanoBloque = 20,
  pausaCenitMs = 220,
  duracionDisolucionMs = 340,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!activa) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cols = Math.ceil(800 / tamanoBloque);
    const rows = Math.ceil(600 / tamanoBloque);

    // Cada celda tiene un instante de inicio (0..1) dentro de la ventana de disolución
    const celdas: {
      col: number;
      row: number;
      inicio: number;
      duracion: number;
      pasoExtra: number;
    }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Mezcla de aleatoriedad y ligero barrido para que se sienta vivo y retro
        const aleatorio = Math.random();
        const barrido = (c / cols) * 0.22 + (r / rows) * 0.12;
        const inicio = Math.max(0, Math.min(0.75, aleatorio * 0.72 + barrido * 0.25));
        const duracion = 0.14 + Math.random() * 0.14;
        celdas.push({
          col: c,
          row: r,
          inicio,
          duracion,
          pasoExtra: Math.random() > 0.5 ? 1 : 0,
        });
      }
    }

    // Relleno inicial blanco sólido al 100%
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 800, 600);

    let rafId: number | null = null;
    let completado = false;
    const inicioPausa = performance.now();
    const inicioDisolucion = inicioPausa + pausaCenitMs;

    const dibujarFrame = (ahora: number) => {
      if (completado) return;

      if (ahora < inicioDisolucion) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 800, 600);
        rafId = window.requestAnimationFrame(dibujarFrame);
        return;
      }

      const progresoGlobal = (ahora - inicioDisolucion) / duracionDisolucionMs;

      if (progresoGlobal >= 1) {
        ctx.clearRect(0, 0, 800, 600);
        completado = true;
        onTerminar();
        return;
      }

      ctx.clearRect(0, 0, 800, 600);
      ctx.fillStyle = "#ffffff";

      for (let i = 0; i < celdas.length; i++) {
        const celda = celdas[i];
        const t = (progresoGlobal - celda.inicio) / celda.duracion;

        if (t >= 1) {
          // Celda ya deconstruida / eliminada
          continue;
        }

        const x0 = celda.col * tamanoBloque;
        const y0 = celda.row * tamanoBloque;

        if (t <= 0) {
          ctx.fillRect(x0, y0, tamanoBloque, tamanoBloque);
        } else {
          // Deconstrucción escalonada en píxeles (fragmentación rápida del bloque)
          const restante = 1 - t;
          const altoActual = Math.max(2, Math.round(tamanoBloque * restante));
          const anchoActual = Math.max(2, Math.round(tamanoBloque * (0.55 + 0.45 * restante)));
          const offsetX = Math.floor((tamanoBloque - anchoActual) / 2);
          const offsetY = celda.pasoExtra === 0 ? 0 : tamanoBloque - altoActual;

          ctx.fillRect(x0 + offsetX, y0 + offsetY, anchoActual, altoActual);
        }
      }

      rafId = window.requestAnimationFrame(dibujarFrame);
    };

    rafId = window.requestAnimationFrame(dibujarFrame);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [activa, tamanoBloque, pausaCenitMs, duracionDisolucionMs, onTerminar]);

  if (!activa) return null;

  return (
    <canvas
      ref={canvasRef}
      className="deconstruccion-pixeles"
      aria-hidden="true"
    />
  );
};