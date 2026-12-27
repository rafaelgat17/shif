import {
  calcularMediaObjetivo,
  calcularSueldoAnual,
  calcularValorMercado,
  generarPlantillaClubV2,
  type PosicionJugadorV2,
} from "../src/engine/jugadoresV2.ts";

const NIVELES_ESTRELLAS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
const CLUBES_POR_NIVEL = 10;
const SEMILLA_BASE = 2026;

function media(valores: number[]): number {
  if (valores.length === 0) return 0;
  return valores.reduce((acc, v) => acc + v, 0) / valores.length;
}

function desviacionEstandar(valores: number[], promedio: number): number {
  if (valores.length === 0) return 0;
  const varianza =
    valores.reduce((acc, v) => acc + Math.pow(v - promedio, 2), 0) /
    valores.length;
  return Math.sqrt(varianza);
}

console.log("=== INFORME GENERADOR DE JUGADORES V2 (FASE 8B) ===");
console.log(
  `Clubes ficticios por nivel: ${CLUBES_POR_NIVEL} | Semilla base: ${SEMILLA_BASE}`,
);
console.log("");
console.log(
  "Est | Obj | Media | Dif   | Desv  | Min-Max | Sueldo medio | Valor medio",
);
console.log(
  "----+-----+-------+-------+-------+---------+--------------+-------------",
);

let totalJugadores = 0;
let fueraDeRango = 0;
let composicionInvalida = 0;

for (const estrellas of NIVELES_ESTRELLAS) {
  const medias: number[] = [];
  const sueldos: number[] = [];
  const valores: number[] = [];

  for (let i = 1; i <= CLUBES_POR_NIVEL; i++) {
    const id = `ficticio-est-${String(estrellas).replace(".", "_")}-c${i}`;
    const plantilla = generarPlantillaClubV2(
      { id, estrellas },
      { semilla: SEMILLA_BASE },
    );

    totalJugadores += plantilla.length;

    const conteo: Record<PosicionJugadorV2, number> = {
      POR: 0,
      DEF: 0,
      MED: 0,
      DEL: 0,
    };
    for (const j of plantilla) {
      conteo[j.posicion]++;
      medias.push(j.media);
      sueldos.push(j.sueldoAnual);
      valores.push(j.valorMercado);
      const attrs = Object.values(j.atributos);
      if (attrs.some((a) => a < 1 || a > 100)) {
        fueraDeRango++;
      }
    }
    if (
      plantilla.length !== 24 ||
      conteo.POR !== 3 ||
      conteo.DEF !== 8 ||
      conteo.MED !== 8 ||
      conteo.DEL !== 5
    ) {
      composicionInvalida++;
    }
  }

  const obj = calcularMediaObjetivo(estrellas);
  const prom = media(medias);
  const dif = prom - obj;
  const desv = desviacionEstandar(medias, prom);
  const min = Math.min(...medias);
  const max = Math.max(...medias);
  const sueldoMed = Math.round(media(sueldos));
  const valorMed = Math.round(media(valores));

  console.log(
    `${estrellas.toFixed(1).padStart(3)} | ${String(obj).padStart(3)} | ${prom.toFixed(1).padStart(5)} | ${(dif >= 0 ? "+" : "") + dif.toFixed(1).padStart(4)} | ${desv.toFixed(2).padStart(5)} | ${String(min).padStart(3)}-${String(max).padEnd(3)} | ${sueldoMed.toLocaleString("es-ES").padStart(10)} E | ${valorMed.toLocaleString("es-ES").padStart(11)} E`,
  );
}

console.log("");
console.log("=== COMPROBACIONES ===");
console.log(
  `Total jugadores generados: ${totalJugadores} | Atributos fuera de 1-100: ${fueraDeRango} | Plantillas con composicion invalida: ${composicionInvalida}`,
);

// Determinismo: mismo club y misma semilla -> identicas
const clubPrueba = { id: "ficticio-prueba", estrellas: 3 };
const pA1 = generarPlantillaClubV2(clubPrueba, { semilla: 100 });
const pA2 = generarPlantillaClubV2(clubPrueba, { semilla: 100 });
const pB = generarPlantillaClubV2(clubPrueba, { semilla: 101 });
const esDeterminista = JSON.stringify(pA1) === JSON.stringify(pA2);

// Mismo club, distinta semilla -> distintas
const nombresIguales = pA1.filter((j, idx) => j.nombre === pB[idx].nombre).length;
const mediasIguales = pA1.filter((j, idx) => j.media === pB[idx].media).length;
const sonDistintas = nombresIguales < 24 && mediasIguales < 24;

// Dos clubes distintos misma semilla y estrellas -> distintos
const pC = generarPlantillaClubV2(
  { id: "ficticio-prueba-2", estrellas: 3 },
  { semilla: 100 },
);
const clubesDistintos = JSON.stringify(pA1.map((j) => j.nombre)) !== JSON.stringify(pC.map((j) => j.nombre));

console.log(`Determinismo (mismo club + misma semilla): ${esDeterminista ? "OK" : "FALLO"}`);
console.log(
  `Variacion (mismo club + distinta semilla): ${sonDistintas ? "OK" : "FALLO"} (coincidencias nombre: ${nombresIguales}/24, media: ${mediasIguales}/24)`,
);
console.log(`Clubes distintos misma semilla: ${clubesDistintos ? "OK" : "FALLO"}`);

// Plantilla propia parcial (Adenda 3.3)
const pPropia = generarPlantillaClubV2(clubPrueba, {
  semilla: 2026,
  plantillaPropia: {
    club_id: "ficticio-prueba",
    jugadores: [
      {
        nombre: "Jugador Ficticio Uno",
        posicion: "DEL",
        ano_nacimiento: 2001,
        atributos: { tiro: 88, velocidad: 85 },
      },
      {
        nombre: "Portero Ficticio Uno",
        posicion: "POR",
      },
    ],
  },
});
const propioDel = pPropia.find((j) => j.nombre === "Jugador Ficticio Uno");
const propioPor = pPropia.find((j) => j.nombre === "Portero Ficticio Uno");
const propiosOk =
  pPropia.length === 24 &&
  pPropia.filter((j) => j.esPersonalizado).length === 2 &&
  pPropia.filter((j) => !j.esPersonalizado).length === 22 &&
  propioDel?.atributos.tiro === 88 &&
  propioDel?.atributos.velocidad === 85 &&
  propioDel?.edad === 25 &&
  propioPor !== undefined &&
  propioPor.atributos.porteria >= 1;
console.log(`Plantilla propia parcial (Adenda 3.3): ${propiosOk ? "OK" : "FALLO"}`);

// Comprobacion rapida sueldos y valor de mercado (Adenda 6.5)
console.log("");
console.log("=== REFERENCIA SUELDOS Y VALOR (EDAD 25, ADENDA 6.5) ===");
for (const m of [30, 50, 70, 85]) {
  const s = calcularSueldoAnual(m);
  const v = calcularValorMercado(s, 25);
  console.log(
    `Media ${m}: sueldo ${s.toLocaleString("es-ES")} E/ano | valor ${v.toLocaleString("es-ES")} E`,
  );
}
