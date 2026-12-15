import type { JugadorPlantilla, PosicionJugador } from "../types/juego";

const NOMBRES = [
  "Antonio",
  "Manuel",
  "José",
  "Francisco",
  "David",
  "Carlos",
  "Javier",
  "Rafael",
  "Alejandro",
  "Pablo",
  "Sergio",
  "Álvaro",
  "Fernando",
  "Jesús",
  "Adrián",
  "Rubén",
  "Iván",
  "Diego",
  "Gonzalo",
  "Curro",
  "Joaquín",
  "Mateo",
  "Nicolás",
  "Hugo",
];

const APELLIDOS = [
  "Marchena",
  "Raya",
  "Navarro",
  "Castedo",
  "Salcedo",
  "Roldán",
  "Morales",
  "Garrido",
  "Cabello",
  "Bellido",
  "Serrano",
  "Benítez",
  "Quintero",
  "Requena",
  "Vargas",
  "Núñez",
  "Torres",
  "Pineda",
  "Aguilar",
  "Aranda",
  "Hidalgo",
  "Carmona",
  "Alba",
  "Cano",
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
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
  let s = semilla || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function generarJugador(
  clubSlug: string,
  indice: number,
  dorsal: number,
  posicion: PosicionJugador,
  titular: boolean,
  estrellas: number,
  rng: () => number,
  esCantera = false,
  edadForzada?: number
): JugadorPlantilla {
  const nombre = NOMBRES[Math.floor(rng() * NOMBRES.length)];
  const apellido = APELLIDOS[Math.floor(rng() * APELLIDOS.length)];

  // Base según estrellas (1 estrella ~ 56, 2.5 ~ 68, 4.0 ~ 80, 5.0 ~ 88)
  const baseMedia = 48 + estrellas * 8 + (titular ? 2 : -4) + (esCantera ? -7 : 0);
  const variacion = () => (rng() - 0.5) * 12;

  let porteria = clamp(baseMedia * 0.45 + variacion(), 25, 95);
  let defensa = clamp(baseMedia * 0.72 + variacion(), 30, 96);
  let pase = clamp(baseMedia * 0.85 + variacion(), 35, 96);
  let regate = clamp(baseMedia * 0.82 + variacion(), 35, 96);
  let tiro = clamp(baseMedia * 0.75 + variacion(), 30, 96);
  const fisico = clamp(baseMedia * 0.92 + variacion(), 40, 96);

  if (posicion === "POR") {
    porteria = clamp(baseMedia + 4 + variacion(), 45, 96);
    defensa = clamp(baseMedia * 0.58 + variacion(), 30, 80);
    tiro = clamp(baseMedia * 0.35 + variacion(), 20, 65);
  } else if (posicion === "DEF") {
    defensa = clamp(baseMedia + 4 + variacion(), 45, 96);
    pase = clamp(baseMedia * 0.88 + variacion(), 35, 90);
    tiro = clamp(baseMedia * 0.62 + variacion(), 25, 82);
  } else if (posicion === "MED") {
    pase = clamp(baseMedia + 4 + variacion(), 45, 96);
    regate = clamp(baseMedia + 1 + variacion(), 42, 95);
  } else {
    tiro = clamp(baseMedia + 5 + variacion(), 45, 97);
    regate = clamp(baseMedia + 2 + variacion(), 42, 95);
    defensa = clamp(baseMedia * 0.52 + variacion(), 25, 76);
  }

  let media = 65;
  if (posicion === "POR") {
    media = clamp(porteria * 0.65 + fisico * 0.2 + pase * 0.15, 42, 96);
  } else if (posicion === "DEF") {
    media = clamp(defensa * 0.52 + fisico * 0.26 + pase * 0.22, 42, 96);
  } else if (posicion === "MED") {
    media = clamp(pase * 0.4 + regate * 0.25 + fisico * 0.2 + defensa * 0.15, 42, 96);
  } else {
    media = clamp(tiro * 0.46 + regate * 0.28 + fisico * 0.16 + pase * 0.1, 42, 96);
  }

  const edad = edadForzada ?? Math.floor(19 + rng() * 14);
  const salarioSemanal = Math.round((Math.pow(media / 35, 3) * 320) / 50) * 50;
  const clausula = Math.round((salarioSemanal * 115 * (edad < 24 ? 1.35 : 1)) / 1000) * 1000;

  return {
    id: `${clubSlug}_j_${indice}_${Math.floor(rng() * 99999)}`,
    clubSlug,
    dorsal,
    nombre: `${nombre} ${apellido}`,
    posicion,
    porteria,
    defensa,
    pase,
    regate,
    tiro,
    fisico,
    media,
    edad,
    salarioSemanal,
    clausula,
    energia: clamp(92 + rng() * 8, 88, 100),
    estadoFisico: "Óptimo",
    jornadasLesion: 0,
    jornadasSancion: 0,
    titular,
    golesTemporada: 0,
    asistenciasTemporada: 0,
    esCantera,
  };
}

export function generarPlantillaClub(
  clubSlug: string,
  estrellas: number,
  semillaExtra = 0
): JugadorPlantilla[] {
  const rng = crearRng(hashSemilla(clubSlug) + semillaExtra);
  const plantilla: JugadorPlantilla[] = [];

  // 11 Titulares (1 POR, 4 DEF, 4 MED, 2 DEL) + 7 Suplentes (1 POR, 2 DEF, 2 MED, 2 DEL)
  const esquema: Array<{ pos: PosicionJugador; tit: boolean; dorsal: number }> = [
    { pos: "POR", tit: true, dorsal: 1 },
    { pos: "DEF", tit: true, dorsal: 2 },
    { pos: "DEF", tit: true, dorsal: 4 },
    { pos: "DEF", tit: true, dorsal: 5 },
    { pos: "DEF", tit: true, dorsal: 3 },
    { pos: "MED", tit: true, dorsal: 6 },
    { pos: "MED", tit: true, dorsal: 8 },
    { pos: "MED", tit: true, dorsal: 10 },
    { pos: "MED", tit: true, dorsal: 11 },
    { pos: "DEL", tit: true, dorsal: 9 },
    { pos: "DEL", tit: true, dorsal: 7 },
    { pos: "POR", tit: false, dorsal: 13 },
    { pos: "DEF", tit: false, dorsal: 12 },
    { pos: "DEF", tit: false, dorsal: 15 },
    { pos: "MED", tit: false, dorsal: 14 },
    { pos: "MED", tit: false, dorsal: 16 },
    { pos: "DEL", tit: false, dorsal: 18 },
    { pos: "DEL", tit: false, dorsal: 19 },
  ];

  esquema.forEach((slot, idx) => {
    plantilla.push(
      generarJugador(
        clubSlug,
        idx + 1,
        slot.dorsal,
        slot.pos,
        slot.tit,
        estrellas,
        rng
      )
    );
  });

  return plantilla;
}

export function generarCanteraJuveniles(
  clubSlug: string,
  estrellas: number,
  nivelCantera: number,
  cantidad = 4
): JugadorPlantilla[] {
  const rng = crearRng(hashSemilla(clubSlug + "_cantera_" + Date.now()));
  const posiciones: PosicionJugador[] = ["POR", "DEF", "MED", "DEL"];
  const juveniles: JugadorPlantilla[] = [];

  for (let i = 0; i < cantidad; i++) {
    const pos = posiciones[i % posiciones.length];
    const estrellasEfectivas = Math.min(5, estrellas + (nivelCantera - 1) * 0.25);
    const edad = 16 + Math.floor(rng() * 3);
    juveniles.push(
      generarJugador(
        clubSlug,
        100 + i,
        24 + i,
        pos,
        false,
        estrellasEfectivas,
        rng,
        true,
        edad
      )
    );
  }
  return juveniles;
}

export function generarAgentesLibres(cantidad = 8): JugadorPlantilla[] {
  const rng = crearRng(hashSemilla("agentes_libres_" + Math.floor(Date.now() / 60000)));
  const posiciones: PosicionJugador[] = ["POR", "DEF", "MED", "DEL"];
  const lista: JugadorPlantilla[] = [];

  for (let i = 0; i < cantidad; i++) {
    const pos = posiciones[i % posiciones.length];
    const estrellas = 1.5 + rng() * 2.2;
    lista.push(
      generarJugador("libre", 200 + i, 90 + i, pos, false, estrellas, rng)
    );
  }
  return lista;
}
