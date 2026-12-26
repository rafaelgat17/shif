import React from "react";

export type ColorProgreso = "verde" | "azul" | "coral" | "amarillo";

export interface BarraProgresoProps {
  valor: number;
  maximo?: number;
  etiqueta?: string;
  mostrarPorcentaje?: boolean;
  color?: ColorProgreso;
  desactivado?: boolean;
  className?: string;
}

export const BarraProgreso: React.FC<BarraProgresoProps> = ({
  valor,
  maximo = 100,
  etiqueta,
  mostrarPorcentaje = true,
  color = "verde",
  desactivado = false,
  className = "",
}) => {
  const porcentaje = Math.max(0, Math.min(100, Math.round((valor / maximo) * 100)));
  const claseColor = color !== "verde" ? `ds-progreso-relleno--${color}` : "";

  return (
    <div
      className={`ds-progreso ${desactivado ? "ds-progreso--desactivado" : ""} ${className}`.trim()}
    >
      {(etiqueta || mostrarPorcentaje) && (
        <div className="ds-progreso-cabecera">
          <span>{etiqueta}</span>
          {mostrarPorcentaje && <span>{porcentaje}%</span>}
        </div>
      )}
      <div
        className="ds-progreso-pista"
        role="progressbar"
        aria-valuenow={porcentaje}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`ds-progreso-relleno ${claseColor}`.trim()}
          style={{ width: `${porcentaje}%` }}
        />
      </div>
    </div>
  );
};
