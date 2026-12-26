import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface DeslizadorProps {
  etiqueta?: string;
  valor: number;
  min?: number;
  max?: number;
  paso?: number;
  sufijo?: string;
  desactivado?: boolean;
  estadoVisual?: EstadoVisual;
  onChange: (valor: number) => void;
  className?: string;
}

export const Deslizador: React.FC<DeslizadorProps> = ({
  etiqueta,
  valor,
  min = 0,
  max = 100,
  paso = 1,
  sufijo = "",
  desactivado = false,
  estadoVisual = "normal",
  onChange,
  className = "",
}) => {
  const claseEstado =
    estadoVisual !== "normal" ? `ds-estado-${estadoVisual}` : "";
  const estaDesactivado = desactivado || estadoVisual === "desactivado";

  return (
    <label className={`ds-deslizador ${claseEstado} ${className}`.trim()}>
      {etiqueta !== undefined && (
        <span className="ds-deslizador-cabecera">
          <span>{etiqueta}</span>
          <span>
            {valor}
            {sufijo}
          </span>
        </span>
      )}
      <input
        type="range"
        className="ds-deslizador-input"
        min={min}
        max={max}
        step={paso}
        value={valor}
        disabled={estaDesactivado}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
};
