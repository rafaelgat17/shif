import React, { useEffect, useRef } from "react";

interface FondoMosaicoSevillaProps {
  tamanoTile?: number;
  filas?: number;
  duracionSegundos?: number;
  tileClaroSrc?: string;
  tileOscuroSrc?: string;
  opacidadMosaico?: number;
  desenfoquePx?: number;
  intensidadDithering?: number;
  escalaPixelDithering?: number;
  pausado?: boolean;
  cursorNormalizado?: { x: number; y: number };
}

// Matriz Bayer 4x4 precalculada para patrón rápido de 8x8 píxeles (con escala 2x)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

interface MotaAtmosfera {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tamano: number;
  alfa: number;
  esOro: boolean;
}

export const FondoMosaicoSevilla: React.FC<FondoMosaicoSevillaProps> = ({
  tamanoTile = 100,
  filas = 6,
  duracionSegundos = 26,
  tileClaroSrc = "/img/ui/tile_sevilla_claro.png",
  tileOscuroSrc = "/img/ui/tile_sevilla_oscuro.png",
  opacidadMosaico = 0.58,
  desenfoquePx = 1.2,
  intensidadDithering = 0.28,
  escalaPixelDithering = 2,
  pausado = false,
  cursorNormalizado,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });

  useEffect(() => {
    if (cursorNormalizado) {
      cursorRef.current = cursorNormalizado;
    }
  }, [cursorNormalizado]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelado = false;
    let rafId: number | null = null;
    let patronParA: CanvasPattern | null = null;
    let patronParB: CanvasPattern | null = null;
    let patronDither: CanvasPattern | null = null;
    let fondoBase: HTMLCanvasElement | null = null;

    // 1. Pre-renderizar el fondo verde degradado tramado una sola vez
    const crearFondoBase = () => {
      const off = document.createElement("canvas");
      off.width = 800;
      off.height = 600;
      const octx = off.getContext("2d");
      if (!octx) return null;

      const grad = octx.createLinearGradient(0, 0, 0, 600);
      grad.addColorStop(0, "#007a33");
      grad.addColorStop(0.5, "#005623");
      grad.addColorStop(1, "#002e12");
      octx.fillStyle = grad;
      octx.fillRect(0, 0, 800, 600);

      // Viñeta suave de estadio nocturno
      const rad = octx.createRadialGradient(400, 210, 60, 400, 300, 520);
      rad.addColorStop(0, "rgba(72, 224, 130, 0.14)");
      rad.addColorStop(0.65, "rgba(0, 0, 0, 0)");
      rad.addColorStop(1, "rgba(0, 12, 5, 0.55)");
      octx.fillStyle = rad;
      octx.fillRect(0, 0, 800, 600);

      return off;
    };

    // 2. Pre-renderizar patrón Bayer 4x4 miniatura
    const crearPatronDither = () => {
      const s = Math.max(1, escalaPixelDithering);
      const pCanvas = document.createElement("canvas");
      pCanvas.width = 4 * s;
      pCanvas.height = 4 * s;
      const pctx = pCanvas.getContext("2d");
      if (!pctx) return null;

      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const val = BAYER_4X4[y][x] / 16;
          if (val < 0.5) {
            pctx.fillStyle = `rgba(0, 32, 12, ${0.42 * (1 - val * 1.4)})`;
            pctx.fillRect(x * s, y * s, s, s);
          }
        }
      }
      return ctx.createPattern(pCanvas, "repeat");
    };

    fondoBase = crearFondoBase();
    patronDither = crearPatronDither();

    // 3. Partículas ambientales (chispas de albero dorado y verde estadio)
    const motas: MotaAtmosfera[] = Array.from({ length: 24 }, (_, idx) => ({
      x: (idx * 73) % 800,
      y: (idx * 137) % 600,
      vx: ((idx % 5) - 2) * 0.14 + 0.08,
      vy: -0.18 - (idx % 4) * 0.08,
      tamano: idx % 3 === 0 ? 3 : 2,
      alfa: 0.25 + (idx % 5) * 0.08,
      esOro: idx % 3 === 0,
    }));

    // 4. Cargar las dos baldosas y hornear el desenfoque UNA sola vez en offscreen
    const imgClaro = new Image();
    const imgOscuro = new Image();
    let cargadas = 0;

    const alCargar = () => {
      cargadas += 1;
      if (cargadas < 2 || cancelado) return;

      const hornearPar = (primero: HTMLImageElement, segundo: HTMLImageElement) => {
        const par = document.createElement("canvas");
        par.width = tamanoTile * 2;
        par.height = tamanoTile;
        const pctx = par.getContext("2d");
        if (!pctx) return null;

        if (desenfoquePx > 0) {
          pctx.filter = `blur(${desenfoquePx}px)`;
        }
        pctx.drawImage(primero, 0, 0, tamanoTile, tamanoTile);
        pctx.drawImage(segundo, tamanoTile, 0, tamanoTile, tamanoTile);
        pctx.filter = "none";
        return ctx.createPattern(par, "repeat");
      };

      patronParA = hornearPar(imgClaro, imgOscuro);
      patronParB = hornearPar(imgOscuro, imgClaro);
    };

    imgClaro.onload = alCargar;
    imgOscuro.onload = alCargar;
    imgClaro.src = tileClaroSrc;
    imgOscuro.src = tileOscuroSrc;

    const anchoCiclo = tamanoTile * 2;
    const velocidadPxMs = anchoCiclo / (duracionSegundos * 1000);
    let ultimoTiempo = performance.now();
    let tiempoAcumulado = 0;

    const dibujarFrame = (ahora: number) => {
      if (cancelado) return;

      const dt = Math.min(64, Math.max(0, ahora - ultimoTiempo));
      ultimoTiempo = ahora;
      if (!pausado) {
        tiempoAcumulado += dt;
      }

      // Fondo degradado pre-renderizado
      if (fondoBase) {
        ctx.drawImage(fondoBase, 0, 0);
      } else {
        ctx.fillStyle = "#005a24";
        ctx.fillRect(0, 0, 800, 600);
      }

      // Parallax sutil del ratón sobre el mosaico
      const parallaxX = (cursorRef.current.x - 0.5) * 14;
      const parallaxY = (cursorRef.current.y - 0.5) * 8;

      // Mosaico en filas alternas con solo 6 fillRects
      if (patronParA && patronParB) {
        ctx.save();
        ctx.globalAlpha = opacidadMosaico;
        const desplazamiento = (tiempoAcumulado * velocidadPxMs) % anchoCiclo;

        for (let r = 0; r < filas; r++) {
          const vaDerecha = r % 2 === 0;
          const patron = vaDerecha ? patronParA : patronParB;
          const offsetX =
            (vaDerecha ? desplazamiento - anchoCiclo : -desplazamiento) +
            parallaxX * (vaDerecha ? 1 : 0.7);
          const y0 = r * tamanoTile + parallaxY * 0.4;

          ctx.save();
          ctx.translate(offsetX, y0);
          ctx.fillStyle = patron;
          ctx.fillRect(-offsetX, -4, 800 + Math.abs(parallaxX) + 8, tamanoTile + 8);
          ctx.restore();
        }
        ctx.restore();
      }

      // Haces de focos de estadio retro cruzando suavemente
      const tSeg = tiempoAcumulado * 0.001;
      const foco1X = 210 + Math.sin(tSeg * 0.45) * 120;
      const foco2X = 590 + Math.cos(tSeg * 0.38) * 120;

      ctx.save();
      const gradFoco1 = ctx.createLinearGradient(foco1X, 0, foco1X + 160, 600);
      gradFoco1.addColorStop(0, "rgba(180, 255, 210, 0.08)");
      gradFoco1.addColorStop(0.6, "rgba(180, 255, 210, 0.02)");
      gradFoco1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradFoco1;
      ctx.beginPath();
      ctx.moveTo(foco1X - 40, 0);
      ctx.lineTo(foco1X + 90, 0);
      ctx.lineTo(foco1X + 270, 600);
      ctx.lineTo(foco1X - 110, 600);
      ctx.closePath();
      ctx.fill();

      const gradFoco2 = ctx.createLinearGradient(foco2X, 0, foco2X - 140, 600);
      gradFoco2.addColorStop(0, "rgba(216, 168, 72, 0.06)");
      gradFoco2.addColorStop(0.6, "rgba(216, 168, 72, 0.015)");
      gradFoco2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradFoco2;
      ctx.beginPath();
      ctx.moveTo(foco2X - 80, 0);
      ctx.lineTo(foco2X + 50, 0);
      ctx.lineTo(foco2X + 100, 600);
      ctx.lineTo(foco2X - 250, 600);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Partículas pixeladas de albero y césped flotando
      for (let i = 0; i < motas.length; i++) {
        const m = motas[i];
        if (!pausado) {
          m.x += m.vx * (dt / 16);
          m.y += m.vy * (dt / 16);
          if (m.y < -6) m.y = 604;
          if (m.x < -6) m.x = 804;
          if (m.x > 806) m.x = -4;
        }
        ctx.fillStyle = m.esOro
          ? `rgba(244, 208, 110, ${m.alfa})`
          : `rgba(145, 255, 190, ${m.alfa})`;
        ctx.fillRect(Math.round(m.x), Math.round(m.y), m.tamano, m.tamano);
      }

      // Tramado Bayer ordenado sobre toda la escena
      if (intensidadDithering > 0 && patronDither) {
        ctx.save();
        ctx.globalAlpha = intensidadDithering;
        ctx.fillStyle = patronDither;
        ctx.fillRect(0, 0, 800, 600);
        ctx.restore();
      }

      if (!pausado) {
        rafId = window.requestAnimationFrame(dibujarFrame);
      }
    };

    rafId = window.requestAnimationFrame(dibujarFrame);

    return () => {
      cancelado = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    tamanoTile,
    filas,
    duracionSegundos,
    tileClaroSrc,
    tileOscuroSrc,
    opacidadMosaico,
    desenfoquePx,
    intensidadDithering,
    escalaPixelDithering,
    pausado,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "800px",
        height: "600px",
        zIndex: 1,
        pointerEvents: "none",
        display: "block",
      }}
    />
  );
};
