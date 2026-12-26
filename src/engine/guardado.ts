import clubesRaw from "../data/clubes.json";
import type {
  ClubJSON,
  OpcionesSistema,
  PartidaGuardada,
  RanuraGuardado,
} from "../types/juego";
import { construirEstructuraTemporada } from "./calendarioLigas";
import {
  calcularPatrocinadorInicial,
  calcularPresupuestoInicial,
} from "./economia";
import {
  generarAgentesLibres,
  generarCanteraJuveniles,
} from "./generadorPlantillas";

export const CLUBES_JSON: ClubJSON[] = clubesRaw as ClubJSON[];

const CLAVE_OPCIONES = "shif_opciones_sistema_v1";

export const RANURAS_GUARDADO: RanuraGuardado[] = [
  "autosave",
  "save_slot_1",
  "save_slot_2",
  "save_slot_3",
];

export const OPCIONES_POR_DEFECTO: OpcionesSistema = {
  crtActivo: true,
  paletaWin98Activa: true,
  nivelTramado: "suave",
  sonidoActivo: true,
  volumenSfx: 85,
  volumenMusica: 70,
  velocidadSimulacion: "normal",
  moneda: "PTA",
};

// Normalización de club_key -> slug de archivo ("CD Cabecense" -> "cd_cabecense")
export function normalizarClubSlug(clubKey: string): string {
  return clubKey
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function formatearEstrellas(estrellas: number): string {
  const llenas = Math.floor(estrellas);
  const media = estrellas - llenas >= 0.5 ? "½" : "";
  return "★".repeat(llenas) + media + ` (${estrellas.toFixed(1)})`;
}

export function obtenerClubesActivos(): ClubJSON[] {
  return CLUBES_JSON.filter(
    (c) => c.estado.trim().toLowerCase() === "activo"
  );
}

export function crearNuevaPartida(
  clubElegido: ClubJSON,
  manager: string,
  ranura: RanuraGuardado = "save_slot_1"
): PartidaGuardada {
  const clubJugadorSlug = normalizarClubSlug(clubElegido.club_key);
  const { clubesMap, divisiones, copaHispalis, totalJornadas } =
    construirEstructuraTemporada(CLUBES_JSON, normalizarClubSlug);

  const clubRuntime = clubesMap[clubJugadorSlug];
  const presupuesto = clubRuntime
    ? clubRuntime.presupuesto
    : calcularPresupuestoInicial(clubElegido.estrellas, clubElegido.estadio.aforo);
  const patrocinador = calcularPatrocinadorInicial(clubElegido.estrellas);
  const ahora = new Date();

  return {
    version: 1,
    ranura,
    manager: manager.trim() || "Míster Hispalis",
    clubJugadorSlug,
    temporada: 2000,
    jornadaActual: 1,
    totalJornadas,
    presupuesto,
    precioEntrada: 20,
    patrocinadorNombre: patrocinador.nombre,
    patrocinadorSemanal: patrocinador.ingresoSemanal,
    moralAficion: 82,
    rachaVictorias: 0,
    tactica: {
      formacion: "4-4-2",
      mentalidad: "Equilibrada",
      estiloPase: "Combinativo",
      presion: "Media",
    },
    infraestructura: {
      aforoActual: clubElegido.estadio.aforo,
      nivelCesped: 1,
      nivelEntrenamiento: 1,
      nivelTienda: 1,
      nivelCantera: 1,
    },
    clubes: clubesMap,
    canteraJuveniles: generarCanteraJuveniles(
      clubJugadorSlug,
      clubElegido.estrellas,
      1
    ),
    agentesLibres: generarAgentesLibres(8),
    divisiones,
    copaHispalis,
    historialEconomico: [
      {
        jornada: 1,
        concepto: "Presupuesto inicial de temporada",
        cantidad: presupuesto,
      },
    ],
    palmares: [],
    fechaGuardado: `${ahora.toLocaleDateString("es-ES")} ${ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`,
  };
}

export function guardarPartida(
  partida: PartidaGuardada,
  ranura?: RanuraGuardado
): PartidaGuardada {
  const destino = ranura ?? partida.ranura ?? "autosave";
  const ahora = new Date();
  const actualizada: PartidaGuardada = {
    ...partida,
    ranura: destino,
    fechaGuardado: `${ahora.toLocaleDateString("es-ES")} ${ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`,
  };

  try {
    window.localStorage.setItem(destino, JSON.stringify(actualizada));
  } catch (err) {
    console.error("Error guardando en localStorage:", err);
  }
  return actualizada;
}

export function cargarPartida(ranura: RanuraGuardado): PartidaGuardada | null {
  try {
    const raw = window.localStorage.getItem(ranura);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PartidaGuardada;
    if (!parsed || !parsed.clubJugadorSlug || !parsed.clubes) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function listarRanurasGuardadas(): Record<
  RanuraGuardado,
  PartidaGuardada | null
> {
  return {
    autosave: cargarPartida("autosave"),
    save_slot_1: cargarPartida("save_slot_1"),
    save_slot_2: cargarPartida("save_slot_2"),
    save_slot_3: cargarPartida("save_slot_3"),
  };
}

export function eliminarRanura(ranura: RanuraGuardado): void {
  try {
    window.localStorage.removeItem(ranura);
  } catch {
    // Silencioso
  }
}

export function exportarPartidaJSON(partida: PartidaGuardada): void {
  const blob = new Blob([JSON.stringify(partida, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = `shif_${partida.clubJugadorSlug}_temp${partida.temporada}_j${partida.jornadaActual}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

export function importarPartidaJSON(textoJson: string): PartidaGuardada | null {
  try {
    const parsed = JSON.parse(textoJson) as PartidaGuardada;
    if (!parsed || !parsed.clubJugadorSlug || !parsed.clubes || !parsed.divisiones) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function cargarOpciones(): OpcionesSistema {
  try {
    const raw = window.localStorage.getItem(CLAVE_OPCIONES);
    if (!raw) return OPCIONES_POR_DEFECTO;
    return {
      ...OPCIONES_POR_DEFECTO,
      ...(JSON.parse(raw) as Partial<OpcionesSistema>),
    };
  } catch {
    return OPCIONES_POR_DEFECTO;
  }
}

export function guardarOpciones(opciones: OpcionesSistema): void {
  try {
    window.localStorage.setItem(CLAVE_OPCIONES, JSON.stringify(opciones));
  } catch {
    // Silencioso
  }
}
