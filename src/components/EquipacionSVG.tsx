import React from "react";
import type { ColoresHexV2 } from "../engine/clubesV2";

export interface EquipacionSVGProps {
  coloresHex: ColoresHexV2;
  nombreClub?: string;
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
  equipador,
  ancho = 128,
  alto = 148,
}) => {
  const {
    camiseta_principal: principal,
    camiseta_secundario: secundario,
    pantalon,
    medias,
  } = coloresHex;

  const titulo = nombreClub
    ? `Equipación de ${nombreClub}`
    : "Equipación del club";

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

        {/* Camiseta: manga izquierda */}
        <path
          d="M34 18 L12 32 L22 50 L36 42 Z"
          fill={secundario}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Camiseta: manga derecha */}
        <path
          d="M86 18 L108 32 L98 50 L84 42 Z"
          fill={secundario}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Camiseta: cuerpo principal */}
        <path
          d="M34 16 L46 12 Q60 22 74 12 L86 16 L86 72 Q60 76 34 72 Z"
          fill={principal}
          stroke="#132a3e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Franja central vertical secundaria */}
        <path
          d="M50 18 Q60 24 70 18 L70 73 Q60 75 50 73 Z"
          fill={secundario}
          opacity="0.92"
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

        {/* Puños de mangas */}
        <line
          x1="14"
          y1="34"
          x2="23"
          y2="48"
          stroke="#132a3e"
          strokeWidth="1.4"
          opacity="0.5"
        />
        <line
          x1="106"
          y1="34"
          x2="97"
          y2="48"
          stroke="#132a3e"
          strokeWidth="1.4"
          opacity="0.5"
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
