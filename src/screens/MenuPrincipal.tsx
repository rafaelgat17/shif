import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { BotonAero } from "../components/BotonAero";
import { FondoMosaicoSevilla } from "../components/FondoMosaicoSevilla";
import { ImagenRetro } from "../components/ImagenRetro";
import { VentanaW95 } from "../components/VentanaW95";
import {
  formatearCadenaTeletipo,
  obtenerNoticiasArranque,
} from "../data/noticias";
import { sonarClick, sonarConfirmar, sonarError, sonarHover } from "../engine/sonido";
import type { OpcionesSistema, PartidaGuardada } from "../types/juego";
import { BaseDatosClubes } from "./BaseDatosClubes";
import { CargarPartida } from "./CargarPartida";
import { Opciones } from "./Opciones";
import { SeleccionClub } from "./SeleccionClub";

export type OpcionMenuPrincipal =
  | "nueva_partida"
  | "cargar_partida"
  | "base_datos"
  | "opciones"
  | "salir";

interface MenuPrincipalProps {
  pausarFondo?: boolean;
  opciones: OpcionesSistema;
  onActualizarOpciones: (nuevas: OpcionesSistema) => void;
  onIniciarPartida: (partida: PartidaGuardada) => void;
}

const OPCIONES_MENU: {
  id: OpcionMenuPrincipal;
  etiqueta: string;
  descripcion: string;
  variante?: "principal" | "salir";
}[] = [
  {
    id: "nueva_partida",
    etiqueta: "NUEVA PARTIDA",
    descripcion:
      "Elige tu club en la provincia de Sevilla, firma tu contrato y conquista la gloria.",
  },
  {
    id: "cargar_partida",
    etiqueta: "CARGAR PARTIDA",
    descripcion:
      "Gestiona las ranuras guardadas en localStorage o importa/exporta un .json.",
  },
  {
    id: "base_datos",
    etiqueta: "BASE DE DATOS",
    descripcion:
      "Enciclopedia visual de clubes de Sevilla: escudos, equipaciones y estadios.",
  },
  {
    id: "opciones",
    etiqueta: "OPCIONES",
    descripcion:
      "Configura volumen SFX/música, velocidad de simulación, CRT, Bayer y divisa.",
  },
  {
    id: "salir",
    etiqueta: "SALIR",
    descripcion:
      "Finaliza la sesión actual y apaga el terminal de gestión deportiva.",
    variante: "salir",
  },
];

const VELOCIDAD_TELETIPO_PX_SEG = 55;
const DURACION_MINIMA_TELETIPO_SEG = 34;

