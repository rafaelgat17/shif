import React from "react";

export type VariantePanel = "base" | "destacado" | "azul" | "hundido";

export interface PanelProps {
  titulo?: string;
  extraCabecera?: React.ReactNode;
  variante?: VariantePanel;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({
  titulo,
  extraCabecera,
  variante = "base",
  className = "",
  style,
  children,
}) => {
  const claseVariante = variante !== "base" ? `ds-panel--${variante}` : "";

  return (
    <div
      className={`ds-panel ${claseVariante} ${className}`.trim()}
      style={style}
    >
      {(titulo || extraCabecera) && (
        <div className="ds-panel-cabecera">
          <span>{titulo}</span>
          {extraCabecera && <div>{extraCabecera}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
