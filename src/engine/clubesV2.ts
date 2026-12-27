import balance from "../data/balance.json" with { type: "json" };

export type EstadoClubV2 = "Activo" | "Histórico";

export interface EstadioClubV2 {
  id: string;
  nombre: string;
  aforo: number;
  inventado: boolean;
  foto: string;
}

export interface ColoresHexV2 {
  camiseta_principal: string;
  camiseta_secundario: string;
  pantalon: string;
  medias: string;
}

export interface ClubV2 {
  id: string;
  club_key: string;
  nombre_oficial_completo: string;
  municipio: string;
  barrio_distrito_pedania: string | null;
  comarca: string;
  presidente: string;
  estadio: EstadioClubV2;
  colores_hex: ColoresHexV2;
  equipador: string;
  estado: EstadoClubV2;
  estrellas: number;
  escudo: string;
  curiosidades: string[];
}

export type CodigoErrorClub =
  | "raiz_invalida"
  | "club_no_objeto"
  | "campo_ausente"
  | "tipo_incorrecto"
  | "id_invalido"
  | "id_duplicado"
  | "estrellas_invalidas"
  | "hex_invalido"
  | "estado_invalido"
  | "campo_retirado";

export interface ErrorValidacionClub {
  indice: number;
  clubId: string | null;
  clubKey: string | null;
  campo: string;
  codigo: CodigoErrorClub;
  mensaje: string;
}

export interface ResultadoValidacionClubes {
  total: number;
  validos: number;
  invalidos: number;
  clubesValidos: ClubV2[];
  errores: ErrorValidacionClub[];
  erroresPorCampo: Record<string, number>;
}

export interface DefinicionDivision {
  nivel: number;
  nombre: string;
  equipos: number;
  logo: string | null;
  trofeo: string | null;
}

export interface ConfiguracionDivisiones {
  semilla_asignacion: number;
  divisiones: DefinicionDivision[];
  asignaciones_manuales: Record<string, number>;
}

export interface ErrorValidacionDivisiones {
  nivel: number | null;
  campo: string;
  mensaje: string;
}

export interface ResultadoValidacionDivisiones {
  valida: boolean;
  sumaPlazas: number;
  diferenciaClubes: number; // positivo: sobran clubes; negativo: faltan clubes
  errores: ErrorValidacionDivisiones[];
  avisos: string[];
}

export interface AsignacionDivision {
  definicion: DefinicionDivision;
  clubes: ClubV2[];
}

export interface ResultadoAsignacionDivisiones {
  divisiones: AsignacionDivision[];
  sinAsignar: ClubV2[];
  plazasSinCubrir: number;
  avisos: string[];
}

export interface InformeCargaClubes {
  etiqueta: string;
  validacionClubes: ResultadoValidacionClubes;
  validacionDivisiones: ResultadoValidacionDivisiones;
  asignacion: ResultadoAsignacionDivisiones | null;
}

const REGEX_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REGEX_HEX = /^#[0-9A-Fa-f]{6}$/;

const CFG = balance.validacionClubes;
const CAMPOS_HEX: Array<keyof ColoresHexV2> = [
  "camiseta_principal",
  "camiseta_secundario",
  "pantalon",
  "medias",
];

function esObjetoPlano(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esMultiploDePaso(valor: number, paso: number): boolean {
  const cociente = valor / paso;
  return Math.abs(cociente - Math.round(cociente)) < 1e-9;
}

function tieneClave(obj: Record<string, unknown>, clave: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, clave) && obj[clave] !== undefined;
}

