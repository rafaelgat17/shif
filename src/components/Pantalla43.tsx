import React, { useEffect, useState } from "react";
import type { NivelTramado } from "../types/juego";

interface Pantalla43Props {
  children: React.ReactNode;
  fondoColor?: string;
  crtActivo?: boolean;
  nivelTramado?: NivelTramado;
  mostrarCopyright?: boolean;
}

const ANCHO_BASE = 800;
const ALTO_BASE = 600;

export const Pantalla43: React.FC<Pantalla43Props> = ({
  children,
  fondoColor = "#008080",
  crtActivo = true,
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

  const opacidadTramado =
    nivelTramado === "desactivado"
      ? 0
      : nivelTramado === "clasico"
        ? 0.22
        : 0.11;

  return (
    <main
      className="pantalla-800x600"
      style={{
        backgroundColor: fondoColor,
        transform: `scale(${escala})`,
      }}
    >
      <div className="capa-contenido">{children}</div>

      {/* Firma oficial del autor en la esquina inferior derecha */}
      {mostrarCopyright && (
        <footer className="marca-copyright-esquina" aria-label="Derechos de autor">
          Rafael Gato © 2026
        </footer>
      )}

      {/* Capa superior de tramado retro */}
      {opacidadTramado > 0 && (
        <div
          className="filtro-dithering-global"
          style={{ opacity: opacidadTramado }}
          aria-hidden="true"
        />
      )}

      {/* Capa opcional CRT años 2000 (scanlines + viñeta de tubo) */}
      {crtActivo && (
        <div className="capa-crt-2000" aria-hidden="true" />
      )}
    </main>
  );
};
