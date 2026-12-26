import React from "react";
import type { EstadoVisual } from "./BotonCristal";

export interface BotonSecundarioProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  estadoVisual?: EstadoVisual;
}

export const BotonSecundario: React.FC<BotonSecundarioProps> = ({
  estadoVisual = "normal",
  className = "",
  disabled,
  type = "button",
  children,
  ...rest
}) => {
  const claseEstado =
    estadoVisual !== "normal" ? `ds-estado-${estadoVisual}` : "";
  const estaDesactivado = disabled || estadoVisual === "desactivado";

  return (
    <button
      type={type}
      disabled={estaDesactivado}
      className={`ds-btn-secundario ${claseEstado} ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
    </button>
  );
};
