import React from "react";
import { DegradadoTramado } from "./DegradadoTramado";

interface ImagenRetroProps {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  escalaPixel?: number;
  intensidadTrama?: number; // 0 a 1 (ej: 0.18 para sutil, 0.45 para marcado)
  colorTrama?: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ImagenRetro: React.FC<ImagenRetroProps> = ({
  src,
  alt,
  ancho,
  alto,
  escalaPixel = 2,
  intensidadTrama = 0.22,
  colorTrama = "#000000",
  className,
  style,
}) => {
  return (
    <div
      className={`imagen-superpuesta-retro ${className ?? ""}`}
      style={{
        width: `${ancho}px`,
        height: `${alto}px`,
        ...style,
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: `${ancho}px`,
          height: `${alto}px`,
          objectFit: "contain",
        }}
      />

      {intensidadTrama > 0 && (
        <DegradadoTramado
          colores={[colorTrama, "transparent"]}
          direccion="horizontal"
          ancho={ancho}
          alto={alto}
          escalaPixel={escalaPixel}
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: intensidadTrama,
            mixBlendMode: "multiply",
          }}
        />
      )}
    </div>
  );
};