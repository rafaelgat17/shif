import React, { useEffect, useState } from "react";
import {
  CONFIG_BAYER,
  CONFIG_CRT,
  DATA_URL_BAYER_4X4,
  ID_FILTRO_PALETA_WIN98,
} from "../engine/filtrosVisuales";
import type { NivelTramado } from "../types/juego";
import { DefinicionFiltroWin98 } from "./FiltroGlobalRetro";

interface Pantalla43Props {
  children: React.ReactNode;
  fondoColor?: string;
  crtActivo?: boolean;
  paletaWin98Activa?: boolean;
  nivelTramado?: NivelTramado;
  mostrarCopyright?: boolean;
}

const ANCHO_BASE = 800;
const ALTO_BASE = 600;

export const Pantalla43: React.FC<Pantalla43Props> = ({
  children,
  fondoColor = "#008080",
  crtActivo = true,
  paletaWin98Activa = true,
  nivelTramado = "suave",
  mostrarCopyright = true,
}) => {
  const [escala, setEscala] = useState<number>(1);

  useEffect(() => {
    const actualizarEscala = () => {
      const factorAncho = window.innerWidth / ANCHO_BASE;
      const factorAlto = window.innerHeight / ALTO_BASE;
      setEscala(Math.min(factorAncho, factorAlto));
    };

    actualizarEscala();
    window.addEventListener("resize", actualizarEscala);
    return () => window.removeEventListener("resize", actualizarEscala);
  }, []);

  const opacidadTramado = CONFIG_BAYER.opacidad[nivelTramado];
  const tamanoCeldaBayer = 4 * CONFIG_BAYER.escalaPixel;

  const estiloPantalla: React.CSSProperties = {
    backgroundColor: fondoColor,
    transform: `scale(${escala})`,
    borderRadius: crtActivo ? `${CONFIG_CRT.radioCurvaturaPx}px` : "0px",
  };

  const estiloCapaFiltro: React.CSSProperties = {
    filter: paletaWin98Activa ? `url(#${ID_FILTRO_PALETA_WIN98})` : undefined,
  };

  const estiloBayer: React.CSSProperties = {
    opacity: opacidadTramado,
    backgroundImage: DATA_URL_BAYER_4X4,
    backgroundSize: `${tamanoCeldaBayer}px ${tamanoCeldaBayer}px`,
    mixBlendMode: CONFIG_BAYER.modoMezcla as React.CSSProperties["mixBlendMode"],
  };

  const estiloCrt: React.CSSProperties = {
    borderRadius: `${CONFIG_CRT.radioCurvaturaPx}px`,
    background: `repeating-linear-gradient(0deg, rgba(0, 0, 0, ${CONFIG_CRT.scanlineOpacidad}) 0px, rgba(0, 0, 0, ${CONFIG_CRT.scanlineOpacidad}) ${CONFIG_CRT.scanlineAltoPx}px, transparent ${CONFIG_CRT.scanlineAltoPx}px, transparent ${CONFIG_CRT.scanlinePasoPx}px), radial-gradient(ellipse at center, rgba(255, 255, 255, ${CONFIG_CRT.brilloTuboOpacidad}) 0%, rgba(255, 255, 255, 0) ${CONFIG_CRT.vinetaInicioPct}%, rgba(0, 10, 6, ${CONFIG_CRT.vinetaOpacidad}) 100%)`,
    boxShadow: `inset 0 0 28px rgba(0, 0, 0, ${CONFIG_CRT.sombraBiselOpacidad}), inset 0 0 6px rgba(255, 255, 255, ${CONFIG_CRT.brilloTuboOpacidad * 2})`,
  };

  const estiloContrasteCrt: React.CSSProperties | undefined = crtActivo
    ? {
        filter: `contrast(${CONFIG_CRT.contraste}) brightness(${CONFIG_CRT.brillo})`,
      }
    : undefined;

  return (
    <>
      <DefinicionFiltroWin98 />
      <main
        className={`pantalla-800x600${crtActivo ? " pantalla-crt-curva" : ""}`}
        style={estiloPantalla}
      >
        {/* Capa de filtro global: Bayer 4x4 se mezcla ANTES de cuantizar a paleta Win98 */}
        <div className="capa-filtro-win98" style={estiloCapaFiltro}>
          <div className="capa-contenido" style={estiloContrasteCrt}>
            {children}
          </div>

          {/* Marca de copyright en la esquina inferior derecha */}
          {mostrarCopyright && (
            <footer
              className="marca-copyright-esquina"
              aria-label="Derechos de autor"
            >
              SHIF © 2026
            </footer>
          )}

          {/* Tramado ordenado Bayer 4x4 fino en mezcla previa a la cuantización */}
          {opacidadTramado > 0 && (
            <div
              className="filtro-dithering-global"
              style={estiloBayer}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Capa opcional Monitor CRT simulada en CSS (scanlines + viñeta + curvatura de bisel) */}
        {crtActivo && (
          <div
            className="capa-crt-2000"
            style={estiloCrt}
            aria-hidden="true"
          />
        )}
      </main>
    </>
  );
};
