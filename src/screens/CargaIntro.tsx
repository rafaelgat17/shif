import React, { useCallback, useEffect, useRef, useState } from "react";
import { DeconstruccionBlanco } from "../components/DeconstruccionBlanco";
import { DegradadoTramado } from "../components/DegradadoTramado";
import { sonarArranque, sonarClick } from "../engine/sonido";
import type { OpcionesSistema, PartidaGuardada } from "../types/juego";
import { MenuPrincipal } from "./MenuPrincipal";

type FaseIntro =
  | "cargando"
  | "listo"
  | "reproduciendo"
  | "deconstruccion"
  | "titulo_fijo";

interface CargaIntroProps {
  opciones: OpcionesSistema;
  onActualizarOpciones: (nuevas: OpcionesSistema) => void;
  onIniciarPartida: (partida: PartidaGuardada) => void;
  saltarIntroDirecto?: boolean;
}

const MENSAJES_CARGA = [
  "INICIALIZANDO SUBSISTEMA HISPALIS 5.0...",
  "VERIFICANDO DIRECTDRAW 800x600x16bpp...",
  "CARGANDO PALETA BAYER & ESCUDOS DE SEVILLA...",
  "MONTANDO ARCHIVOS DE LIGA Y ESTADIOS...",
  "SINTETIZADOR SOUNDBLASTER FM LISTO...",
  "SISTEMA VERIFICADO. PULSA EMPEZAR.",
];

