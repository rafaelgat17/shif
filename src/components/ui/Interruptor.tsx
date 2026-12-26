import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface InterruptorProps {
  activo: boolean;
  etiqueta?: string;
  desactivado?: boolean;
  estadoVisual?: EstadoVisual;
  onChange: (activo: boolean) => void;
  className?: string;
}

export const Interruptor: React.FC<InterruptorProps> = ({
  activo,
  etiqueta,
  desactivado = false,
  estadoVisual = "normal",
  onChange,
  className = "",
}) => {
  const claseEstado =
    estadoVisual !== "normal" ? `ds-estado-${estadoVisual}` : "";
  const estaDesactivado = desactivado || estadoVisual === "desactivado";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      disabled={estaDesactivado}
      className={`ds-interruptor ${claseEstado} ${className}`.trim()}
      onClick={() => onChange(!activo)}
    >
      <span
        className={`ds-interruptor-pista ${activo ? "ds-interruptor-pista--activo" : ""}`.trim()}
        aria-hidden="true"
      >
        <span className="ds-interruptor-pomo" />
      </span>
      {etiqueta && <span>{etiqueta}</span>}
    </button>
  );
};
