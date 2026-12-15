import React from "react";
import { sonarClick } from "../engine/sonido";
import { DegradadoTramado } from "./DegradadoTramado";

interface VentanaW95Props {
  titulo: string;
  ancho: number;
  alto?: number;
  coloresTitulo?: [string, string];
  onCerrar?: () => void;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

export const VentanaW95: React.FC<VentanaW95Props> = ({
  titulo,
  ancho,
  alto,
  coloresTitulo = ["#000080", "#1084d0"],
  onCerrar,
  children,
  className,
  style,
}) => {
  return (
    <div
      className={`w95-ventana ${className ?? ""}`}
      style={{
        width: `${ancho}px`,
        height: alto ? `${alto}px` : undefined,
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        className="w95-barra-titulo"
        style={{ position: "relative", overflow: "hidden", flexShrink: 0 }}
      >
        <DegradadoTramado
          colores={coloresTitulo}
          direccion="horizontal"
          ancho={Math.max(40, ancho - 8)}
          alto={22}
          escalaPixel={2}
          style={{ position: "absolute", inset: 0, zIndex: 0 }}
        />
        <span
          style={{
            position: "relative",
            zIndex: 1,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            paddingRight: "8px",
          }}
        >
          {titulo}
        </span>

        {onCerrar && (
          <button
            type="button"
            className="w95-boton"
            aria-label="Cerrar ventana"
            style={{
              position: "relative",
              zIndex: 1,
              padding: "0 5px",
              lineHeight: "14px",
              fontSize: "10px",
            }}
            onClick={() => {
              sonarClick();
              onCerrar();
            }}
          >
            ✕
          </button>
        )}
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
};