function crearPrngMulberry32(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function registrarError(
  lista: ErrorValidacionClub[],
  porCampo: Record<string, number>,
  indice: number,
  clubId: string | null,
  clubKey: string | null,
  campo: string,
  codigo: CodigoErrorClub,
  mensaje: string,
): void {
  lista.push({ indice, clubId, clubKey, campo, codigo, mensaje });
  porCampo[campo] = (porCampo[campo] ?? 0) + 1;
}

/**
 * Valida un conjunto de clubes contra el esquema v2 (Adenda 3.1 y 3.2).
 * No lanza excepciones ante datos incompletos o incorrectos.
 */
export function validarClubesV2(entrada: unknown): ResultadoValidacionClubes {
  const errores: ErrorValidacionClub[] = [];
  const erroresPorCampo: Record<string, number> = {};
  const clubesValidos: ClubV2[] = [];

  if (!Array.isArray(entrada)) {
    registrarError(
      errores,
      erroresPorCampo,
      -1,
      null,
      null,
      "$",
      "raiz_invalida",
      "El archivo de clubes debe ser un arreglo JSON.",
    );
    return {
      total: 0,
      validos: 0,
      invalidos: 0,
      clubesValidos,
      errores,
      erroresPorCampo,
    };
  }

  const idsVistos = new Map<string, number>();

  for (let i = 0; i < entrada.length; i += 1) {
    const crudo = entrada[i];
    const erroresInicio = errores.length;

    if (!esObjetoPlano(crudo)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        null,
        null,
        "$",
        "club_no_objeto",
        `El elemento en el índice ${i} no es un objeto.`,
      );
      continue;
    }

    const clubId = typeof crudo.id === "string" && crudo.id.trim() !== "" ? crudo.id : null;
    const clubKey =
      typeof crudo.club_key === "string" && crudo.club_key.trim() !== ""
        ? crudo.club_key
        : null;

    // Detectar campos retirados de la v1
    for (const retirado of CFG.camposRetiradosClub) {
      if (tieneClave(crudo, retirado)) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          retirado,
          "campo_retirado",
          `El campo "${retirado}" fue retirado en el esquema v2.`,
        );
      }
    }

    // Campos string obligatorios no vacíos
    const validarStringRequerido = (campo: string): void => {
      if (!tieneClave(crudo, campo)) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          campo,
          "campo_ausente",
          `Falta el campo obligatorio "${campo}".`,
        );
      } else if (typeof crudo[campo] !== "string") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          campo,
          "tipo_incorrecto",
          `El campo "${campo}" debe ser texto.`,
        );
      } else if ((crudo[campo] as string).trim() === "") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          campo,
          "campo_ausente",
          `El campo "${campo}" está vacío.`,
        );
      }
    };

    // id: slug único en minúsculas sin tildes ni espacios
    validarStringRequerido("id");
    if (typeof crudo.id === "string" && crudo.id.trim() !== "") {
      if (!REGEX_SLUG.test(crudo.id)) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "id",
          "id_invalido",
          `El id "${crudo.id}" debe ser un slug en minúsculas sin tildes ni espacios (a-z, 0-9 y guiones).`,
        );
      }
      const previo = idsVistos.get(crudo.id);
      if (previo !== undefined) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "id",
          "id_duplicado",
          `El id "${crudo.id}" está duplicado (ya aparece en el índice ${previo}).`,
        );
      } else {
        idsVistos.set(crudo.id, i);
      }
    }

    validarStringRequerido("club_key");
    validarStringRequerido("nombre_oficial_completo");
    validarStringRequerido("municipio");

    // barrio_distrito_pedania: string | null
    if (!tieneClave(crudo, "barrio_distrito_pedania")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "barrio_distrito_pedania",
        "campo_ausente",
        'Falta el campo obligatorio "barrio_distrito_pedania" (usar null si no aplica).',
      );
    } else if (
      crudo.barrio_distrito_pedania !== null &&
      typeof crudo.barrio_distrito_pedania !== "string"
    ) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "barrio_distrito_pedania",
        "tipo_incorrecto",
        'El campo "barrio_distrito_pedania" debe ser texto o null.',
      );
    }

    validarStringRequerido("comarca");
    validarStringRequerido("presidente");
    validarStringRequerido("equipador");

    // estado: Activo o Histórico
    if (!tieneClave(crudo, "estado")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estado",
        "campo_ausente",
        'Falta el campo obligatorio "estado".',
      );
    } else if (typeof crudo.estado !== "string") {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estado",
        "tipo_incorrecto",
        'El campo "estado" debe ser texto.',
      );
    } else if (!CFG.estadosValidos.includes(crudo.estado)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estado",
        "estado_invalido",
        `Estado "${crudo.estado}" inválido. Valores permitidos: ${CFG.estadosValidos.join(", ")}.`,
      );
    }

    // estrellas: 0.5 a 5 en saltos de 0.5
    if (!tieneClave(crudo, "estrellas")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estrellas",
        "campo_ausente",
        'Falta el campo obligatorio "estrellas".',
      );
    } else if (typeof crudo.estrellas !== "number" || !Number.isFinite(crudo.estrellas)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estrellas",
        "tipo_incorrecto",
        'El campo "estrellas" debe ser un número.',
      );
    } else if (
      crudo.estrellas < CFG.estrellasMin ||
      crudo.estrellas > CFG.estrellasMax ||
      !esMultiploDePaso(crudo.estrellas, CFG.estrellasPaso)
    ) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estrellas",
        "estrellas_invalidas",
        `Estrellas (${crudo.estrellas}) fuera de rango (${CFG.estrellasMin} a ${CFG.estrellasMax}) o no múltiplo de ${CFG.estrellasPaso}.`,
      );
    }

    // escudo: string (se admite cadena vacía mientras se completan rutas)
    if (!tieneClave(crudo, "escudo")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "escudo",
        "campo_ausente",
        'Falta el campo obligatorio "escudo".',
      );
    } else if (typeof crudo.escudo !== "string") {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "escudo",
        "tipo_incorrecto",
        'El campo "escudo" debe ser texto.',
      );
    }

    // curiosidades: array de strings
    if (!tieneClave(crudo, "curiosidades")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "curiosidades",
        "campo_ausente",
        'Falta el campo obligatorio "curiosidades".',
      );
    } else if (!Array.isArray(crudo.curiosidades)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "curiosidades",
        "tipo_incorrecto",
        'El campo "curiosidades" debe ser un arreglo de textos.',
      );
    } else if (!crudo.curiosidades.every((item) => typeof item === "string")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "curiosidades",
        "tipo_incorrecto",
        'Todos los elementos de "curiosidades" deben ser texto.',
      );
    }

    // estadio
    if (!tieneClave(crudo, "estadio")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estadio",
        "campo_ausente",
        'Falta el objeto obligatorio "estadio".',
      );
    } else if (!esObjetoPlano(crudo.estadio)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "estadio",
        "tipo_incorrecto",
        'El campo "estadio" debe ser un objeto.',
      );
    } else {
      const est = crudo.estadio;
      for (const retirado of CFG.camposRetiradosEstadio) {
        if (tieneClave(est, retirado)) {
          registrarError(
            errores,
            erroresPorCampo,
            i,
            clubId,
            clubKey,
            `estadio.${retirado}`,
            "campo_retirado",
            `El campo "estadio.${retirado}" fue retirado en el esquema v2.`,
          );
        }
      }

      if (!tieneClave(est, "id")) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.id",
          "campo_ausente",
          'Falta el campo obligatorio "estadio.id".',
        );
      } else if (typeof est.id !== "string" || est.id.trim() === "") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.id",
          typeof est.id !== "string" ? "tipo_incorrecto" : "campo_ausente",
          'El campo "estadio.id" debe ser un texto no vacío.',
        );
      } else if (!REGEX_SLUG.test(est.id)) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.id",
          "id_invalido",
          `El estadio.id "${est.id}" debe ser un slug en minúsculas sin tildes ni espacios.`,
        );
      }

      if (!tieneClave(est, "nombre")) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.nombre",
          "campo_ausente",
          'Falta el campo obligatorio "estadio.nombre".',
        );
      } else if (typeof est.nombre !== "string" || est.nombre.trim() === "") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.nombre",
          typeof est.nombre !== "string" ? "tipo_incorrecto" : "campo_ausente",
          'El campo "estadio.nombre" debe ser un texto no vacío.',
        );
      }

      if (!tieneClave(est, "aforo")) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.aforo",
          "campo_ausente",
          'Falta el campo obligatorio "estadio.aforo".',
        );
      } else if (
        typeof est.aforo !== "number" ||
        !Number.isFinite(est.aforo) ||
        est.aforo < 0
      ) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.aforo",
          "tipo_incorrecto",
          'El campo "estadio.aforo" debe ser un número mayor o igual que 0.',
        );
      }

      if (!tieneClave(est, "inventado")) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.inventado",
          "campo_ausente",
          'Falta el campo obligatorio "estadio.inventado".',
        );
      } else if (typeof est.inventado !== "boolean") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.inventado",
          "tipo_incorrecto",
          'El campo "estadio.inventado" debe ser booleano (true o false).',
        );
      }

      if (!tieneClave(est, "foto")) {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.foto",
          "campo_ausente",
          'Falta el campo obligatorio "estadio.foto".',
        );
      } else if (typeof est.foto !== "string") {
        registrarError(
          errores,
          erroresPorCampo,
          i,
          clubId,
          clubKey,
          "estadio.foto",
          "tipo_incorrecto",
          'El campo "estadio.foto" debe ser texto.',
        );
      }
    }

    // colores_hex
    if (!tieneClave(crudo, "colores_hex")) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "colores_hex",
        "campo_ausente",
        'Falta el objeto obligatorio "colores_hex".',
      );
    } else if (!esObjetoPlano(crudo.colores_hex)) {
      registrarError(
        errores,
        erroresPorCampo,
        i,
        clubId,
        clubKey,
        "colores_hex",
        "tipo_incorrecto",
        'El campo "colores_hex" debe ser un objeto.',
      );
    } else {
      const hexObj = crudo.colores_hex;
      for (const clave of CAMPOS_HEX) {
        const ruta = `colores_hex.${clave}`;
        if (!tieneClave(hexObj, clave)) {
          registrarError(
            errores,
            erroresPorCampo,
            i,
            clubId,
            clubKey,
            ruta,
            "campo_ausente",
            `Falta el color obligatorio "${ruta}".`,
          );
        } else if (typeof hexObj[clave] !== "string") {
          registrarError(
            errores,
            erroresPorCampo,
            i,
            clubId,
            clubKey,
            ruta,
            "tipo_incorrecto",
            `El color "${ruta}" debe ser texto en formato #RRGGBB.`,
          );
        } else if (!REGEX_HEX.test(hexObj[clave] as string)) {
          registrarError(
            errores,
            erroresPorCampo,
            i,
            clubId,
            clubKey,
            ruta,
            "hex_invalido",
            `El color "${ruta}" ("${hexObj[clave]}") no tiene formato hexadecimal válido (#RRGGBB).`,
          );
        }
      }
    }

    if (errores.length === erroresInicio) {
      clubesValidos.push(crudo as unknown as ClubV2);
    }
  }

  return {
    total: entrada.length,
    validos: clubesValidos.length,
    invalidos: entrada.length - clubesValidos.length,
    clubesValidos,
    errores,
    erroresPorCampo,
  };
}

