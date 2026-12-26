import React, { useEffect, useMemo, useRef, useState } from "react";
import { EquipacionClub } from "../components/EquipacionClub";
import { EscudoClub } from "../components/EscudoClub";
import {
  aplicarResultadoEnClasificacion,
  ordenarClasificacion,
} from "../engine/calendarioLigas";
import {
  calcularMasaSalarialSemanal,
  calcularMantenimientoSemanal,
  calcularTaquillaEstimada,
  formatearDinero,
  obtenerCosteMejora,
  procesarEconomiaJornada,
  type TipoMejoraInfra,
} from "../engine/economia";
import {
  generarAgentesLibres,
  generarCanteraJuveniles,
} from "../engine/generadorPlantillas";
import { guardarPartida } from "../engine/guardado";
import {
  avanzarPasoPartidoVivo,
  crearEstadoPartidoVivo,
  simularResultadoRapido,
  type EstadoPartidoVivo,
} from "../engine/motorPartidos";
import {
  setTemaMusica,
  sonarClick,
  sonarConfirmar,
  sonarError,
  sonarGol,
  sonarHover,
  sonarPitidoArbitro,
} from "../engine/sonido";
import type {
  EstiloPase,
  JugadorPlantilla,
  MentalidadTactica,
  NivelPresion,
  OpcionesSistema,
  PartidaGuardada,
  TacticaFormacion,
} from "../types/juego";
import { MarcoEstadioRetro } from "./BaseDatosClubes";

interface PanelManagerProps {
  partidaInicial: PartidaGuardada;
  opciones: OpcionesSistema;
  onActualizarOpciones: (nuevas: OpcionesSistema) => void;
  onAbrirBaseDatos: () => void;
  onVolverMenu: () => void;
}

type PestanaManager =
  | "alineacion"
  | "plantilla"
  | "mercado"
  | "partido"
  | "estadio"
  | "finanzas"
  | "clasificacion";

const COORDS_FORMACION: Record<
  TacticaFormacion,
  Array<{ x: number; y: number }>
> = {
  "4-4-2": [
    { x: 50, y: 88 },
    { x: 16, y: 70 },
    { x: 38, y: 72 },
    { x: 62, y: 72 },
    { x: 84, y: 70 },
    { x: 16, y: 46 },
    { x: 38, y: 48 },
    { x: 62, y: 48 },
    { x: 84, y: 46 },
    { x: 36, y: 20 },
    { x: 64, y: 20 },
  ],
  "4-3-3": [
    { x: 50, y: 88 },
    { x: 15, y: 70 },
    { x: 38, y: 72 },
    { x: 62, y: 72 },
    { x: 85, y: 70 },
    { x: 24, y: 48 },
    { x: 50, y: 50 },
    { x: 76, y: 48 },
    { x: 20, y: 21 },
    { x: 50, y: 16 },
    { x: 80, y: 21 },
  ],
  "3-5-2": [
    { x: 50, y: 88 },
    { x: 24, y: 71 },
    { x: 50, y: 73 },
    { x: 76, y: 71 },
    { x: 14, y: 47 },
    { x: 33, y: 51 },
    { x: 50, y: 44 },
    { x: 67, y: 51 },
    { x: 86, y: 47 },
    { x: 37, y: 20 },
    { x: 63, y: 20 },
  ],
  "5-3-2": [
    { x: 50, y: 88 },
    { x: 12, y: 66 },
    { x: 31, y: 73 },
    { x: 50, y: 74 },
    { x: 69, y: 73 },
    { x: 88, y: 66 },
    { x: 25, y: 46 },
    { x: 50, y: 48 },
    { x: 75, y: 46 },
    { x: 36, y: 20 },
    { x: 64, y: 20 },
  ],
  "4-2-3-1": [
    { x: 50, y: 88 },
    { x: 16, y: 71 },
    { x: 38, y: 73 },
    { x: 62, y: 73 },
    { x: 84, y: 71 },
    { x: 35, y: 54 },
    { x: 65, y: 54 },
    { x: 20, y: 34 },
    { x: 50, y: 35 },
    { x: 80, y: 34 },
    { x: 50, y: 17 },
  ],
};

