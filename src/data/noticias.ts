export interface NoticiaPrensa {
  texto: string;
  categoria?: string;
}

const RESUMEN_POR_DEFECTO: NoticiaPrensa[] = [
  {
    categoria: "PRENSA",
    texto: "Bienvenido a Sevilla Hispalis Imperial Futbol.",
  },
];

let promesaNoticiasArranque: Promise<NoticiaPrensa[]> | null = null;

/**
 * Baraja una lista usando Fisher-Yates sin mutar la original.
 */
function barajarAleatoriamente<T>(elementos: T[]): T[] {
  const copia = [...elementos];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copia[i];
    copia[i] = copia[j];
    copia[j] = temp;
  }
  return copia;
}

/**
 * Valida los datos cargados desde public/data/noticias.json.
 * Ignora entradas invalidas y emite avisos claros en consola.
 */
export function validarNoticias(datos: unknown): NoticiaPrensa[] {
  const listaBruta = Array.isArray(datos)
    ? datos
    : datos &&
        typeof datos === "object" &&
        "noticias" in datos &&
        Array.isArray((datos as { noticias: unknown }).noticias)
      ? (datos as { noticias: unknown[] }).noticias
      : null;

  if (!listaBruta) {
    console.warn(
      "[SHIF Noticias] Formato invalido en /data/noticias.json: se esperaba un array de mensajes."
    );
    return [];
  }

  const validas: NoticiaPrensa[] = [];

  listaBruta.forEach((entrada, indice) => {
    if (typeof entrada === "string") {
      const limpio = entrada.trim();
      if (!limpio) {
        console.warn(
          `[SHIF Noticias] Entrada #${indice} ignorada: cadena de texto vacia.`
        );
        return;
      }
      validas.push({ texto: limpio });
      return;
    }

    if (!entrada || typeof entrada !== "object" || Array.isArray(entrada)) {
      console.warn(
        `[SHIF Noticias] Entrada #${indice} ignorada: debe ser un objeto con "texto" o una cadena.`
      );
      return;
    }

    const registro = entrada as Record<string, unknown>;
    if (typeof registro.texto !== "string" || !registro.texto.trim()) {
      console.warn(
        `[SHIF Noticias] Entrada #${indice} ignorada: falta el campo "texto" valido.`
      );
      return;
    }

    let categoria: string | undefined;
    if (registro.categoria !== undefined && registro.categoria !== null) {
      if (typeof registro.categoria !== "string") {
        console.warn(
          `[SHIF Noticias] Entrada #${indice}: el campo "categoria" no es texto y sera omitido.`
        );
      } else if (registro.categoria.trim()) {
        categoria = registro.categoria.trim();
      }
    }

    validas.push({
      texto: registro.texto.trim(),
      categoria,
    });
  });

  return validas;
}

/**
 * Carga /data/noticias.json una vez por arranque y devuelve los mensajes
 * validos en orden aleatorio.
 */
export function obtenerNoticiasArranque(): Promise<NoticiaPrensa[]> {
  if (!promesaNoticiasArranque) {
    promesaNoticiasArranque = (async () => {
      try {
        const resp = await fetch("/data/noticias.json", { cache: "no-store" });
        if (!resp.ok) {
          console.warn(
            `[SHIF Noticias] No se pudo cargar /data/noticias.json (HTTP ${resp.status}).`
          );
          return RESUMEN_POR_DEFECTO;
        }

        const json: unknown = await resp.json();
        const validas = validarNoticias(json);

        if (validas.length === 0) {
          console.warn(
            "[SHIF Noticias] No se encontraron noticias validas en /data/noticias.json."
          );
          return RESUMEN_POR_DEFECTO;
        }

        return barajarAleatoriamente(validas);
      } catch (err) {
        console.warn(
          "[SHIF Noticias] Error al leer o parsear /data/noticias.json:",
          err
        );
        return RESUMEN_POR_DEFECTO;
      }
    })();
  }

  return promesaNoticiasArranque;
}

export function formatearCadenaTeletipo(noticias: NoticiaPrensa[]): string {
  if (noticias.length === 0) return "";
  return noticias
    .map((n) => (n.categoria ? `[${n.categoria}] ${n.texto}` : n.texto))
    .join("   ---   ");
}
