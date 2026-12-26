import React from "react";
import { VentanaW95 } from "../components/VentanaW95";
import {
  getTemaMusica,
  setTemaMusica,
  sonarCajaRegistradora,
  sonarClick,
  sonarConfirmar,
  sonarError,
  sonarGol,
  sonarPublico,
  sonarSilbato,
  type TemaMusica,
} from "../engine/sonido";
import type {
  NivelTramado,
  OpcionesSistema,
  VelocidadSimulacion,
} from "../types/juego";

interface OpcionesProps {
  opciones: OpcionesSistema;
  onActualizarOpciones: (nuevas: OpcionesSistema) => void;
  onCerrar: () => void;
}

export const Opciones: React.FC<OpcionesProps> = ({
  opciones,
  onActualizarOpciones,
  onCerrar,
}) => {
  const [temaPrueba, setTemaPrueba] = React.useState<TemaMusica>(() =>
    getTemaMusica()
  );

  return (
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
        titulo="OPCIONES DE SISTEMA — SHIF PC MÁNAGER 5.0"
        ancho={470}
        onCerrar={onCerrar}
      >
        <div
          style={{
            padding: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            fontSize: "11px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Monitor CRT (Scanlines años 2000):</strong>
            <button
              type="button"
              className={`w95-boton ${opciones.crtActivo ? "w95-boton-verde" : ""}`}
              onClick={() => {
                sonarClick();
                onActualizarOpciones({
                  ...opciones,
                  crtActivo: !opciones.crtActivo,
                });
              }}
            >
              {opciones.crtActivo ? "ACTIVADO" : "DESACTIVADO"}
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Paleta Windows 98 (256 colores):</strong>
            <button
              type="button"
              className={`w95-boton ${opciones.paletaWin98Activa ? "w95-boton-verde" : ""}`}
              onClick={() => {
                sonarClick();
                onActualizarOpciones({
                  ...opciones,
                  paletaWin98Activa: !opciones.paletaWin98Activa,
                });
              }}
            >
              {opciones.paletaWin98Activa ? "ACTIVADO" : "DESACTIVADO"}
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Filtro Tramado Bayer 4x4:</strong>
            <div style={{ display: "flex", gap: "4px" }}>
              {(["suave", "clasico", "desactivado"] as NivelTramado[]).map(
                (niv) => (
                  <button
                    key={niv}
                    type="button"
                    className={`w95-boton ${opciones.nivelTramado === niv ? "w95-boton-verde" : ""}`}
                    onClick={() => {
                      sonarClick();
                      onActualizarOpciones({
                        ...opciones,
                        nivelTramado: niv,
                      });
                    }}
                  >
                    {niv.toUpperCase()}
                  </button>
                )
              )}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Audio Retro Synth:</strong>
            <button
              type="button"
              className={`w95-boton ${opciones.sonidoActivo ? "w95-boton-verde" : ""}`}
              onClick={() => {
                const nuevo = !opciones.sonidoActivo;
                onActualizarOpciones({ ...opciones, sonidoActivo: nuevo });
                if (nuevo) sonarConfirmar();
              }}
            >
              {opciones.sonidoActivo ? "ACTIVADO" : "SILENCIO"}
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Volumen SFX ({opciones.volumenSfx}%):</strong>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={opciones.volumenSfx}
              onChange={(e) =>
                onActualizarOpciones({
                  ...opciones,
                  volumenSfx: Number(e.target.value),
                })
              }
              onPointerUp={() => sonarClick()}
              style={{ width: "160px" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Volumen Música ({opciones.volumenMusica}%):</strong>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={opciones.volumenMusica}
              onChange={(e) =>
                onActualizarOpciones({
                  ...opciones,
                  volumenMusica: Number(e.target.value),
                })
              }
              style={{ width: "160px" }}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Velocidad Simulación 2D:</strong>
            <div style={{ display: "flex", gap: "4px" }}>
              {(["lenta", "normal", "rapida"] as VelocidadSimulacion[]).map(
                (vel) => (
                  <button
                    key={vel}
                    type="button"
                    className={`w95-boton ${opciones.velocidadSimulacion === vel ? "w95-boton-verde" : ""}`}
                    onClick={() => {
                      sonarClick();
                      onActualizarOpciones({
                        ...opciones,
                        velocidadSimulacion: vel,
                      });
                    }}
                  >
                    {vel.toUpperCase()}
                  </button>
                )
              )}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Divisa Oficial:</strong>
            <button
              type="button"
              className="w95-boton"
              onClick={() => {
                sonarClick();
                onActualizarOpciones({
                  ...opciones,
                  moneda: opciones.moneda === "PTA" ? "EUR" : "PTA",
                });
              }}
            >
              {opciones.moneda === "PTA" ? "PESETAS (PTA)" : "EUROS (€)"}
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "6px",
              paddingTop: "4px",
              borderTop: "1px solid rgba(0,0,0,0.16)",
            }}
          >
            <strong>Prueba SFX:</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "3px", justifyContent: "flex-end" }}>
              <button type="button" className="w95-boton" style={{ padding: "2px 5px", fontSize: "9px" }} onClick={sonarSilbato}>
                SILBATO
              </button>
              <button type="button" className="w95-boton" style={{ padding: "2px 5px", fontSize: "9px" }} onClick={() => sonarPublico()}>
                PUBLICO
              </button>
              <button type="button" className="w95-boton" style={{ padding: "2px 5px", fontSize: "9px" }} onClick={sonarGol}>
                GOL
              </button>
              <button type="button" className="w95-boton" style={{ padding: "2px 5px", fontSize: "9px" }} onClick={sonarError}>
                ERROR
              </button>
              <button type="button" className="w95-boton" style={{ padding: "2px 5px", fontSize: "9px" }} onClick={sonarCajaRegistradora}>
                CAJA
              </button>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <strong>Tema música:</strong>
            <div style={{ display: "flex", gap: "3px" }}>
              {(["menu", "gestion", "partido"] as TemaMusica[]).map((tema) => (
                <button
                  key={tema}
                  type="button"
                  className={`w95-boton ${temaPrueba === tema ? "w95-boton-verde" : ""}`}
                  style={{ padding: "2px 6px", fontSize: "9px" }}
                  onClick={() => {
                    sonarClick();
                    setTemaPrueba(tema);
                    setTemaMusica(tema);
                  }}
                >
                  {tema.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "6px",
            }}
          >
            <button
              type="button"
              className="w95-boton w95-boton-verde"
              onClick={() => {
                sonarConfirmar();
                onCerrar();
              }}
            >
              GUARDAR Y CERRAR
            </button>
          </div>
        </div>
      </VentanaW95>
    </div>
  );
};
