import React, { useMemo } from "react";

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

type RGBA = [number, number, number, number];

// Caché en memoria de los patrones tramados ya generados (evita recalcular en re-renders)
const cacheTramados = new Map<string, string>();

function parsearColor(color: string): RGBA {
  const c = color.trim().toLowerCase();
  if (c === "transparent") {
    return [0, 0, 0, 0];
  }

  if (c.startsWith("#")) {
    const limpio = c.slice(1);
    if (limpio.length === 3) {
      const r = parseInt(limpio[0] + limpio[0], 16);
      const g = parseInt(limpio[1] + limpio[1], 16);
      const b = parseInt(limpio[2] + limpio[2], 16);
      return [r, g, b, 255];
    }
    if (limpio.length === 6 || limpio.length === 8) {
      const r = parseInt(limpio.slice(0, 2), 16);
      const g = parseInt(limpio.slice(2, 4), 16);
      const b = parseInt(limpio.slice(4, 6), 16);
      const a = limpio.length === 8 ? parseInt(limpio.slice(6, 8), 16) : 255;
      return [r, g, b, a];
    }
  }

  const matchRgba = c.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/
  );
  if (matchRgba) {
    const r = Math.min(255, Number(matchRgba[1]));
    const g = Math.min(255, Number(matchRgba[2]));
    const b = Math.min(255, Number(matchRgba[3]));
    const a =
      matchRgba[4] !== undefined
        ? Math.round(Math.max(0, Math.min(1, Number(matchRgba[4]))) * 255)
        : 255;
    return [r, g, b, a];
  }

  return [0, 0, 0, 255];
}

function generarDataUrlTramado(
  claveColores: string,
  colores: string[],
  direccion: "horizontal" | "vertical",
  ancho: number,
  alto: number,
  escalaPixel: number
): string {
  const clave = `${claveColores}|${direccion}|${ancho}x${alto}|${escalaPixel}`;
  const existente = cacheTramados.get(clave);
  if (existente) return existente;

  if (typeof document === "undefined" || colores.length < 2) {
    return "";
  }

  const w = Math.max(1, Math.floor(ancho / escalaPixel));
  const h = Math.max(1, Math.floor(alto / escalaPixel));

  // Optimización: a lo largo del eje ortogonal el patrón Bayer 4x4 se repite cada 4 píxeles,
  // pero el tamaño resultante ya es pequeño (ancho/escalaPixel) y se cachea una sola vez.
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const imgData = ctx.createImageData(w, h);
  const data = imgData.data;
  const paleta = colores.map(parsearColor);
  const tramos = paleta.length - 1;

  for (let y = 0; y < h; y++) {
    const filaBayer = MATRIZ_BAYER_4X4[y & 3];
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

      const umbral = (filaBayer[x & 3] + 0.5) / 16;
      const elegido =
        fraccion > umbral ? paleta[indiceBase + 1] : paleta[indiceBase];

      const idx = (y * w + x) * 4;
      data[idx] = elegido[0];
      data[idx + 1] = elegido[1];
      data[idx + 2] = elegido[2];
      data[idx + 3] = elegido[3];
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const dataUrl = canvas.toDataURL("image/png");
  cacheTramados.set(clave, dataUrl);
  return dataUrl;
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
  const claveColores = colores.join("|");

  const dataUrl = useMemo(
    () =>
      generarDataUrlTramado(
        claveColores,
        colores,
        direccion,
        ancho,
        alto,
        escalaPixel
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [claveColores, direccion, ancho, alto, escalaPixel]
  );

  if (!dataUrl) return null;

  return (
    <img
      src={dataUrl}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={className}
      style={{
        width: `${ancho}px`,
        height: `${alto}px`,
        display: "block",
        imageRendering: "pixelated",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};
