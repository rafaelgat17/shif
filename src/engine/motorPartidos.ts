import type {
  ClubRuntime,
  ConfiguracionTactica,
  JugadorPlantilla,
} from "../types/juego";

export interface FichaChapa2D {
  x: number; // 0..100
  y: number; // 0..100
  esLocal: boolean;
  dorsal: number;
  nombreCorto: string;
}

export interface EstadoPartidoVivo {
  minuto: number;
  golesLocal: number;
  golesVisitante: number;
  posesionLocal: number; // 0..100
  tirosLocal: number;
  tirosVisitante: number;
  balon: { x: number; y: number };
  chapas: FichaChapa2D[];
  eventos: string[];
  goleadoresLocal: string[];
  goleadoresVisitante: string[];
  terminado: boolean;
}

export interface ResultadoPartidoSimulado {
  golesLocal: number;
  golesVisitante: number;
  goleadoresLocal: string[];
  goleadoresVisitante: string[];
  eventos: string[];
  lesionadoSlugId: string | null;
  sancionadoSlugId: string | null;
}

export function calcularFuerzaClub(
  plantilla: JugadorPlantilla[],
  tactica?: ConfiguracionTactica
): { ataque: number; defensa: number; medio: number; global: number } {
  const titulares = plantilla.filter((j) => j.titular && j.jornadasLesion === 0 && j.jornadasSancion === 0);
  const activos = titulares.length > 0 ? titulares : plantilla.slice(0, 11);

  if (activos.length === 0) {
    return { ataque: 60, defensa: 60, medio: 60, global: 60 };
  }

  let sumaAtq = 0;
  let sumaDef = 0;
  let sumaMed = 0;
  let sumaGlobal = 0;

  for (const j of activos) {
    const factorEnergia = 0.72 + (j.energia / 100) * 0.28;
    sumaAtq += ((j.tiro + j.regate) / 2) * factorEnergia;
    sumaDef += ((j.defensa + j.porteria * 0.4 + j.fisico * 0.6) / 2) * factorEnergia;
    sumaMed += ((j.pase + j.regate * 0.5 + j.fisico * 0.5) / 2) * factorEnergia;
    sumaGlobal += j.media * factorEnergia;
  }

  const n = activos.length;
  let bonoAtq = 0;
  let bonoDef = 0;
  let bonoMed = 0;

  if (tactica) {
    if (tactica.mentalidad === "Ofensiva") {
      bonoAtq += 5;
      bonoDef -= 3;
    } else if (tactica.mentalidad === "Defensiva") {
      bonoDef += 5;
      bonoAtq -= 3;
    }
    if (tactica.estiloPase === "Combinativo") bonoMed += 3;
    if (tactica.estiloPase === "Directo") bonoAtq += 2;
    if (tactica.presion === "Alta") {
      bonoDef += 2;
      bonoMed += 2;
    }
  }

  return {
    ataque: Math.round(sumaAtq / n + bonoAtq),
    defensa: Math.round(sumaDef / n + bonoDef),
    medio: Math.round(sumaMed / n + bonoMed),
    global: Math.round(sumaGlobal / n),
  };
}

function elegirGoleador(plantilla: JugadorPlantilla[]): string {
  const candidatos = plantilla.filter(
    (j) => j.titular && j.posicion !== "POR" && j.jornadasLesion === 0
  );
  const pool = candidatos.length > 0 ? candidatos : plantilla;
  const delanteros = pool.filter((j) => j.posicion === "DEL" || j.posicion === "MED");
  const lista = delanteros.length > 0 && Math.random() < 0.82 ? delanteros : pool;
  const elegido = lista[Math.floor(Math.random() * lista.length)];
  return elegido ? elegido.nombre : "Delantero";
}

