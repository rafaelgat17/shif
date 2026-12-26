import balance from "../data/balance.json";

export const ID_FILTRO_PALETA_WIN98 = "filtro-paleta-win98";

const { cuantizacion, bayer4x4, crt } = balance.filtrosVisuales;

function generarTablaDiscreta(niveles: number): string {
  const n = Math.max(2, Math.round(niveles));
  const pasos: string[] = [];
  for (let i = 0; i < n; i++) {
    const val = i / (n - 1);
    pasos.push(Number(val.toFixed(4)).toString());
  }
  return pasos.join(" ");
}

function generarDataUrlBayer4x4(): string {
  const matriz = bayer4x4.matriz;
  const celdas: string[] = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const umbral = (matriz[y][x] + 0.5) / 16;
      const gris = Math.round(umbral * 255);
      celdas.push(
        `<rect x="${x}" y="${y}" width="1" height="1" fill="rgb(${gris},${gris},${gris})"/>`
      );
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4" viewBox="0 0 4 4" shape-rendering="crispEdges">${celdas.join("")}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

export const TABLA_WIN98_R = generarTablaDiscreta(cuantizacion.nivelesR);
export const TABLA_WIN98_G = generarTablaDiscreta(cuantizacion.nivelesG);
export const TABLA_WIN98_B = generarTablaDiscreta(cuantizacion.nivelesB);
export const DATA_URL_BAYER_4X4 = generarDataUrlBayer4x4();
export const CONFIG_BAYER = bayer4x4;
export const CONFIG_CRT = crt;
export const INTERPOLACION_FILTRO = cuantizacion.colorInterpolationFilters as
  | "sRGB"
  | "linearRGB";