export const MenuPrincipal: React.FC<MenuPrincipalProps> = ({
  pausarFondo = false,
  opciones,
  onActualizarOpciones,
  onIniciarPartida,
}) => {
  const [indiceActivo, setIndiceActivo] = useState<number | null>(null);
  const [vistaModal, setVistaModal] = useState<OpcionMenuPrincipal | null>(
    null
  );
  const [sistemaApagado, setSistemaApagado] = useState<boolean>(false);
  const [cursorNorm, setCursorNorm] = useState<{ x: number; y: number }>({
    x: 0.5,
    y: 0.5,
  });
  const [textoTeletipo, setTextoTeletipo] = useState<string>("");
  const [duracionTeletipo, setDuracionTeletipo] = useState<number>(
    DURACION_MINIMA_TELETIPO_SEG
  );
  const teletipoTextoRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const anchoTexto = teletipoTextoRef.current?.getBoundingClientRect().width;
    if (anchoTexto) {
      setDuracionTeletipo(
        Math.max(
          DURACION_MINIMA_TELETIPO_SEG,
          anchoTexto / VELOCIDAD_TELETIPO_PX_SEG
        )
      );
    }
  }, [textoTeletipo]);

  useEffect(() => {
    let cancelado = false;
    obtenerNoticiasArranque().then((lista) => {
      if (!cancelado) {
        setTextoTeletipo(formatearCadenaTeletipo(lista));
      }
    });
    return () => {
      cancelado = true;
    };
  }, []);

  const abrirOpcion = useCallback((id: OpcionMenuPrincipal) => {
    setVistaModal(id);
  }, []);

  // Navegación por teclado (↑ ↓ Enter Esc)
  useEffect(() => {
    if (pausarFondo || sistemaApagado) return;

    const manejarTecla = (e: KeyboardEvent) => {
      if (vistaModal) {
        if (e.key === "Escape") {
          sonarClick();
          setVistaModal(null);
        }
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        sonarHover();
        setIndiceActivo((prev) =>
          prev === null ? 0 : (prev + 1) % OPCIONES_MENU.length
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        sonarHover();
        setIndiceActivo(
          (prev) =>
            prev === null
              ? OPCIONES_MENU.length - 1
              : (prev - 1 + OPCIONES_MENU.length) % OPCIONES_MENU.length
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        sonarClick();
        abrirOpcion(OPCIONES_MENU[indiceActivo ?? 0].id);
      }
    };

    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [pausarFondo, sistemaApagado, vistaModal, indiceActivo, abrirOpcion]);

  if (sistemaApagado) {
    return (
      <div
        style={{
          width: "800px",
          height: "600px",
          backgroundColor: "#040605",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "16px",
          color: "#ffb74d",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            fontSize: "20px",
            fontWeight: "bold",
            letterSpacing: "1px",
            textShadow: "0 0 10px rgba(255, 183, 77, 0.55)",
          }}
        >
          Ahora puede apagar el equipo con seguridad.
        </div>
        <div style={{ fontSize: "12px", color: "#a5b5aa" }}>
          SHIF PC Mánager 5.0 — Sesión finalizada correctamente.
        </div>
        <button
          type="button"
          className="w95-boton"
          onClick={() => {
            sonarConfirmar();
            setSistemaApagado(false);
            setVistaModal(null);
          }}
        >
          REINICIAR SISTEMA
        </button>
      </div>
    );
  }

  // Pantallas completas dedicadas (Base de Datos y Selección de Club)
  if (vistaModal === "base_datos") {
    return <BaseDatosClubes onVolver={() => setVistaModal(null)} />;
  }

  if (vistaModal === "nueva_partida") {
    return (
      <SeleccionClub
        opciones={opciones}
        onCancelar={() => setVistaModal(null)}
        onFirmarContrato={(partida) => {
          setVistaModal(null);
          onIniciarPartida(partida);
        }}
      />
    );
  }

  const intensidadDitherFondo =
    opciones.nivelTramado === "desactivado"
      ? 0
      : opciones.nivelTramado === "clasico"
        ? 0.36
        : 0.22;

  return (
    <div
      onMouseMove={(e) => {
        if (pausarFondo) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setCursorNorm({
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
          });
        }
      }}
      style={{
        position: "relative",
        width: "800px",
        height: "600px",
        overflow: "hidden",
      }}
    >
      {/* Fondo animado en Canvas único con parallax y focos */}
      <FondoMosaicoSevilla
        tamanoTile={100}
        filas={6}
        duracionSegundos={26}
        tileClaroSrc="/img/ui/tile_sevilla_claro.png"
        tileOscuroSrc="/img/ui/tile_sevilla_oscuro.png"
        opacidadMosaico={0.55}
        desenfoquePx={1.2}
        intensidadDithering={intensidadDitherFondo}
        escalaPixelDithering={2}
        pausado={pausarFondo}
        cursorNormalizado={cursorNorm}
      />

      {/* Barra superior transparente solo con controles rápidos */}
      <header className="barra-superior-2000">
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <button
            type="button"
            className="chip-retro-2000"
            onClick={() => {
              sonarClick();
              onActualizarOpciones({
                ...opciones,
                moneda: opciones.moneda === "PTA" ? "EUR" : "PTA",
              });
            }}
          >
            {opciones.moneda}
          </button>
          <button
            type="button"
            className="chip-retro-2000"
            onClick={() => {
              const siguiente = !opciones.sonidoActivo;
              onActualizarOpciones({ ...opciones, sonidoActivo: siguiente });
              if (siguiente) sonarConfirmar();
            }}
          >
            AUDIO: {opciones.sonidoActivo ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            className="chip-retro-2000"
            onClick={() => {
              sonarClick();
              onActualizarOpciones({
                ...opciones,
                crtActivo: !opciones.crtActivo,
              });
            }}
          >
            CRT: {opciones.crtActivo ? "ON" : "OFF"}
          </button>
        </div>
      </header>

      {/* Título final del juego superpuesto con destello metálico */}
      <ImagenRetro
        src="/img/ui/frame_logo.png"
        alt="Sevilla Hispalis Imperial Fútbol"
        ancho={800}
        alto={600}
        escalaPixel={2}
        intensidadTrama={opciones.nivelTramado === "desactivado" ? 0 : 0.14}
        colorTrama="#000000"
        brilloMetalico={!pausarFondo}
        style={{
          position: "absolute",
          top: "12px",
          left: 0,
          zIndex: 5,
          pointerEvents: "none",
        }}
      />

      {/* Columna de botones Frutiger Aero + barra descriptiva */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "30px",
          transform: "translateX(-50%)",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <nav
          aria-label="Menú principal"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "7px",
            width: "286px",
          }}
        >
          {OPCIONES_MENU.map((op, idx) => (
            <BotonAero
              key={op.id}
              etiqueta={op.etiqueta}
              variante={op.variante}
              activo={indiceActivo === idx && !vistaModal}
              onMouseEnter={() => setIndiceActivo(idx)}
              onMouseLeave={() => setIndiceActivo(null)}
              onClick={() => abrirOpcion(op.id)}
            />
          ))}
        </nav>

        <div className="panel-info-menu">
          {OPCIONES_MENU[indiceActivo ?? 0].descripcion}
        </div>
      </div>

      {/* Teletipo de prensa deportiva alineado con el copyright */}
      <div className="teletipo-barra">
        <div className="teletipo-etiqueta" aria-hidden="true">
          PRENSA DEPORTIVA
        </div>
        <div className="teletipo-pista" aria-hidden="true">
          <div
            ref={teletipoTextoRef}
            className="teletipo-texto"
            style={{
              animationDuration: `${duracionTeletipo}s`,
              animationPlayState: pausarFondo ? "paused" : "running",
            }}
          >
            {textoTeletipo}
          </div>
        </div>
        {!vistaModal && (
          <footer className="teletipo-copyright" aria-label="Derechos de autor">
            SHIF © 2026
          </footer>
        )}
      </div>

      {/* Modales: Cargar Partida, Opciones y Salir */}
      {vistaModal === "cargar_partida" && (
        <CargarPartida
          opciones={opciones}
          onCerrar={() => setVistaModal(null)}
          onCargarPartida={(partida) => {
            setVistaModal(null);
            onIniciarPartida(partida);
          }}
        />
      )}

      {vistaModal === "opciones" && (
        <Opciones
          opciones={opciones}
          onActualizarOpciones={onActualizarOpciones}
          onCerrar={() => setVistaModal(null)}
        />
      )}

      {vistaModal === "salir" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 45,
            backgroundColor: "rgba(0, 14, 6, 0.62)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <VentanaW95
            titulo="CERRAR SESIÓN SHIF"
            ancho={360}
            coloresTitulo={["#800000", "#c83232"]}
            onCerrar={() => setVistaModal(null)}
          >
            <div style={{ padding: "14px", textAlign: "center" }}>
              <p style={{ margin: "0 0 14px 0", lineHeight: "1.45" }}>
                ¿Seguro que deseas salir de{" "}
                <strong>Sevilla Hispalis Imperial Fútbol</strong>?
              </p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "10px",
                }}
              >
                <button
                  type="button"
                  className="w95-boton"
                  onClick={() => {
                    sonarClick();
                    setVistaModal(null);
                  }}
                >
                  VOLVER AL MENÚ
                </button>
                <button
                  type="button"
                  className="w95-boton w95-boton-verde"
                  onClick={() => {
                    sonarError();
                    setVistaModal(null);
                    setSistemaApagado(true);
                  }}
                >
                  APAGAR EQUIPO
                </button>
              </div>
            </div>
          </VentanaW95>
        </div>
      )}
    </div>
  );
};
