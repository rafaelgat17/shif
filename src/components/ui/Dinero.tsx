import React from "react";
import { formatearDinero } from "../../engine/economia";
import type { MonedaJuego } from "../../types/juego";

export interface DineroProps {
  euros: number;
  moneda: MonedaJuego;
  colorearSigno?: boolean;
  className?: string;
}

export const Dinero: React.FC<DineroProps> = ({
  euros,
  moneda,
  colorearSigno = false,
  className = "",
}) => {
  const claseSigno = colorearSigno
    ? euros > 0
      ? "ds-dinero--positivo"
      : euros < 0
        ? "ds-dinero--negativo"
        : ""
    : "";

  return (
    <span className={`ds-dinero ${claseSigno} ${className}`.trim()}>
      {formatearDinero(euros, moneda)}
    </span>
  );
};
