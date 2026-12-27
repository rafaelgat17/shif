import balance from "../data/balance.json" with { type: "json" };
import nombresBase from "../data/nombres.json" with { type: "json" };
import apellidosBase from "../data/apellidos.json" with { type: "json" };

export type PosicionJugadorV2 = "POR" | "DEF" | "MED" | "DEL";

export interface AtributosJugadorV2 {
  velocidad: number;
  resistencia: number;
  agresividad: number;
  regate: number;
  pase: number;
  tiro: number;
  entrada: number;
  porteria: number;
}

export type ClaveAtributoV2 = keyof AtributosJugadorV2;

export interface EstadisticasJugadorV2 {
  partidos: number;
  minutos: number;
  goles: number;
  asistencias: number;
  remates: number;
  rematesPuerta: number;
  amarillas: number;
  rojas: number;
  paradas: number;
  golesEncajados: number;
}

export interface JugadorV2 {
  id: string;
  club_id: string;
  dorsal: number;
  nombre: string;
  posicion: PosicionJugadorV2;
  ano_nacimiento: number;
  edad: number;
  foto: string | null;
  atributos: AtributosJugadorV2;
  media: number;
  contratoAnios: number;
  sueldoAnual: number;
  sueldoMensual: number;
  valorMercado: number;
  energia: number;
  estadoForma: number;
  moral: number;
  diasLesion: number;
  partidosSancion: number;
  amarillasAcumuladas: number;
  estadisticasTemporada: EstadisticasJugadorV2;
  estadisticasCarrera: EstadisticasJugadorV2;
  esPersonalizado: boolean;
}

export interface JugadorPropioInput {
  nombre: string;
  posicion: PosicionJugadorV2;
  ano_nacimiento?: number;
  foto?: string | null;
  atributos?: Partial<AtributosJugadorV2>;
}

export interface PlantillaPropiaArchivo {
  club_id: string;
  jugadores: JugadorPropioInput[];
}

export interface OpcionesGeneracionPlantilla {
  semilla?: number;
  nombres?: string[];
  apellidos?: string[];
  plantillaPropia?: PlantillaPropiaArchivo | null;
  anoReferencia?: number;
}

export interface ClubParaPlantilla {
  id: string;
  estrellas: number;
}

const POSICIONES_ORDEN: PosicionJugadorV2[] = ["POR", "DEF", "MED", "DEL"];
const CLAVES_ATRIBUTOS_CAMPO: Exclude<ClaveAtributoV2, "porteria">[] = [
  "velocidad",
  "resistencia",
  "agresividad",
  "regate",
  "pase",
  "tiro",
  "entrada",
];
const DORSALES_PREFERIDOS: Record<PosicionJugadorV2, number[]> = {
  POR: [1, 13, 25],
  DEF: [2, 3, 4, 5, 12, 15, 22, 23],
  MED: [6, 8, 10, 14, 16, 17, 20, 24],
  DEL: [7, 9, 11, 18, 19, 21],
};

const cfg = balance.jugadores;

function clamp(valor: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(valor)));
}

