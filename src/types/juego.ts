export type MonedaJuego = "PTA" | "EUR";
export type NivelTramado = "suave" | "clasico" | "desactivado";
export type VelocidadSimulacion = "lenta" | "normal" | "rapida";

export interface OpcionesSistema {
  crtActivo: boolean;
  paletaWin98Activa: boolean;
  nivelTramado: NivelTramado;
  sonidoActivo: boolean;
  volumenSfx: number; // 0 a 100
  volumenMusica: number; // 0 a 100
  velocidadSimulacion: VelocidadSimulacion;
  moneda: MonedaJuego;
}

export interface EstadioClubJSON {
  nombre: string;
  direccion: string;
  aforo: number;
  inventado: boolean;
}

export interface ColoresHexClub {
  camiseta_principal: string;
  camiseta_secundario: string;
  pantalon: string;
  medias: string;
}

export interface ClubJSON {
  club_key: string;
  nombre_oficial_completo: string;
  municipio: string;
  barrio_distrito_pedania: string | null;
  comarca: string;
  ano_fundacion: number;
  presidente: string;
  estadio: EstadioClubJSON;
  colores_equipacion: string;
  colores_hex: ColoresHexClub;
  equipador: string;
  estado: string;
  estrellas: number;
}

export type PosicionJugador = "POR" | "DEF" | "MED" | "DEL";
export type EstadoFisicoJugador = "Óptimo" | "Cansado" | "Lesionado";

export interface JugadorPlantilla {
  id: string;
  clubSlug: string;
  dorsal: number;
  nombre: string;
  posicion: PosicionJugador;
  porteria: number;
  defensa: number;
  pase: number;
  regate: number;
  tiro: number;
  fisico: number;
  media: number;
  edad: number;
  salarioSemanal: number; // en EUR
  clausula: number; // en EUR
  energia: number; // 0..100
  estadoFisico: EstadoFisicoJugador;
  jornadasLesion: number;
  jornadasSancion: number;
  titular: boolean;
  golesTemporada: number;
  asistenciasTemporada: number;
  esCantera?: boolean;
}

export type TacticaFormacion = "4-4-2" | "4-3-3" | "3-5-2" | "5-3-2" | "4-2-3-1";
export type MentalidadTactica = "Defensiva" | "Equilibrada" | "Ofensiva";
export type EstiloPase = "Directo" | "Combinativo" | "Largo";
export type NivelPresion = "Baja" | "Media" | "Alta";

export interface ConfiguracionTactica {
  formacion: TacticaFormacion;
  mentalidad: MentalidadTactica;
  estiloPase: EstiloPase;
  presion: NivelPresion;
}

export interface FilaClasificacion {
  clubSlug: string;
  clubKey: string;
  pj: number;
  pg: number;
  pe: number;
  pp: number;
  gf: number;
  gc: number;
  pts: number;
}

export interface PartidoCalendario {
  id: string;
  jornada: number;
  divisionId: string;
  localSlug: string;
  visitanteSlug: string;
  jugado: boolean;
  golesLocal: number;
  golesVisitante: number;
}

export interface DivisionLiga {
  id: string;
  nombre: string;
  nivel: number;
  clubSlugs: string[];
  clasificacion: FilaClasificacion[];
  calendario: PartidoCalendario[];
}

export interface EliminatoriaCopa {
  id: string;
  ronda: string;
  localSlug: string;
  visitanteSlug: string;
  jugado: boolean;
  golesLocal: number;
  golesVisitante: number;
  ganadorSlug: string | null;
}

export interface InfraestructuraClub {
  aforoActual: number;
  nivelCesped: number; // 1..5
  nivelEntrenamiento: number; // 1..5
  nivelTienda: number; // 1..5
  nivelCantera: number; // 1..5
}

export interface RegistroFinanciero {
  jornada: number;
  concepto: string;
  cantidad: number; // + ingreso / - gasto
}

export interface PalmarésEntrada {
  temporada: number;
  competicion: string;
  campeon: string;
}

export interface ClubRuntime {
  datos: ClubJSON;
  slug: string;
  esClubVirtual?: boolean;
  presupuesto: number;
  plantilla: JugadorPlantilla[];
}

export type RanuraGuardado =
  | "autosave"
  | "save_slot_1"
  | "save_slot_2"
  | "save_slot_3";

export interface PartidaGuardada {
  version: number;
  ranura: RanuraGuardado;
  manager: string;
  clubJugadorSlug: string;
  temporada: number;
  jornadaActual: number;
  totalJornadas: number;
  presupuesto: number;
  precioEntrada: number;
  patrocinadorNombre: string;
  patrocinadorSemanal: number;
  moralAficion: number; // 0..100
  rachaVictorias: number;
  tactica: ConfiguracionTactica;
  infraestructura: InfraestructuraClub;
  clubes: Record<string, ClubRuntime>;
  canteraJuveniles: JugadorPlantilla[];
  agentesLibres: JugadorPlantilla[];
  divisiones: DivisionLiga[];
  copaHispalis: EliminatoriaCopa[];
  historialEconomico: RegistroFinanciero[];
  palmares: PalmarésEntrada[];
  fechaGuardado: string;
}
