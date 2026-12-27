import React, { useMemo } from "react";
import mapaSevillaUrl from "../assets/mapas/Sevilla_-_Mapa_municipal.svg.webp";
import balance from "../data/balance.json";

const cfg = balance.mapaCarga;

export const MapaProvinciaFondo: React.FC = () => {
  const capas = useMemo(() => {
    const total = Math.max(2, cfg.numCapas);
    const paso = cfg.profundidadPx / (total - 1);
    const inicio = -cfg.profundidadPx / 2;

    return Array.from({ length: total }, (_, indice) => {
      const z = inicio + indice * paso;
      const esCaraFrontal = indice === total - 1;
      const esCaraTrasera = indice === 0;
      const t = indice / (total - 1);

      let fondo: string;
      if (esCaraFrontal) {
        fondo = `linear-gradient(145deg, ${cfg.colorOroClaro} 0%, ${cfg.colorOroBase} 52%, ${cfg.colorOroSombra} 100%)`;
      } else if (esCaraTrasera) {
        fondo = `linear-gradient(325deg, ${cfg.colorOroClaro} 0%, ${cfg.colorOroBase} 50%, ${cfg.colorOroSombra} 100%)`;
      } else {
        fondo = t > 0.5 ? cfg.colorOroSombra : cfg.colorOroCanto;
      }

      return { z, fondo, key: indice };
    });
  }, []);

  const estiloEscena: React.CSSProperties = {
    perspective: `${cfg.perspectivaPx}px`,
    opacity: cfg.opacidad,
    filter: cfg.desenfoquePx > 0 ? `blur(${cfg.desenfoquePx}px)` : undefined,
  };

  const estiloVolumen = {
    width: `${cfg.anchoPx}px`,
    height: `${cfg.altoPx}px`,
    animationDuration: `${cfg.duracionGiroSeg}s`,
    "--mapa-inclinacion-x": `${cfg.inclinacionXDeg}deg`,
  } as React.CSSProperties;

  const mascaraEstilo: React.CSSProperties = {
    WebkitMaskImage: `url(${mapaSevillaUrl})`,
    maskImage: `url(${mapaSevillaUrl})`,
  };

  return (
    <div
      className="mapa-provincia-escena"
      style={estiloEscena}
      aria-hidden="true"
    >
      <svg
        className="mapa-provincia-anillo"
        viewBox="0 0 600 600"
        style={{ width: `${cfg.anchoPx * 0.92}px` }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="mapa-anillo-dorado"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={cfg.colorOroClaro} />
            <stop offset="52%" stopColor={cfg.colorOroBase} />
            <stop offset="100%" stopColor={cfg.colorOroSombra} />
          </linearGradient>
        </defs>
        <ellipse
          cx="300"
          cy="300"
          rx="288"
          ry="288"
          fill="none"
          stroke="url(#mapa-anillo-dorado)"
          strokeWidth="6"
        />
      </svg>
      <div className="mapa-provincia-volumen" style={estiloVolumen}>
        {capas.map((capa) => (
          <div
            key={capa.key}
            className="mapa-provincia-capa"
            style={{
              ...mascaraEstilo,
              background: capa.fondo,
              transform: `translateZ(${capa.z.toFixed(2)}px)`,
            }}
          />
        ))}
      </div>
    </div>
  );
};
