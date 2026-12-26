import React from "react";
import {
  ID_FILTRO_PALETA_WIN98,
  INTERPOLACION_FILTRO,
  TABLA_WIN98_B,
  TABLA_WIN98_G,
  TABLA_WIN98_R,
} from "../engine/filtrosVisuales";

export const DefinicionFiltroWin98: React.FC = () => (
  <svg
    width="0"
    height="0"
    aria-hidden="true"
    style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
  >
    <defs>
      <filter
        id={ID_FILTRO_PALETA_WIN98}
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        colorInterpolationFilters={INTERPOLACION_FILTRO}
      >
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues={TABLA_WIN98_R} />
          <feFuncG type="discrete" tableValues={TABLA_WIN98_G} />
          <feFuncB type="discrete" tableValues={TABLA_WIN98_B} />
          <feFuncA type="identity" />
        </feComponentTransfer>
      </filter>
    </defs>
  </svg>
);
