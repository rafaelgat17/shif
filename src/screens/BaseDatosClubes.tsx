import React, { useMemo, useState } from "react";
import { DegradadoTramado } from "../components/DegradadoTramado";
import { EquipacionClub } from "../components/EquipacionClub";
import { EscudoClub } from "../components/EscudoClub";
import { VentanaW95 } from "../components/VentanaW95";
import {
  CLUBES_JSON,
  formatearEstrellas,
  normalizarClubSlug,
} from "../engine/guardado";
import { sonarClick } from "../engine/sonido";
import type { ClubJSON } from "../types/juego";

interface BaseDatosClubesProps {
  onVolver: () => void;
}

export const MarcoEstadioRetro: React.FC<{
  club: ClubJSON;
  slug: string;
  alto?: number;
}> = ({ club, slug, alto = 112 }) => {
  const [slugFallido, setSlugFallido] = useState<string | null>(null);
  const falloEstadio = slugFallido === slug;

  const rutaEstadio = `/img/estadios/${slug}.png`;

  return (
    <div
      className="w95-panel-hundido"
      style={{
        height: `${alto}px`,
        backgroundColor: "#14261a",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {!falloEstadio ? (
        <img
          src={rutaEstadio}
          alt={club.estadio.nombre}
          draggable={false}
          onError={() => setSlugFallido(slug)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            imageRendering: "pixelated",
          }}
        />
      ) : (
        <div
          style={{
            padding: "8px",
            textAlign: "center",
            color: "#d4f7e0",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "4px",
          }}
        >
          <div style={{ fontSize: "11px", fontWeight: "bold", color: "#ffe082" }}>
            🏟 {club.estadio.nombre}
          </div>
          <div style={{ fontSize: "9px", color: "#a5ccb3" }}>
            ESTADIOS/{slug}.png
          </div>
          <div style={{ fontSize: "9px", color: "#80b894" }}>
            (Sube tu ilustración pixel/retro aquí)
          </div>
        </div>
      )}

      {club.estadio.inventado && (
        <span
          style={{
            position: "absolute",
            top: "4px",
            right: "4px",
            backgroundColor: "#d8a848",
            color: "#1a1000",
            fontSize: "9px",
            fontWeight: "bold",
            padding: "1px 5px",
            border: "1px solid #000000",
          }}
        >
          ESTADIO FICTICIO
        </span>
      )}
    </div>
  );
};

export const BaseDatosClubes: React.FC<BaseDatosClubesProps> = ({
  onVolver,
}) => {
  const [busqueda, setBusqueda] = useState<string>("");
  const [filtroComarca, setFiltroComarca] = useState<string>("TODAS");
  const [filtroMunicipio, setFiltroMunicipio] = useState<string>("TODOS");
  const [filtroEstado, setFiltroEstado] = useState<string>("TODOS");
  const [filtroEstrellasMin, setFiltroEstrellasMin] = useState<number>(0);

  const comarcas = useMemo(() => {
    const set = new Set(CLUBES_JSON.map((c) => c.comarca));
    return ["TODAS", ...Array.from(set).sort()];
  }, []);

  const municipios = useMemo(() => {
    const set = new Set(CLUBES_JSON.map((c) => c.municipio));
    return ["TODOS", ...Array.from(set).sort()];
  }, []);

  const estados = useMemo(() => {
    const set = new Set(CLUBES_JSON.map((c) => c.estado));
    return ["TODOS", ...Array.from(set).sort()];
  }, []);

  const clubesFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return CLUBES_JSON.filter((c) => {
      if (
        q &&
        !c.club_key.toLowerCase().includes(q) &&
        !c.nombre_oficial_completo.toLowerCase().includes(q) &&
        !c.municipio.toLowerCase().includes(q) &&
        !(c.barrio_distrito_pedania ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filtroComarca !== "TODAS" && c.comarca !== filtroComarca) return false;
      if (filtroMunicipio !== "TODOS" && c.municipio !== filtroMunicipio) {
        return false;
      }
      if (filtroEstado !== "TODOS" && c.estado !== filtroEstado) return false;
      if (c.estrellas < filtroEstrellasMin) return false;
      return true;
    });
  }, [
    busqueda,
    filtroComarca,
    filtroMunicipio,
    filtroEstado,
    filtroEstrellasMin,
  ]);

  const [clubSeleccionadoKey, setClubSeleccionadoKey] = useState<string>(
    CLUBES_JSON[0]?.club_key ?? ""
  );

  const clubActual: ClubJSON | undefined = useMemo(
    () =>
      clubesFiltrados.find((c) => c.club_key === clubSeleccionadoKey) ??
      clubesFiltrados[0] ??
      CLUBES_JSON[0],
    [clubesFiltrados, clubSeleccionadoKey]
  );

  const slugActual = clubActual ? normalizarClubSlug(clubActual.club_key) : "";

  const coloresFondo: [string, string] = clubActual
    ? [
        clubActual.colores_hex.camiseta_principal,
        clubActual.colores_hex.camiseta_secundario,
      ]
    : ["#005a24", "#003d18"];

  return (
    <div
      style={{
        position: "relative",
        width: "800px",
        height: "600px",
        overflow: "hidden",
        backgroundColor: "#04160b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Fondo dinámico Bayer 4x4 generado con los colores reales del club seleccionado */}
      <DegradadoTramado
        colores={coloresFondo}
        direccion="vertical"
        ancho={800}
        alto={600}
        escalaPixel={2}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          opacity: 0.72,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background:
            "radial-gradient(circle at center, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.62) 100%)",
          pointerEvents: "none",
        }}
      />

      <VentanaW95
        titulo="ENCICLOPEDIA HISPALENSE — BASE DE DATOS DE CLUBES"
        ancho={774}
        alto={554}
        coloresTitulo={["#004a20", "#1084d0"]}
        onCerrar={onVolver}
        style={{ position: "relative", zIndex: 5 }}
      >
        {/* Barra superior de filtros */}
        <div
          className="w95-panel-saliente"
          style={{
            padding: "6px 8px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "6px",
            fontSize: "10px",
          }}
        >
          <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <strong>Buscar:</strong>
            <input
              type="text"
              className="w95-input"
              placeholder="Nombre, barrio, municipio..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{ width: "150px", fontSize: "10px", padding: "2px 4px" }}
            />
          </label>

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
              style={{ fontSize: "10px", padding: "2px", maxWidth: "120px" }}
            >
              {municipios.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <strong>Estado:</strong>
            <select
              className="w95-input"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              style={{ fontSize: "10px", padding: "2px" }}
            >
              {estados.map((est) => (
                <option key={est} value={est}>
                  {est}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <strong>Mín. ★:</strong>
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

        {/* Contenido en 2 columnas: Explorador lateral + Ficha completa */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "225px 1fr",
            gap: "8px",
            padding: "8px",
            overflow: "hidden",
          }}
        >
          {/* Lista lateral */}
          <div
            className="w95-panel-hundido"
            style={{
              backgroundColor: "#ffffff",
              overflowY: "auto",
              padding: "4px",
              display: "flex",
              flexDirection: "column",
              gap: "3px",
            }}
          >
            <div
              style={{
                backgroundColor: "#000080",
                color: "#ffffff",
                fontSize: "10px",
                fontWeight: "bold",
                padding: "3px 6px",
              }}
            >
              CLUBES ENCONTRADOS ({clubesFiltrados.length})
            </div>

            {clubesFiltrados.length === 0 ? (
              <div style={{ padding: "12px", fontSize: "11px", color: "#555555" }}>
                Sin coincidencias con los filtros actuales.
              </div>
            ) : (
              clubesFiltrados.map((club) => {
                const activo = clubActual?.club_key === club.club_key;
                return (
                  <button
                    key={club.club_key}
                    type="button"
                    onClick={() => {
                      sonarClick();
                      setClubSeleccionadoKey(club.club_key);
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "6px",
                      padding: "5px 6px",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: "inherit",
                      fontSize: "11px",
                      fontWeight: activo ? "bold" : "normal",
                      backgroundColor: activo ? "#000080" : "#f2f5f3",
                      color: activo ? "#ffffff" : "#000000",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        overflow: "hidden",
                      }}
                    >
                      <span
                        style={{
                          width: "10px",
                          height: "10px",
                          border: "1px solid #000000",
                          background: `linear-gradient(135deg, ${club.colores_hex.camiseta_principal} 50%, ${club.colores_hex.camiseta_secundario} 50%)`,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {club.club_key}
                      </span>
                    </span>
                    <span style={{ fontSize: "10px", flexShrink: 0 }}>
                      {club.estrellas}★
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Ficha completa del club */}
          {clubActual ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                overflowY: "auto",
              }}
            >
              {/* Cabecera institucional con Escudo + Datos clave */}
              <div
                className="w95-panel-saliente"
                style={{
                  padding: "10px",
                  display: "flex",
                  gap: "12px",
                  alignItems: "center",
                }}
              >
                <EscudoClub
                  clubKey={clubActual.club_key}
                  slug={slugActual}
                  coloresHex={clubActual.colores_hex}
                  tamano={86}
                />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "8px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "15px",
                          fontWeight: "bold",
                          color: "#000080",
                        }}
                      >
                        {clubActual.nombre_oficial_completo}
                      </div>
                      <div style={{ fontSize: "11px", fontWeight: "bold", color: "#2d4a36" }}>
                        Clave: {clubActual.club_key} • Estado: {clubActual.estado}
                      </div>
                    </div>
                    <div
                      style={{
                        backgroundColor: "#003d18",
                        color: "#ffe082",
                        padding: "3px 8px",
                        fontWeight: "bold",
                        fontSize: "11px",
                        border: "1px solid #000000",
                        flexShrink: 0,
                      }}
                    >
                      {formatearEstrellas(clubActual.estrellas)}
                    </div>
                  </div>

                  <div
                    className="w95-panel-hundido"
                    style={{
                      marginTop: "8px",
                      padding: "6px 8px",
                      backgroundColor: "#f7faf8",
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "4px 12px",
                      fontSize: "11px",
                    }}
                  >
                    <div>
                      <strong>Fundación:</strong> {clubActual.ano_fundacion}
                    </div>
                    <div>
                      <strong>Presidente:</strong> {clubActual.presidente}
                    </div>
                    <div>
                      <strong>Municipio:</strong> {clubActual.municipio}
                    </div>
                    <div>
                      <strong>Comarca:</strong> {clubActual.comarca}
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <strong>Barrio / Distrito / Pedanía:</strong>{" "}
                      {clubActual.barrio_distrito_pedania ?? "Núcleo principal"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Equipación + Estadio */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "185px 1fr",
                  gap: "8px",
                  flex: 1,
                }}
              >
                <div
                  className="w95-panel-saliente"
                  style={{
                    padding: "8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      fontSize: "11px",
                      color: "#000080",
                      borderBottom: "1px solid #808080",
                      paddingBottom: "3px",
                    }}
                  >
                    EQUIPACIÓN OFICIAL
                  </div>
                  <EquipacionClub
                    clubKey={clubActual.club_key}
                    slug={slugActual}
                    coloresHex={clubActual.colores_hex}
                    coloresTexto={clubActual.colores_equipacion}
                    equipador={clubActual.equipador}
                  />
                </div>

                <div
                  className="w95-panel-saliente"
                  style={{
                    padding: "8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: "bold",
                      fontSize: "11px",
                      color: "#000080",
                      borderBottom: "1px solid #808080",
                      paddingBottom: "3px",
                    }}
                  >
                    ESTADIO Y TERRENO DE JUEGO
                  </div>

                  <MarcoEstadioRetro club={clubActual} slug={slugActual} alto={120} />

                  <div
                    className="w95-panel-hundido"
                    style={{
                      padding: "6px 8px",
                      backgroundColor: "#f7faf8",
                      fontSize: "11px",
                      lineHeight: "1.45",
                    }}
                  >
                    <div>
                      <strong>Nombre:</strong> {clubActual.estadio.nombre}
                    </div>
                    <div>
                      <strong>Aforo:</strong>{" "}
                      {clubActual.estadio.aforo.toLocaleString("es-ES")} localidades
                    </div>
                    <div>
                      <strong>Dirección:</strong> {clubActual.estadio.direccion}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Pie */}
        <div
          className="w95-panel-saliente"
          style={{
            padding: "5px 8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "10px", color: "#222222" }}>
            Datos cargados dinámicamente desde <code>src/data/clubes.json</code> (slug:{" "}
            <code>{slugActual}</code>)
          </span>
          <button
            type="button"
            className="w95-boton"
            onClick={() => {
              sonarClick();
              onVolver();
            }}
          >
            VOLVER AL MENÚ
          </button>
        </div>
      </VentanaW95>
    </div>
  );
};