export const PanelManager: React.FC<PanelManagerProps> = ({
  partidaInicial,
  opciones,
  onActualizarOpciones,
  onAbrirBaseDatos,
  onVolverMenu,
}) => {
  const [partida, setPartida] = useState<PartidaGuardada>(partidaInicial);
  const [pestana, setPestana] = useState<PestanaManager>("alineacion");
  const [jugadorSelId, setJugadorSelId] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string>(
    "Despacho listo. Ajusta tu táctica, plantilla y estadio antes de la jornada."
  );

  // Sub-vistas de pestañas
  const [vistaPlantilla, setVistaPlantilla] = useState<"primer_equipo" | "cantera">(
    "primer_equipo"
  );
  const [divisionVistaIdx, setDivisionVistaIdx] = useState<number>(0);

  // Simulador en vivo
  const [estadoVivo, setEstadoVivo] = useState<EstadoPartidoVivo | null>(null);
  const [simulandoEnVivo, setSimulandoEnVivo] = useState<boolean>(false);
  const [pausaTactica, setPausaTactica] = useState<boolean>(false);
  const timerVivoRef = useRef<number | null>(null);

  useEffect(() => {
    setTemaMusica(simulandoEnVivo ? "partido" : "gestion");
    return () => {
      setTemaMusica("gestion");
    };
  }, [simulandoEnVivo]);

  const clubJugador = partida.clubes[partida.clubJugadorSlug];

  const divisionJugador = useMemo(() => {
    return (
      partida.divisiones.find((d) =>
        d.clubSlugs.includes(partida.clubJugadorSlug)
      ) ?? partida.divisiones[0]
    );
  }, [partida.divisiones, partida.clubJugadorSlug]);

  const proximoPartido = useMemo(() => {
    if (!divisionJugador) return null;
    return (
      divisionJugador.calendario.find(
        (p) =>
          p.jornada === partida.jornadaActual &&
          (p.localSlug === partida.clubJugadorSlug ||
            p.visitanteSlug === partida.clubJugadorSlug)
      ) ?? null
    );
  }, [divisionJugador, partida.jornadaActual, partida.clubJugadorSlug]);

  const clubLocalPartido = proximoPartido
    ? partida.clubes[proximoPartido.localSlug]
    : clubJugador;
  const clubVisitantePartido = proximoPartido
    ? partida.clubes[proximoPartido.visitanteSlug]
    : clubJugador;

  const titulares = useMemo(
    () =>
      (clubJugador?.plantilla ?? [])
        .filter((j) => j.titular)
        .slice(0, 11),
    [clubJugador]
  );

  const suplentes = useMemo(
    () => (clubJugador?.plantilla ?? []).filter((j) => !j.titular),
    [clubJugador]
  );

  const taquillaPrevista = useMemo(() => {
    return calcularTaquillaEstimada(
      partida.infraestructura.aforoActual,
      partida.precioEntrada,
      partida.moralAficion,
      partida.rachaVictorias,
      partida.infraestructura.nivelCesped
    );
  }, [
    partida.infraestructura.aforoActual,
    partida.infraestructura.nivelCesped,
    partida.precioEntrada,
    partida.moralAficion,
    partida.rachaVictorias,
  ]);

  useEffect(() => {
    return () => {
      if (timerVivoRef.current !== null) {
        window.clearInterval(timerVivoRef.current);
      }
    };
  }, []);

  const guardarTodo = (siguiente: PartidaGuardada, aviso?: string) => {
    const g = guardarPartida(siguiente, siguiente.ranura);
    guardarPartida(g, "autosave");
    setPartida(g);
    if (aviso) setMensaje(aviso);
  };

  const intercambiarJugadores = (idDestino: string) => {
    if (!clubJugador) return;
    if (!jugadorSelId) {
      sonarHover();
      setJugadorSelId(idDestino);
      return;
    }
    if (jugadorSelId === idDestino) {
      sonarClick();
      setJugadorSelId(null);
      return;
    }

    const copia = clubJugador.plantilla.map((j) => ({ ...j }));
    const idxA = copia.findIndex((j) => j.id === jugadorSelId);
    const idxB = copia.findIndex((j) => j.id === idDestino);
    if (idxA === -1 || idxB === -1) return;

    const titA = copia[idxA].titular;
    const titB = copia[idxB].titular;
    if (titA === titB) {
      const tmp = copia[idxA];
      copia[idxA] = copia[idxB];
      copia[idxB] = tmp;
    } else {
      copia[idxA].titular = titB;
      copia[idxB].titular = titA;
    }

    sonarConfirmar();
    setJugadorSelId(null);
    setPartida((prev) => ({
      ...prev,
      clubes: {
        ...prev.clubes,
        [prev.clubJugadorSlug]: {
          ...clubJugador,
          plantilla: copia,
        },
      },
    }));
    setMensaje(`Cambio aplicado: ${copia[idxA].nombre} ⇄ ${copia[idxB].nombre}.`);
  };

  const cerrarJornadaCompleta = (
    golesLocalJugador: number,
    golesVisJugador: number,
    goleadoresLocal: string[],
    goleadoresVis: string[]
  ) => {
    setPartida((prev) => {
      const esLocal =
        proximoPartido?.localSlug === prev.clubJugadorSlug;
      const gFavor = esLocal ? golesLocalJugador : golesVisJugador;
      const gContra = esLocal ? golesVisJugador : golesLocalJugador;
      const gano = gFavor > gContra;
      const empato = gFavor === gContra;

      const clubesAct = { ...prev.clubes };

      // Registrar goles en la plantilla y recuperar/gastar energía
      const plantillaPropia = clubesAct[prev.clubJugadorSlug]?.plantilla.map(
        (j) => {
          const golesPropios = (esLocal ? goleadoresLocal : goleadoresVis).filter(
            (n) => n === j.nombre
          ).length;
          const nuevaEnergia = j.titular
            ? Math.max(62, j.energia - 9 + prev.infraestructura.nivelEntrenamiento * 2)
            : Math.min(100, j.energia + 10);
          return {
            ...j,
            golesTemporada: j.golesTemporada + golesPropios,
            energia: nuevaEnergia,
            estadoFisico:
              nuevaEnergia < 74 ? ("Cansado" as const) : ("Óptimo" as const),
          };
        }
      );

      if (clubesAct[prev.clubJugadorSlug] && plantillaPropia) {
        clubesAct[prev.clubJugadorSlug] = {
          ...clubesAct[prev.clubJugadorSlug],
          plantilla: plantillaPropia,
        };
      }

      // Resolver todos los partidos de la jornada actual en todas las divisiones
      const divisionesAct = prev.divisiones.map((div) => {
        let nuevaClasif = [...div.clasificacion];
        const nuevoCal = div.calendario.map((part) => {
          if (part.jornada !== prev.jornadaActual || part.jugado) return part;

          let gl = 0;
          let gv = 0;
          if (proximoPartido && part.id === proximoPartido.id) {
            gl = golesLocalJugador;
            gv = golesVisJugador;
          } else {
            const cL = clubesAct[part.localSlug];
            const cV = clubesAct[part.visitanteSlug];
            if (cL && cV) {
              const res = simularResultadoRapido(cL, cV);
              gl = res.golesLocal;
              gv = res.golesVisitante;
            }
          }

          nuevaClasif = aplicarResultadoEnClasificacion(
            nuevaClasif,
            part.localSlug,
            part.visitanteSlug,
            gl,
            gv
          );

          return {
            ...part,
            jugado: true,
            golesLocal: gl,
            golesVisitante: gv,
          };
        });

        return {
          ...div,
          clasificacion: nuevaClasif,
          calendario: nuevoCal,
        };
      });

      // Avanzar Copa Hispalis si toca en jornadas pares y hay eliminatorias pendientes
      let copaAct = [...prev.copaHispalis];
      if (prev.jornadaActual % 2 === 0) {
        const pendienteIdx = copaAct.findIndex((c) => !c.jugado);
        if (pendienteIdx !== -1) {
          const elim = copaAct[pendienteIdx];
          const cL = clubesAct[elim.localSlug];
          const cV = clubesAct[elim.visitanteSlug];
          if (cL && cV) {
            const res = simularResultadoRapido(cL, cV);
            const gL = res.golesLocal;
            const gV =
              res.golesVisitante === gL ? res.golesVisitante + 1 : res.golesVisitante;
            copaAct[pendienteIdx] = {
              ...elim,
              jugado: true,
              golesLocal: gL,
              golesVisitante: gV,
              ganadorSlug: gL > gV ? elim.localSlug : elim.visitanteSlug,
            };
          }
        }
      }

      const finTemporada = prev.jornadaActual >= prev.totalJornadas;
      const palmaresAct = [...prev.palmares];
      if (finTemporada && divisionesAct[0]) {
        const campeon = ordenarClasificacion(divisionesAct[0].clasificacion)[0];
        if (campeon) {
          palmaresAct.unshift({
            temporada: prev.temporada,
            competicion: divisionesAct[0].nombre,
            campeon: campeon.clubKey,
          });
        }
      }

      const conTabla: PartidaGuardada = {
        ...prev,
        clubes: clubesAct,
        divisiones: divisionesAct,
        copaHispalis: copaAct,
        palmares: palmaresAct,
        rachaVictorias: gano ? prev.rachaVictorias + 1 : 0,
        moralAficion: Math.max(
          25,
          Math.min(
            100,
            prev.moralAficion + (gano ? 5 : empato ? 1 : -5)
          )
        ),
        jornadaActual: prev.jornadaActual + 1,
      };

      const trasEconomia = procesarEconomiaJornada(conTabla, esLocal);
      const guardada = guardarPartida(trasEconomia, trasEconomia.ranura);
      guardarPartida(guardada, "autosave");
      return guardada;
    });
  };

  const jugarResultadoRapido = () => {
    if (!proximoPartido || !clubLocalPartido || !clubVisitantePartido) return;
    sonarPitidoArbitro();
    const res = simularResultadoRapido(
      clubLocalPartido,
      clubVisitantePartido,
      partida.tactica
    );
    const vivo = crearEstadoPartidoVivo(clubLocalPartido, clubVisitantePartido);
    vivo.minuto = 90;
    vivo.golesLocal = res.golesLocal;
    vivo.golesVisitante = res.golesVisitante;
    vivo.terminado = true;
    vivo.eventos = [
      `90' ¡FINAL! ${clubLocalPartido.datos.club_key} ${res.golesLocal} - ${res.golesVisitante} ${clubVisitantePartido.datos.club_key}.`,
      ...res.goleadoresLocal.map((g) => `⚽ Gol local: ${g}`),
      ...res.goleadoresVisitante.map((g) => `⚽ Gol visitante: ${g}`),
    ];
    setEstadoVivo(vivo);
    cerrarJornadaCompleta(
      res.golesLocal,
      res.golesVisitante,
      res.goleadoresLocal,
      res.goleadoresVisitante
    );
    setMensaje(
      `Jornada disputada (Resultado Rápido): ${clubLocalPartido.datos.club_key} ${res.golesLocal} - ${res.golesVisitante} ${clubVisitantePartido.datos.club_key}.`
    );
  };

  // Bucle de partido en vivo 2D
  useEffect(() => {
    if (!simulandoEnVivo || pausaTactica || !clubLocalPartido || !clubVisitantePartido) {
      if (timerVivoRef.current !== null) {
        window.clearInterval(timerVivoRef.current);
        timerVivoRef.current = null;
      }
      return;
    }

    const intervaloMs =
      opciones.velocidadSimulacion === "lenta"
        ? 340
        : opciones.velocidadSimulacion === "rapida"
          ? 90
          : 185;

    timerVivoRef.current = window.setInterval(() => {
      setEstadoVivo((prev) => {
        if (!prev || prev.terminado) return prev;
        const { siguiente, huboGolLocal, huboGolVisitante } =
          avanzarPasoPartidoVivo(
            prev,
            clubLocalPartido,
            clubVisitantePartido,
            partida.tactica
          );

        if (huboGolLocal || huboGolVisitante) {
          sonarGol();
        }
        if (siguiente.terminado) {
          sonarPitidoArbitro();
          setSimulandoEnVivo(false);
          setPausaTactica(false);
          cerrarJornadaCompleta(
            siguiente.golesLocal,
            siguiente.golesVisitante,
            siguiente.goleadoresLocal,
            siguiente.goleadoresVisitante
          );
          setMensaje(
            `Final del partido: ${clubLocalPartido.datos.club_key} ${siguiente.golesLocal} - ${siguiente.golesVisitante} ${clubVisitantePartido.datos.club_key}.`
          );
        }
        return siguiente;
      });
    }, intervaloMs);

    return () => {
      if (timerVivoRef.current !== null) {
        window.clearInterval(timerVivoRef.current);
        timerVivoRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [simulandoEnVivo, pausaTactica, opciones.velocidadSimulacion]);

  const iniciarPartidoEnVivo = () => {
    if (!proximoPartido || !clubLocalPartido || !clubVisitantePartido) return;
    sonarPitidoArbitro();
    setEstadoVivo(crearEstadoPartidoVivo(clubLocalPartido, clubVisitantePartido));
    setPausaTactica(false);
    setSimulandoEnVivo(true);
  };

  const mejorarInfra = (tipo: TipoMejoraInfra) => {
    const coste = obtenerCosteMejora(tipo, partida.infraestructura);
    if (partida.presupuesto < coste) {
      sonarError();
      setMensaje("Presupuesto insuficiente para acometer esa obra.");
      return;
    }

    const infra = { ...partida.infraestructura };
    let desc = "";
    if (tipo === "aforo") {
      infra.aforoActual += 500;
      desc = "Ampliación de grada (+500 asientos)";
    } else if (tipo === "cesped" && infra.nivelCesped < 5) {
      infra.nivelCesped += 1;
      desc = `Mejora de césped (Nv.${infra.nivelCesped})`;
    } else if (tipo === "entrenamiento" && infra.nivelEntrenamiento < 5) {
      infra.nivelEntrenamiento += 1;
      desc = `Ciudad deportiva (Nv.${infra.nivelEntrenamiento})`;
    } else if (tipo === "tienda" && infra.nivelTienda < 5) {
      infra.nivelTienda += 1;
      desc = `Ampliación tienda oficial (Nv.${infra.nivelTienda})`;
    } else if (tipo === "cantera" && infra.nivelCantera < 5) {
      infra.nivelCantera += 1;
      desc = `Escuela de cantera (Nv.${infra.nivelCantera})`;
    } else {
      sonarError();
      setMensaje("Instalación ya al nivel máximo (5/5).");
      return;
    }

    sonarConfirmar();
    guardarTodo(
      {
        ...partida,
        presupuesto: partida.presupuesto - coste,
        infraestructura: infra,
        historialEconomico: [
          {
            jornada: partida.jornadaActual,
            concepto: desc,
            cantidad: -coste,
          },
          ...partida.historialEconomico,
        ],
      },
      `${desc} completada.`
    );
  };

  const ficharJugadorMercado = (
    jugador: JugadorPlantilla,
    costeTraspaso: number,
    esAgenteLibre: boolean
  ) => {
    if (!clubJugador) return;
    if (partida.presupuesto < costeTraspaso) {
      sonarError();
      setMensaje("Fondos insuficientes para abonar el traspaso/prima.");
      return;
    }

    const fichado: JugadorPlantilla = {
      ...jugador,
      clubSlug: partida.clubJugadorSlug,
      titular: false,
      dorsal: 20 + (clubJugador.plantilla.length % 70),
    };

    const nuevosAgentes = esAgenteLibre
      ? partida.agentesLibres.filter((j) => j.id !== jugador.id)
      : partida.agentesLibres;

    const clubesAct = { ...partida.clubes };
    if (!esAgenteLibre && clubesAct[jugador.clubSlug]) {
      clubesAct[jugador.clubSlug] = {
        ...clubesAct[jugador.clubSlug],
        plantilla: clubesAct[jugador.clubSlug].plantilla.filter(
          (j) => j.id !== jugador.id
        ),
      };
    }

    clubesAct[partida.clubJugadorSlug] = {
      ...clubJugador,
      plantilla: [...clubJugador.plantilla, fichado],
    };

    sonarConfirmar();
    guardarTodo(
      {
        ...partida,
        presupuesto: partida.presupuesto - costeTraspaso,
        clubes: clubesAct,
        agentesLibres: nuevosAgentes,
        historialEconomico: [
          {
            jornada: partida.jornadaActual,
            concepto: `Fichaje: ${jugador.nombre}`,
            cantidad: -costeTraspaso,
          },
          ...partida.historialEconomico,
        ],
      },
      `¡${jugador.nombre} ficha por ${clubJugador.datos.club_key}!`
    );
  };

  const venderJugador = (jugador: JugadorPlantilla) => {
    if (!clubJugador || clubJugador.plantilla.length <= 13) {
      sonarError();
      setMensaje("Necesitas al menos 13 jugadores en plantilla.");
      return;
    }

    const ingresoVenta = Math.round(jugador.clausula * 0.65);
    const clubesAct = {
      ...partida.clubes,
      [partida.clubJugadorSlug]: {
        ...clubJugador,
        plantilla: clubJugador.plantilla.filter((j) => j.id !== jugador.id),
      },
    };

    sonarConfirmar();
    guardarTodo(
      {
        ...partida,
        presupuesto: partida.presupuesto + ingresoVenta,
        clubes: clubesAct,
        agentesLibres: [
          { ...jugador, clubSlug: "libre", titular: false },
          ...partida.agentesLibres,
        ],
        historialEconomico: [
          {
            jornada: partida.jornadaActual,
            concepto: `Venta de ${jugador.nombre}`,
            cantidad: ingresoVenta,
          },
          ...partida.historialEconomico,
        ],
      },
      `${jugador.nombre} traspasado por ${formatearDinero(ingresoVenta, opciones.moneda)}.`
    );
  };

  const promocionarJuvenil = (juv: JugadorPlantilla) => {
    if (!clubJugador) return;
    const promovido: JugadorPlantilla = {
      ...juv,
      titular: false,
      esCantera: true,
    };
    sonarConfirmar();
    guardarTodo(
      {
        ...partida,
        canteraJuveniles: partida.canteraJuveniles.filter((j) => j.id !== juv.id),
        clubes: {
          ...partida.clubes,
          [partida.clubJugadorSlug]: {
            ...clubJugador,
            plantilla: [...clubJugador.plantilla, promovido],
          },
        },
      },
      `${juv.nombre} sube de la cantera de ${clubJugador.datos.municipio} al primer equipo.`
    );
  };

  const coords = COORDS_FORMACION[partida.tactica.formacion];

  const jugadoresMercadoRivales = useMemo(() => {
    const lista: JugadorPlantilla[] = [];
    Object.values(partida.clubes).forEach((c) => {
      if (c.slug === partida.clubJugadorSlug) return;
      c.plantilla.slice(0, 3).forEach((j) => lista.push(j));
    });
    return lista.slice(0, 10);
  }, [partida.clubes, partida.clubJugadorSlug]);

  const maxGoleadores = useMemo(() => {
    const todos: Array<{ nombre: string; club: string; goles: number }> = [];
    Object.values(partida.clubes).forEach((c) => {
      c.plantilla.forEach((j) => {
        if (j.golesTemporada > 0) {
          todos.push({
            nombre: j.nombre,
            club: c.datos.club_key,
            goles: j.golesTemporada,
          });
        }
      });
    });
    return todos.sort((a, b) => b.goles - a.goles).slice(0, 8);
  }, [partida.clubes]);

  if (!clubJugador) return null;

  return (
    <div
      style={{
        position: "relative",
        width: "800px",
        height: "600px",
        backgroundColor: "#0a2013",
        display: "flex",
        flexDirection: "column",
        padding: "6px 6px 26px 6px",
        gap: "5px",
      }}
    >
      {/* Cabecera principal del Mánager */}
      <header className="w95-ventana" style={{ padding: "4px 6px" }}>
        <div
          className="w95-barra-titulo"
          style={{
            marginBottom: "4px",
            background: `linear-gradient(90deg, ${clubJugador.datos.colores_hex.camiseta_principal}, #002814)`,
          }}
        >
          <span>
            {clubJugador.datos.club_key.toUpperCase()} • MÍSTER: {partida.manager}
          </span>
          <span>
            TEMP. {partida.temporada}/{String(partida.temporada + 1).slice(-2)} •
            JORNADA {Math.min(partida.jornadaActual, partida.totalJornadas)}/
            {partida.totalJornadas} • CAJA:{" "}
            {formatearDinero(partida.presupuesto, opciones.moneda)}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <EscudoClub
              clubKey={clubJugador.datos.club_key}
              slug={clubJugador.slug}
              coloresHex={clubJugador.datos.colores_hex}
              tamano={32}
              mostrarRutaPlaceholder={false}
            />
            {(
              [
                { id: "alineacion", label: "TÁCTICA" },
                { id: "plantilla", label: "PLANTILLA" },
                { id: "mercado", label: "MERCADO" },
                { id: "partido", label: "PARTIDO" },
                { id: "estadio", label: "ESTADIO" },
                { id: "finanzas", label: "CAJA" },
                { id: "clasificacion", label: "LIGA" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`w95-boton ${pestana === tab.id ? "w95-boton-verde" : ""}`}
                style={{ padding: "4px 7px", fontSize: "10px" }}
                onClick={() => {
                  sonarClick();
                  setPestana(tab.id);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", gap: "4px" }}>
            <button
              type="button"
              className="w95-boton"
              style={{ padding: "4px 6px", fontSize: "10px" }}
              onClick={() => {
                sonarClick();
                onActualizarOpciones({
                  ...opciones,
                  moneda: opciones.moneda === "PTA" ? "EUR" : "PTA",
                });
              }}
            >
              {opciones.moneda}
            </button>
            <button
              type="button"
              className="w95-boton"
              style={{ padding: "4px 6px", fontSize: "10px" }}
              onClick={() => {
                sonarClick();
                onAbrirBaseDatos();
              }}
            >
              BB.DD
            </button>
            <button
              type="button"
              className="w95-boton"
              style={{ padding: "4px 6px", fontSize: "10px" }}
              onClick={() => {
                sonarConfirmar();
                guardarTodo(partida, `Partida guardada en ${partida.ranura}.`);
              }}
            >
              GUARDAR
            </button>
            <button
              type="button"
              className="w95-boton"
              style={{ padding: "4px 6px", fontSize: "10px" }}
              onClick={() => {
                sonarClick();
                onVolverMenu();
              }}
            >
              MENÚ
            </button>
          </div>
        </div>
      </header>

      {/* Contenido activo de la pestaña */}
      <section
        className="w95-ventana"
        style={{
          flex: 1,
          padding: "6px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* 1. ALINEACIÓN Y TÁCTICA */}
        {pestana === "alineacion" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "295px 1fr",
              gap: "8px",
              height: "100%",
            }}
          >
            <div className="w95-panel-hundido" style={{ padding: "4px" }}>
              <div className="campo-tactico-pcf">
                <div
                  style={{
                    position: "absolute",
                    inset: "8px",
                    border: "1px solid rgba(255,255,255,0.72)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "8px",
                    right: "8px",
                    top: "50%",
                    height: "1px",
                    background: "rgba(255,255,255,0.72)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    width: "60px",
                    height: "60px",
                    transform: "translate(-50%, -50%)",
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.72)",
                    pointerEvents: "none",
                  }}
                />
                {titulares.map((jug, idx) => {
                  const pos = coords[idx] ?? { x: 50, y: 50 };
                  const sel = jugadorSelId === jug.id;
                  return (
                    <button
                      key={jug.id}
                      type="button"
                      onClick={() => intercambiarJugadores(jug.id)}
                      style={{
                        position: "absolute",
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        transform: "translate(-50%, -50%)",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        padding: 0,
                      }}
                    >
                      <span
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "50%",
                          backgroundColor: sel
                            ? "#ffe082"
                            : jug.posicion === "POR"
                              ? "#d8a848"
                              : clubJugador.datos.colores_hex.camiseta_principal,
                          color: sel ? "#000000" : "#ffffff",
                          border: sel ? "2px solid #ff3b30" : "2px solid #ffffff",
                          fontSize: "9px",
                          fontWeight: "bold",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {jug.dorsal}
                      </span>
                      <span
                        style={{
                          marginTop: "1px",
                          padding: "1px 3px",
                          background: "rgba(0,0,0,0.78)",
                          color: "#ffffff",
                          fontSize: "8px",
                          fontWeight: "bold",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {jug.nombre.split(" ")[0]} ({jug.media})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                overflow: "hidden",
              }}
            >
              {/* Órdenes tácticas */}
              <div
                className="w95-panel-saliente"
                style={{
                  padding: "6px 8px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "6px 10px",
                  alignItems: "center",
                  fontSize: "10px",
                }}
              >
                <label>
                  <strong>Formación:</strong>{" "}
                  <select
                    className="w95-input"
                    value={partida.tactica.formacion}
                    onChange={(e) =>
                      setPartida((prev) => ({
                        ...prev,
                        tactica: {
                          ...prev.tactica,
                          formacion: e.target.value as TacticaFormacion,
                        },
                      }))
                    }
                    style={{ fontSize: "10px", padding: "2px" }}
                  >
                    {(["4-4-2", "4-3-3", "3-5-2", "5-3-2", "4-2-3-1"] as TacticaFormacion[]).map(
                      (f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  <strong>Mentalidad:</strong>{" "}
                  <select
                    className="w95-input"
                    value={partida.tactica.mentalidad}
                    onChange={(e) =>
                      setPartida((prev) => ({
                        ...prev,
                        tactica: {
                          ...prev.tactica,
                          mentalidad: e.target.value as MentalidadTactica,
                        },
                      }))
                    }
                    style={{ fontSize: "10px", padding: "2px" }}
                  >
                    {(["Defensiva", "Equilibrada", "Ofensiva"] as MentalidadTactica[]).map(
                      (m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  <strong>Pase:</strong>{" "}
                  <select
                    className="w95-input"
                    value={partida.tactica.estiloPase}
                    onChange={(e) =>
                      setPartida((prev) => ({
                        ...prev,
                        tactica: {
                          ...prev.tactica,
                          estiloPase: e.target.value as EstiloPase,
                        },
                      }))
                    }
                    style={{ fontSize: "10px", padding: "2px" }}
                  >
                    {(["Directo", "Combinativo", "Largo"] as EstiloPase[]).map(
                      (p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label>
                  <strong>Presión:</strong>{" "}
                  <select
                    className="w95-input"
                    value={partida.tactica.presion}
                    onChange={(e) =>
                      setPartida((prev) => ({
                        ...prev,
                        tactica: {
                          ...prev.tactica,
                          presion: e.target.value as NivelPresion,
                        },
                      }))
                    }
                    style={{ fontSize: "10px", padding: "2px" }}
                  >
                    {(["Baja", "Media", "Alta"] as NivelPresion[]).map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* 11 titulares + 7 suplentes */}
              <div
                className="w95-panel-hundido"
                style={{
                  flex: 1,
                  backgroundColor: "#ffffff",
                  overflowY: "auto",
                  padding: "4px",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "10px",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        backgroundColor: "#000080",
                        color: "#ffffff",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "3px" }}>ROL</th>
                      <th style={{ padding: "3px" }}>#</th>
                      <th style={{ padding: "3px" }}>JUGADOR</th>
                      <th style={{ padding: "3px" }}>POS</th>
                      <th style={{ padding: "3px" }}>MED</th>
                      <th style={{ padding: "3px" }}>EN%</th>
                      <th style={{ padding: "3px" }}>ESTADO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...titulares, ...suplentes].map((j) => {
                      const sel = jugadorSelId === j.id;
                      return (
                        <tr
                          key={j.id}
                          onClick={() => intercambiarJugadores(j.id)}
                          style={{
                            cursor: "pointer",
                            backgroundColor: sel
                              ? "#ffe082"
                              : j.titular
                                ? "#f3fff6"
                                : "#efefef",
                            borderBottom: "1px solid #dce2dd",
                            fontWeight: j.titular ? "bold" : "normal",
                          }}
                        >
                          <td style={{ padding: "3px" }}>
                            {j.titular ? "TIT" : "SUP"}
                          </td>
                          <td style={{ padding: "3px" }}>{j.dorsal}</td>
                          <td style={{ padding: "3px" }}>{j.nombre}</td>
                          <td style={{ padding: "3px" }}>{j.posicion}</td>
                          <td style={{ padding: "3px" }}>{j.media}</td>
                          <td style={{ padding: "3px" }}>{j.energia}%</td>
                          <td style={{ padding: "3px" }}>{j.estadoFisico}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. PLANTILLA Y CANTERA */}
        {pestana === "plantilla" && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              height: "100%",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className={`w95-boton ${vistaPlantilla === "primer_equipo" ? "w95-boton-verde" : ""}`}
                  onClick={() => {
                    sonarClick();
                    setVistaPlantilla("primer_equipo");
                  }}
                >
                  PRIMER EQUIPO ({clubJugador.plantilla.length})
                </button>
                <button
                  type="button"
                  className={`w95-boton ${vistaPlantilla === "cantera" ? "w95-boton-verde" : ""}`}
                  onClick={() => {
                    sonarClick();
                    setVistaPlantilla("cantera");
                  }}
                >
                  CANTERA DE {clubJugador.datos.municipio.toUpperCase()} (
                  {partida.canteraJuveniles.length})
                </button>
              </div>

              {vistaPlantilla === "cantera" && (
                <button
                  type="button"
                  className="w95-boton"
                  onClick={() => {
                    sonarConfirmar();
                    setPartida((prev) => ({
                      ...prev,
                      canteraJuveniles: generarCanteraJuveniles(
                        clubJugador.slug,
                        clubJugador.datos.estrellas,
                        prev.infraestructura.nivelCantera
                      ),
                    }));
                    setMensaje(
                      `Ojeadores enviados a la comarca ${clubJugador.datos.comarca}.`
                    );
                  }}
                >
                  OJEAR NUEVOS JUVENILES
                </button>
              )}
            </div>

            <div
              className="w95-panel-hundido"
              style={{
                flex: 1,
                backgroundColor: "#ffffff",
                overflowY: "auto",
                padding: "4px",
              }}
            >
              {vistaPlantilla === "primer_equipo" ? (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "10px",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        backgroundColor: "#004a20",
                        color: "#ffffff",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "4px" }}>#</th>
                      <th style={{ padding: "4px" }}>NOMBRE</th>
                      <th style={{ padding: "4px" }}>POS</th>
                      <th style={{ padding: "4px" }}>POR</th>
                      <th style={{ padding: "4px" }}>DEF</th>
                      <th style={{ padding: "4px" }}>PAS</th>
                      <th style={{ padding: "4px" }}>REG</th>
                      <th style={{ padding: "4px" }}>TIR</th>
                      <th style={{ padding: "4px" }}>FIS</th>
                      <th style={{ padding: "4px" }}>MED</th>
                      <th style={{ padding: "4px" }}>EDAD</th>
                      <th style={{ padding: "4px" }}>SALARIO</th>
                      <th style={{ padding: "4px" }}>CLÁUSULA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clubJugador.plantilla.map((j) => (
                      <tr
                        key={j.id}
                        style={{
                          borderBottom: "1px solid #e0e5e1",
                          backgroundColor: j.esCantera ? "#fffbe6" : "#ffffff",
                        }}
                      >
                        <td style={{ padding: "3px 4px" }}>{j.dorsal}</td>
                        <td style={{ padding: "3px 4px", fontWeight: "bold" }}>
                          {j.nombre}
                        </td>
                        <td style={{ padding: "3px 4px" }}>{j.posicion}</td>
                        <td style={{ padding: "3px 4px" }}>{j.porteria}</td>
                        <td style={{ padding: "3px 4px" }}>{j.defensa}</td>
                        <td style={{ padding: "3px 4px" }}>{j.pase}</td>
                        <td style={{ padding: "3px 4px" }}>{j.regate}</td>
                        <td style={{ padding: "3px 4px" }}>{j.tiro}</td>
                        <td style={{ padding: "3px 4px" }}>{j.fisico}</td>
                        <td
                          style={{
                            padding: "3px 4px",
                            fontWeight: "bold",
                            color: "#000080",
                          }}
                        >
                          {j.media}
                        </td>
                        <td style={{ padding: "3px 4px" }}>{j.edad}</td>
                        <td style={{ padding: "3px 4px" }}>
                          {formatearDinero(j.salarioSemanal, opciones.moneda)}
                        </td>
                        <td style={{ padding: "3px 4px" }}>
                          {formatearDinero(j.clausula, opciones.moneda)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "4px" }}>
                  {partida.canteraJuveniles.map((juv) => (
                    <div
                      key={juv.id}
                      className="w95-panel-saliente"
                      style={{
                        padding: "6px 10px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ fontSize: "11px" }}>
                        <strong>{juv.nombre}</strong> ({juv.edad} años,{" "}
                        {juv.posicion}) — Media: <strong>{juv.media}</strong> •
                        Pase {juv.pase} / Regate {juv.regate} / Tiro {juv.tiro}
                      </div>
                      <button
                        type="button"
                        className="w95-boton w95-boton-verde"
                        onClick={() => promocionarJuvenil(juv)}
                      >
                        SUBIR AL PRIMER EQUIPO
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. MERCADO DE FICHAJES */}
        {pestana === "mercado" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div
              className="w95-panel-hundido"
              style={{
                backgroundColor: "#ffffff",
                padding: "6px",
                overflowY: "auto",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "6px",
                }}
              >
                <strong style={{ color: "#000080", fontSize: "11px" }}>
                  AGENTES LIBRES Y MERCADO PROVINCIAL
                </strong>
                <button
                  type="button"
                  className="w95-boton"
                  style={{ padding: "2px 6px", fontSize: "10px" }}
                  onClick={() => {
                    sonarClick();
                    setPartida((prev) => ({
                      ...prev,
                      agentesLibres: generarAgentesLibres(8),
                    }));
                  }}
                >
                  ACTUALIZAR
                </button>
              </div>

              {partida.agentesLibres.map((j) => {
                const prima = Math.round(j.clausula * 0.25);
                return (
                  <div
                    key={j.id}
                    className="w95-panel-saliente"
                    style={{
                      padding: "5px 6px",
                      marginBottom: "4px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "10px",
                    }}
                  >
                    <div>
                      <strong>{j.nombre}</strong> ({j.posicion}, {j.edad}a) •
                      MED {j.media} • Libre ({formatearDinero(prima, opciones.moneda)})
                    </div>
                    <button
                      type="button"
                      className="w95-boton w95-boton-verde"
                      style={{ padding: "2px 6px", fontSize: "10px" }}
                      onClick={() => ficharJugadorMercado(j, prima, true)}
                    >
                      FICHAR
                    </button>
                  </div>
                );
              })}

              <div
                style={{
                  margin: "8px 0 4px 0",
                  fontWeight: "bold",
                  fontSize: "10px",
                  color: "#004a20",
                }}
              >
                CLÁUSULAS DE CLUBES RIVALES
              </div>

              {jugadoresMercadoRivales.map((j) => (
                <div
                  key={j.id}
                  className="w95-panel-saliente"
                  style={{
                    padding: "5px 6px",
                    marginBottom: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "10px",
                  }}
                >
                  <div>
                    <strong>{j.nombre}</strong> ({j.posicion}) • MED {j.media} •
                    Cláusula: {formatearDinero(j.clausula, opciones.moneda)}
                  </div>
                  <button
                    type="button"
                    className="w95-boton"
                    style={{ padding: "2px 6px", fontSize: "10px" }}
                    onClick={() => ficharJugadorMercado(j, j.clausula, false)}
                  >
                    PAGAR
                  </button>
                </div>
              ))}
            </div>

            {/* Ventas de tu plantilla */}
            <div
              className="w95-panel-hundido"
              style={{
                backgroundColor: "#ffffff",
                padding: "6px",
                overflowY: "auto",
              }}
            >
              <strong style={{ color: "#800000", fontSize: "11px" }}>
                PONER EN VENTA (TU PLANTILLA)
              </strong>
              <div style={{ marginTop: "6px" }}>
                {clubJugador.plantilla.map((j) => {
                  const valorVenta = Math.round(j.clausula * 0.65);
                  return (
                    <div
                      key={j.id}
                      className="w95-panel-saliente"
                      style={{
                        padding: "5px 6px",
                        marginBottom: "4px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "10px",
                      }}
                    >
                      <div>
                        <strong>{j.nombre}</strong> ({j.posicion}) • MED{" "}
                        {j.media} • Oferta:{" "}
                        {formatearDinero(valorVenta, opciones.moneda)}
                      </div>
                      <button
                        type="button"
                        className="w95-boton"
                        style={{ padding: "2px 6px", fontSize: "10px" }}
                        onClick={() => venderJugador(j)}
                      >
                        VENDER
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 4. SIMULADOR DE PARTIDO (2D RETRO + RESULTADO RÁPIDO + PAUSA TÁCTICA) */}
        {pestana === "partido" && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              height: "100%",
            }}
          >
            {!proximoPartido ? (
              <div
                className="w95-panel-hundido"
                style={{
                  flex: 1,
                  backgroundColor: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  padding: "20px",
                  textAlign: "center",
                }}
              >
                <h3 style={{ margin: 0, color: "#000080" }}>
                  ¡TEMPORADA {partida.temporada} COMPLETADA!
                </h3>
                <p>
                  Revisa el palmarés y la clasificación final, o inicia una
                  nueva temporada desde el menú principal.
                </p>
              </div>
            ) : (
              <>
                {/* Marcador de encuentro */}
                <div
                  className="w95-panel-hundido"
                  style={{
                    backgroundColor: "#06160c",
                    color: "#e2ffec",
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ width: "250px" }}>
                    <div style={{ fontSize: "9px", color: "#d8a848" }}>
                      LOCAL
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: "bold" }}>
                      {clubLocalPartido?.datos.club_key}
                    </div>
                  </div>

                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: "22px",
                        fontWeight: "bold",
                        color: "#ffe082",
                      }}
                    >
                      {estadoVivo?.golesLocal ?? 0} -{" "}
                      {estadoVivo?.golesVisitante ?? 0}
                    </div>
                    <div style={{ fontSize: "10px", color: "#80ffaf" }}>
                      MIN {estadoVivo?.minuto ?? 0}&apos; • POSESIÓN{" "}
                      {estadoVivo?.posesionLocal ?? 50}%
                    </div>
                  </div>

                  <div style={{ width: "250px", textAlign: "right" }}>
                    <div style={{ fontSize: "9px", color: "#d8a848" }}>
                      VISITANTE
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: "bold" }}>
                      {clubVisitantePartido?.datos.club_key}
                    </div>
                  </div>
                </div>

                {/* Botonera de control del simulador */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="w95-boton w95-boton-verde"
                      disabled={simulandoEnVivo}
                      onClick={iniciarPartidoEnVivo}
                    >
                      PARTIDO EN VIVO (2D)
                    </button>
                    <button
                      type="button"
                      className="w95-boton"
                      disabled={simulandoEnVivo}
                      onClick={jugarResultadoRapido}
                    >
                      RESULTADO RÁPIDO
                    </button>
                    {simulandoEnVivo && (
                      <button
                        type="button"
                        className="w95-boton"
                        onClick={() => {
                          sonarClick();
                          setPausaTactica((p) => !p);
                        }}
                      >
                        {pausaTactica ? "REANUDAR ▶" : "PAUSA TÁCTICA ⏸"}
                      </button>
                    )}
                  </div>

                  {pausaTactica && (
                    <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
                      <span style={{ fontSize: "10px", fontWeight: "bold" }}>
                        Mentalidad rápida:
                      </span>
                      {(["Defensiva", "Equilibrada", "Ofensiva"] as MentalidadTactica[]).map(
                        (m) => (
                          <button
                            key={m}
                            type="button"
                            className={`w95-boton ${partida.tactica.mentalidad === m ? "w95-boton-verde" : ""}`}
                            style={{ padding: "2px 6px", fontSize: "10px" }}
                            onClick={() => {
                              sonarClick();
                              setPartida((prev) => ({
                                ...prev,
                                tactica: { ...prev.tactica, mentalidad: m },
                              }));
                            }}
                          >
                            {m}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>

                {/* Campo 2D cenital retro + Crónica */}
                <div
                  style={{
                    flex: 1,
                    display: "grid",
                    gridTemplateColumns: "420px 1fr",
                    gap: "8px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="w95-panel-hundido"
                    style={{ padding: "4px", height: "100%" }}
                  >
                    <div
                      style={{
                        position: "relative",
                        width: "100%",
                        height: "100%",
                        background:
                          "repeating-linear-gradient(90deg, #1b7836 0px, #1b7836 32px, #16662d 32px, #16662d 64px)",
                        border: "2px solid #ffffff",
                        overflow: "hidden",
                      }}
                    >
                      {/* Líneas de campo cenital horizontal */}
                      <div
                        style={{
                          position: "absolute",
                          inset: "8px",
                          border: "1px solid rgba(255,255,255,0.75)",
                          pointerEvents: "none",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          top: "8px",
                          bottom: "8px",
                          left: "50%",
                          width: "1px",
                          background: "rgba(255,255,255,0.75)",
                          pointerEvents: "none",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "50%",
                          width: "56px",
                          height: "56px",
                          transform: "translate(-50%, -50%)",
                          borderRadius: "50%",
                          border: "1px solid rgba(255,255,255,0.75)",
                          pointerEvents: "none",
                        }}
                      />

                      {/* 22 Chapas pintadas con colores_hex */}
                      {(estadoVivo?.chapas ?? []).map((ch, idx) => (
                        <div
                          key={idx}
                          style={{
                            position: "absolute",
                            left: `${ch.x}%`,
                            top: `${ch.y}%`,
                            transform: "translate(-50%, -50%)",
                            width: "14px",
                            height: "14px",
                            borderRadius: "50%",
                            backgroundColor: ch.esLocal
                              ? clubLocalPartido?.datos.colores_hex
                                  .camiseta_principal
                              : clubVisitantePartido?.datos.colores_hex
                                  .camiseta_principal,
                            border: `2px solid ${
                              ch.esLocal
                                ? clubLocalPartido?.datos.colores_hex
                                    .camiseta_secundario
                                : clubVisitantePartido?.datos.colores_hex
                                    .camiseta_secundario
                            }`,
                            color: "#ffffff",
                            fontSize: "7px",
                            fontWeight: "bold",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "left 0.14s linear, top 0.14s linear",
                          }}
                        >
                          {ch.dorsal}
                        </div>
                      ))}

                      {/* Balón */}
                      {estadoVivo && (
                        <div
                          style={{
                            position: "absolute",
                            left: `${estadoVivo.balon.x}%`,
                            top: `${estadoVivo.balon.y}%`,
                            transform: "translate(-50%, -50%)",
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: "#ffffff",
                            border: "1px solid #000000",
                            boxShadow: "0 0 6px #ffe082",
                            transition: "left 0.14s linear, top 0.14s linear",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Crónica en vivo */}
                  <div
                    className="w95-panel-hundido"
                    style={{
                      backgroundColor: "#ffffff",
                      padding: "6px",
                      overflowY: "auto",
                      fontFamily: "Consolas, monospace",
                      fontSize: "10px",
                      lineHeight: "1.5",
                    }}
                  >
                    {(estadoVivo?.eventos ?? []).length === 0 ? (
                      <div style={{ color: "#555555" }}>
                        Pulsa «PARTIDO EN VIVO (2D)» para seguir las chapas en
                        tiempo real o «RESULTADO RÁPIDO».
                      </div>
                    ) : (
                      estadoVivo?.eventos.map((ev, i) => (
                        <div
                          key={i}
                          style={{
                            padding: "2px 4px",
                            backgroundColor: ev.includes("GOOOOL")
                              ? "#d4f7df"
                              : i === 0
                                ? "#fff9db"
                                : "transparent",
                            fontWeight: ev.includes("GOOOOL") ? "bold" : "normal",
                            borderBottom: "1px dotted #dddddd",
                          }}
                        >
                          {ev}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* 5. ESTADIO E INFRAESTRUCTURAS */}
        {pestana === "estadio" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "310px 1fr",
              gap: "8px",
              height: "100%",
            }}
          >
            <div
              className="w95-panel-saliente"
              style={{
                padding: "8px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <MarcoEstadioRetro
                club={clubJugador.datos}
                slug={clubJugador.slug}
                alto={145}
              />
              <div style={{ fontSize: "11px", lineHeight: "1.5" }}>
                <div>
                  <strong>Estadio:</strong> {clubJugador.datos.estadio.nombre}
                </div>
                <div>
                  <strong>Aforo actual:</strong>{" "}
                  {partida.infraestructura.aforoActual.toLocaleString("es-ES")}{" "}
                  localidades
                </div>
                <div>
                  <strong>Dirección:</strong>{" "}
                  {clubJugador.datos.estadio.direccion}
                </div>
              </div>

              <EquipacionClub
                clubKey={clubJugador.datos.club_key}
                slug={clubJugador.slug}
                coloresHex={clubJugador.datos.colores_hex}
                coloresTexto={clubJugador.datos.colores_equipacion}
                equipador={clubJugador.datos.equipador}
                compacto={true}
              />
            </div>

            <div
              className="w95-panel-saliente"
              style={{
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
              }}
            >
              <strong style={{ color: "#000080", fontSize: "12px" }}>
                OBRAS Y MEJORAS DE INFRAESTRUCTURA
              </strong>

              {(
                [
                  {
                    tipo: "aforo" as const,
                    nombre: "Ampliación de Gradas (+500 asientos)",
                    nivel: `${partida.infraestructura.aforoActual.toLocaleString("es-ES")} esp.`,
                    tope: false,
                  },
                  {
                    tipo: "cesped" as const,
                    nombre: "Sistema de Drenaje y Césped",
                    nivel: `Nv.${partida.infraestructura.nivelCesped}/5`,
                    tope: partida.infraestructura.nivelCesped >= 5,
                  },
                  {
                    tipo: "entrenamiento" as const,
                    nombre: "Instalaciones de Entrenamiento",
                    nivel: `Nv.${partida.infraestructura.nivelEntrenamiento}/5`,
                    tope: partida.infraestructura.nivelEntrenamiento >= 5,
                  },
                  {
                    tipo: "tienda" as const,
                    nombre: "Tienda Oficial del Club",
                    nivel: `Nv.${partida.infraestructura.nivelTienda}/5`,
                    tope: partida.infraestructura.nivelTienda >= 5,
                  },
                  {
                    tipo: "cantera" as const,
                    nombre: "Ciudad Deportiva y Cantera",
                    nivel: `Nv.${partida.infraestructura.nivelCantera}/5`,
                    tope: partida.infraestructura.nivelCantera >= 5,
                  },
                ] as const
              ).map((item) => {
                const coste = obtenerCosteMejora(
                  item.tipo,
                  partida.infraestructura
                );
                return (
                  <div
                    key={item.tipo}
                    className="w95-panel-hundido"
                    style={{
                      backgroundColor: "#ffffff",
                      padding: "8px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ fontSize: "11px" }}>
                      <strong>{item.nombre}</strong>
                      <div style={{ fontSize: "10px", color: "#444444" }}>
                        Estado actual: {item.nivel}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="w95-boton w95-boton-verde"
                      disabled={item.tope}
                      onClick={() => mejorarInfra(item.tipo)}
                    >
                      {item.tope
                        ? "MÁXIMO"
                        : `MEJORAR (${formatearDinero(coste, opciones.moneda)})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. FINANZAS Y PATROCINADORES */}
        {pestana === "finanzas" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "330px 1fr",
              gap: "8px",
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div
              className="w95-panel-saliente"
              style={{
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "11px",
              }}
            >
              <strong style={{ color: "#000080" }}>
                TAQUILLA, PATROCINIO Y GASTOS SEMANALES
              </strong>

              <div>
                <strong>Patrocinador principal:</strong>{" "}
                {partida.patrocinadorNombre} (+
                {formatearDinero(partida.patrocinadorSemanal, opciones.moneda)}/sem)
              </div>
              <div>
                <strong>Masa salarial:</strong>{" "}
                <span style={{ color: "#990000" }}>
                  -
                  {formatearDinero(
                    calcularMasaSalarialSemanal(clubJugador.plantilla),
                    opciones.moneda
                  )}
                  /sem
                </span>
              </div>
              <div>
                <strong>Mantenimiento estadio:</strong>{" "}
                <span style={{ color: "#990000" }}>
                  -
                  {formatearDinero(
                    calcularMantenimientoSemanal(partida.infraestructura),
                    opciones.moneda
                  )}
                  /sem
                </span>
              </div>

              <hr style={{ width: "100%" }} />

              <div>
                <strong>Precio entrada:</strong>{" "}
                {formatearDinero(partida.precioEntrada, opciones.moneda)}
              </div>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className="w95-boton"
                  onClick={() => {
                    sonarClick();
                    setPartida((prev) => ({
                      ...prev,
                      precioEntrada: Math.max(8, prev.precioEntrada - 2),
                    }));
                  }}
                >
                  - 2 €
                </button>
                <button
                  type="button"
                  className="w95-boton"
                  onClick={() => {
                    sonarClick();
                    setPartida((prev) => ({
                      ...prev,
                      precioEntrada: Math.min(55, prev.precioEntrada + 2),
                    }));
                  }}
                >
                  + 2 €
                </button>
              </div>
              <div>
                <strong>Asistencia prevista:</strong>{" "}
                {taquillaPrevista.espectadores.toLocaleString("es-ES")} (
                {taquillaPrevista.porcentaje}%)
              </div>
              <div>
                <strong>Taquilla estimada:</strong>{" "}
                <span style={{ color: "#006b2e", fontWeight: "bold" }}>
                  +{formatearDinero(taquillaPrevista.ingreso, opciones.moneda)}
                </span>
              </div>
            </div>

            <div
              className="w95-panel-hundido"
              style={{
                backgroundColor: "#ffffff",
                padding: "8px",
                overflowY: "auto",
              }}
            >
              <strong style={{ color: "#000080", fontSize: "11px" }}>
                LIBRO MAYOR DE MOVIMIENTOS
              </strong>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "10px",
                  marginTop: "6px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      backgroundColor: "#004a20",
                      color: "#ffffff",
                      textAlign: "left",
                    }}
                  >
                    <th style={{ padding: "4px" }}>JOR</th>
                    <th style={{ padding: "4px" }}>CONCEPTO</th>
                    <th style={{ padding: "4px", textAlign: "right" }}>
                      IMPORTE
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {partida.historialEconomico.map((reg, idx) => (
                    <tr
                      key={idx}
                      style={{ borderBottom: "1px solid #e2e7e3" }}
                    >
                      <td style={{ padding: "3px 4px" }}>J{reg.jornada}</td>
                      <td style={{ padding: "3px 4px" }}>{reg.concepto}</td>
                      <td
                        style={{
                          padding: "3px 4px",
                          textAlign: "right",
                          fontWeight: "bold",
                          color: reg.cantidad >= 0 ? "#006b2e" : "#a30000",
                        }}
                      >
                        {reg.cantidad >= 0 ? "+" : ""}
                        {formatearDinero(reg.cantidad, opciones.moneda)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. CLASIFICACIÓN, COPA HISPALIS, PICHICHI Y PALMARÉS */}
        {pestana === "clasificacion" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 250px",
              gap: "8px",
              height: "100%",
              overflow: "hidden",
            }}
          >
            <div
              className="w95-panel-hundido"
              style={{
                backgroundColor: "#ffffff",
                padding: "6px",
                overflowY: "auto",
              }}
            >
              <div style={{ display: "flex", gap: "4px", marginBottom: "6px" }}>
                {partida.divisiones.map((div, idx) => (
                  <button
                    key={div.id}
                    type="button"
                    className={`w95-boton ${divisionVistaIdx === idx ? "w95-boton-verde" : ""}`}
                    style={{ padding: "2px 6px", fontSize: "10px" }}
                    onClick={() => {
                      sonarClick();
                      setDivisionVistaIdx(idx);
                    }}
                  >
                    {div.nombre}
                  </button>
                ))}
              </div>

              {partida.divisiones[divisionVistaIdx] && (
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "11px",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        backgroundColor: "#000080",
                        color: "#ffffff",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "4px" }}>POS</th>
                      <th style={{ padding: "4px" }}>CLUB</th>
                      <th style={{ padding: "4px" }}>PJ</th>
                      <th style={{ padding: "4px" }}>PG</th>
                      <th style={{ padding: "4px" }}>PE</th>
                      <th style={{ padding: "4px" }}>PP</th>
                      <th style={{ padding: "4px" }}>GF</th>
                      <th style={{ padding: "4px" }}>GC</th>
                      <th style={{ padding: "4px" }}>PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenarClasificacion(
                      partida.divisiones[divisionVistaIdx].clasificacion
                    ).map((f, i) => {
                      const mio = f.clubSlug === partida.clubJugadorSlug;
                      return (
                        <tr
                          key={f.clubSlug}
                          style={{
                            backgroundColor: mio
                              ? "#d4f7df"
                              : i % 2 === 0
                                ? "#ffffff"
                                : "#f4f6f4",
                            fontWeight: mio ? "bold" : "normal",
                            borderBottom: "1px solid #e0e4e1",
                          }}
                        >
                          <td style={{ padding: "4px" }}>{i + 1}º</td>
                          <td style={{ padding: "4px" }}>{f.clubKey}</td>
                          <td style={{ padding: "4px" }}>{f.pj}</td>
                          <td style={{ padding: "4px" }}>{f.pg}</td>
                          <td style={{ padding: "4px" }}>{f.pe}</td>
                          <td style={{ padding: "4px" }}>{f.pp}</td>
                          <td style={{ padding: "4px" }}>{f.gf}</td>
                          <td style={{ padding: "4px" }}>{f.gc}</td>
                          <td style={{ padding: "4px", fontWeight: "bold" }}>
                            {f.pts}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                overflowY: "auto",
              }}
            >
              <div className="w95-panel-saliente" style={{ padding: "6px" }}>
                <strong style={{ fontSize: "10px", color: "#000080" }}>
                  COPA HISPALIS (ELIMINATORIA)
                </strong>
                <div style={{ marginTop: "4px", fontSize: "10px" }}>
                  {partida.copaHispalis.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        padding: "3px 0",
                        borderBottom: "1px dotted #b5bfb8",
                      }}
                    >
                      {partida.clubes[c.localSlug]?.datos.club_key ?? c.localSlug}{" "}
                      <strong>
                        {c.jugado ? `${c.golesLocal}-${c.golesVisitante}` : "vs"}
                      </strong>{" "}
                      {partida.clubes[c.visitanteSlug]?.datos.club_key ??
                        c.visitanteSlug}
                    </div>
                  ))}
                </div>
              </div>

              <div className="w95-panel-saliente" style={{ padding: "6px" }}>
                <strong style={{ fontSize: "10px", color: "#000080" }}>
                  MÁXIMOS GOLEADORES
                </strong>
                <div style={{ marginTop: "4px", fontSize: "10px" }}>
                  {maxGoleadores.length === 0 ? (
                    <span style={{ color: "#555555" }}>Sin goles aún.</span>
                  ) : (
                    maxGoleadores.map((g, idx) => (
                      <div key={idx}>
                        {idx + 1}. {g.nombre} ({g.club}) — <strong>{g.goles}</strong>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="w95-panel-saliente" style={{ padding: "6px" }}>
                <strong style={{ fontSize: "10px", color: "#000080" }}>
                  PALMARÉS HISTÓRICO
                </strong>
                <div style={{ marginTop: "4px", fontSize: "10px" }}>
                  {partida.palmares.length === 0 ? (
                    <span style={{ color: "#555555" }}>
                      Temporada en curso.
                    </span>
                  ) : (
                    partida.palmares.map((p, idx) => (
                      <div key={idx}>
                        {p.temporada}: <strong>{p.campeon}</strong> ({p.competicion})
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Barra inferior de estado */}
      <div
        className="w95-panel-hundido"
        style={{
          padding: "3px 8px",
          fontSize: "10px",
          marginRight: "120px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {mensaje}
      </div>
    </div>
  );
};
