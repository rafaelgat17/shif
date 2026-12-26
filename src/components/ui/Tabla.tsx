import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface ColumnaTabla<T> {
  clave: string;
  titulo: string;
  alineacion?: "left" | "center" | "right";
  renderizar: (fila: T) => React.ReactNode;
}

export interface TablaProps<T extends { id: string }> {
  columnas: ColumnaTabla<T>[];
  filas: T[];
  filaActivaId?: string;
  obtenerEstadoFila?: (fila: T) => EstadoVisual | undefined;
  onClickFila?: (fila: T) => void;
  className?: string;
}

export function Tabla<T extends { id: string }>({
  columnas,
  filas,
  filaActivaId,
  obtenerEstadoFila,
  onClickFila,
  className = "",
}: TablaProps<T>): React.ReactElement {
  return (
    <div className={`ds-tabla-contenedor ${className}`.trim()}>
      <table className="ds-tabla">
        <thead>
          <tr>
            {columnas.map((col) => (
              <th
                key={col.clave}
                style={{ textAlign: col.alineacion ?? "left" }}
              >
                {col.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => {
            const estado = obtenerEstadoFila?.(fila);
            const esActiva = fila.id === filaActivaId || estado === "activo";
            const esDesactivada = estado === "desactivado";
            const claseEstado =
              estado && estado !== "normal" ? `ds-estado-${estado}` : "";

            return (
              <tr
                key={fila.id}
                className={`${esActiva ? "ds-tabla-fila--activa" : ""} ${esDesactivada ? "ds-tabla-fila--desactivada" : ""} ${claseEstado}`.trim()}
                style={{
                  cursor: onClickFila && !esDesactivada ? "pointer" : "default",
                }}
                onClick={() => {
                  if (!esDesactivada && onClickFila) {
                    onClickFila(fila);
                  }
                }}
              >
                {columnas.map((col) => (
                  <td
                    key={col.clave}
                    style={{ textAlign: col.alineacion ?? "left" }}
                  >
                    {col.renderizar(fila)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
