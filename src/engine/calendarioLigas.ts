import type {
  ClubJSON,
  ClubRuntime,
  DivisionLiga,
  EliminatoriaCopa,
  FilaClasificacion,
  PartidoCalendario,
} from "../types/juego";
import { calcularPresupuestoInicial } from "./economia";
import { generarPlantillaClub } from "./generadorPlantillas";

const NOMBRES_DIVISIONES = [
  "Primera Imperial Hispalense",
  "Segunda Imperial de Sevilla",
  "Tercera Provincial",
  "División Comarcal I",
  "División Comarcal II",
];

// Clubes de sparring temporales SOLO si clubes.json tiene menos de 2 clubes activos
const CLUBES_SPARRING_MINIMO: ClubJSON[] = [
  {
    club_key: "Combinado Guadalquivir",
    nombre_oficial_completo: "Combinado Comarcal del Guadalquivir (Sparring)",
    municipio: "Sevilla",
    barrio_distrito_pedania: null,
    comarca: "Área Metropolitana",
    ano_fundacion: 2000,
    presidente: "Comité Provincial",
    estadio: {
      nombre: "Campo Provincial Norte",
      direccion: "Sevilla",
      aforo: 2500,
      inventado: true,
    },
    colores_equipacion: "Verde y Blanco",
    colores_hex: {
      camiseta_principal: "#008a38",
      camiseta_secundario: "#ffffff",
      pantalon: "#ffffff",
      medias: "#008a38",
    },
    equipador: "Hispalis Sport",
    estado: "Activo",
    estrellas: 2.0,
  },
  {
    club_key: "Selección Campiña Sur",
    nombre_oficial_completo: "Selección de la Campiña Sur (Sparring)",
    municipio: "Utrera",
    barrio_distrito_pedania: null,
    comarca: "Campiña",
    ano_fundacion: 2000,
    presidente: "Comité Provincial",
    estadio: {
      nombre: "Municipal de la Campiña",
      direccion: "Sevilla",
      aforo: 2200,
      inventado: true,
    },
    colores_equipacion: "Albero y Azul",
    colores_hex: {
      camiseta_principal: "#d8a848",
      camiseta_secundario: "#003d80",
      pantalon: "#003d80",
      medias: "#d8a848",
    },
    equipador: "Hispalis Sport",
    estado: "Activo",
    estrellas: 2.2,
  },
  {
    club_key: "Reserva Aljarafe CF",
    nombre_oficial_completo: "Reserva del Aljarafe CF (Sparring)",
    municipio: "Mairena del Aljarafe",
    barrio_distrito_pedania: null,
    comarca: "Aljarafe",
    ano_fundacion: 2000,
    presidente: "Comité Provincial",
    estadio: {
      nombre: "Ciudad del Aljarafe",
      direccion: "Sevilla",
      aforo: 2800,
      inventado: true,
    },
    colores_equipacion: "Azul y Blanco",
    colores_hex: {
      camiseta_principal: "#1055a8",
      camiseta_secundario: "#ffffff",
      pantalon: "#1055a8",
      medias: "#ffffff",
    },
    equipador: "Hispalis Sport",
    estado: "Activo",
    estrellas: 2.5,
  },
];

export function generarCalendarioRoundRobin(
  divisionId: string,
  clubSlugs: string[]
): PartidoCalendario[] {
  const equipos = [...clubSlugs];
  if (equipos.length < 2) return [];
  if (equipos.length % 2 !== 0) {
    equipos.push("__DESCANSO__");
  }

  const n = equipos.length;
  const jornadasIda = n - 1;
  const mitad = n / 2;
  const partidos: PartidoCalendario[] = [];

  const rotacion = [...equipos];
  for (let j = 0; j < jornadasIda; j++) {
    for (let i = 0; i < mitad; i++) {
      const a = rotacion[i];
      const b = rotacion[n - 1 - i];
      if (a === "__DESCANSO__" || b === "__DESCANSO__") continue;

      const local = j % 2 === 0 ? a : b;
      const visitante = j % 2 === 0 ? b : a;

      partidos.push({
        id: `${divisionId}_j${j + 1}_${local}_${visitante}`,
        jornada: j + 1,
        divisionId,
        localSlug: local,
        visitanteSlug: visitante,
        jugado: false,
        golesLocal: 0,
        golesVisitante: 0,
      });

      // Vuelta
      partidos.push({
        id: `${divisionId}_j${j + 1 + jornadasIda}_${visitante}_${local}`,
        jornada: j + 1 + jornadasIda,
        divisionId,
        localSlug: visitante,
        visitanteSlug: local,
        jugado: false,
        golesLocal: 0,
        golesVisitante: 0,
      });
    }

    const fijo = rotacion[0];
    const resto = rotacion.slice(1);
    const ultimo = resto.pop();
    if (ultimo) resto.unshift(ultimo);
    rotacion.splice(0, rotacion.length, fijo, ...resto);
  }

  return partidos;
}

export function ordenarClasificacion(
  filas: FilaClasificacion[]
): FilaClasificacion[] {
  return [...filas].sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const difA = a.gf - a.gc;
    const difB = b.gf - b.gc;
    if (difB !== difA) return difB - difA;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.clubKey.localeCompare(b.clubKey, "es");
  });
}

