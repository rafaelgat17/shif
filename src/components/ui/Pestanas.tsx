import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface OpcionPestana {
  id: string;
  etiqueta: string;
  desactivada?: boolean;
  estadoVisual?: EstadoVisual;
  contenido?: React.ReactNode;
}

export interface PestanasProps {
  opciones: OpcionPestana[];
  activaId: string;
  onCambiar: (id: string) => void;
  className?: string;
}

export const Pestanas: React.FC<PestanasProps> = ({
  opciones,
  activaId,
  onCambiar,
  className = "",
}) => {
  const opcionActiva = opciones.find((op) => op.id === activaId);

  return (
    <div className={`ds-pestanas ${className}`.trim()}>
      <div className="ds-pestanas-barra" role="tablist">
        {opciones.map((op) => {
          const esActiva =
            op.id === activaId || op.estadoVisual === "activo";
          const claseEstado =
            op.estadoVisual && op.estadoVisual !== "normal"
              ? `ds-estado-${op.estadoVisual}`
              : "";
          const desactivada =
            op.desactivada || op.estadoVisual === "desactivado";

          return (
            <button
              key={op.id}
              type="button"
              role="tab"
              aria-selected={esActiva}
              disabled={desactivada}
              className={`ds-pestana ${esActiva ? "ds-pestana--activa" : ""} ${claseEstado}`.trim()}
              onClick={() => onCambiar(op.id)}
            >
              {op.etiqueta}
            </button>
          );
        })}
      </div>
      {opcionActiva?.contenido !== undefined && (
        <div className="ds-pestanas-contenido" role="tabpanel">
          {opcionActiva.contenido}
        </div>
      )}
    </div>
  );
};
