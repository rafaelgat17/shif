import React, { useState } from "react";
import type { ColoresHexClub } from "../types/juego";

interface EscudoClubProps {
  clubKey: string;
  slug: string;
  coloresHex?: ColoresHexClub;
  tamano?: number;
  mostrarRutaPlaceholder?: boolean;
}

export const EscudoClub: React.FC<EscudoClubProps> = ({
  clubKey,
  slug,
  coloresHex,
  tamano = 76,
  mostrarRutaPlaceholder = true,
}) => {
  const [slugFallido, setSlugFallido] = useState<string | null>(null);
  const falloImagen = slugFallido === slug;

  const rutaPng = `/img/escudos/${slug}.png`;
  const principal = coloresHex?.camiseta_principal ?? "#005a24";
  const secundario = coloresHex?.camiseta_secundario ?? "#d8a848";

  if (!falloImagen) {
    return (
      <div
        className="w95-panel-hundido"
        style={{
          width: `${tamano}px`,
          height: `${tamano}px`,
          padding: "3px",
          backgroundColor: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <img
          src={rutaPng}
          alt={`Escudo de ${clubKey}`}
          draggable={false}
          onError={() => setSlugFallido(slug)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            imageRendering: "pixelated",
          }}
        />
      </div>
    );
  }

  return (
    <div
      className="w95-panel-hundido"
      title={`Archivo esperado: public/img/escudos/${slug}.png`}
      style={{
        width: `${tamano}px`,
        height: `${tamano}px`,
        padding: "4px",
        backgroundColor: "#dcdcdc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "3px",
        flexShrink: 0,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: `${Math.max(24, Math.round(tamano * 0.42))}px`,
          height: `${Math.max(26, Math.round(tamano * 0.46))}px`,
          borderRadius: "2px 2px 12px 12px",
          border: "2px solid #000000",
          background: `linear-gradient(135deg, ${principal} 50%, ${secundario} 50%)`,
          boxShadow: "inset 1px 1px 0 rgba(255,255,255,0.45)",
          flexShrink: 0,
        }}
      />
      {mostrarRutaPlaceholder && (
        <span
          style={{
            fontSize: tamano >= 70 ? "8px" : "7px",
            lineHeight: "1.1",
            color: "#1a1a1a",
            fontWeight: "bold",
            wordBreak: "break-word",
          }}
        >
          ESCUDOS/{slug}.png
        </span>
      )}
    </div>
  );
};
