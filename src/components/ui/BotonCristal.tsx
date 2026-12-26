import React from "react";

export type EstadoVisual = "normal" | "hover" | "activo" | "desactivado";
export type VarianteBotonCristal = "azul" | "verde" | "coral";

export interface BotonCristalProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotonCristal;
  estadoVisual?: EstadoVisual;
}

export const BotonCristal: React.FC<BotonCristalProps> = ({
  variante = "azul",
  estadoVisual = "normal",
  className = "",
  disabled,
  type = "button",
  children,
  ...rest
}) => {
  const claseVariante =
    variante !== "azul" ? `ds-btn-cristal--${variante}` : "";
  const claseEstado =
    estadoVisual !== "normal" ? `ds-estado-${estadoVisual}` : "";
  const estaDesactivado = disabled || estadoVisual === "desactivado";

  return (
    <button
      type={type}
      disabled={estaDesactivado}
      className={`ds-btn-cristal ${claseVariante} ${claseEstado} ${className}`.trim()}
      {...rest}
    >
      <span>{children}</span>
    </button>
  );
};
