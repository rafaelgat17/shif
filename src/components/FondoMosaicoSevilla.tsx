import React from "react";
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
}

export const FondoMosaicoSevilla: React.FC<FondoMosaicoSevillaProps> = ({
  tamanoTile = 100,
  filas = 6,
  duracionSegundos = 26,
  tileClaroSrc = "/img/ui/tile_sevilla_claro.png",
  tileOscuroSrc = "/img/ui/tile_sevilla_oscuro.png",
  opacidadMosaico = 0.58,
  desenfoquePx = 1.5,
  intensidadDithering = 0.34,
  escalaPixelDithering = 2,
}) => {
  const anchoCiclo = tamanoTile * 2;
  const ciclosPorFila = Math.ceil((800 + anchoCiclo * 2) / anchoCiclo) + 1;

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
        // Base verde sólida/profunda para que nunca asome negro al hacer translucidez
        backgroundColor: "#005a24",
      }}
    >
      <style>{`
        @keyframes filaDerecha {
          0% {
            transform: translate3d(-${anchoCiclo}px, 0, 0);
          }
          100% {
            transform: translate3d(0px, 0, 0);
          }
        }

        @keyframes filaIzquierda {
          0% {
            transform: translate3d(0px, 0, 0);
          }
          100% {
            transform: translate3d(-${anchoCiclo}px, 0, 0);
          }
        }
      `}</style>

      {/* Capa base con degradado tramado en tonos verdes */}
      <DegradadoTramado
        colores={["#007a33", "#005a24", "#003d18"]}
        direccion="vertical"
        ancho={800}
        alto={600}
        escalaPixel={2}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          opacity: 0.75,
        }}
      />

      {/* Filas animadas translúcidas y ligeramente difuminadas sobre la base verde */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "800px",
          height: "600px",
          opacity: opacidadMosaico,
          filter: desenfoquePx > 0 ? `blur(${desenfoquePx}px)` : "none",
        }}
      >
        {Array.from({ length: filas }).map((_, indiceFila) => {
          const vaDerecha = indiceFila % 2 === 0;
          const nombreAnimacion = vaDerecha
            ? "filaDerecha"
            : "filaIzquierda";

          return (
            <div
              key={indiceFila}
              style={{
                height: `${tamanoTile}px`,
                width: "max-content",
                display: "flex",
                animation: `${nombreAnimacion} ${duracionSegundos}s linear 0s infinite running`,
                willChange: "transform",
              }}
            >
              {Array.from({ length: ciclosPorFila * 2 }).map(
                (__, idxBaldosa) => {
                  const esClaro =
                    (idxBaldosa + (vaDerecha ? 0 : 1)) % 2 === 0;
                  return (
                    <img
                      key={idxBaldosa}
                      src={esClaro ? tileClaroSrc : tileOscuroSrc}
                      alt=""
                      width={tamanoTile}
                      height={tamanoTile}
                      style={{
                        width: `${tamanoTile}px`,
                        height: `${tamanoTile}px`,
                        display: "block",
                        flexShrink: 0,
                      }}
                    />
                  );
                }
              )}
            </div>
          );
        })}
      </div>

      {/* Filtro dithering Bayer 4x4 aplicado directamente sobre la animación */}
      {intensidadDithering > 0 && (
        <DegradadoTramado
          colores={["#002b11", "#19a852"]}
          direccion="horizontal"
          ancho={800}
          alto={600}
          escalaPixel={escalaPixelDithering}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            opacity: intensidadDithering,
            mixBlendMode: "multiply",
          }}
        />
      )}
    </div>
  );
};