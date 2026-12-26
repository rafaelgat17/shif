import React, { useId } from "react";

export interface EstrellasProps {
  valor: number; // 0.5 a 5 en saltos de 0.5
  maximo?: number;
  tamano?: number;
  mostrarValor?: boolean;
  className?: string;
}

const PATH_ESTRELLA =
  "M12 2.2l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.09 6.16 20.16l1.11-6.5-4.72-4.6 6.53-.95L12 2.2z";

export const Estrellas: React.FC<EstrellasProps> = ({
  valor,
  maximo = 5,
  tamano = 16,
  mostrarValor = false,
  className = "",
}) => {
  const idBase = useId();
  const valorRedondeado = Math.max(
    0,
    Math.min(maximo, Math.round(valor * 2) / 2)
  );

  return (
    <span
      className={`ds-estrellas ${className}`.trim()}
      role="img"
      aria-label={`${valorRedondeado} de ${maximo} estrellas`}
    >
      {Array.from({ length: maximo }, (_, idx) => {
        const diff = valorRedondeado - idx;
        const llena = diff >= 1;
        const media = !llena && diff >= 0.5;
        const gradId = `${idBase}-mitad-${idx}`;

        return (
          <svg
            key={idx}
            width={tamano}
            height={tamano}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {media && (
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="50%" stopColor="var(--ds-amarillo-300)" />
                  <stop offset="50%" stopColor="#d9e4ee" />
                </linearGradient>
              </defs>
            )}
            <path
              d={PATH_ESTRELLA}
              fill={
                llena
                  ? "var(--ds-amarillo-300)"
                  : media
                    ? `url(#${gradId})`
                    : "#d9e4ee"
              }
              stroke={llena || media ? "var(--ds-amarillo-700)" : "#8aa0b4"}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
      {mostrarValor && (
        <span className="ds-estrellas-valor">
          {valorRedondeado.toFixed(1).replace(".", ",")}
        </span>
      )}
    </span>
  );
};