/**
 * Valida la estructura de divisiones.json (Adenda 3.4).
 * Verifica que cada tamaño sea par y que la suma de plazas coincida con numClubes.
 */
export function validarDivisiones(
  config: unknown,
  numClubes: number,
): ResultadoValidacionDivisiones {
  const errores: ErrorValidacionDivisiones[] = [];
  const avisos: string[] = [];

  if (!esObjetoPlano(config)) {
    errores.push({
      nivel: null,
      campo: "$",
      mensaje: "divisiones.json debe ser un objeto JSON.",
    });
    return {
      valida: false,
      sumaPlazas: 0,
      diferenciaClubes: numClubes,
      errores,
      avisos,
    };
  }

  if (
    typeof config.semilla_asignacion !== "number" ||
    !Number.isFinite(config.semilla_asignacion)
  ) {
    errores.push({
      nivel: null,
      campo: "semilla_asignacion",
      mensaje: '"semilla_asignacion" debe ser un número finito.',
    });
  }

  if (!Array.isArray(config.divisiones) || config.divisiones.length === 0) {
    errores.push({
      nivel: null,
      campo: "divisiones",
      mensaje: '"divisiones" debe ser un arreglo no vacío.',
    });
    return {
      valida: false,
      sumaPlazas: 0,
      diferenciaClubes: numClubes,
      errores,
      avisos,
    };
  }

  const nivelesVistos = new Set<number>();
  let sumaPlazas = 0;

  for (let i = 0; i < config.divisiones.length; i += 1) {
    const div = config.divisiones[i];
    if (!esObjetoPlano(div)) {
      errores.push({
        nivel: null,
        campo: `divisiones[${i}]`,
        mensaje: `La división en índice ${i} no es un objeto.`,
      });
      continue;
    }

    const nivel = typeof div.nivel === "number" ? div.nivel : null;
    if (nivel === null || !Number.isInteger(nivel) || nivel < 1) {
      errores.push({
        nivel,
        campo: `divisiones[${i}].nivel`,
        mensaje: `El nivel de la división en índice ${i} debe ser un entero positivo.`,
      });
    } else if (nivelesVistos.has(nivel)) {
      errores.push({
        nivel,
        campo: `divisiones[${i}].nivel`,
        mensaje: `El nivel de división ${nivel} está duplicado.`,
      });
    } else {
      nivelesVistos.add(nivel);
    }

    if (typeof div.nombre !== "string" || div.nombre.trim() === "") {
      errores.push({
        nivel,
        campo: `divisiones[${i}].nombre`,
        mensaje: `La división en índice ${i} debe tener un nombre no vacío.`,
      });
    }

    if (
      typeof div.equipos !== "number" ||
      !Number.isInteger(div.equipos) ||
      div.equipos <= 0
    ) {
      errores.push({
        nivel,
        campo: `divisiones[${i}].equipos`,
        mensaje: `El número de equipos de la división ${nivel ?? i} debe ser un entero positivo.`,
      });
    } else {
      sumaPlazas += div.equipos;
      if (div.equipos % 2 !== 0) {
        errores.push({
          nivel,
          campo: `divisiones[${i}].equipos`,
          mensaje: `La división ${nivel ?? i} tiene ${div.equipos} equipos, y cada tamaño debe ser par.`,
        });
      }
    }

    if (div.logo !== null && typeof div.logo !== "string") {
      errores.push({
        nivel,
        campo: `divisiones[${i}].logo`,
        mensaje: `El campo logo de la división ${nivel ?? i} debe ser texto o null.`,
      });
    }

    if (div.trofeo !== null && typeof div.trofeo !== "string") {
      errores.push({
        nivel,
        campo: `divisiones[${i}].trofeo`,
        mensaje: `El campo trofeo de la división ${nivel ?? i} debe ser texto o null.`,
      });
    }
  }

  if (!esObjetoPlano(config.asignaciones_manuales)) {
    errores.push({
      nivel: null,
      campo: "asignaciones_manuales",
      mensaje: '"asignaciones_manuales" debe ser un objeto { club_id: nivel }.',
    });
  } else {
    for (const [clubId, nivelDestino] of Object.entries(config.asignaciones_manuales)) {
      if (typeof nivelDestino !== "number" || !nivelesVistos.has(nivelDestino)) {
        errores.push({
          nivel: typeof nivelDestino === "number" ? nivelDestino : null,
          campo: `asignaciones_manuales.${clubId}`,
          mensaje: `La asignación manual de "${clubId}" apunta a una división inexistente (${String(nivelDestino)}).`,
        });
      }
    }
  }

  const diferenciaClubes = numClubes - sumaPlazas;
  if (diferenciaClubes > 0) {
    avisos.push(
      `Descuadre de plazas: hay ${numClubes} clubes para ${sumaPlazas} plazas (sobran ${diferenciaClubes} clubes).`,
    );
  } else if (diferenciaClubes < 0) {
    avisos.push(
      `Descuadre de plazas: hay ${numClubes} clubes para ${sumaPlazas} plazas (faltan ${Math.abs(diferenciaClubes)} clubes).`,
    );
  }

  return {
    valida: errores.length === 0 && diferenciaClubes === 0,
    sumaPlazas,
    diferenciaClubes,
    errores,
    avisos,
  };
}

