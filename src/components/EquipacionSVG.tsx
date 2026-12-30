import React, { useId } from "react";
import { generarDisenoEquipacion } from "../engine/disenosEquipacion";
import type { ColoresHexV2 } from "../engine/clubesV2";

export interface EquipacionSVGProps {
  coloresHex: ColoresHexV2;
  nombreClub?: string;
  identificadorClub?: string;
  equipador?: string;
  ancho?: number;
  alto?: number;
}

/**
 * Dibuja la equipación completa (camiseta, pantalón y medias) en SVG
 * a partir de los cuatro colores hexadecimales del esquema v2 (Adenda 3.2).
 */
export const EquipacionSVG: React.FC<EquipacionSVGProps> = ({
  coloresHex,
  nombreClub,
  identificadorClub,
  equipador,
  ancho = 128,
  alto = 148,
}) => {
  const idReact = useId();
  const idClipCamiseta = `camiseta-${idReact.replace(/:/g, "")}`;
  const diseno = generarDisenoEquipacion(
    identificadorClub ?? nombreClub ?? "club",
  );
  const {
    camiseta_principal: principal,
    camiseta_secundario: secundario,
    pantalon,
    medias,
  } = coloresHex;

  const titulo = nombreClub
    ? `Equipación de ${nombreClub}`
    : "Equipación del club";
  const celdasRayas = diseno.numeroRayas;
  const anchoRayaVertical = Math.min(10, (52 / celdasRayas) * 0.62);
  const altoRayaHorizontal = Math.min(9, (56 / celdasRayas) * 0.58);

  return (
    <div
      className="bbdd-equipacion-caja"
      title={titulo}
      aria-label={titulo}
      role="img"
    >
      <svg
        width={ancho}
        height={alto}
        viewBox="0 0 120 140"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Sombra suave de base */}
        <ellipse cx="60" cy="134" rx="28" ry="4" fill="rgba(10,36,62,0.18)" />

        <defs>
          <clipPath id={idClipCamiseta}>
            <path d="M34 16 L46 12 Q60 22 74 12 L86 16 L86 72 Q60 76 34 72 Z" />
          </clipPath>
        </defs>

        {/* Camiseta: manga izquierda */}
        <path
          d="M34 18 L12 32 L22 50 L36 42 Z"
          fill={diseno.detalleMangas === "secundarias" ? secundario : principal}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Camiseta: manga derecha */}
        <path
          d="M86 18 L108 32 L98 50 L84 42 Z"
          fill={diseno.detalleMangas === "secundarias" ? secundario : principal}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {diseno.detalleMangas === "hombros" && (
          <>
            <path d="M34 20 L20 29 L24 35 L38 27 Z" fill={secundario} />
            <path d="M86 20 L100 29 L96 35 L82 27 Z" fill={secundario} />
          </>
        )}

        {diseno.detalleMangas === "puños" && (
          <>
            <path
              d="M16 38 L23 48"
              stroke={secundario}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M104 38 L97 48"
              stroke={secundario}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Base y patrón simétrico de la camiseta */}
        <path
          d="M34 16 L46 12 Q60 22 74 12 L86 16 L86 72 Q60 76 34 72 Z"
          fill={principal}
        />

        <g clipPath={`url(#${idClipCamiseta})`} fill={secundario}>
          {diseno.patron === "franja-central" && (
            <rect x="51" y="10" width="18" height="66" />
          )}
          {(diseno.patron === "rayas-verticales" ||
            diseno.patron === "rayas-finas") &&
            Array.from({ length: celdasRayas }, (_, indice) => {
              const anchoCelda = 52 / celdasRayas;
              const ancho =
                diseno.patron === "rayas-finas"
                  ? 2.5
                  : anchoRayaVertical;
              const x =
                34 + indice * anchoCelda + (anchoCelda - ancho) / 2;
              return (
                <rect
                  key={`vertical-${indice}`}
                  x={x}
                  y="10"
                  width={ancho}
                  height="66"
                />
              );
            })}
          {diseno.patron === "rayas-horizontales" &&
            Array.from({ length: celdasRayas }, (_, indice) => {
              const altoCelda = 56 / celdasRayas;
              const y =
                16 + indice * altoCelda + (altoCelda - altoRayaHorizontal) / 2;
              return (
                <rect
                  key={`horizontal-${indice}`}
                  x="30"
                  y={y}
                  width="60"
                  height={altoRayaHorizontal}
                />
              );
            })}
          {diseno.patron === "paneles-laterales" && (
            <>
              <rect x="34" y="10" width="10" height="66" />
              <rect x="76" y="10" width="10" height="66" />
            </>
          )}
        </g>

        <path
          d="M34 16 L46 12 Q60 22 74 12 L86 16 L86 72 Q60 76 34 72 Z"
          fill="none"
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Detalle de cuello */}
        <path
          d="M46 12 Q60 24 74 12"
          fill="none"
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M48 13 Q60 21 72 13"
          fill="none"
          stroke="#eef5fb"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Reflejo cristal sutil sobre la camiseta */}
        <path
          d="M37 20 L83 20 L80 34 Q60 39 40 34 Z"
          fill="#ffffff"
          opacity="0.16"
        />

        {/* Pantalón */}
        <path
          d="M36 77 L84 77 L88 106 L64 106 L60 91 L56 106 L32 106 Z"
          fill={pantalon}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Cinturilla del pantalón */}
        <rect
          x="36"
          y="77"
          width="48"
          height="5"
          fill="#000000"
          opacity="0.18"
        />

        {/* Media izquierda */}
        <path
          d="M40 110 L54 110 L53 130 L41 130 Z"
          fill={medias}
          stroke="#132a3e"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="40" y="110" width="14" height="4" fill="#ffffff" opacity="0.24" />

        {/* Media derecha */}
        <path
          d="M66 110 L80 110 L79 130 L67 130 Z"
          fill={medias}
          stroke="#132a3e"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="66" y="110" width="14" height="4" fill="#ffffff" opacity="0.24" />
      </svg>

      {equipador && (
        <div className="bbdd-equipacion-marca">
          Equipador: <strong>{equipador}</strong>
        </div>
      )}
    </div>
  );
};
