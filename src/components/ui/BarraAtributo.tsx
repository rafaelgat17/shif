import React from "react";

export type TipoAtributo =
  | "velocidad"
  | "resistencia"
  | "agresividad"
  | "regate"
  | "pase"
  | "tiro"
  | "entrada"
  | "porteria";

const META_ATRIBUTO: Record<
  TipoAtributo,
  { etiqueta: string; colorVar: string }
> = {
  velocidad: { etiqueta: "Velocidad", colorVar: "var(--ds-attr-velocidad)" },
  resistencia: {
    etiqueta: "Resistencia",
    colorVar: "var(--ds-attr-resistencia)",
  },
  agresividad: {
    etiqueta: "Agresividad",
    colorVar: "var(--ds-attr-agresividad)",
  },
  regate: { etiqueta: "Regate", colorVar: "var(--ds-attr-regate)" },
  pase: { etiqueta: "Pase", colorVar: "var(--ds-attr-pase)" },
  tiro: { etiqueta: "Tiro", colorVar: "var(--ds-attr-tiro)" },
  entrada: { etiqueta: "Entrada", colorVar: "var(--ds-attr-entrada)" },
  porteria: { etiqueta: "Portería", colorVar: "var(--ds-attr-porteria)" },
};

export interface BarraAtributoProps {
  atributo: TipoAtributo;
  valor: number; // 1 a 100
  etiquetaPersonalizada?: string;
  className?: string;
}

export const BarraAtributo: React.FC<BarraAtributoProps> = ({
  atributo,
  valor,
  etiquetaPersonalizada,
  className = "",
}) => {
  const meta = META_ATRIBUTO[atributo];
  const valorLimitado = Math.max(1, Math.min(100, Math.round(valor)));

  return (
    <div className={`ds-barra-atributo ${className}`.trim()}>
      <span className="ds-barra-atributo-etiqueta">
        {etiquetaPersonalizada ?? meta.etiqueta}
      </span>
      <div
        className="ds-barra-atributo-pista"
        role="meter"
        aria-label={meta.etiqueta}
        aria-valuenow={valorLimitado}
        aria-valuemin={1}
        aria-valuemax={100}
      >
        <div
          className="ds-barra-atributo-relleno"
          style={{
            width: `${valorLimitado}%`,
            backgroundColor: meta.colorVar,
          }}
        />
      </div>
      <span className="ds-barra-atributo-valor">{valorLimitado}</span>
    </div>
  );
};
