import React from "react";
import { FondoMosaicoSevilla } from "../components/FondoMosaicoSevilla";
import { ImagenRetro } from "../components/ImagenRetro";

interface MenuPrincipalProps {
  onSeleccionarOpcion?: (opcion: string) => void;
}

const OPCIONES_MENU = [
  { id: "nueva_partida", etiqueta: "NUEVA PARTIDA" },
  { id: "cargar_partida", etiqueta: "CARGAR PARTIDA" },
  { id: "opciones", etiqueta: "OPCIONES" },
  { id: "creditos", etiqueta: "CRÉDITOS" },
];

export const MenuPrincipal: React.FC<MenuPrincipalProps> = ({
  onSeleccionarOpcion,
}) => {
  const manejarClick = (id: string) => {
    if (onSeleccionarOpcion) {
      onSeleccionarOpcion(id);
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: "800px",
        height: "600px",
        overflow: "hidden",
      }}
    >
      {/* Fondo animado de filas alternas con el escudo de Sevilla */}
      <FondoMosaicoSevilla
        tamanoTile={100}
        filas={6}
        duracionSegundos={26}
        tileClaroSrc="/img/ui/tile_sevilla_claro.png"
        tileOscuroSrc="/img/ui/tile_sevilla_oscuro.png"
        opacidadMosaico={0.55}
        desenfoquePx={1.5}
        intensidadDithering={0.35}
        escalaPixelDithering={2}
      />

      {/* Título final del juego superpuesto */}
      <ImagenRetro
        src="/img/ui/frame_logo.png"
        alt="Sevilla Hispalis Imperial Fútbol"
        ancho={800}
        alto={600}
        escalaPixel={2}
        intensidadTrama={0.18}
        colorTrama="#000000"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 5,
          pointerEvents: "none",
        }}
      />

      {/* Zona inferior de botones del menú principal (estructura inicial) */}
      <nav
        aria-label="Menú principal"
        style={{
          position: "absolute",
          left: "50%",
          bottom: "36px",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          width: "260px",
        }}
      >
        {OPCIONES_MENU.map((op) => (
          <button
            key={op.id}
            type="button"
            className="w95-boton"
            onClick={() => manejarClick(op.id)}
            style={{
              width: "100%",
              padding: "7px 14px",
              fontSize: "12px",
              letterSpacing: "0.8px",
            }}
          >
            {op.etiqueta}
          </button>
        ))}
      </nav>
    </div>
  );
};