/**
 * Asigna clubes a divisiones ordenando por estrellas de mayor a menor,
 * con desempate determinista por semilla y respetando asignaciones manuales.
 */
export function asignarClubesADivisiones(
  clubes: ClubV2[],
  config: ConfiguracionDivisiones,
): ResultadoAsignacionDivisiones {
  const avisos: string[] = [];
  const divisionesOrdenadas = [...config.divisiones].sort((a, b) => a.nivel - b.nivel);
  const mapaDivisiones = new Map<number, AsignacionDivision>();

  for (const def of divisionesOrdenadas) {
    mapaDivisiones.set(def.nivel, { definicion: def, clubes: [] });
  }

  const asignadosIds = new Set<string>();
  const clubesPorId = new Map<string, ClubV2>();
  for (const club of clubes) {
    clubesPorId.set(club.id, club);
  }

  // 1. Aplicar asignaciones manuales primero
  for (const [clubId, nivelDestino] of Object.entries(config.asignaciones_manuales)) {
    const club = clubesPorId.get(clubId);
    if (!club) {
      avisos.push(`Asignación manual ignorada: no existe el club "${clubId}".`);
      continue;
    }
    const destino = mapaDivisiones.get(nivelDestino);
    if (!destino) {
      avisos.push(
        `Asignación manual ignorada: no existe la división de nivel ${nivelDestino} para "${clubId}".`,
      );
      continue;
    }
    if (destino.clubes.length >= destino.definicion.equipos) {
      avisos.push(
        `Asignación manual de "${clubId}" excede el cupo (${destino.definicion.equipos}) de ${destino.definicion.nombre}; se añadirá igualmente.`,
      );
    }
    destino.clubes.push(club);
    asignadosIds.add(clubId);
  }

  // 2. Ordenar restantes por estrellas descendente con desempate por semilla
  const prng = crearPrngMulberry32(config.semilla_asignacion);
  const restantesConPeso = clubes
    .filter((club) => !asignadosIds.has(club.id))
    .map((club) => ({ club, desempate: prng() }));

  restantesConPeso.sort((a, b) => {
    if (b.club.estrellas !== a.club.estrellas) {
      return b.club.estrellas - a.club.estrellas;
    }
    return a.desempate - b.desempate;
  });

  // 3. Repartir en orden ascendente de división
  const sinAsignar: ClubV2[] = [];
  let cursor = 0;

  for (const def of divisionesOrdenadas) {
    const cubo = mapaDivisiones.get(def.nivel)!;
    while (cubo.clubes.length < def.equipos && cursor < restantesConPeso.length) {
      cubo.clubes.push(restantesConPeso[cursor].club);
      cursor += 1;
    }
  }

  while (cursor < restantesConPeso.length) {
    sinAsignar.push(restantesConPeso[cursor].club);
    cursor += 1;
  }

  let plazasSinCubrir = 0;
  const divisionesResultado: AsignacionDivision[] = [];
  for (const def of divisionesOrdenadas) {
    const cubo = mapaDivisiones.get(def.nivel)!;
    if (cubo.clubes.length < def.equipos) {
      plazasSinCubrir += def.equipos - cubo.clubes.length;
    }
    divisionesResultado.push(cubo);
  }

  if (sinAsignar.length > 0) {
    avisos.push(
      `Quedaron ${sinAsignar.length} club(es) sin asignar por falta de plazas.`,
    );
  }
  if (plazasSinCubrir > 0) {
    avisos.push(`Quedaron ${plazasSinCubrir} plaza(s) vacías en las divisiones.`);
  }

  return {
    divisiones: divisionesResultado,
    sinAsignar,
    plazasSinCubrir,
    avisos,
  };
}

