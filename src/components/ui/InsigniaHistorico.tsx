import React from "react";

export interface InsigniaHistoricoProps {
  texto?: string;
  className?: string;
}

export const InsigniaHistorico: React.FC<InsigniaHistoricoProps> = ({
  texto = "Histórico",
  className = "",
}) => {
  return (
    <span className={`ds-insignia-historico ${className}`.trim()}>
      {texto}
    </span>
  );
};
