import React from "react";

export interface VentanaProps {
  titulo: string;
  onCerrar?: () => void;
  pie?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const Ventana: React.FC<VentanaProps> = ({
  titulo,
  onCerrar,
  pie,
  className = "",
  style,
  children,
}) => {
  return (
    <section
      className={`ds-ventana ${className}`.trim()}
      style={style}
      aria-label={titulo}
    >
      <header className="ds-ventana-barra">
        <span className="ds-ventana-titulo">{titulo}</span>
        {onCerrar && (
          <button
            type="button"
            className="ds-ventana-cerrar"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
          >
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 2L8 8M8 2L2 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </header>
      <div className="ds-ventana-cuerpo">{children}</div>
      {pie && <footer className="ds-ventana-pie">{pie}</footer>}
    </section>
  );
};
