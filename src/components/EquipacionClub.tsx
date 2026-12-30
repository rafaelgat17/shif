import React from "react";
import { EquipacionSVG } from "./EquipacionSVG";
import type { ColoresHexClub } from "../types/juego";

interface EquipacionClubProps {
  clubKey: string;
  coloresHex: ColoresHexClub;
  coloresTexto: string;
  equipador: string;
  compacto?: boolean;
}

export const EquipacionClub: React.FC<EquipacionClubProps> = ({
  clubKey,
  coloresHex,
  coloresTexto,
  equipador,
  compacto = false,
}) => {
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
      <EquipacionSVG
        coloresHex={coloresHex}
        nombreClub={clubKey}
        identificadorClub={clubKey}
        ancho={compacto ? 64 : 92}
        alto={compacto ? 74 : 106}
      />

      <div style={{ textAlign: "center", fontSize: "10px", lineHeight: "1.25" }}>
        <div style={{ fontWeight: "bold", color: "#000080" }}>
          {coloresTexto}
        </div>
        <div style={{ color: "#333333" }}>Marca: {equipador}</div>
      </div>
    </div>
  );
};
