import React, { useMemo, useState } from "react";
import { DegradadoTramado } from "../components/DegradadoTramado";
import { EquipacionClub } from "../components/EquipacionClub";
import { EscudoClub } from "../components/EscudoClub";
import { VentanaW95 } from "../components/VentanaW95";
import {
  calcularExigenciaDirectiva,
  calcularPresupuestoInicial,
  formatearDinero,
} from "../engine/economia";
import { generarPlantillaClub } from "../engine/generadorPlantillas";
import {
  crearNuevaPartida,
  formatearEstrellas,
  guardarPartida,
  normalizarClubSlug,
  obtenerClubesActivos,
} from "../engine/guardado";
import { sonarClick, sonarConfirmar } from "../engine/sonido";
import type {
  ClubJSON,
  OpcionesSistema,
  PartidaGuardada,
  RanuraGuardado,
} from "../types/juego";

interface SeleccionClubProps {
  opciones: OpcionesSistema;
  onCancelar: () => void;
  onFirmarContrato: (partida: PartidaGuardada) => void;
}

export const SeleccionClub: React.FC<SeleccionClubProps> = ({
  opciones,
  onCancelar,
  onFirmarContrato,
}) => {
  const clubesActivos = useMemo(() => obtenerClubesActivos(), []);
  const [filtroComarca, setFiltroComarca] = useState<string>("TODAS");
  const [filtroMunicipio, setFiltroMunicipio] = useState<string>("TODOS");
  const [filtroEstrellasMin, setFiltroEstrellasMin] = useState<number>(0);
  const [nombreManager, setNombreManager] = useState<string>("Rafael Gato");
  const [ranuraDestino, setRanuraDestino] =
    useState<RanuraGuardado>("save_slot_1");

  const comarcas = useMemo(
    () => ["TODAS", ...Array.from(new Set(clubesActivos.map((c) => c.comarca))).sort()],
    [clubesActivos]
  );

  const municipios = useMemo(
    () => ["TODOS", ...Array.from(new Set(clubesActivos.map((c) => c.municipio))).sort()],
    [clubesActivos]
  );

  const filtrados = useMemo(
    () =>
      clubesActivos.filter((c) => {
        if (filtroComarca !== "TODAS" && c.comarca !== filtroComarca) return false;
        if (filtroMunicipio !== "TODOS" && c.municipio !== filtroMunicipio) return false;
        if (c.estrellas < filtroEstrellasMin) return false;
        return true;
      }),
    [clubesActivos, filtroComarca, filtroMunicipio, filtroEstrellasMin]
  );

  const [clubKeySel, setClubKeySel] = useState<string>(
    clubesActivos[0]?.club_key ?? ""
  );

  const clubActual: ClubJSON | undefined = useMemo(
    () =>
      filtrados.find((c) => c.club_key === clubKeySel) ??
      filtrados[0] ??
      clubesActivos[0],
    [filtrados, clubKeySel, clubesActivos]
  );

  const slugActual = clubActual ? normalizarClubSlug(clubActual.club_key) : "";

  const plantillaPreview = useMemo(() => {
    if (!clubActual) return [];
    return generarPlantillaClub(slugActual, clubActual.estrellas);
  }, [clubActual, slugActual]);

  const presupuestoInicial = clubActual
    ? calcularPresupuestoInicial(clubActual.estrellas, clubActual.estadio.aforo)
    : 0;

  const coloresFondo: [string, string] = clubActual
    ? [
        clubActual.colores_hex.camiseta_principal,
        clubActual.colores_hex.camiseta_secundario,
      ]
    : ["#005a24", "#003d18"];

  const handleFirmar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clubActual) return;
    const nueva = crearNuevaPartida(clubActual, nombreManager, ranuraDestino);
    const guardada = guardarPartida(nueva, ranuraDestino);
    guardarPartida(guardada, "autosave");
    sonarConfirmar();
    onFirmarContrato(guardada);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "800px",
        height: "600px",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#04160b",
      }}
    >
      <DegradadoTramado
        colores={coloresFondo}
        direccion="vertical"
        ancho={800}
        alto={600}
        escalaPixel={2}
        style={{ position: "absolute", inset: 0, zIndex: 0, opacity: 0.72 }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background:
            "radial-gradient(circle at center, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.65) 100%)",
          pointerEvents: "none",
        }}
      />

      <VentanaW95
        titulo="NUEVA TEMPORADA — SELECCIÓN DE CLUB Y FIRMA DE CONTRATO"
        ancho={770}
        alto={550}
        coloresTitulo={["#004a20", "#1084d0"]}
        onCerrar={onCancelar}
        style={{ position: "relative", zIndex: 5 }}
      >
        <form
          onSubmit={handleFirmar}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Filtros de selección */}
          <div
            className="w95-panel-saliente"
            style={{
              padding: "6px 8px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "10px",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <strong>Comarca:</strong>
              <select
                className="w95-input"
                value={filtroComarca}
                onChange={(e) => setFiltroComarca(e.target.value)}
                style={{ fontSize: "10px", padding: "2px" }}
              >
                {comarcas.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <strong>Municipio:</strong>
              <select
                className="w95-input"
                value={filtroMunicipio}
                onChange={(e) => setFiltroMunicipio(e.target.value)}
                style={{ fontSize: "10px", padding: "2px" }}
              >
                {municipios.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <strong>Estrellas mín.:</strong>
              <select
                className="w95-input"
                value={filtroEstrellasMin}
                onChange={(e) => setFiltroEstrellasMin(Number(e.target.value))}
                style={{ fontSize: "10px", padding: "2px" }}
              >
                {[0, 1, 2, 2.5, 3, 4].map((v) => (
                  <option key={v} value={v}>
                    {v === 0 ? "Todas" : `${v}★+`}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "220px 1fr",
              gap: "8px",
              padding: "8px",
              overflow: "hidden",
            }}
          >
            {/* Lista de clubes disponibles */}
            <div
              className="w95-panel-hundido"
              style={{
                backgroundColor: "#ffffff",
                padding: "4px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "3px",
              }}
            >
              {filtrados.map((club) => {
                const sel = clubActual?.club_key === club.club_key;
                return (
                  <button
                    key={club.club_key}
                    type="button"
                    onClick={() => {
                      sonarClick();
                      setClubKeySel(club.club_key);
                    }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "6px",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: "inherit",
                      fontSize: "11px",
                      fontWeight: sel ? "bold" : "normal",
                      backgroundColor: sel ? "#000080" : "#f2f5f3",
                      color: sel ? "#ffffff" : "#000000",
                    }}
                  >
                    <span>{club.club_key}</span>
                    <span>{club.estrellas}★</span>
                  </button>
                );
              })}
            </div>

            {/* Ficha contractual + Plantilla inicial */}
            {clubActual && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  overflow: "hidden",
                }}
              >
                <div
                  className="w95-panel-saliente"
                  style={{
                    padding: "8px",
                    display: "grid",
                    gridTemplateColumns: "78px 1fr 140px",
                    gap: "10px",
                    alignItems: "center",
                  }}
                >
                  <EscudoClub
                    clubKey={clubActual.club_key}
                    slug={slugActual}
                    coloresHex={clubActual.colores_hex}
                    tamano={76}
                  />

                  <div style={{ fontSize: "11px", lineHeight: "1.45" }}>
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: "bold",
                        color: "#000080",
                      }}
                    >
                      {clubActual.nombre_oficial_completo}
                    </div>
                    <div>
                      <strong>Nivel:</strong>{" "}
                      {formatearEstrellas(clubActual.estrellas)} •{" "}
                      <strong>Estadio:</strong> {clubActual.estadio.nombre} (
                      {clubActual.estadio.aforo.toLocaleString("es-ES")})
                    </div>
                    <div>
                      <strong>Presupuesto inicial:</strong>{" "}
                      <span style={{ color: "#006b2e", fontWeight: "bold" }}>
                        {formatearDinero(presupuestoInicial, opciones.moneda)}
                      </span>
                    </div>
                    <div>
                      <strong>Objetivo directiva:</strong>{" "}
                      {calcularExigenciaDirectiva(clubActual.estrellas)}
                    </div>
                  </div>

                  <EquipacionClub
                    clubKey={clubActual.club_key}
                    slug={slugActual}
                    coloresHex={clubActual.colores_hex}
                    coloresTexto={clubActual.colores_equipacion}
                    equipador={clubActual.equipador}
                    compacto={true}
                  />
                </div>

                {/* Plantilla inicial generada */}
                <div
                  className="w95-panel-hundido"
                  style={{
                    flex: 1,
                    backgroundColor: "#ffffff",
                    overflowY: "auto",
                    padding: "4px",
                  }}
                >
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "10px",
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          backgroundColor: "#004a20",
                          color: "#ffffff",
                          textAlign: "left",
                        }}
                      >
                        <th style={{ padding: "3px 5px" }}>#</th>
                        <th style={{ padding: "3px 5px" }}>PLANTILLA INICIAL</th>
                        <th style={{ padding: "3px 5px" }}>POS</th>
                        <th style={{ padding: "3px 5px" }}>EDAD</th>
                        <th style={{ padding: "3px 5px" }}>MED</th>
                        <th style={{ padding: "3px 5px" }}>SALARIO/SEM</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plantillaPreview.map((j) => (
                        <tr
                          key={j.id}
                          style={{
                            backgroundColor: j.titular ? "#f5fff8" : "#f2f2f2",
                            borderBottom: "1px solid #e0e6e1",
                            fontWeight: j.titular ? "bold" : "normal",
                          }}
                        >
                          <td style={{ padding: "2px 5px" }}>{j.dorsal}</td>
                          <td style={{ padding: "2px 5px" }}>{j.nombre}</td>
                          <td style={{ padding: "2px 5px" }}>{j.posicion}</td>
                          <td style={{ padding: "2px 5px" }}>{j.edad}</td>
                          <td style={{ padding: "2px 5px" }}>{j.media}</td>
                          <td style={{ padding: "2px 5px" }}>
                            {formatearDinero(j.salarioSemanal, opciones.moneda)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Barra inferior de firma de contrato */}
          <div
            className="w95-panel-saliente"
            style={{
              padding: "6px 10px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <label style={{ fontSize: "11px", fontWeight: "bold" }}>
                MÁNAGER:{" "}
                <input
                  type="text"
                  className="w95-input"
                  maxLength={24}
                  value={nombreManager}
                  onChange={(e) => setNombreManager(e.target.value)}
                  style={{ width: "145px", fontSize: "11px" }}
                />
              </label>
              <label style={{ fontSize: "11px", fontWeight: "bold" }}>
                RANURA:{" "}
                <select
                  className="w95-input"
                  value={ranuraDestino}
                  onChange={(e) =>
                    setRanuraDestino(e.target.value as RanuraGuardado)
                  }
                  style={{ fontSize: "11px" }}
                >
                  <option value="save_slot_1">Ranura 1 (save_slot_1)</option>
                  <option value="save_slot_2">Ranura 2 (save_slot_2)</option>
                  <option value="save_slot_3">Ranura 3 (save_slot_3)</option>
                </select>
              </label>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="w95-boton"
                onClick={() => {
                  sonarClick();
                  onCancelar();
                }}
              >
                CANCELAR
              </button>
              <button
                type="submit"
                className="w95-boton w95-boton-verde"
                disabled={!clubActual}
              >
                FIRMAR CONTRATO »
              </button>
            </div>
          </div>
        </form>
      </VentanaW95>
    </div>
  );
};
