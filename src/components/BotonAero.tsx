import React from "react";
import { sonarClick, sonarHover } from "../engine/sonido";

interface BotonAeroProps {
  etiqueta: string;
  onClick: () => void;
  variante?: "principal" | "salir";
  subetiqueta?: string;
  activo?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export const BotonAero: React.FC<BotonAeroProps> = ({
  etiqueta,
  onClick,
  variante = "principal",
  subetiqueta,
  activo = false,
  onMouseEnter,
  onMouseLeave,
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
      onMouseLeave={onMouseLeave}
      onClick={() => {
        sonarClick();
        onClick();
      }}
    >
      <span className="boton-aero-texto">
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
