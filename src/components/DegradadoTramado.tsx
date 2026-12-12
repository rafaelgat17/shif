import React, { useEffect, useRef } from "react";

interface DegradadoTramadoProps {
  colores: string[];
  direccion?: "horizontal" | "vertical";
  ancho: number;
  alto: number;
  escalaPixel?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Matriz Bayer 4x4 clásica para dithering ordenado
const MATRIZ_BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function hexARgb(hex: string): [number, number, number] {
  const limpio = hex.replace("#", "");
  const num = parseInt(limpio, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export const DegradadoTramado: React.FC<DegradadoTramadoProps> = ({
  colores,
  direccion = "horizontal",
  ancho,
  alto,
  escalaPixel = 2,
  className,
  style,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || colores.length < 2) return;

    const w = Math.max(1, Math.floor(ancho / escalaPixel));
    const h = Math.max(1, Math.floor(alto / escalaPixel));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    const paleta = colores.map(hexARgb);
    const tramos = paleta.length - 1;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const progreso =
          direccion === "horizontal"
            ? w > 1
              ? x / (w - 1)
              : 0
            : h > 1
              ? y / (h - 1)
              : 0;

        const posExacta = progreso * tramos;
        const indiceBase = Math.min(Math.floor(posExacta), tramos - 1);
        const fraccion = posExacta - indiceBase;

        // Umbral Bayer normalizado entre 0 y 1
        const umbral = (MATRIZ_BAYER_4X4[y % 4][x % 4] + 0.5) / 16;
        const colorElegido =
          fraccion > umbral ? paleta[indiceBase + 1] : paleta[indiceBase];

        const idx = (y * w + x) * 4;
        data[idx] = colorElegido[0];
        data[idx + 1] = colorElegido[1];
        data[idx + 2] = colorElegido[2];
        data[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }, [colores, direccion, ancho, alto, escalaPixel]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width: `${ancho}px`,
        height: `${alto}px`,
        display: "block",
        imageRendering: "pixelated",
        ...style,
      }}
    />
  );
};