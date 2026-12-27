import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  cargarYValidarClubesV2,
  imprimirInformeClubes,
  validarClubesV2,
  type ConfiguracionDivisiones,
} from "../src/engine/clubesV2.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(__dirname, "..");

function leerJson(relPath: string): unknown {
  const ruta = path.join(raiz, relPath);
  return JSON.parse(fs.readFileSync(ruta, "utf8"));
}

const divisionesBase = leerJson("src/data/divisiones.json") as ConfiguracionDivisiones;

// 1. Informe sobre src/data/clubes.json (solo lectura, no se modifica)
const clubesReales = leerJson("src/data/clubes.json");
const informeReales = cargarYValidarClubesV2(
  clubesReales,
  divisionesBase,
  "src/data/clubes.json (real, solo lectura)",
);
imprimirInformeClubes(informeReales, 15);

console.log("");

// 2. Informe sobre los 242 clubes ficticios con divisiones.json base (12 x 20 = 240)
const clubesFicticios = leerJson("data/test/clubes_ficticios_242.json");
const informeFicticios = cargarYValidarClubesV2(
  clubesFicticios,
  divisionesBase,
  "data/test/clubes_ficticios_242.json (242 ficticios vs 12x20)",
);
imprimirInformeClubes(informeFicticios);

console.log("");

// 3. Prueba de asignacion manual y tamano ajustado (242 plazas exactas)
const divisionesAjustadas: ConfiguracionDivisiones = {
  semilla_asignacion: 2026,
  divisiones: divisionesBase.divisiones.map((d) =>
    d.nivel === 12 ? { ...d, equipos: 22 } : { ...d },
  ),
  asignaciones_manuales: {
    "ficticio-club-242": 1, // 0.5 estrellas forzado a Division 1
  },
};
const informeAjustado = cargarYValidarClubesV2(
  clubesFicticios,
  divisionesAjustadas,
  "data/test/clubes_ficticios_242.json (ajustado 242 + manual)",
);
const div1 = informeAjustado.asignacion?.divisiones[0];
const manualEnDiv1 = div1?.clubes.some((c) => c.id === "ficticio-club-242") ?? false;
console.log(
  `Prueba asignacion manual (ficticio-club-242 en Division 1): ${manualEnDiv1 ? "OK" : "FALLO"} | divisiones valida: ${informeAjustado.validacionDivisiones.valida ? "OK" : "FALLO"}`,
);

// Determinismo por semilla
const informeRep = cargarYValidarClubesV2(
  clubesFicticios,
  divisionesAjustadas,
  "repeticion",
);
const ids1 = informeAjustado.asignacion?.divisiones.map((d) =>
  d.clubes.map((c) => c.id).join(","),
);
const ids2 = informeRep.asignacion?.divisiones.map((d) =>
  d.clubes.map((c) => c.id).join(","),
);
const determinista = JSON.stringify(ids1) === JSON.stringify(ids2);
console.log(`Prueba determinismo por semilla: ${determinista ? "OK" : "FALLO"}`);

console.log("");

// 4. Pruebas de errores esperados del validador
const baseClub = (clubesFicticios as Array<Record<string, unknown>>)[0];
const casosInvalidos = [
  { ...baseClub, id: "club-dup" },
  { ...baseClub, id: "club-dup", estrellas: 5.5 },
  { ...baseClub, id: "club-estrellas-paso", estrellas: 2.3 },
  { ...baseClub, id: "club-hex", colores_hex: { ...(baseClub.colores_hex as object), pantalon: "#12345Z" } },
  { ...baseClub, id: "club-estado", estado: "Desaparecido" },
  { ...baseClub, id: "club-tipo", equipador: 123 },
  { ...baseClub, id: "club-ausente", municipio: undefined },
  { ...baseClub, id: "club-retirado", ano_fundacion: 1905 },
];
const resInvalidos = validarClubesV2(casosInvalidos);
console.log(`=== PRUEBA DE ERRORES SINTETICOS ===`);
console.log(`Validos: ${resInvalidos.validos} | Invalidos: ${resInvalidos.invalidos} | Total errores: ${resInvalidos.errores.length}`);
for (const err of resInvalidos.errores) {
  console.log(`  [${err.clubId}] ${err.campo} (${err.codigo}): ${err.mensaje}`);
}