/**
 * Ejecuta carga, validación de esquema v2, validación de divisiones y asignación inicial.
 */
export function cargarYValidarClubesV2(
  clubesRaw: unknown,
  divisionesRaw: unknown,
  etiqueta = "clubes",
): InformeCargaClubes {
  const validacionClubes = validarClubesV2(clubesRaw);
  const validacionDivisiones = validarDivisiones(
    divisionesRaw,
    validacionClubes.validos,
  );

  let asignacion: ResultadoAsignacionDivisiones | null = null;
  if (
    esObjetoPlano(divisionesRaw) &&
    Array.isArray(divisionesRaw.divisiones) &&
    typeof divisionesRaw.semilla_asignacion === "number" &&
    esObjetoPlano(divisionesRaw.asignaciones_manuales)
  ) {
    asignacion = asignarClubesADivisiones(
      validacionClubes.clubesValidos,
      divisionesRaw as unknown as ConfiguracionDivisiones,
    );
  }

  return {
    etiqueta,
    validacionClubes,
    validacionDivisiones,
    asignacion,
  };
}

/**
 * Muestra en consola un informe legible sin emojis (criterio de aceptación Fase 8A).
 */
export function imprimirInformeClubes(
  informe: InformeCargaClubes,
  maxErroresDetalle = 25,
): void {
  const { etiqueta, validacionClubes, validacionDivisiones, asignacion } = informe;

  console.log(`=== INFORME DE CLUBES (${etiqueta}) ===`);
  console.log(
    `Total leídos: ${validacionClubes.total} | Válidos: ${validacionClubes.validos} | Inválidos: ${validacionClubes.invalidos} | Errores: ${validacionClubes.errores.length}`,
  );

  if (validacionClubes.errores.length > 0) {
    console.log("Resumen de errores por campo:");
    for (const [campo, cantidad] of Object.entries(validacionClubes.erroresPorCampo)) {
      console.log(`  - ${campo}: ${cantidad}`);
    }
    const muestra = validacionClubes.errores.slice(0, maxErroresDetalle);
    console.log(
      `Detalle de errores (mostrando ${muestra.length} de ${validacionClubes.errores.length}):`,
    );
    for (const err of muestra) {
      const ref = err.clubKey ?? err.clubId ?? `índice ${err.indice}`;
      console.log(`  [${ref}] ${err.campo} (${err.codigo}): ${err.mensaje}`);
    }
  } else {
    console.log("Esquema v2 de clubes: sin errores.");
  }

  console.log(
    `Divisiones: plazas totales = ${validacionDivisiones.sumaPlazas} | diferencia clubes = ${validacionDivisiones.diferenciaClubes}`,
  );
  for (const err of validacionDivisiones.errores) {
    console.log(`  [ERROR DIVISIONES] ${err.campo}: ${err.mensaje}`);
  }
  for (const aviso of validacionDivisiones.avisos) {
    console.log(`  [AVISO DIVISIONES] ${aviso}`);
  }

  if (asignacion) {
    console.log("Clubes asignados por división:");
    for (const div of asignacion.divisiones) {
      console.log(
        `  - ${div.definicion.nombre}: ${div.clubes.length}/${div.definicion.equipos}`,
      );
    }
    if (asignacion.sinAsignar.length > 0) {
      console.log(
        `  - Sin asignar: ${asignacion.sinAsignar.length} (${asignacion.sinAsignar.map((c) => c.club_key).join(", ")})`,
      );
    }
    for (const aviso of asignacion.avisos) {
      console.log(`  [AVISO ASIGNACIÓN] ${aviso}`);
    }
  }
}
