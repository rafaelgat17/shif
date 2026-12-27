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

    const ancho = canvas.width;
    const alto = canvas.height;
    const cols = Math.ceil(ancho / tamanoBloque);
    const rows = Math.ceil(alto / tamanoBloque);
    const celdas: {
      col: number;
      row: number;
      inicio: number;
      duracion: number;
      semilla: number;
    }[] = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = (col + 0.5) / cols - 0.5;
        const y = (row + 0.5) / rows - 0.5;
        const distanciaCentro = Math.sqrt(x * x + y * y) / Math.SQRT1_2;
        const ondaDiagonal = ((col / cols + row / rows) / 2) * 0.08;
        celdas.push({
          col,
          row,
          inicio: Math.min(
            0.62,
            distanciaCentro * 0.42 + ondaDiagonal + Math.random() * 0.12
          ),
          duracion: 0.24 + Math.random() * 0.12,
          semilla: Math.random(),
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

      const progresoGlobal = Math.max(
        0,
        (ahora - inicioDisolucion) / duracionDisolucionMs
      );

      if (progresoGlobal >= 1) {
        ctx.clearRect(0, 0, ancho, alto);
        completado = true;
        onTerminar();
        return;
      }

      ctx.clearRect(0, 0, ancho, alto);

      for (let i = 0; i < celdas.length; i++) {
        const celda = celdas[i];
        const t = (progresoGlobal - celda.inicio) / celda.duracion;
        const x = celda.col * tamanoBloque;
        const y = celda.row * tamanoBloque;
        const anchoCelda = Math.min(tamanoBloque, ancho - x);
        const altoCelda = Math.min(tamanoBloque, alto - y);

        if (t < 0) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(x, y, anchoCelda, altoCelda);
          continue;
        }

        if (t < 0.62) {
          const apertura = 1 - t / 0.62;
          const anchoBloque = Math.max(2, anchoCelda * apertura);
          const altoBloque = Math.max(2, altoCelda * apertura);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(
            x + (anchoCelda - anchoBloque) / 2,
            y + (altoCelda - altoBloque) / 2,
            anchoBloque,
            altoBloque
          );
        }

        if (t > 0.08 && t < 0.82) {
          const intensidad = 1 - Math.abs(t - 0.42) / 0.4;
          const tamanoChispa = Math.max(2, Math.round(tamanoBloque * 0.24));
          const desplazamiento = Math.round(
            (celda.semilla - 0.5) * tamanoBloque * 0.7
          );
          ctx.globalAlpha = Math.max(0, intensidad) * 0.9;
          ctx.fillStyle = celda.semilla > 0.5 ? "#00eaff" : "#ff3cbe";
          ctx.fillRect(
            x + Math.max(0, (anchoCelda - tamanoChispa) / 2 + desplazamiento),
            y + Math.max(0, (altoCelda - tamanoChispa) / 2),
            tamanoChispa,
            tamanoChispa
          );
          ctx.globalAlpha = 1;
        }
      }

      const lineaBarrido = progresoGlobal * alto;
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = "#00eaff";
      ctx.fillRect(0, lineaBarrido - 2, ancho, 3);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, lineaBarrido - 1, ancho, 1);
      ctx.globalAlpha = 1;

      ctx.globalAlpha = 0.12;
      ctx.fillStyle = "#001060";
      for (let y = 2; y < alto; y += 4) {
        ctx.fillRect(0, y, ancho, 1);
      }
      ctx.globalAlpha = 1;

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