import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface ItemLista {
  id: string;
  etiqueta: string;
  secundario?: React.ReactNode;
  desactivado?: boolean;
  estadoVisual?: EstadoVisual;
}

export interface ListaProps {
  items: ItemLista[];
  seleccionadoId?: string;
  onSeleccionar?: (id: string) => void;
  className?: string;
}

export const Lista: React.FC<ListaProps> = ({
  items,
  seleccionadoId,
  onSeleccionar,
  className = "",
}) => {
  return (
    <ul className={`ds-lista ${className}`.trim()} role="listbox">
      {items.map((item) => {
        const esActivo =
          item.id === seleccionadoId || item.estadoVisual === "activo";
        const claseEstado =
          item.estadoVisual && item.estadoVisual !== "normal"
            ? `ds-estado-${item.estadoVisual}`
            : "";
        const desactivado =
          item.desactivado || item.estadoVisual === "desactivado";

        return (
          <li key={item.id} role="option" aria-selected={esActivo}>
            <button
              type="button"
              disabled={desactivado}
              className={`ds-lista-item ${esActivo ? "ds-lista-item--activo" : ""} ${claseEstado}`.trim()}
              onClick={() => onSeleccionar?.(item.id)}
            >
              <span>{item.etiqueta}</span>
              {item.secundario && <span>{item.secundario}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
};