function hashSemilla(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function crearRng(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function enteroEntre(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function oscilacion(rng: () => number, amplitud: number): number {
  return (rng() * 2 - 1) * amplitud;
}

function estadisticasVacias(): EstadisticasJugadorV2 {
  return {
    partidos: 0,
    minutos: 0,
    goles: 0,
    asistencias: 0,
    remates: 0,
    rematesPuerta: 0,
    amarillas: 0,
    rojas: 0,
    paradas: 0,
    golesEncajados: 0,
  };
}

export function calcularMediaObjetivo(estrellas: number): number {
  return clamp(
    cfg.mediaObjetivo.base + cfg.mediaObjetivo.factorEstrellas * estrellas,
    cfg.atributos.min,
    cfg.atributos.max,
  );
}

export function calcularMediaPonderada(
  atributos: AtributosJugadorV2,
  posicion: PosicionJugadorV2,
): number {
  const pesos = cfg.pesosMedia[posicion];
  const suma =
    atributos.velocidad * pesos.velocidad +
    atributos.resistencia * pesos.resistencia +
    atributos.agresividad * pesos.agresividad +
    atributos.regate * pesos.regate +
    atributos.pase * pesos.pase +
    atributos.tiro * pesos.tiro +
    atributos.entrada * pesos.entrada +
    atributos.porteria * pesos.porteria;
  return clamp(suma, cfg.atributos.min, cfg.atributos.max);
}

export function calcularSueldoAnual(media: number): number {
  const bruto =
    cfg.sueldo.base *
    Math.exp(cfg.sueldo.exponenteFactor * (media - cfg.sueldo.mediaBase));
  const paso = cfg.sueldo.redondeo;
  if (paso > 1) {
    return Math.max(paso, Math.round(bruto / paso) * paso);
  }
  return Math.max(1, Math.round(bruto));
}

export function calcularFactorEdadMercado(edad: number): number {
  for (const tramo of cfg.valorMercado.factoresEdad) {
    if (edad <= tramo.hasta) {
      return tramo.factor;
    }
  }
  return cfg.valorMercado.factoresEdad[cfg.valorMercado.factoresEdad.length - 1]
    .factor;
}

export function calcularValorMercado(sueldoAnual: number, edad: number): number {
  const factorEdad = calcularFactorEdadMercado(edad);
  return Math.round(
    sueldoAnual * cfg.valorMercado.multiplicadorSueldo * factorEdad,
  );
}

function generarAtributosParaPosicion(
  mediaObjetivoClub: number,
  posicion: PosicionJugadorV2,
  rng: () => number,
  parciales?: Partial<AtributosJugadorV2>,
): AtributosJugadorV2 {
  const minAttr = cfg.atributos.min;
  const maxAttr = cfg.atributos.max;
  const mediaJugador =
    mediaObjetivoClub + oscilacion(rng, cfg.dispersionJugador);
  const amp = cfg.oscilacionAtributo;

  const resultado: AtributosJugadorV2 = {
    velocidad: minAttr,
    resistencia: minAttr,
    agresividad: minAttr,
    regate: minAttr,
    pase: minAttr,
    tiro: minAttr,
    entrada: minAttr,
    porteria: minAttr,
  };

  if (posicion === "POR") {
    for (const clave of CLAVES_ATRIBUTOS_CAMPO) {
      const dado = parciales?.[clave];
      resultado[clave] =
        typeof dado === "number" && Number.isFinite(dado)
          ? clamp(dado, minAttr, maxAttr)
          : clamp(
              mediaJugador + cfg.portero.penalizacionResto + oscilacion(rng, amp),
              minAttr,
              maxAttr,
            );
    }
    const porDado = parciales?.porteria;
    resultado.porteria =
      typeof porDado === "number" && Number.isFinite(porDado)
        ? clamp(porDado, minAttr, maxAttr)
        : clamp(
            mediaJugador + cfg.portero.bonoPorteria + oscilacion(rng, amp),
            minAttr,
            maxAttr,
          );
    return resultado;
  }

  const perfil = cfg.perfilesPosicion[posicion];
  for (const clave of CLAVES_ATRIBUTOS_CAMPO) {
    const dado = parciales?.[clave];
    resultado[clave] =
      typeof dado === "number" && Number.isFinite(dado)
        ? clamp(dado, minAttr, maxAttr)
        : clamp(mediaJugador + perfil[clave] + oscilacion(rng, amp), minAttr, maxAttr);
  }
  const porDado = parciales?.porteria;
  resultado.porteria =
    typeof porDado === "number" && Number.isFinite(porDado)
      ? clamp(porDado, minAttr, maxAttr)
      : clamp(
          mediaJugador + cfg.portero.penalizacionResto + oscilacion(rng, amp),
          minAttr,
          maxAttr,
        );

  return resultado;
}

function elegirNombreUnico(
  nombres: string[],
  apellidos: string[],
  usados: Set<string>,
  rng: () => number,
): string {
  const maxIntentos = 40;
  for (let i = 0; i < maxIntentos; i++) {
    const n = nombres[Math.floor(rng() * nombres.length)];
    const a = apellidos[Math.floor(rng() * apellidos.length)];
    const completo = `${n} ${a}`;
    if (!usados.has(completo)) {
      usados.add(completo);
      return completo;
    }
  }
  const n = nombres[Math.floor(rng() * nombres.length)];
  const a1 = apellidos[Math.floor(rng() * apellidos.length)];
  const a2 = apellidos[Math.floor(rng() * apellidos.length)];
  const compuesto = `${n} ${a1} ${a2}`;
  usados.add(compuesto);
  return compuesto;
}

function asignarDorsal(
  posicion: PosicionJugadorV2,
  ocupados: Set<number>,
): number {
  for (const d of DORSALES_PREFERIDOS[posicion]) {
    if (!ocupados.has(d)) {
      ocupados.add(d);
      return d;
    }
  }
  for (let d = 1; d <= 99; d++) {
    if (!ocupados.has(d)) {
      ocupados.add(d);
      return d;
    }
  }
  return 99;
}

function construirJugador(
  clubId: string,
  indice: number,
  nombre: string,
  posicion: PosicionJugadorV2,
  estrellas: number,
  anoReferencia: number,
  rng: () => number,
  ocupados: Set<number>,
  esPersonalizado: boolean,
  anoNacimientoDado?: number,
  fotoDada?: string | null,
  atributosParciales?: Partial<AtributosJugadorV2>,
): JugadorV2 {
  const mediaObjetivo = cfg.mediaObjetivo.base + cfg.mediaObjetivo.factorEstrellas * estrellas;
  const atributos = generarAtributosParaPosicion(
    mediaObjetivo,
    posicion,
    rng,
    atributosParciales,
  );
  const media = calcularMediaPonderada(atributos, posicion);

  const edad =
    typeof anoNacimientoDado === "number" && Number.isFinite(anoNacimientoDado)
      ? Math.max(15, anoReferencia - Math.round(anoNacimientoDado))
      : enteroEntre(rng, cfg.edadMin, cfg.edadMax);
  const ano_nacimiento =
    typeof anoNacimientoDado === "number" && Number.isFinite(anoNacimientoDado)
      ? Math.round(anoNacimientoDado)
      : anoReferencia - edad;

  const sueldoAnual = calcularSueldoAnual(media);
  const sueldoMensual = Math.round(sueldoAnual / 12);
  const valorMercado = calcularValorMercado(sueldoAnual, edad);
  const contratoAnios = enteroEntre(
    rng,
    cfg.contratoAniosMin,
    cfg.contratoAniosMax,
  );
  const dorsal = asignarDorsal(posicion, ocupados);

  return {
    id: `${clubId}-j-${String(indice).padStart(2, "0")}`,
    club_id: clubId,
    dorsal,
    nombre,
    posicion,
    ano_nacimiento,
    edad,
    foto: fotoDada ?? null,
    atributos,
    media,
    contratoAnios,
    sueldoAnual,
    sueldoMensual,
    valorMercado,
    energia: cfg.variablesDinamicasIniciales.energia,
    estadoForma: cfg.variablesDinamicasIniciales.estadoForma,
    moral: cfg.variablesDinamicasIniciales.moral,
    diasLesion: 0,
    partidosSancion: 0,
    amarillasAcumuladas: 0,
    estadisticasTemporada: estadisticasVacias(),
    estadisticasCarrera: estadisticasVacias(),
    esPersonalizado,
  };
}

export function generarPlantillaClubV2(
  club: ClubParaPlantilla,
  opciones: OpcionesGeneracionPlantilla = {},
): JugadorV2[] {
  const semilla = opciones.semilla ?? cfg.semillaDefecto;
  const nombres =
    opciones.nombres && opciones.nombres.length > 0
      ? opciones.nombres
      : (nombresBase as string[]);
  const apellidos =
    opciones.apellidos && opciones.apellidos.length > 0
      ? opciones.apellidos
      : (apellidosBase as string[]);
  const anoReferencia = opciones.anoReferencia ?? cfg.anoBaseReferencia;

  const rng = crearRng(hashSemilla(`${semilla}:${club.id}`));
  const plantilla: JugadorV2[] = [];
  const nombresUsados = new Set<string>();
  const dorsalesOcupados = new Set<number>();
  const conteoPorPosicion: Record<PosicionJugadorV2, number> = {
    POR: 0,
    DEF: 0,
    MED: 0,
    DEL: 0,
  };

  let indice = 1;

  // 1. Cargar jugadores propios si el archivo corresponde a este club
  const propios =
    opciones.plantillaPropia && opciones.plantillaPropia.club_id === club.id
      ? opciones.plantillaPropia.jugadores
      : [];

  for (const jPropio of propios) {
    if (!jPropio.nombre || !POSICIONES_ORDEN.includes(jPropio.posicion)) {
      continue;
    }
    nombresUsados.add(jPropio.nombre);
    conteoPorPosicion[jPropio.posicion]++;
    plantilla.push(
      construirJugador(
        club.id,
        indice++,
        jPropio.nombre,
        jPropio.posicion,
        club.estrellas,
        anoReferencia,
        rng,
        dorsalesOcupados,
        true,
        jPropio.ano_nacimiento,
        jPropio.foto,
        jPropio.atributos,
      ),
    );
  }

  // 2. Generar los huecos que falten hasta 3 POR, 8 DEF, 8 MED, 5 DEL (24 total)
  for (const posicion of POSICIONES_ORDEN) {
    const objetivo = cfg.plantilla[posicion];
    const faltan = Math.max(0, objetivo - conteoPorPosicion[posicion]);
    for (let i = 0; i < faltan; i++) {
      const nombre = elegirNombreUnico(nombres, apellidos, nombresUsados, rng);
      conteoPorPosicion[posicion]++;
      plantilla.push(
        construirJugador(
          club.id,
          indice++,
          nombre,
          posicion,
          club.estrellas,
          anoReferencia,
          rng,
          dorsalesOcupados,
          false,
        ),
      );
    }
  }

  return plantilla;
}

export function generarPlantillasClubesV2(
  clubes: ClubParaPlantilla[],
  opciones: {
    semilla?: number;
    nombres?: string[];
    apellidos?: string[];
    plantillasPropias?: Record<string, PlantillaPropiaArchivo>;
    anoReferencia?: number;
  } = {},
): Record<string, JugadorV2[]> {
  const mapa: Record<string, JugadorV2[]> = {};
  for (const club of clubes) {
    mapa[club.id] = generarPlantillaClubV2(club, {
      semilla: opciones.semilla,
      nombres: opciones.nombres,
      apellidos: opciones.apellidos,
      plantillaPropia: opciones.plantillasPropias?.[club.id] ?? null,
      anoReferencia: opciones.anoReferencia,
    });
  }
  return mapa;
}
