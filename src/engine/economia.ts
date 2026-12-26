import balanceData from "../data/balance.json";
import type {
  InfraestructuraClub,
  JugadorPlantilla,
  MonedaJuego,
  PartidaGuardada,
} from "../types/juego";

// Conversión oficial: 1 EUR = 166,386 PTA (desde src/data/balance.json)
const FACTOR_PTA = balanceData.economia.factorEurPta;

export function formatearDinero(euros: number, moneda: MonedaJuego): string {
  const signo = euros < 0 ? "-" : "";
  const absEuros = Math.abs(euros);

  if (moneda === "PTA") {
    const ptas = Math.round(absEuros * FACTOR_PTA);
    if (ptas >= 1_000_000) {
      const mill = (ptas / 1_000_000).toFixed(1).replace(".", ",");
      return `${signo}${mill} M PTA`;
    }
    return `${signo}${ptas.toLocaleString("es-ES")} PTA`;
  }

  if (absEuros >= 1_000_000) {
    const mill = (absEuros / 1_000_000).toFixed(2).replace(".", ",");
    return `${signo}${mill} M €`;
  }
  return `${signo}${Math.round(absEuros).toLocaleString("es-ES")} €`;
}

export function calcularPresupuestoInicial(
  estrellas: number,
  aforo: number
): number {
  const base = 180_000 + estrellas * 380_000 + aforo * 28;
  return Math.round(base / 5_000) * 5_000;
}

export function calcularExigenciaDirectiva(estrellas: number): string {
  if (estrellas >= 4.2) return "Campeón y Supremacía Imperial";
  if (estrellas >= 3.2) return "Luchar por el título / Ascenso directo";
  if (estrellas >= 2.2) return "Mitad superior de tabla y Copa";
  return "Consolidar la categoría y sanear caja";
}

export function calcularPatrocinadorInicial(estrellas: number): {
  nombre: string;
  ingresoSemanal: number;
} {
  if (estrellas >= 4) {
    return { nombre: "Banca Hispalense Imperial", ingresoSemanal: 48000 };
  }
  if (estrellas >= 2.5) {
    return { nombre: "Aceitunas y Albero del Sur", ingresoSemanal: 22000 };
  }
  return { nombre: "Talleres Guadalquivir S.L.", ingresoSemanal: 11000 };
}

export function calcularTaquillaEstimada(
  aforo: number,
  precioEntrada: number,
  moralAficion: number,
  rachaVictorias: number,
  nivelCesped: number
): { espectadores: number; porcentaje: number; ingreso: number } {
  const baseMoral = 0.42 + (moralAficion / 100) * 0.34;
  const bonoRacha = Math.min(0.16, rachaVictorias * 0.04);
  const bonoCesped = (nivelCesped - 1) * 0.025;
  const factorPrecio = Math.max(0.24, 1.32 - precioEntrada / 38);

  const ratio = Math.max(
    0.18,
    Math.min(0.99, (baseMoral + bonoRacha + bonoCesped) * factorPrecio)
  );
  const espectadores = Math.round(aforo * ratio);
  return {
    espectadores,
    porcentaje: Math.round(ratio * 100),
    ingreso: espectadores * precioEntrada,
  };
}

export function calcularMasaSalarialSemanal(plantilla: JugadorPlantilla[]): number {
  return plantilla.reduce((sum, j) => sum + j.salarioSemanal, 0);
}

export function calcularMantenimientoSemanal(
  infra: InfraestructuraClub
): number {
  return (
    Math.round(infra.aforoActual * 1.4) +
    (infra.nivelCesped +
      infra.nivelEntrenamiento +
      infra.nivelTienda +
      infra.nivelCantera) *
      1800
  );
}

export function procesarEconomiaJornada(
  partida: PartidaGuardada,
  jugoEnCasa: boolean
): PartidaGuardada {
  const registros = [...partida.historialEconomico];
  let balance = 0;

  if (jugoEnCasa) {
    const taquilla = calcularTaquillaEstimada(
      partida.infraestructura.aforoActual,
      partida.precioEntrada,
      partida.moralAficion,
      partida.rachaVictorias,
      partida.infraestructura.nivelCesped
    );
    balance += taquilla.ingreso;
    registros.unshift({
      jornada: partida.jornadaActual,
      concepto: `Taquilla (${taquilla.espectadores.toLocaleString("es-ES")} esp.)`,
      cantidad: taquilla.ingreso,
    });
  }

  // Patrocinador principal
  balance += partida.patrocinadorSemanal;
  registros.unshift({
    jornada: partida.jornadaActual,
    concepto: `Patrocinador: ${partida.patrocinadorNombre}`,
    cantidad: partida.patrocinadorSemanal,
  });

  // Tienda oficial
  const ingresoTienda = partida.infraestructura.nivelTienda * 3400;
  balance += ingresoTienda;
  registros.unshift({
    jornada: partida.jornadaActual,
    concepto: `Tienda oficial (Nv.${partida.infraestructura.nivelTienda})`,
    cantidad: ingresoTienda,
  });

  // Masa salarial
  const clubJugador = partida.clubes[partida.clubJugadorSlug];
  const sueldos = clubJugador
    ? calcularMasaSalarialSemanal(clubJugador.plantilla)
    : 0;
  balance -= sueldos;
  registros.unshift({
    jornada: partida.jornadaActual,
    concepto: "Nóminas de plantilla",
    cantidad: -sueldos,
  });

  // Mantenimiento
  const mantenimiento = calcularMantenimientoSemanal(partida.infraestructura);
  balance -= mantenimiento;
  registros.unshift({
    jornada: partida.jornadaActual,
    concepto: "Mantenimiento estadio e instalaciones",
    cantidad: -mantenimiento,
  });

  const nuevoPresupuesto = partida.presupuesto + balance;
  const clubesActualizados = { ...partida.clubes };
  if (clubJugador) {
    clubesActualizados[partida.clubJugadorSlug] = {
      ...clubJugador,
      presupuesto: nuevoPresupuesto,
    };
  }

  return {
    ...partida,
    presupuesto: nuevoPresupuesto,
    clubes: clubesActualizados,
    historialEconomico: registros.slice(0, 40),
  };
}

export type TipoMejoraInfra =
  | "aforo"
  | "cesped"
  | "entrenamiento"
  | "tienda"
  | "cantera";

export function obtenerCosteMejora(
  tipo: TipoMejoraInfra,
  infra: InfraestructuraClub
): number {
  if (tipo === "aforo") {
    return 120_000 + Math.round(infra.aforoActual * 18);
  }
  const nivel =
    tipo === "cesped"
      ? infra.nivelCesped
      : tipo === "entrenamiento"
        ? infra.nivelEntrenamiento
        : tipo === "tienda"
          ? infra.nivelTienda
          : infra.nivelCantera;
  return 45_000 * nivel;
}
