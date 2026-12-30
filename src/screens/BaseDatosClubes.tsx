import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EquipacionSVG } from "../components/EquipacionSVG";
import {
  BarraAtributo,
  BarraProgreso,
  BotonSecundario,
  Estrellas,
  InsigniaHistorico,
  MiniColores,
  Panel,
  Ventana,
  type TipoAtributo,
} from "../components/ui";
import clubesRaw from "../data/clubes.json";
import divisionesRaw from "../data/divisiones.json";
import {
  cargarYValidarClubesV2,
  type ClubV2,
  type ColoresHexV2,
} from "../engine/clubesV2";
import {
  generarPlantillaClubV2,
  type JugadorV2,
  type PosicionJugadorV2,
} from "../engine/jugadoresV2";
import { sonarClick } from "../engine/sonido";
import "../styles/base-datos.css";
import type { ClubJSON } from "../types/juego";

interface BaseDatosClubesProps {
  onVolver: () => void;
}

const ORDEN_POSICIONES: Record<PosicionJugadorV2, number> = {
  POR: 0,
  DEF: 1,
  MED: 2,
  DEL: 3,
};

const ATRIBUTOS_ORDEN: TipoAtributo[] = [
  "velocidad",
  "resistencia",
  "agresividad",
  "regate",
  "pase",
  "tiro",
  "entrada",
  "porteria",
];

const OPCIONES_ESTRELLAS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

function obtenerIniciales(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter((p) => p.length > 0);
  if (palabras.length === 0) return "SH";
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return (palabras[0][0] + palabras[1][0]).toUpperCase();
}

function formatearDecimalEs(valor: number): string {
  return valor.toFixed(1).replace(".", ",");
}

/**
 * Convierte rutas escritas desde la raíz del proyecto (ej. "sevilla-hispalis-imperial-futbol/public/img/...")
 * a rutas públicas servidas por Vite ("/img/...").
 */