export function simularResultadoRapido(
  local: ClubRuntime,
  visitante: ClubRuntime,
  tacticaLocal?: ConfiguracionTactica
): ResultadoPartidoSimulado {
  const fLocal = calcularFuerzaClub(local.plantilla, tacticaLocal);
  const fVis = calcularFuerzaClub(visitante.plantilla);

  const ventajaCampo = 3;
  const diffLocal = (fLocal.ataque + ventajaCampo - fVis.defensa) * 0.03;
  const diffVis = (fVis.ataque - fLocal.defensa) * 0.03;

  const baseGolesLocal = Math.max(0.25, 1.35 + diffLocal);
  const baseGolesVis = Math.max(0.2, 1.15 + diffVis);

  const muestrearGoles = (lambda: number): number => {
    let g = 0;
    for (let i = 0; i < 6; i++) {
      if (Math.random() < lambda / 6) g += 1;
    }
    return g;
  };

  const golesLocal = muestrearGoles(baseGolesLocal);
  const golesVisitante = muestrearGoles(baseGolesVis);
  const goleadoresLocal = Array.from({ length: golesLocal }, () =>
    elegirGoleador(local.plantilla)
  );
  const goleadoresVisitante = Array.from({ length: golesVisitante }, () =>
    elegirGoleador(visitante.plantilla)
  );

  const eventos: string[] = [
    `Resultado final: ${local.datos.club_key} ${golesLocal} - ${golesVisitante} ${visitante.datos.club_key}.`,
  ];

  // Probabilidad baja de lesión o sanción
  let lesionadoSlugId: string | null = null;
  let sancionadoSlugId: string | null = null;
  if (Math.random() < 0.07 && local.plantilla.length > 0) {
    const tit = local.plantilla.filter((j) => j.titular);
    const j = tit[Math.floor(Math.random() * tit.length)];
    if (j) lesionadoSlugId = j.id;
  }
  if (Math.random() < 0.08 && local.plantilla.length > 0) {
    const tit = local.plantilla.filter((j) => j.titular);
    const j = tit[Math.floor(Math.random() * tit.length)];
    if (j) sancionadoSlugId = j.id;
  }

  return {
    golesLocal,
    golesVisitante,
    goleadoresLocal,
    goleadoresVisitante,
    eventos,
    lesionadoSlugId,
    sancionadoSlugId,
  };
}

function crearChapasIniciales(
  local: ClubRuntime,
  visitante: ClubRuntime
): FichaChapa2D[] {
  const posBaseLocal = [
    [6, 50],
    [22, 18],
    [20, 39],
    [20, 61],
    [22, 82],
    [40, 20],
    [38, 42],
    [38, 58],
    [40, 80],
    [47, 36],
    [47, 64],
  ];

  const titLocal = local.plantilla.filter((j) => j.titular).slice(0, 11);
  const titVis = visitante.plantilla.filter((j) => j.titular).slice(0, 11);

  const chapas: FichaChapa2D[] = [];
  posBaseLocal.forEach((p, i) => {
    const jL = titLocal[i];
    chapas.push({
      x: p[0],
      y: p[1],
      esLocal: true,
      dorsal: jL?.dorsal ?? i + 1,
      nombreCorto: jL ? jL.nombre.split(" ")[0] : `L${i + 1}`,
    });

    const jV = titVis[i];
    chapas.push({
      x: 100 - p[0],
      y: 100 - p[1],
      esLocal: false,
      dorsal: jV?.dorsal ?? i + 1,
      nombreCorto: jV ? jV.nombre.split(" ")[0] : `V${i + 1}`,
    });
  });

  return chapas;
}

export function crearEstadoPartidoVivo(
  local: ClubRuntime,
  visitante: ClubRuntime
): EstadoPartidoVivo {
  return {
    minuto: 0,
    golesLocal: 0,
    golesVisitante: 0,
    posesionLocal: 50,
    tirosLocal: 0,
    tirosVisitante: 0,
    balon: { x: 50, y: 50 },
    chapas: crearChapasIniciales(local, visitante),
    eventos: [
      `0' ¡Comienza el partido en ${local.datos.estadio.nombre}! ${local.datos.club_key} vs ${visitante.datos.club_key}.`,
    ],
    goleadoresLocal: [],
    goleadoresVisitante: [],
    terminado: false,
  };
}