export function construirEstructuraTemporada(
  clubesReales: ClubJSON[],
  slugFn: (clubKey: string) => string
): {
  clubesMap: Record<string, ClubRuntime>;
  divisiones: DivisionLiga[];
  copaHispalis: EliminatoriaCopa[];
  totalJornadas: number;
} {
  const activos = clubesReales.filter(
    (c) => c.estado.trim().toLowerCase() === "activo"
  );

  // Si aún solo hay 0 o 1 club en clubes.json, completamos con 3 sparring temporales para poder jugar partidos
  const listaCompetitiva: Array<{ datos: ClubJSON; esVirtual: boolean }> =
    activos.map((c) => ({ datos: c, esVirtual: false }));

  if (listaCompetitiva.length < 2) {
    CLUBES_SPARRING_MINIMO.forEach((sp) => {
      listaCompetitiva.push({ datos: sp, esVirtual: true });
    });
  }

  // Ordenar por estrellas descendente para repartir la pirámide de divisiones
  const ordenados = [...listaCompetitiva].sort(
    (a, b) => b.datos.estrellas - a.datos.estrellas
  );

  const clubesMap: Record<string, ClubRuntime> = {};
  ordenados.forEach(({ datos, esVirtual }) => {
    const slug = slugFn(datos.club_key);
    clubesMap[slug] = {
      datos,
      slug,
      esClubVirtual: esVirtual,
      presupuesto: calcularPresupuestoInicial(datos.estrellas, datos.estadio.aforo),
      plantilla: generarPlantillaClub(slug, datos.estrellas),
    };
  });

  // Reparto dinámico en divisiones (hasta 16-20 equipos por división, o divisiones equilibradas si hay muchos)
  const total = ordenados.length;
  let numDivisiones = 1;
  if (total > 20) numDivisiones = Math.min(NOMBRES_DIVISIONES.length, Math.ceil(total / 16));

  const tamBase = Math.floor(total / numDivisiones);
  const resto = total % numDivisiones;

  const divisiones: DivisionLiga[] = [];
  let cursor = 0;
  let maxJornadas = 1;

  for (let d = 0; d < numDivisiones; d++) {
    const tam = tamBase + (d < resto ? 1 : 0);
    const slice = ordenados.slice(cursor, cursor + tam);
    cursor += tam;

    const divId = `div_${d + 1}`;
    const clubSlugs = slice.map((item) => slugFn(item.datos.club_key));
    const calendario = generarCalendarioRoundRobin(divId, clubSlugs);
    const jornadasDiv = calendario.reduce(
      (max, p) => Math.max(max, p.jornada),
      1
    );
    maxJornadas = Math.max(maxJornadas, jornadasDiv);

    divisiones.push({
      id: divId,
      nombre: NOMBRES_DIVISIONES[d] ?? `División Provincial ${d + 1}`,
      nivel: d + 1,
      clubSlugs,
      clasificacion: slice.map((item) => ({
        clubSlug: slugFn(item.datos.club_key),
        clubKey: item.datos.club_key,
        pj: 0,
        pg: 0,
        pe: 0,
        pp: 0,
        gf: 0,
        gc: 0,
        pts: 0,
      })),
      calendario,
    });
  }

  // Primera ronda de Copa Hispalis (cruces directos entre clubes disponibles)
  const todosSlugs = Object.keys(clubesMap);
  const copaHispalis: EliminatoriaCopa[] = [];
  for (let i = 0; i + 1 < todosSlugs.length; i += 2) {
    copaHispalis.push({
      id: `copa_r1_${i / 2 + 1}`,
      ronda: todosSlugs.length <= 4 ? "Semifinal Copa Hispalis" : "Primera Ronda Copa Hispalis",
      localSlug: todosSlugs[i],
      visitanteSlug: todosSlugs[i + 1],
      jugado: false,
      golesLocal: 0,
      golesVisitante: 0,
      ganadorSlug: null,
    });
  }

  return {
    clubesMap,
    divisiones,
    copaHispalis,
    totalJornadas: maxJornadas,
  };
}

export function aplicarResultadoEnClasificacion(
  filas: FilaClasificacion[],
  localSlug: string,
  visitanteSlug: string,
  gl: number,
  gv: number
): FilaClasificacion[] {
  return filas.map((fila) => {
    if (fila.clubSlug !== localSlug && fila.clubSlug !== visitanteSlug) {
      return fila;
    }

    const esLocal = fila.clubSlug === localSlug;
    const gf = esLocal ? gl : gv;
    const gc = esLocal ? gv : gl;
    const gano = gf > gc;
    const empato = gf === gc;

    return {
      ...fila,
      pj: fila.pj + 1,
      pg: fila.pg + (gano ? 1 : 0),
      pe: fila.pe + (empato ? 1 : 0),
      pp: fila.pp + (!gano && !empato ? 1 : 0),
      gf: fila.gf + gf,
      gc: fila.gc + gc,
      pts: fila.pts + (gano ? 3 : empato ? 1 : 0),
    };
  });
}
