import React, { useCallback, useEffect, useRef, useState } from "react";
import { DegradadoTramado } from "../components/DegradadoTramado";
import { DeconstruccionBlanco } from "../components/DeconstruccionBlanco";

type FaseIntro =
  | "cargando"
  | "listo"
  | "reproduciendo"
  | "deconstruccion"
  | "titulo_fijo";

const MENSAJES_CARGA = [
  "INICIALIZANDO SUBSISTEMA HISPALIS...",
  "VERIFICANDO ALBERO Y CESPED (800x600)...",
  "CARGANDO PALETA CROMATICA RETRO...",
  "MONTANDO ARCHIVOS DE LA PROVINCIA...",
  "COMPROBANDO MEMORIA DE RESERVA...",
  "LISTO PARA ARRANQUE.",
];

export const CargaIntro: React.FC = () => {
  const [fase, setFase] = useState<FaseIntro>("cargando");
  const [progreso, setProgreso] = useState<number>(0);
  const [indiceMensaje, setIndiceMensaje] = useState<number>(0);
  const [opacidadBlanco, setOpacidadBlanco] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // 1. Subida errática de la barra de carga inicial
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
        }, 260);
        return;
      }

      const r = Math.random();
      let delta = 0;
      let espera = 90;

      if (r < 0.14) {
        delta = actual > 12 ? -Math.floor(Math.random() * 5 + 1) : 0;
        espera = 180 + Math.floor(Math.random() * 220);
      } else if (r < 0.45) {
        delta = Math.floor(Math.random() * 6 + 2);
        espera = 140 + Math.floor(Math.random() * 190);
      } else {
        delta = Math.floor(Math.random() * 15 + 8);
        espera = 55 + Math.floor(Math.random() * 95);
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

    timeoutId = window.setTimeout(pasoErratico, 180);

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
          // Curva suave pero asegurando que alcance 1.0 justo al llegar al final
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

  const handleEmpezar = () => {
    setOpacidadBlanco(0);
    setFase("reproduciendo");

    window.requestAnimationFrame(() => {
      const vid = videoRef.current;
      if (vid) {
        vid.currentTime = 0;
        vid.play().catch((err) => {
          console.error("Error al reproducir video_intro.mp4:", err);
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

  return (
    <div className="capa-intro">
      {/* Fondo base listo para cuando aparezca el frame del título */}
      {(fase === "reproduciendo" ||
        fase === "deconstruccion" ||
        fase === "titulo_fijo") && (
        <DegradadoTramado
          colores={["#004d40", "#008080", "#00662b", "#002e12"]}
          direccion="vertical"
          ancho={800}
          alto={600}
          escalaPixel={2}
          style={{ position: "absolute", inset: 0, zIndex: 1 }}
        />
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
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#008080",
          }}
        >
          <div className="w95-ventana" style={{ width: "410px" }}>
            <div
              className="w95-barra-titulo"
              style={{ position: "relative", overflow: "hidden" }}
            >
              <DegradadoTramado
                colores={["#000080", "#1084d0"]}
                direccion="horizontal"
                ancho={402}
                alto={20}
                escalaPixel={2}
                style={{ position: "absolute", inset: 0, zIndex: 0 }}
              />
              <span style={{ position: "relative", zIndex: 1 }}>
                SHIF — Cargando sistema...
              </span>
            </div>

            <div style={{ padding: "14px" }}>
              <div
                style={{
                  marginBottom: "8px",
                  fontSize: "11px",
                  minHeight: "16px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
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
                  marginTop: "6px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  minHeight: "32px",
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: "bold" }}>
                  {progreso}%
                </span>

                {fase === "listo" && (
                  <button
                    type="button"
                    className="w95-boton"
                    onClick={handleEmpezar}
                  >
                    EMPEZAR
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vídeo de introducción */}
      {fase === "reproduciendo" && (
        <video
          ref={videoRef}
          className="video-intro-shif"
          src="/video/video_intro.mp4"
          playsInline
          preload="auto"
          onEnded={handleFinVideo}
        />
      )}

      {/* Frame final del título colocado tras la deconstrucción */}
      {(fase === "deconstruccion" || fase === "titulo_fijo") && (
        <img
          src="/img/ui/frame_logo.png"
          alt="Sevilla Hispalis Imperial Fútbol"
          className="frame-logo-final"
        />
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