export function avanzarPasoPartidoVivo(
  prev: EstadoPartidoVivo,
  local: ClubRuntime,
  visitante: ClubRuntime,
  tacticaLocal: ConfiguracionTactica
): { siguiente: EstadoPartidoVivo; huboGolLocal: boolean; huboGolVisitante: boolean } {
  if (prev.terminado) {
    return { siguiente: prev, huboGolLocal: false, huboGolVisitante: false };
  }

  const minuto = Math.min(90, prev.minuto + 3);
  const fLocal = calcularFuerzaClub(local.plantilla, tacticaLocal);
  const fVis = calcularFuerzaClub(visitante.plantilla);

  const ventaja = (fLocal.global + 3 - fVis.global) * 0.0022;
  const probLocal = Math.max(0.025, 0.068 + ventaja);
  const probVis = Math.max(0.025, 0.06 - ventaja);

  let golesLocal = prev.golesLocal;
  let golesVisitante = prev.golesVisitante;
  let tirosLocal = prev.tirosLocal;
  let tirosVisitante = prev.tirosVisitante;
  let huboGolLocal = false;
  let huboGolVisitante = false;
  const eventos = [...prev.eventos];
  const goleadoresLocal = [...prev.goleadoresLocal];
  const goleadoresVisitante = [...prev.goleadoresVisitante];

  if (minuto === 45 && prev.minuto < 45) {
    eventos.unshift(
      `45' Descanso en ${local.datos.estadio.nombre}. Marcador: ${golesLocal} - ${golesVisitante}.`
    );
  }

  const r = Math.random();
  let balonX = 25 + Math.random() * 50;
  let balonY = 18 + Math.random() * 64;

  if (r < probLocal) {
    golesLocal += 1;
    tirosLocal += 1;
    huboGolLocal = true;
    balonX = 94;
    balonY = 48 + (Math.random() - 0.5) * 8;
    const autor = elegirGoleador(local.plantilla);
    goleadoresLocal.push(autor);
    eventos.unshift(
      `${minuto}' ¡GOOOOL de ${local.datos.club_key}! Disparo certero de ${autor} (${golesLocal}-${golesVisitante}).`
    );
  } else if (r > 1 - probVis) {
    golesVisitante += 1;
    tirosVisitante += 1;
    huboGolVisitante = true;
    balonX = 6;
    balonY = 48 + (Math.random() - 0.5) * 8;
    const autor = elegirGoleador(visitante.plantilla);
    goleadoresVisitante.push(autor);
    eventos.unshift(
      `${minuto}' Gol de ${visitante.datos.club_key}. Remate de ${autor} (${golesLocal}-${golesVisitante}).`
    );
  } else if (r > 0.36 && r < 0.44) {
    tirosLocal += 1;
    balonX = 82 + Math.random() * 10;
    const autor = elegirGoleador(local.plantilla);
    eventos.unshift(
      `${minuto}' ¡Ocasión clara de ${autor} para ${local.datos.club_key}!`
    );
  } else if (r > 0.54 && r < 0.61) {
    tirosVisitante += 1;
    balonX = 8 + Math.random() * 10;
    eventos.unshift(
      `${minuto}' Paradón del portero de ${local.datos.club_key} ante llegada visitante.`
    );
  } else if (r > 0.72 && r < 0.75) {
    const autor = elegirGoleador(local.plantilla);
    eventos.unshift(`${minuto}' Tarjeta amarilla táctica para ${autor}.`);
  }

  const desplazamiento = (balonX - 50) * 0.24;
  const chapas = prev.chapas.map((c, idx) => {
    const esPortero = idx < 2;
    const jitterX = esPortero ? 0 : (Math.random() - 0.5) * 7;
    const jitterY = (Math.random() - 0.5) * 6;
    return {
      ...c,
      x: Math.max(5, Math.min(95, c.x + (esPortero ? 0 : desplazamiento * 0.12 + jitterX))),
      y: Math.max(10, Math.min(90, c.y + jitterY)),
    };
  });

  const terminado = minuto >= 90;
  if (terminado) {
    eventos.unshift(
      `90' ¡FINAL DEL PARTIDO! ${local.datos.club_key} ${golesLocal} - ${golesVisitante} ${visitante.datos.club_key}.`
    );
  }

  const posesionLocal = Math.max(
    32,
    Math.min(68, Math.round(50 + (fLocal.medio - fVis.medio) * 0.9 + (Math.random() - 0.5) * 6))
  );

  return {
    siguiente: {
      minuto,
      golesLocal,
      golesVisitante,
      posesionLocal,
      tirosLocal,
      tirosVisitante,
      balon: { x: balonX, y: balonY },
      chapas,
      eventos: eventos.slice(0, 45),
      goleadoresLocal,
      goleadoresVisitante,
      terminado,
    },
    huboGolLocal,
    huboGolVisitante,
  };
}
