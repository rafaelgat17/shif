export type PatronEquipacion =
  | "franja-central"
  | "rayas-verticales"
  | "rayas-horizontales"
  | "paneles-laterales"
  | "rayas-finas";

export type DetalleMangas = "puños" | "hombros" | "secundarias";

export interface DisenoEquipacion {
  patron: PatronEquipacion;
  numeroRayas: 2 | 4 | 6;
  detalleMangas: DetalleMangas;
}

function crearGenerador(identificador: string): () => number {
  let semilla = 2166136261;
  for (let indice = 0; indice < identificador.length; indice += 1) {
    semilla ^= identificador.charCodeAt(indice);
    semilla = Math.imul(semilla, 16777619);
  }

  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let valor = semilla;
    valor = Math.imul(valor ^ (valor >>> 15), valor | 1);
    valor ^= valor + Math.imul(valor ^ (valor >>> 7), valor | 61);
    return ((valor ^ (valor >>> 14)) >>> 0) / 4294967296;
  };
}

export function generarDisenoEquipacion(
  identificador: string,
): DisenoEquipacion {
  const siguiente = crearGenerador(identificador);
  const patrones: PatronEquipacion[] = [
    "franja-central",
    "rayas-verticales",
    "rayas-horizontales",
    "paneles-laterales",
    "rayas-finas",
  ];
  const detallesMangas: DetalleMangas[] = [
    "puños",
    "hombros",
    "secundarias",
  ];
  const cantidades: Array<2 | 4 | 6> = [2, 4, 6];

  return {
    patron: patrones[Math.floor(siguiente() * patrones.length)],
    numeroRayas: cantidades[Math.floor(siguiente() * cantidades.length)],
    detalleMangas:
      detallesMangas[Math.floor(siguiente() * detallesMangas.length)],
  };
}
