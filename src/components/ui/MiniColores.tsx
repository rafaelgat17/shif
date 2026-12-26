import React from "react";

export interface MiniColoresProps {
  principal: string;
  secundario: string;
  tamano?: number;
  className?: string;
}

export const MiniColores: React.FC<MiniColoresProps> = ({
  principal,
  secundario,
  tamano = 14,
  className = "",
}) => {
  return (
    <span
      className={`ds-mini-colores ${className}`.trim()}
      aria-label="Colores de la camiseta"
    >
      <span
        className="ds-mini-colores-cuadro"
        style={{
          width: tamano,
          height: tamano,
          backgroundColor: principal,
        }}
      />
      <span
        className="ds-mini-colores-cuadro"
        style={{
          width: tamano,
          height: tamano,
          backgroundColor: secundario,
        }}
      />
    </span>
  );
};