function normalizarRutaPublica(ruta: string): string {
  const limpia = ruta.trim().replace(/\\/g, "/");
  if (!limpia) return "";
  if (/^(https?:|data:)/i.test(limpia)) return limpia;

  const sinPrefijo = limpia
    .replace(/^\/?sevilla-hispalis-imperial-futbol\/public\//i, "/")
    .replace(/^\/?public\//i, "/");

  return sinPrefijo.startsWith("/") ? sinPrefijo : `/${sinPrefijo}`;
}

function obtenerCandidatosEscudo(club: ClubV2): string[] {
  const lista: string[] = [];
  const agregar = (ruta: string) => {
    const n = normalizarRutaPublica(ruta);
    if (n && !lista.includes(n)) lista.push(n);
  };

  if (club.escudo) agregar(club.escudo);

  const idGuionBajo = club.id.replace(/-/g, "_");
  agregar(`/img/escudos/${idGuionBajo}.png`);
  agregar(`/img/escudos/${idGuionBajo}.jpeg`);
  agregar(`/img/escudos/${idGuionBajo}.jpg`);
  agregar(`/img/escudos/${club.id}.png`);
  agregar(`/img/escudos/${club.id}.jpeg`);
  agregar(`/img/escudos/${club.id}.svg`);

  return lista;
}

function obtenerCandidatosEstadio(club: ClubV2): string[] {
  const lista: string[] = [];
  const agregar = (ruta: string) => {
    const n = normalizarRutaPublica(ruta);
    if (n && !lista.includes(n)) lista.push(n);
  };

  if (club.estadio.foto) agregar(club.estadio.foto);

  const idGuionBajo = club.estadio.id.replace(/-/g, "_");
  agregar(`/img/estadios/${club.estadio.id}.png`);
  agregar(`/img/estadios/${idGuionBajo}.png`);
  agregar(`/img/estadios/${club.estadio.id}.jpg`);
  agregar(`/img/estadios/${idGuionBajo}.jpg`);

  return lista;
}

/**
 * Componente legado mantenido para compatibilidad con PanelManager.tsx.
 */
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
            {club.estadio.nombre}
          </div>
          <div style={{ fontSize: "9px", color: "#a5ccb3" }}>
            ESTADIOS/{slug}.png
          </div>
          <div style={{ fontSize: "9px", color: "#80b894" }}>
            (Imagen de estadio pendiente)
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

const EscudoPlaceholderSVG: React.FC<{
  clubKey: string;
  coloresHex: ColoresHexV2;
  esHistorico: boolean;
}> = ({ clubKey, coloresHex, esHistorico }) => {
  const iniciales = obtenerIniciales(clubKey);
  const borde = esHistorico ? "#b88208" : "#132a3e";

  return (
    <svg
      width="56"
      height="58"
      viewBox="0 0 60 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Marcador de escudo de ${clubKey}`}
    >
      <path
        d="M8 6 H52 V32 Q52 50 30 60 Q8 50 8 32 Z"
        fill={coloresHex.camiseta_principal}
        stroke={borde}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M30 8 H50 V31 Q50 47 30 57 Z"
        fill={coloresHex.camiseta_secundario}
        opacity="0.92"
      />
      <rect
        x="12"
        y="22"
        width="36"
        height="18"
        rx="4"
        fill="rgba(255,255,255,0.9)"
        stroke={borde}
        strokeWidth="1.5"
      />
      <text
        x="30"
        y="35"
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill="#132a3e"
        fontFamily="Segoe UI, Trebuchet MS, sans-serif"
      >
        {iniciales}
      </text>
    </svg>
  );
};

const EstadioPlaceholderSVG: React.FC<{
  club: ClubV2;
}> = ({ club }) => {
  const principal = club.colores_hex.camiseta_principal;
  const secundario = club.colores_hex.camiseta_secundario;

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 360 112"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Marcador de foto de ${club.estadio.nombre}`}
    >
      <defs>
        <linearGradient id={`cielo-${club.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b4f7a" />
          <stop offset="100%" stopColor="#6fa8d6" />
        </linearGradient>
      </defs>
      {/* Cielo */}
      <rect width="360" height="58" fill={`url(#cielo-${club.id})`} />
      {/* Gradas fondo */}
      <rect x="0" y="34" width="360" height="24" fill={principal} />
      <rect x="0" y="42" width="360" height="6" fill={secundario} opacity="0.88" />
      <rect x="0" y="52" width="360" height="6" fill="#0d2233" opacity="0.45" />
      {/* Césped */}
      <rect x="0" y="58" width="360" height="54" fill="#1e7d3c" />
      <rect x="0" y="58" width="45" height="54" fill="#248f46" />
      <rect x="90" y="58" width="45" height="54" fill="#248f46" />
      <rect x="180" y="58" width="45" height="54" fill="#248f46" />
      <rect x="270" y="58" width="45" height="54" fill="#248f46" />
      {/* Líneas del campo */}
      <line x1="20" y1="68" x2="340" y2="68" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
      <line x1="180" y1="68" x2="180" y2="112" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
      <circle cx="180" cy="96" r="18" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
      {/* Cartel informativo */}
      <rect
        x="72"
        y="36"
        width="216"
        height="40"
        rx="8"
        fill="rgba(10,32,54,0.84)"
        stroke="#cfe0ee"
        strokeWidth="1.5"
      />
      <text
        x="180"
        y="53"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill="#fff1a8"
        fontFamily="Segoe UI, Trebuchet MS, sans-serif"
      >
        {club.estadio.nombre.length > 34
          ? `${club.estadio.nombre.slice(0, 33)}...`
          : club.estadio.nombre}
      </text>
      <text
        x="180"
        y="68"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="600"
        fill="#dcebf7"
        fontFamily="Segoe UI, Trebuchet MS, sans-serif"
      >
        FOTO DE ESTADIO PENDIENTE
      </text>
    </svg>
  );
};

const FotoJugadorPlaceholderSVG: React.FC<{
  coloresHex: ColoresHexV2;
  nombre: string;
}> = ({ coloresHex, nombre }) => (
  <svg
    width="54"
    height="54"
    viewBox="0 0 60 60"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={`Marcador de foto de ${nombre}`}
  >
    <rect width="60" height="60" fill="#e6eff7" />
    <circle cx="30" cy="22" r="11" fill="#8ea7be" stroke="#132a3e" strokeWidth="1.6" />
    <path
      d="M10 58 Q12 37 30 37 Q48 37 50 58 Z"
      fill={coloresHex.camiseta_principal}
      stroke="#132a3e"
      strokeWidth="1.6"
    />
    <path d="M24 38 L30 46 L36 38 Z" fill={coloresHex.camiseta_secundario} />
  </svg>
);

const IconoEstrellaMini: React.FC = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.2l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.09 6.16 20.16l1.11-6.5-4.72-4.6 6.53-.95L12 2.2z"
      fill="#ffd859"
      stroke="#8c6600"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

type PestanaDetalle = "ficha" | "plantilla";

interface ClubConDivision {
  club: ClubV2;
  nivelDivision: number;
  nombreDivision: string;
}

export const BaseDatosClubes: React.FC<BaseDatosClubesProps> = ({
  onVolver,
}) => {
  const informe = useMemo(
    () => cargarYValidarClubesV2(clubesRaw, divisionesRaw, "clubes.json"),
    [],
  );

  const clubesConDivision = useMemo<ClubConDivision[]>(() => {
    const lista: ClubConDivision[] = [];
    const asignacion = informe.asignacion;
    if (!asignacion) return lista;

    for (const div of asignacion.divisiones) {
      for (const club of div.clubes) {
        lista.push({
          club,
          nivelDivision: div.definicion.nivel,
          nombreDivision: div.definicion.nombre,
        });
      }
    }
    for (const club of asignacion.sinAsignar) {
      lista.push({
        club,
        nivelDivision: 99,
        nombreDivision: "Sin división",
      });
    }
    return lista;
  }, [informe]);

  const [busqueda, setBusqueda] = useState<string>("");
  const [filtroDivision, setFiltroDivision] = useState<string>("TODAS");
  const [filtroComarca, setFiltroComarca] = useState<string>("TODAS");
  const [filtroEstado, setFiltroEstado] = useState<string>("TODOS");
  const [filtroEstrellasMin, setFiltroEstrellasMin] = useState<number>(0);

  const [clubSeleccionadoId, setClubSeleccionadoId] = useState<string>(
    clubesConDivision[0]?.club.id ?? "",
  );
  const [pestana, setPestana] = useState<PestanaDetalle>("ficha");
  const [jugadorSeleccionadoId, setJugadorSeleccionadoId] = useState<string | null>(
    null,
  );

  const [indiceEscudoPorClub, setIndiceEscudoPorClub] = useState<
    Record<string, number>
  >({});
  const [indiceEstadioPorId, setIndiceEstadioPorId] = useState<
    Record<string, number>
  >({});
  const [fotosJugadoresFallidas, setFotosJugadoresFallidas] = useState<
    Record<string, boolean>
  >({});

  const clubRefs = useRef<Map<string, HTMLButtonElement | null>>(new Map());
  const jugadorRowRefs = useRef<Map<string, HTMLTableRowElement | null>>(new Map());
  const tabFichaRef = useRef<HTMLButtonElement | null>(null);
  const tabPlantillaRef = useRef<HTMLButtonElement | null>(null);
  const btnVolverPlantillaRef = useRef<HTMLButtonElement | null>(null);

  const divisionesDisponibles = useMemo(() => {
    const mapa = new Map<number, string>();
    for (const item of clubesConDivision) {
      mapa.set(item.nivelDivision, item.nombreDivision);
    }
    return Array.from(mapa.entries()).sort((a, b) => a[0] - b[0]);
  }, [clubesConDivision]);

  const comarcas = useMemo(() => {
    const set = new Set(clubesConDivision.map((item) => item.club.comarca));
    return ["TODAS", ...Array.from(set).sort((a, b) => a.localeCompare(b, "es"))];
  }, [clubesConDivision]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return clubesConDivision.filter(({ club, nivelDivision }) => {
      if (filtroDivision !== "TODAS" && String(nivelDivision) !== filtroDivision) {
        return false;
      }
      if (filtroComarca !== "TODAS" && club.comarca !== filtroComarca) {
        return false;
      }
      if (filtroEstado !== "TODOS" && club.estado !== filtroEstado) {
        return false;
      }
      if (club.estrellas < filtroEstrellasMin) {
        return false;
      }
      if (q) {
        const coincide =
          club.club_key.toLowerCase().includes(q) ||
          club.nombre_oficial_completo.toLowerCase().includes(q) ||
          club.municipio.toLowerCase().includes(q) ||
          (club.barrio_distrito_pedania ?? "").toLowerCase().includes(q) ||
          club.comarca.toLowerCase().includes(q);
        if (!coincide) return false;
      }
      return true;
    });
  }, [
    clubesConDivision,
    busqueda,
    filtroDivision,
    filtroComarca,
    filtroEstado,
    filtroEstrellasMin,
  ]);

  const gruposPorDivision = useMemo(() => {
    const grupos: Array<{
      nivel: number;
      nombre: string;
      items: ClubConDivision[];
    }> = [];
    const mapa = new Map<number, { nivel: number; nombre: string; items: ClubConDivision[] }>();
    for (const item of filtrados) {
      let grupo = mapa.get(item.nivelDivision);
      if (!grupo) {
        grupo = {
          nivel: item.nivelDivision,
          nombre: item.nombreDivision,
          items: [],
        };
        mapa.set(item.nivelDivision, grupo);
        grupos.push(grupo);
      }
      grupo.items.push(item);
    }
    return grupos;
  }, [filtrados]);

  const clubActualItem = useMemo(
    () =>
      filtrados.find((i) => i.club.id === clubSeleccionadoId) ??
      filtrados[0] ??
      null,
    [filtrados, clubSeleccionadoId],
  );

  const clubActual = clubActualItem?.club ?? null;
  const esHistorico = clubActual?.estado === "Histórico";

  const plantillaActual = useMemo<JugadorV2[]>(() => {
    if (!clubActual) return [];
    const generada = generarPlantillaClubV2({
      id: clubActual.id,
      estrellas: clubActual.estrellas,
    });
    return [...generada].sort((a, b) => {
      const diffPos = ORDEN_POSICIONES[a.posicion] - ORDEN_POSICIONES[b.posicion];
      if (diffPos !== 0) return diffPos;
      return a.dorsal - b.dorsal;
    });
  }, [clubActual]);

  const indiceJugador = useMemo(() => {
    if (!jugadorSeleccionadoId) return -1;
    return plantillaActual.findIndex((j) => j.id === jugadorSeleccionadoId);
  }, [plantillaActual, jugadorSeleccionadoId]);

  const jugadorActual: JugadorV2 | null =
    indiceJugador >= 0 ? plantillaActual[indiceJugador] : null;

  const seleccionarClub = useCallback((id: string) => {
    sonarClick();
    setClubSeleccionadoId(id);
    setJugadorSeleccionadoId(null);
  }, []);

  const abrirJugador = useCallback((id: string) => {
    sonarClick();
    setJugadorSeleccionadoId(id);
  }, []);

  const cerrarJugador = useCallback(() => {
    sonarClick();
    const ultimoId = jugadorSeleccionadoId;
    setJugadorSeleccionadoId(null);
    if (ultimoId) {
      requestAnimationFrame(() => {
        jugadorRowRefs.current.get(ultimoId)?.focus();
      });
    }
  }, [jugadorSeleccionadoId]);

  const jugadorActualId = jugadorActual?.id ?? null;

  useEffect(() => {
    if (jugadorActualId) {
      btnVolverPlantillaRef.current?.focus();
    }
  }, [jugadorActualId]);

  // Navegación global con Escape (volver un nivel cada vez)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (jugadorActual) {
          cerrarJugador();
        } else {
          sonarClick();
          onVolver();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [jugadorActual, cerrarJugador, onVolver]);

  const manejarTeclaListaClubes = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idxActual: number,
  ) => {
    if (filtrados.length === 0) return;
    let siguienteIdx: number | null = null;
    if (e.key === "ArrowDown") {
      siguienteIdx = Math.min(filtrados.length - 1, idxActual + 1);
    } else if (e.key === "ArrowUp") {
      siguienteIdx = Math.max(0, idxActual - 1);
    } else if (e.key === "Home") {
      siguienteIdx = 0;
    } else if (e.key === "End") {
      siguienteIdx = filtrados.length - 1;
    }
    if (siguienteIdx !== null && siguienteIdx !== idxActual) {
      e.preventDefault();
      const target = filtrados[siguienteIdx].club;
      seleccionarClub(target.id);
      const nodo = clubRefs.current.get(target.id);
      nodo?.focus();
      nodo?.scrollIntoView({ block: "nearest" });
    }
  };

  const manejarTeclaPestanas = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      sonarClick();
      const siguiente: PestanaDetalle = pestana === "ficha" ? "plantilla" : "ficha";
      setPestana(siguiente);
      setJugadorSeleccionadoId(null);
      if (siguiente === "ficha") {
        tabFichaRef.current?.focus();
      } else {
        tabPlantillaRef.current?.focus();
      }
    }
  };

  const manejarTeclaFilaJugador = (
    e: React.KeyboardEvent<HTMLTableRowElement>,
    jugador: JugadorV2,
    idx: number,
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      abrirJugador(jugador.id);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx =
        e.key === "ArrowDown"
          ? Math.min(plantillaActual.length - 1, idx + 1)
          : Math.max(0, idx - 1);
      const nextJugador = plantillaActual[nextIdx];
      if (nextJugador) {
        const nodo = jugadorRowRefs.current.get(nextJugador.id);
        nodo?.focus();
        nodo?.scrollIntoView({ block: "nearest" });
      }
    }
  };

  const cambiarJugadorPorDelta = useCallback(
    (delta: number) => {
      if (plantillaActual.length === 0 || indiceJugador < 0) return;
      const nextIdx =
        (indiceJugador + delta + plantillaActual.length) % plantillaActual.length;
      sonarClick();
      setJugadorSeleccionadoId(plantillaActual[nextIdx].id);
    },
    [plantillaActual, indiceJugador],
  );

  const manejarTeclaFichaJugador = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      cambiarJugadorPorDelta(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      cambiarJugadorPorDelta(1);
    }
  };

  const limpiarFiltros = () => {
    sonarClick();
    setBusqueda("");
    setFiltroDivision("TODAS");
    setFiltroComarca("TODAS");
    setFiltroEstado("TODOS");
    setFiltroEstrellasMin(0);
  };

  const colorFondoA = clubActual?.colores_hex.camiseta_principal ?? "#0e63b0";
  const colorFondoB = clubActual?.colores_hex.camiseta_secundario ?? "#0a5426";

  const candidatosEscudo = useMemo(
    () => (clubActual ? obtenerCandidatosEscudo(clubActual) : []),
    [clubActual],
  );
  const idxEscudo = clubActual ? (indiceEscudoPorClub[clubActual.id] ?? 0) : 0;
  const rutaEscudo = candidatosEscudo[idxEscudo] ?? "";
  const mostrarFallbackEscudo = !clubActual || !rutaEscudo;

  const candidatosEstadio = useMemo(
    () => (clubActual ? obtenerCandidatosEstadio(clubActual) : []),
    [clubActual],
  );
  const idxEstadio = clubActual
    ? (indiceEstadioPorId[clubActual.estadio.id] ?? 0)
    : 0;
  const rutaEstadio = candidatosEstadio[idxEstadio] ?? "";
  const mostrarFallbackEstadio = !clubActual || !rutaEstadio;

  return (
    <div className="ds-scope bbdd-raiz">
      <div
        aria-hidden="true"
        className="bbdd-fondo-gradiente"
        style={{
          background: `linear-gradient(155deg, ${colorFondoA} 0%, ${colorFondoB} 100%)`,
        }}
      />
      <div aria-hidden="true" className="bbdd-fondo-velo" />

      <Ventana
        titulo="Base de Datos de Clubes"
        className="bbdd-ventana"
        onCerrar={() => {
          sonarClick();
          onVolver();
        }}
        pie={
          <>
            <span className="bbdd-pie-info">
              {informe.validacionClubes.validos} clubes válidos en divisiones
              {informe.validacionClubes.invalidos > 0
                ? ` (${informe.validacionClubes.invalidos} con error de esquema)`
                : ""}
              {" | "}Teclado: flechas, Enter, Tab y Esc
            </span>
            <BotonSecundario
              onClick={() => {
                sonarClick();
                onVolver();
              }}
            >
              Volver al menú
            </BotonSecundario>
          </>
        }
      >
        <div className="bbdd-ventana-cuerpo">
          {/* Barra superior de filtros */}
          <Panel variante="hundido" className="bbdd-filtros">
            <label className="bbdd-filtro-grupo">
              Buscar
              <input
                type="text"
                className="bbdd-input bbdd-input-buscar"
                placeholder="Club, municipio..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </label>

            <label className="bbdd-filtro-grupo">
              División
              <select
                className="bbdd-select bbdd-select-division"
                value={filtroDivision}
                onChange={(e) => {
                  sonarClick();
                  setFiltroDivision(e.target.value);
                }}
              >
                <option value="TODAS">Todas</option>
                {divisionesDisponibles.map(([nivel, nombre]) => (
                  <option key={nivel} value={String(nivel)}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="bbdd-filtro-grupo">
              Comarca
              <select
                className="bbdd-select bbdd-select-comarca"
                value={filtroComarca}
                onChange={(e) => {
                  sonarClick();
                  setFiltroComarca(e.target.value);
                }}
              >
                {comarcas.map((c) => (
                  <option key={c} value={c}>
                    {c === "TODAS" ? "Todas" : c}
                  </option>
                ))}
              </select>
            </label>

            <label className="bbdd-filtro-grupo">
              Estado
              <select
                className="bbdd-select"
                value={filtroEstado}
                onChange={(e) => {
                  sonarClick();
                  setFiltroEstado(e.target.value);
                }}
              >
                <option value="TODOS">Todos</option>
                <option value="Activo">Activo</option>
                <option value="Histórico">Histórico</option>
              </select>
            </label>

            <label className="bbdd-filtro-grupo">
              Estrellas mín.
              <select
                className="bbdd-select"
                value={filtroEstrellasMin}
                onChange={(e) => {
                  sonarClick();
                  setFiltroEstrellasMin(Number(e.target.value));
                }}
              >
                {OPCIONES_ESTRELLAS.map((v) => (
                  <option key={v} value={v}>
                    {v === 0 ? "Todas" : `${formatearDecimalEs(v)}+`}
                  </option>
                ))}
              </select>
            </label>

            <BotonSecundario
              className="bbdd-btn-limpiar"
              onClick={limpiarFiltros}
            >
              Limpiar
            </BotonSecundario>
          </Panel>

          {/* Contenido principal: lista por divisiones + ficha */}
          <div className="bbdd-contenido">
            <Panel variante="hundido" className="bbdd-lista-panel">
              <div className="bbdd-lista-cabecera">
                <span>CLUBES POR DIVISIÓN</span>
                <span>{filtrados.length}</span>
              </div>

              <div
                className="bbdd-lista-scroll"
                role="listbox"
                aria-label="Clubes por división"
              >
                {gruposPorDivision.length === 0 ? (
                  <div className="bbdd-vacio">
                    No hay clubes que coincidan con los filtros seleccionados.
                  </div>
                ) : (
                  gruposPorDivision.map((grupo) => (
                    <React.Fragment key={grupo.nivel}>
                      <div className="bbdd-div-cabecera">
                        <span>{grupo.nombre}</span>
                        <span>{grupo.items.length}</span>
                      </div>
                      {grupo.items.map((item) => {
                        const idxGlobal = filtrados.findIndex(
                          (f) => f.club.id === item.club.id,
                        );
                        const activo = clubActual?.id === item.club.id;
                        const hist = item.club.estado === "Histórico";

                        return (
                          <button
                            key={item.club.id}
                            ref={(el) => {
                              clubRefs.current.set(item.club.id, el);
                            }}
                            type="button"
                            role="option"
                            aria-selected={activo}
                            onClick={() => seleccionarClub(item.club.id)}
                            onKeyDown={(e) => manejarTeclaListaClubes(e, idxGlobal)}
                            className={[
                              "bbdd-club-item",
                              activo ? "bbdd-club-item--activo" : "",
                              hist ? "bbdd-club-item--historico" : "",
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          >
                            <span className="bbdd-club-izq">
                              <MiniColores
                                principal={item.club.colores_hex.camiseta_principal}
                                secundario={item.club.colores_hex.camiseta_secundario}
                                tamano={10}
                              />
                              <span className="bbdd-club-nombre">
                                {item.club.club_key}
                              </span>
                              {hist && (
                                <span className="bbdd-tag-hist-mini">HIST</span>
                              )}
                            </span>
                            <span className="bbdd-club-estrellas-num">
                              {formatearDecimalEs(item.club.estrellas)}
                              <IconoEstrellaMini />
                            </span>
                          </button>
                        );
                      })}
                    </React.Fragment>
                  ))
                )}
              </div>
            </Panel>

            {/* Columna derecha */}
            <div className="bbdd-detalle">
              {clubActual ? (
                <>
                  {/* Cabecera común del club */}
                  <Panel variante="azul" className="bbdd-club-cabecera">
                    <div className="bbdd-escudo-marco">
                      {!mostrarFallbackEscudo ? (
                        <img
                          key={rutaEscudo}
                          src={rutaEscudo}
                          alt={`Escudo de ${clubActual.club_key}`}
                          className="bbdd-escudo-img"
                          onError={() =>
                            setIndiceEscudoPorClub((prev) => ({
                              ...prev,
                              [clubActual.id]:
                                (prev[clubActual.id] ?? 0) + 1,
                            }))
                          }
                        />
                      ) : (
                        <EscudoPlaceholderSVG
                          clubKey={clubActual.club_key}
                          coloresHex={clubActual.colores_hex}
                          esHistorico={esHistorico}
                        />
                      )}
                    </div>

                    <div className="bbdd-cabecera-info">
                      <div className="bbdd-cabecera-titulo-fila">
                        <h2
                          className={`bbdd-club-titulo ${
                            esHistorico ? "bbdd-club-titulo--historico" : ""
                          }`}
                          title={clubActual.nombre_oficial_completo}
                        >
                          {clubActual.club_key}
                        </h2>
                        {esHistorico && <InsigniaHistorico texto="HISTÓRICO" />}
                      </div>

                      <div className="bbdd-club-subtitulo bbdd-club-nombre-completo">
                        <span title={clubActual.nombre_oficial_completo}>
                          {clubActual.nombre_oficial_completo}
                        </span>
                      </div>

                      <div className="bbdd-club-subtitulo">
                        <span className="bbdd-chip-division">
                          {clubActualItem?.nombreDivision}
                        </span>
                        <span className="bbdd-chip-estado">
                          {clubActual.estado}
                        </span>
                        <MiniColores
                          principal={clubActual.colores_hex.camiseta_principal}
                          secundario={clubActual.colores_hex.camiseta_secundario}
                          tamano={12}
                        />
                        <Estrellas
                          valor={clubActual.estrellas}
                          tamano={13}
                          mostrarValor
                        />
                      </div>
                    </div>
                  </Panel>

                  {/* Pestañas: Ficha / Plantilla */}
                  <div className="bbdd-tabs-envoltorio">
                    <div
                      className="ds-pestanas-barra"
                      role="tablist"
                      aria-label="Secciones de la ficha del club"
                    >
                      <button
                        ref={tabFichaRef}
                        type="button"
                        role="tab"
                        aria-selected={pestana === "ficha"}
                        className={`ds-pestana bbdd-pestana ${
                          pestana === "ficha" ? "ds-pestana--activa" : ""
                        }`}
                        onClick={() => {
                          sonarClick();
                          setPestana("ficha");
                          setJugadorSeleccionadoId(null);
                        }}
                        onKeyDown={manejarTeclaPestanas}
                      >
                        Ficha del club
                      </button>
                      <button
                        ref={tabPlantillaRef}
                        type="button"
                        role="tab"
                        aria-selected={pestana === "plantilla"}
                        className={`ds-pestana bbdd-pestana ${
                          pestana === "plantilla" ? "ds-pestana--activa" : ""
                        }`}
                        onClick={() => {
                          sonarClick();
                          setPestana("plantilla");
                        }}
                        onKeyDown={manejarTeclaPestanas}
                      >
                        Plantilla ({plantillaActual.length})
                      </button>
                    </div>

                    <div className="ds-pestanas-contenido bbdd-tabs-cuerpo" role="tabpanel">
                      {pestana === "ficha" ? (
                        <div className="bbdd-ficha-grid">
                          <EquipacionSVG
                            coloresHex={clubActual.colores_hex}
                            nombreClub={clubActual.club_key}
                            identificadorClub={clubActual.club_key}
                            equipador={clubActual.equipador}
                            ancho={122}
                            alto={142}
                          />

                          <div className="bbdd-ficha-col-der">
                            <Panel variante="hundido" className="bbdd-datos-grid">
                              <div title={clubActual.municipio}>
                                <span className="bbdd-dato-etiqueta">
                                  Municipio:{" "}
                                </span>
                                {clubActual.municipio}
                              </div>
                              <div
                                title={
                                  clubActual.barrio_distrito_pedania ??
                                  "Núcleo principal"
                                }
                              >
                                <span className="bbdd-dato-etiqueta">
                                  Barrio:{" "}
                                </span>
                                {clubActual.barrio_distrito_pedania ??
                                  "Núcleo principal"}
                              </div>
                              <div
                                className="bbdd-dato-ancho"
                                title={clubActual.comarca}
                              >
                                <span className="bbdd-dato-etiqueta">
                                  Comarca:{" "}
                                </span>
                                {clubActual.comarca}
                              </div>
                              <div
                                className="bbdd-dato-ancho"
                                title={clubActual.presidente}
                              >
                                <span className="bbdd-dato-etiqueta">
                                  Presidente:{" "}
                                </span>
                                {clubActual.presidente}
                              </div>
                              <div title={clubActual.equipador}>
                                <span className="bbdd-dato-etiqueta">
                                  Equipador:{" "}
                                </span>
                                {clubActual.equipador}
                              </div>
                              <div title={clubActual.estado}>
                                <span className="bbdd-dato-etiqueta">
                                  Estado:{" "}
                                </span>
                                {clubActual.estado}
                              </div>
                            </Panel>

                            <Panel variante="hundido" className="bbdd-estadio-panel">
                              <div className="bbdd-estadio-marco">
                                {!mostrarFallbackEstadio ? (
                                  <img
                                    key={rutaEstadio}
                                    src={rutaEstadio}
                                    alt={clubActual.estadio.nombre}
                                    className="bbdd-estadio-img"
                                    onError={() =>
                                      setIndiceEstadioPorId((prev) => ({
                                        ...prev,
                                        [clubActual.estadio.id]:
                                          (prev[clubActual.estadio.id] ?? 0) + 1,
                                      }))
                                    }
                                  />
                                ) : (
                                  <EstadioPlaceholderSVG club={clubActual} />
                                )}

                                {clubActual.estadio.inventado && (
                                  <span className="bbdd-estadio-badge">
                                    ESTADIO FICTICIO
                                  </span>
                                )}
                              </div>

                              <div className="bbdd-estadio-meta">
                                <span
                                  className="bbdd-estadio-nombre"
                                  title={clubActual.estadio.nombre}
                                >
                                  <span className="bbdd-dato-etiqueta">
                                    Estadio:{" "}
                                  </span>
                                  {clubActual.estadio.nombre}
                                </span>
                                <span
                                  className="bbdd-estadio-aforo"
                                  title={clubActual.estadio.aforo.toLocaleString(
                                    "es-ES",
                                  )}
                                >
                                  <span className="bbdd-dato-etiqueta">
                                    Aforo:{" "}
                                  </span>
                                  {clubActual.estadio.aforo.toLocaleString("es-ES")}
                                </span>
                              </div>
                            </Panel>
                          </div>
                        </div>
                      ) : jugadorActual ? (
                        <div
                          className="bbdd-jugador-ficha"
                          onKeyDown={manejarTeclaFichaJugador}
                        >
                          <div className="bbdd-jugador-nav">
                            <button
                              ref={btnVolverPlantillaRef}
                              type="button"
                              className="ds-btn-secundario"
                              onClick={cerrarJugador}
                            >
                              Volver a plantilla
                            </button>
                            <div className="bbdd-jugador-nav-der">
                              <BotonSecundario
                                onClick={() => cambiarJugadorPorDelta(-1)}
                              >
                                Anterior
                              </BotonSecundario>
                              <BotonSecundario
                                onClick={() => cambiarJugadorPorDelta(1)}
                              >
                                Siguiente
                              </BotonSecundario>
                            </div>
                          </div>

                          <Panel variante="azul" className="bbdd-jugador-cabecera">
                            <div className="bbdd-jugador-foto">
                              {jugadorActual.foto &&
                              !fotosJugadoresFallidas[jugadorActual.id] ? (
                                <img
                                  src={jugadorActual.foto}
                                  alt={jugadorActual.nombre}
                                  className="bbdd-escudo-img"
                                  onError={() =>
                                    setFotosJugadoresFallidas((prev) => ({
                                      ...prev,
                                      [jugadorActual.id]: true,
                                    }))
                                  }
                                />
                              ) : (
                                <FotoJugadorPlaceholderSVG
                                  coloresHex={clubActual.colores_hex}
                                  nombre={jugadorActual.nombre}
                                />
                              )}
                            </div>

                            <div className="bbdd-jugador-meta">
                              <h3 className="bbdd-jugador-nombre">
                                {jugadorActual.dorsal}. {jugadorActual.nombre}
                              </h3>
                              <div className="bbdd-jugador-sub">
                                <span
                                  className={`bbdd-pos-chip bbdd-pos-${jugadorActual.posicion}`}
                                >
                                  {jugadorActual.posicion}
                                </span>
                                <span>{jugadorActual.edad} años</span>
                                <span>Nac. {jugadorActual.ano_nacimiento}</span>
                                <span>{clubActual.club_key}</span>
                              </div>
                            </div>

                            <div
                              className="bbdd-jugador-media"
                              aria-label={`Media ${jugadorActual.media}`}
                            >
                              <span className="bbdd-jugador-media-etiq">
                                MEDIA
                              </span>
                              <span className="bbdd-jugador-media-num">
                                {jugadorActual.media}
                              </span>
                            </div>
                          </Panel>

                          <div className="bbdd-jugador-grid">
                            <Panel
                              variante="hundido"
                              className="bbdd-atributos-lista"
                            >
                              {ATRIBUTOS_ORDEN.map((attr) => (
                                <BarraAtributo
                                  key={attr}
                                  atributo={attr}
                                  valor={jugadorActual.atributos[attr]}
                                />
                              ))}
                            </Panel>

                            <Panel
                              variante="hundido"
                              className="bbdd-dinamicas-lista"
                            >
                              <BarraProgreso
                                etiqueta="Moral"
                                valor={jugadorActual.moral}
                                color="azul"
                              />
                              <BarraProgreso
                                etiqueta="Forma"
                                valor={jugadorActual.estadoForma}
                                color="verde"
                              />
                              <BarraProgreso
                                etiqueta="Energía"
                                valor={jugadorActual.energia}
                                color="amarillo"
                              />
                            </Panel>
                          </div>
                        </div>
                      ) : (
                        <div className="bbdd-plantilla-contenedor">
                          <div className="bbdd-plantilla-ayuda">
                            <span>
                              Pulsa clic o Enter en un jugador para abrir su ficha.
                            </span>
                            <span>Plantilla generada para pruebas</span>
                          </div>
                          <div className="ds-tabla-contenedor bbdd-tabla-scroll">
                            <table className="bbdd-tabla-plantilla">
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>Pos</th>
                                  <th>Nombre</th>
                                  <th>Edad</th>
                                  <th>Med</th>
                                  <th>Mor</th>
                                  <th>For</th>
                                  <th>Ene</th>
                                </tr>
                              </thead>
                              <tbody>
                                {plantillaActual.map((jugador, idx) => (
                                  <tr
                                    key={jugador.id}
                                    ref={(el) => {
                                      jugadorRowRefs.current.set(jugador.id, el);
                                    }}
                                    tabIndex={0}
                                    className="bbdd-fila-jugador"
                                    onClick={() => abrirJugador(jugador.id)}
                                    onKeyDown={(e) =>
                                      manejarTeclaFilaJugador(e, jugador, idx)
                                    }
                                  >
                                    <td>{jugador.dorsal}</td>
                                    <td>
                                      <span
                                        className={`bbdd-pos-chip bbdd-pos-${jugador.posicion}`}
                                      >
                                        {jugador.posicion}
                                      </span>
                                    </td>
                                    <td>
                                      <strong>{jugador.nombre}</strong>
                                    </td>
                                    <td>{jugador.edad}</td>
                                    <td>
                                      <strong>{jugador.media}</strong>
                                    </td>
                                    <td>{jugador.moral}</td>
                                    <td>{jugador.estadoForma}</td>
                                    <td>{jugador.energia}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <Panel variante="hundido" className="bbdd-vacio">
                  Selecciona un club de la lista para ver su ficha completa.
                </Panel>
              )}
            </div>
          </div>
        </div>
      </Ventana>
    </div>
  );
};
