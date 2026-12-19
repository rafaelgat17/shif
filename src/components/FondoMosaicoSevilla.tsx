import React, { useEffect, useMemo, useState } from "react";
import { DegradadoTramado } from "./DegradadoTramado";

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

const cachePatronesMosaico = new Map<string, string>();

function hornearPatronTablero2x2(
  imgClaro: HTMLImageElement,
  imgOscuro: HTMLImageElement,
  tamanoTile: number,
  desenfoquePx: number
): string {
  const ciclo = tamanoTile * 2;

  // Lienzo con margen extra (4x4 baldosas) para recortar el centro 2x2 sin bordes difuminados
  const lienzoConMargen = document.createElement("canvas");
  lienzoConMargen.width = tamanoTile * 4;
  lienzoConMargen.height = tamanoTile * 4;
  const ctxMargen = lienzoConMargen.getContext("2d");
  if (!ctxMargen) return "";

  if (desenfoquePx > 0) {
    ctxMargen.filter = `blur(${desenfoquePx}px)`;
  }

  for (let fila = 0; fila < 4; fila++) {
    for (let col = 0; col < 4; col++) {
      const esClaro = (fila + col) % 2 === 0;
      const img = esClaro ? imgClaro : imgOscuro;
      ctxMargen.drawImage(
        img,
        col * tamanoTile,
        fila * tamanoTile,
        tamanoTile,
        tamanoTile
      );
    }
  }
  ctxMargen.filter = "none";

  const salida = document.createElement("canvas");
  salida.width = ciclo;
  salida.height = ciclo;
  const ctxSalida = salida.getContext("2d");
  if (!ctxSalida) return "";

  ctxSalida.drawImage(
    lienzoConMargen,
    tamanoTile,
    tamanoTile,
    ciclo,
    ciclo,
    0,
    0,
    ciclo,
    ciclo
  );

  return salida.toDataURL("image/png");
}

export const FondoMosaicoSevilla: React.FC<FondoMosaicoSevillaProps> = ({
  tamanoTile = 100,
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
  const clavePatron = `${tileClaroSrc}|${tileOscuroSrc}|${tamanoTile}|${desenfoquePx}`;
  const [patronGenerado, setPatronGenerado] = useState<{
    clave: string;
    url: string;
  } | null>(null);

  const patronUrl =
    cachePatronesMosaico.get(clavePatron) ??
    (patronGenerado?.clave === clavePatron ? patronGenerado.url : "");

  useEffect(() => {
    if (cachePatronesMosaico.has(clavePatron)) {
      return;
    }

    let cancelado = false;
    const imgClaro = new Image();
    const imgOscuro = new Image();
    let cargadas = 0;

    const alCargar = () => {
      cargadas += 1;
      if (cargadas < 2 || cancelado) return;
      const url = hornearPatronTablero2x2(
        imgClaro,
        imgOscuro,
        tamanoTile,
        desenfoquePx
      );
      if (url) {
        cachePatronesMosaico.set(clavePatron, url);
        if (!cancelado) {
          setPatronGenerado({ clave: clavePatron, url });
        }
      }
    };

    imgClaro.onload = alCargar;
    imgOscuro.onload = alCargar;
    imgClaro.src = tileClaroSrc;
    imgOscuro.src = tileOscuroSrc;

    return () => {
      cancelado = true;
    };
  }, [clavePatron, tamanoTile, desenfoquePx, tileClaroSrc, tileOscuroSrc]);

  const cicloPx = tamanoTile * 2;
  // Velocidad diagonal suave y constante en bucle
  const duracionCicloSeg = Math.max(8, Math.round(duracionSegundos * 0.62));

  const desplazamientoParallax = useMemo(() => {
    const cx = cursorNormalizado?.x ?? 0.5;
    const cy = cursorNormalizado?.y ?? 0.5;
    return {
      x: (cx - 0.5) * -12,
      y: (cy - 0.5) * -8,
    };
  }, [cursorNormalizado?.x, cursorNormalizado?.y]);

  const keyframesCss = useMemo(
    () => `
      @keyframes shifMosaicoDiagonalPerspectiva {
        0% {
          transform: translate3d(0px, 0px, 0px);
        }
        100% {
          transform: translate3d(-${cicloPx}px, ${cicloPx}px, 0px);
        }
      }
    `,
    [cicloPx]
  );

  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "800px",
        height: "600px",
        overflow: "hidden",
        zIndex: 1,
        pointerEvents: "none",
        backgroundColor: "#003d18",
      }}
    >
      <style>{keyframesCss}</style>

      {/* Fondo base verde andaluz con degradado diagonal tramado */}
      <DegradadoTramado
        colores={["#00240f", "#005623", "#007a33"]}
        direccion="vertical"
        ancho={800}
        alto={600}
        escalaPixel={2}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          opacity: 0.9,
        }}
      />

      {/* Escenario CSS 3D: la esquina inferior izquierda se acerca y el fondo se aleja hacia la esquina superior derecha */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          perspective: "520px",
          perspectiveOrigin: "78% 20%",
          overflow: "hidden",
          opacity: opacidadMosaico,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: "3000px",
            height: "3000px",
            transformStyle: "preserve-3d",
            transform: `translate3d(calc(-50% + ${desplazamientoParallax.x}px), calc(-50% + ${desplazamientoParallax.y}px), 0px) rotateX(22deg) rotateY(20deg) scale(1.16)`,
            transformOrigin: "center center",
            willChange: "transform",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: `-${cicloPx}px`,
              left: 0,
              width: `calc(100% + ${cicloPx}px)`,
              height: `calc(100% + ${cicloPx}px)`,
              backgroundImage: patronUrl ? `url("${patronUrl}")` : "none",
              backgroundRepeat: "repeat",
              backgroundSize: `${cicloPx}px ${cicloPx}px`,
              animation: `shifMosaicoDiagonalPerspectiva ${duracionCicloSeg}s linear 0s infinite`,
              animationPlayState: pausado ? "paused" : "running",
              willChange: "transform",
            }}
          />
        </div>
      </div>

      {/* Profundidad atmosférica: más nítido y luminoso abajo-izquierda, más profundo arriba-derecha */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 2,
          background:
            "linear-gradient(215deg, rgba(0, 26, 11, 0.56) 0%, rgba(0, 44, 18, 0.24) 48%, rgba(25, 145, 72, 0.06) 100%)",
        }}
      />

      {/* Viñeta suave para mantener máxima legibilidad del logo y los botones del menú */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 3,
          background:
            "radial-gradient(ellipse at 50% 48%, rgba(0, 0, 0, 0) 38%, rgba(0, 14, 6, 0.42) 100%)",
        }}
      />

      {/* Capa sutil de tramado Bayer sobre el fondo */}
      {intensidadDithering > 0 && (
        <DegradadoTramado
          colores={["#001f0c", "transparent", "#001f0c"]}
          direccion="horizontal"
          ancho={800}
          alto={600}
          escalaPixel={escalaPixelDithering}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 4,
            opacity: intensidadDithering,
            mixBlendMode: "multiply",
          }}
        />
      )}
    </div>
  );
};
