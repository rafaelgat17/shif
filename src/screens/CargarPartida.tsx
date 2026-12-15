import React, { useRef, useState } from "react";
import { VentanaW95 } from "../components/VentanaW95";
import { formatearDinero } from "../engine/economia";
import {
  RANURAS_GUARDADO,
  eliminarRanura,
  exportarPartidaJSON,
  guardarPartida,
  importarPartidaJSON,
  listarRanurasGuardadas,
} from "../engine/guardado";
import { sonarClick, sonarConfirmar, sonarError } from "../engine/sonido";
import type {
  OpcionesSistema,
  PartidaGuardada,
  RanuraGuardado,
} from "../types/juego";

interface CargarPartidaProps {
  opciones: OpcionesSistema;
  onCerrar: () => void;
  onCargarPartida: (partida: PartidaGuardada) => void;
}

const NOMBRES_RANURAS: Record<RanuraGuardado, string> = {
  autosave: "AUTOGUARDADO (autosave)",
  save_slot_1: "RANURA 1 (save_slot_1)",
  save_slot_2: "RANURA 2 (save_slot_2)",
  save_slot_3: "RANURA 3 (save_slot_3)",
};

export const CargarPartida: React.FC<CargarPartidaProps> = ({
  opciones,
  onCerrar,
  onCargarPartida,
}) => {
  const [ranuras, setRanuras] = useState<
    Record<RanuraGuardado, PartidaGuardada | null>
  >(() => listarRanurasGuardadas());
  const [mensaje, setMensaje] = useState<string>(
    "Selecciona una ranura guardada en localStorage o importa un archivo .json."
  );
  const inputFileRef = useRef<HTMLInputElement | null>(null);

  const refrescar = () => {
    setRanuras(listarRanurasGuardadas());
  };

  const handleImportarArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const contenido = typeof reader.result === "string" ? reader.result : "";
      const importada = importarPartidaJSON(contenido);
      if (!importada) {
        sonarError();
        setMensaje("El archivo .json no es una partida válida de SHIF.");
        return;
      }
      const guardada = guardarPartida(importada, importada.ranura ?? "save_slot_1");
      refrescar();
      sonarConfirmar();
      setMensaje(`Partida importada en ${guardada.ranura}.`);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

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
        titulo="CARGAR PARTIDA — RANURAS LOCALES (localStorage)"
        ancho={610}
        onCerrar={onCerrar}
      >
        <div
          style={{
            padding: "10px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {RANURAS_GUARDADO.map((slot) => {
            const partida = ranuras[slot];
            const club = partida?.clubes[partida.clubJugadorSlug];

            return (
              <div
                key={slot}
                className="w95-panel-saliente"
                style={{
                  padding: "8px 10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: "bold",
                      color: "#000080",
                    }}
                  >
                    {NOMBRES_RANURAS[slot]}
                  </div>
                  {partida ? (
                    <div style={{ fontSize: "11px", marginTop: "2px" }}>
                      <strong>{club?.datos.club_key ?? partida.clubJugadorSlug}</strong>{" "}
                      • Mánager: {partida.manager} • Temp. {partida.temporada} (J
                      {partida.jornadaActual}) •{" "}
                      {formatearDinero(partida.presupuesto, opciones.moneda)}
                      <div style={{ fontSize: "10px", color: "#444444" }}>
                        Guardado: {partida.fechaGuardado}
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: "11px", color: "#666666", marginTop: "2px" }}>
                      — Ranura vacía —
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", gap: "4px", flexShrink: 0 }}>
                  {partida && (
                    <>
                      <button
                        type="button"
                        className="w95-boton w95-boton-verde"
                        onClick={() => {
                          sonarConfirmar();
                          onCargarPartida(partida);
                        }}
                      >
                        CARGAR
                      </button>
                      <button
                        type="button"
                        className="w95-boton"
                        onClick={() => {
                          sonarClick();
                          exportarPartidaJSON(partida);
                          setMensaje(`Archivo .json exportado desde ${slot}.`);
                        }}
                      >
                        EXPORTAR
                      </button>
                      <button
                        type="button"
                        className="w95-boton"
                        onClick={() => {
                          sonarError();
                          eliminarRanura(slot);
                          refrescar();
                          setMensaje(`Ranura ${slot} borrada.`);
                        }}
                      >
                        BORRAR
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          <div
            className="w95-panel-hundido"
            style={{
              padding: "4px 8px",
              backgroundColor: "#ffffff",
              fontSize: "10px",
            }}
          >
            {mensaje}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "2px",
            }}
          >
            <div>
              <input
                ref={inputFileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportarArchivo}
                style={{ display: "none" }}
              />
              <button
                type="button"
                className="w95-boton"
                onClick={() => {
                  sonarClick();
                  inputFileRef.current?.click();
                }}
              >
                IMPORTAR PARTIDA (.JSON)
              </button>
            </div>

            <button
              type="button"
              className="w95-boton"
              onClick={() => {
                sonarClick();
                onCerrar();
              }}
            >
              CERRAR
            </button>
          </div>
        </div>
      </VentanaW95>
    </div>
  );
};