export const CargaIntro: React.FC<CargaIntroProps> = ({
  opciones,
  onActualizarOpciones,
  onIniciarPartida,
  saltarIntroDirecto = false,
}) => {
  const [fase, setFase] = useState<FaseIntro>(
    saltarIntroDirecto ? "titulo_fijo" : "cargando"
  );
  const [progreso, setProgreso] = useState<number>(saltarIntroDirecto ? 100 : 0);
  const [indiceMensaje, setIndiceMensaje] = useState<number>(0);
  const [opacidadBlanco, setOpacidadBlanco] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // 1. Subida errática de la barra de carga inicial estilo PC años 2000
  useEffect(() => {
    if (fase !== "cargando") return;

    let actual = 0;
    let cancelado = false;
    let timeoutId: number;

    const pasoErratico = () => {
      if (cancelado) return;

      if (actual >= 100) {
        setProgreso(100);
        setIndiceMensaje(MENSAJES_CARGA.length - 1);
        timeoutId = window.setTimeout(() => {
          if (!cancelado) setFase("listo");
        }, 220);
        return;
      }

      const r = Math.random();
      let delta = 0;
      let espera = 85;

      if (r < 0.14) {
        delta = actual > 12 ? -Math.floor(Math.random() * 4 + 1) : 0;
        espera = 150 + Math.floor(Math.random() * 190);
      } else if (r < 0.45) {
        delta = Math.floor(Math.random() * 7 + 3);
        espera = 110 + Math.floor(Math.random() * 140);
      } else {
        delta = Math.floor(Math.random() * 16 + 10);
        espera = 45 + Math.floor(Math.random() * 75);
      }

      actual = Math.max(0, Math.min(100, actual + delta));
      setProgreso(actual);

      const nuevoMsg = Math.min(
        MENSAJES_CARGA.length - 2,
        Math.floor((actual / 100) * (MENSAJES_CARGA.length - 1))
      );
      setIndiceMensaje(nuevoMsg);

      timeoutId = window.setTimeout(pasoErratico, espera);
    };

    timeoutId = window.setTimeout(pasoErratico, 140);

    return () => {
      cancelado = true;
      window.clearTimeout(timeoutId);
    };
  }, [fase]);

  // 2. Fade-in en blanco sólido empezando 1.5s antes del final hasta opacidad 1.0
  useEffect(() => {
    if (fase !== "reproduciendo") return;

    const actualizarFadeBlanco = () => {
      const vid = videoRef.current;
      if (vid && !Number.isNaN(vid.duration) && vid.duration > 0) {
        const restante = vid.duration - vid.currentTime;
        const duracionFade = 1.5;

        if (restante <= duracionFade) {
          const ratio = 1 - Math.max(0, Math.min(1, restante / duracionFade));
          setOpacidadBlanco(Math.min(1, ratio * 1.15));
        } else {
          setOpacidadBlanco(0);
        }
      }
      rafRef.current = window.requestAnimationFrame(actualizarFadeBlanco);
    };

    rafRef.current = window.requestAnimationFrame(actualizarFadeBlanco);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [fase]);

  const saltarVideoHaciaMenu = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
    sonarClick();
    setOpacidadBlanco(0);
    setFase("deconstruccion");
  }, []);

  // Permitir saltar la intro con Espacio, Enter o Escape
  useEffect(() => {
    if (fase !== "reproduciendo") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        e.preventDefault();
        saltarVideoHaciaMenu();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fase, saltarVideoHaciaMenu]);

  const handleEmpezar = () => {
    sonarArranque();
    setOpacidadBlanco(0);
    setFase("reproduciendo");

    window.requestAnimationFrame(() => {
      const vid = videoRef.current;
      if (vid) {
        vid.currentTime = 0;
        vid.play().catch((err) => {
          console.error("Error al reproducir video_intro.mp4:", err);
          setFase("deconstruccion");
        });
      }
    });
  };

  const handleFinVideo = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }
    setOpacidadBlanco(0);
    setFase("deconstruccion");
  };

  const handleFinDeconstruccion = useCallback(() => {
    setFase("titulo_fijo");
  }, []);

  const totalSegmentos = 24;
  const segmentosActivos = Math.round((progreso / 100) * totalSegmentos);

  const mostrarMenuDebajo =
    fase === "reproduciendo" ||
    fase === "deconstruccion" ||
    fase === "titulo_fijo";

  return (
    <div className="capa-intro">
      {/* Menú principal ya montado por debajo para que el mosaico esté vivo sin retraso */}
      {mostrarMenuDebajo && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: fase === "titulo_fijo" ? 6 : 2,
          }}
        >
          <MenuPrincipal
            pausarFondo={fase === "reproduciendo"}
            opciones={opciones}
            onActualizarOpciones={onActualizarOpciones}
            onIniciarPartida={onIniciarPartida}
          />
        </div>
      )}

      {/* Ventana de carga inicial + botón EMPEZAR */}
      {(fase === "cargando" || fase === "listo") && (
        <div
          style={{
            position: "relative",
            zIndex: 10,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            backgroundColor: "#008080",
          }}
        >
          <div className="w95-ventana" style={{ width: "440px" }}>
            <div
              className="w95-barra-titulo"
              style={{ position: "relative", overflow: "hidden" }}
            >
              <DegradadoTramado
                colores={["#000080", "#1084d0"]}
                direccion="horizontal"
                ancho={432}
                alto={22}
                escalaPixel={2}
                style={{ position: "absolute", inset: 0, zIndex: 0 }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>
                SHIF — Asistente de Arranque (v5.0)
              </span>
            </div>

            <div style={{ padding: "12px" }}>
              {/* Comprobación estilo BIOS / DirectX años 2000 */}
              <div
                className="w95-panel-hundido"
                style={{
                  backgroundColor: "#04160b",
                  color: "#9dffbe",
                  fontFamily: "Consolas, monospace",
                  fontSize: "10px",
                  padding: "8px",
                  marginBottom: "10px",
                  lineHeight: "1.55",
                }}
              >
                <div>SEVILLA HISPALIS IMPERIAL FÚTBOL [EDICIÓN 2000]</div>
                <div>VIDEO: 800x600 4:3 • TRAMADO BAYER 4x4</div>
                <div>AUDIO: SYNTH SOUNDBLASTER WEB-FM [OK]</div>
                <div>BASE DE DATOS: LIGA HISPALENSE (6 CLUBES) [OK]</div>
              </div>

              <div
                style={{
                  marginBottom: "6px",
                  fontSize: "11px",
                  minHeight: "16px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  fontWeight: "bold",
                }}
              >
                {MENSAJES_CARGA[indiceMensaje]}
              </div>

              <div
                className="w95-panel-hundido"
                style={{
                  height: "22px",
                  padding: "2px",
                  display: "flex",
                  gap: "2px",
                  alignItems: "center",
                  backgroundColor: "#ffffff",
                }}
              >
                {Array.from({ length: totalSegmentos }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: "100%",
                      backgroundColor:
                        i < segmentosActivos ? "#000080" : "transparent",
                    }}
                  />
                ))}
              </div>

              <div
                style={{
                  marginTop: "8px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  minHeight: "32px",
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: "bold" }}>
                  {progreso}% COMPLETADO
                </span>

                {fase === "listo" && (
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="w95-boton"
                      onClick={() => {
                        sonarClick();
                        setFase("titulo_fijo");
                      }}
                    >
                      IR AL MENÚ
                    </button>
                    <button
                      type="button"
                      className="w95-boton w95-boton-verde"
                      onClick={handleEmpezar}
                    >
                      EMPEZAR »
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vídeo de introducción */}
      {fase === "reproduciendo" && (
        <>
          <video
            ref={videoRef}
            className="video-intro-shif"
            src="/video/video_intro.mp4"
            playsInline
            preload="auto"
            onEnded={handleFinVideo}
            onError={handleFinVideo}
            style={{ zIndex: 5 }}
          />
          <button
            type="button"
            className="osd-saltar-video"
            onClick={saltarVideoHaciaMenu}
          >
            [ESC / CLICK: SALTAR INTRO]
          </button>
        </>
      )}

      {/* Fade-in en blanco sólido durante los últimos 1.5s del vídeo */}
      {fase === "reproduciendo" && opacidadBlanco > 0 && (
        <div
          className="velo-blanco-brillante"
          style={{
            opacity: opacidadBlanco,
          }}
        />
      )}

      {/* Pausa breve en blanco sólido + deconstrucción pixelada rápida */}
      <DeconstruccionBlanco
        activa={fase === "deconstruccion"}
        tamanoBloque={20}
        pausaCenitMs={220}
        duracionDisolucionMs={340}
        onTerminar={handleFinDeconstruccion}
      />
    </div>
  );
};
