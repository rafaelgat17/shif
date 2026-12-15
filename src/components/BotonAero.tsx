import React from "react";
import { sonarClick, sonarHover } from "../engine/sonido";

interface BotonAeroProps {
  etiqueta: string;
  onClick: () => void;
  variante?: "principal" | "salir";
  subetiqueta?: string;
  icono?: string;
  activo?: boolean;
  onMouseEnter?: () => void;
}

export const BotonAero: React.FC<BotonAeroProps> = ({
  etiqueta,
  onClick,
  variante = "principal",
  subetiqueta,
  icono,
  activo = false,
  onMouseEnter,
}) => {
  const claseVariante = variante === "salir" ? "boton-aero--salir" : "";
  const claseActivo = activo ? "boton-aero--activo" : "";

  return (
    <button
      type="button"
      className={`boton-aero ${claseVariante} ${claseActivo}`}
      onMouseEnter={() => {
        sonarHover();
        if (onMouseEnter) onMouseEnter();
      }}
      onClick={() => {
        sonarClick();
        onClick();
      }}
    >
      <span className="boton-aero-texto">
        {icono && (
          <span className="boton-aero-icono" aria-hidden="true">
            {icono}
          </span>
        )}
        <span>{etiqueta}</span>
        {subetiqueta && (
          <span
            style={{
              fontSize: "10px",
              opacity: 0.72,
              fontWeight: "normal",
            }}
          >
            {subetiqueta}
          </span>
        )}
      </span>

      <span className="boton-aero-orbe" aria-hidden="true" />
    </button>
  );
};
