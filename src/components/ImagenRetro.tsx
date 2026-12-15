import React from "react";
import { DegradadoTramado } from "./DegradadoTramado";

interface ImagenRetroProps {
  src: string;
  alt: string;
  ancho: number;
  alto: number;
  escalaPixel?: number;
  intensidadTrama?: number;
  colorTrama?: string;
  brilloMetalico?: boolean;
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
  brilloMetalico = false,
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
        draggable={false}
        style={{
          width: `${ancho}px`,
          height: `${alto}px`,
          objectFit: "contain",
        }}
      />

      {brilloMetalico && (
        <div
          aria-hidden="true"
          className="logo-destello-metalico"
          style={{
            WebkitMaskImage: `url(${src})`,
            maskImage: `url(${src})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      )}

      {intensidadTrama > 0 && (
        <DegradadoTramado
          colores={[colorTrama, "transparent", colorTrama]}
          direccion="vertical"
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
