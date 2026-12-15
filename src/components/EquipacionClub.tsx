import React, { useState } from "react";
import type { ColoresHexClub } from "../types/juego";

interface EquipacionClubProps {
  clubKey: string;
  slug: string;
  coloresHex: ColoresHexClub;
  coloresTexto: string;
  equipador: string;
  compacto?: boolean;
}

export const EquipacionClub: React.FC<EquipacionClubProps> = ({
  clubKey,
  slug,
  coloresHex,
  coloresTexto,
  equipador,
  compacto = false,
}) => {
  const [slugFallido, setSlugFallido] = useState<string | null>(null);
  const falloPng = slugFallido === slug;

  const rutaPng = `/img/equipaciones/${slug}.png`;

  return (
    <div
      className="w95-panel-hundido"
      style={{
        backgroundColor: "#e6ece8",
        padding: compacto ? "6px" : "8px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
      }}
    >
      {!falloPng ? (
        <img
          src={rutaPng}
          alt={`Equipación de ${clubKey}`}
          draggable={false}
          onError={() => setSlugFallido(slug)}
          style={{
            width: compacto ? "64px" : "92px",
            height: compacto ? "72px" : "104px",
            objectFit: "contain",
            imageRendering: "pixelated",
          }}
        />
      ) : (
        /* Visor vectorial/pixelado de camiseta, pantalón y medias con colores_hex */
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "2px",
            padding: "2px 0",
          }}
          title={`Equipación generada con colores_hex (o sube public/img/equipaciones/${slug}.png)`}
        >
          {/* Camiseta con mangas y franja/cuello secundario */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: compacto ? "9px" : "12px",
                height: compacto ? "16px" : "20px",
                backgroundColor: coloresHex.camiseta_secundario,
                border: "1px solid #000000",
                borderRight: "none",
              }}
            />
            <div
              style={{
                width: compacto ? "28px" : "38px",
                height: compacto ? "30px" : "40px",
                backgroundColor: coloresHex.camiseta_principal,
                border: "1px solid #000000",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: "35%",
                  width: "30%",
                  height: "100%",
                  backgroundColor: coloresHex.camiseta_secundario,
                  opacity: 0.9,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "-1px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: compacto ? "10px" : "14px",
                  height: "5px",
                  backgroundColor: "#dcdcdc",
                  border: "1px solid #000000",
                }}
              />
            </div>
            <div
              style={{
                width: compacto ? "9px" : "12px",
                height: compacto ? "16px" : "20px",
                backgroundColor: coloresHex.camiseta_secundario,
                border: "1px solid #000000",
                borderLeft: "none",
              }}
            />
          </div>

          {/* Pantalón */}
          <div style={{ display: "flex", gap: "2px" }}>
            <div
              style={{
                width: compacto ? "13px" : "18px",
                height: compacto ? "14px" : "18px",
                backgroundColor: coloresHex.pantalon,
                border: "1px solid #000000",
              }}
            />
            <div
              style={{
                width: compacto ? "13px" : "18px",
                height: compacto ? "14px" : "18px",
                backgroundColor: coloresHex.pantalon,
                border: "1px solid #000000",
              }}
            />
          </div>

          {/* Medias */}
          <div style={{ display: "flex", gap: "6px" }}>
            <div
              style={{
                width: compacto ? "7px" : "9px",
                height: compacto ? "12px" : "15px",
                backgroundColor: coloresHex.medias,
                border: "1px solid #000000",
              }}
            />
            <div
              style={{
                width: compacto ? "7px" : "9px",
                height: compacto ? "12px" : "15px",
                backgroundColor: coloresHex.medias,
                border: "1px solid #000000",
              }}
            />
          </div>
        </div>
      )}

      <div style={{ textAlign: "center", fontSize: "10px", lineHeight: "1.25" }}>
        <div style={{ fontWeight: "bold", color: "#000080" }}>
          {coloresTexto}
        </div>
        <div style={{ color: "#333333" }}>Marca: {equipador}</div>
      </div>
    </div>
  );
};
