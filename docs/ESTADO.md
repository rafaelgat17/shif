# Estado del proyecto SHIF

**Documento rector:** `docs/ADENDA_v2.md` (prevalece sobre `docs/ESPECIFICACIONES.md`).
**Stack:** React + Vite + TypeScript.
**Última actualización:** Fase 9 (pantalla Base de datos por divisiones, fichas de club y jugador, filtros y navegación por teclado).

## Fases completadas (0 a 3.5)

- **Fase 0:** Auditoría inicial del proyecto y creación de documentación base (`docs/ESPECIFICACIONES.md`, `docs/HOJA_DE_RUTA.md`).
- **Fase 1:** Correcciones del menú principal: barra superior, aviso de copyright y pantalla de carga.
- **Fase 2:** Fondo dinámico diagonal con perspectiva (`FondoAeroAnimado` / estilos de interfaz).
- **Fase 3:** Barra de noticias de prensa con archivo editable (`public/data/noticias.json` y `src/data/noticias.ts`).
- **Fase 3.5:** Sincronización de documentación. Se añadió el aviso de precedencia al inicio de `docs/ESPECIFICACIONES.md`, se creó este `docs/ESTADO.md` y se verificaron los choques entre el código base existente y `docs/ADENDA_v2.md` (sin modificar código).
- **Fase 4:** Sistema de diseño web 2.0 en `src/styles/sistema-diseno.css` (variables únicas de color, radios, sombras, tipografía y paleta arcoíris de atributos).
- Se crearon los 11 componentes reutilizables y los 5 específicos (`BarraAtributo`, `MiniColores`, `InsigniaHistorico`, `Estrellas` con medias estrellas en SVG y `Dinero`) en `src/components/ui/`.
- Se añadió la galería de desarrollo `src/screens/GaleriaComponentes.tsx` accesible en `#/galeria` (solo en `DEV`), mostrando los estados normal, hover, activo y desactivado con datos ficticios y sin emojis.
- Verificación: `oxlint` 0 errores y `vite build` correcto; persiste únicamente el error de tipos preexistente en `src/engine/guardado.ts` ya listado abajo.
- **Fase 5:** Se creó `src/data/balance.json` con las constantes de `filtrosVisuales` (cuantización RGB 6x6x6 estilo Windows 98 de 256 colores, matriz y opacidades Bayer 4x4, y parámetros de Monitor CRT en CSS).
- Se implementó `src/components/FiltroGlobalRetro.tsx` con el filtro SVG `feComponentTransfer` (`sRGB`, `discrete`) y el patrón Bayer 4x4 generado desde el archivo de balance.
- Se reestructuró `src/components/Pantalla43.tsx` para mezclar el tramado Bayer 4x4 (`overlay`) dentro de `.capa-filtro-win98` antes de la cuantización SVG (cubriendo DOM, imágenes, vídeo y futuro `<canvas>` WebGL) y mantener la capa CRT simulada en CSS por fuera.
- Se añadió la opción independiente `paletaWin98Activa` en `OpcionesSistema`, `OPCIONES_POR_DEFECTO` y `src/screens/Opciones.tsx` para alternar los tres ajustes en caliente sin recargar.
- **Fase 6:** Se amplió `src/data/balance.json` con `economia.factorEurPta` (166,386) y las constantes `audio` (ganancias, planificación y parámetros de los 3 temas: `menu` 132 BPM, `gestion` 136 BPM y `partido` 140 BPM).
- Se reescribió `src/engine/sonido.ts` con Web Audio API (sin archivos): secuenciador breakbeat de 16 pasos con bombo sincopado, caja en 2 y 4 con notas fantasma, hi-hats con swing, bajo (cuadrada + sierra) y acordes chiptune en cadencia andaluza (Am, G, F, E).
- Se completaron los SFX sintetizados (clic, hover, silbato, público con ruido filtrado, gol con afición, error y caja registradora) y el desbloqueo tras la primera interacción conectado en `src/App.tsx` y `src/screens/PanelManager.tsx`.
- Se sincronizaron los controles de `src/screens/Opciones.tsx` (añadiendo botones de prueba SFX/tema) con la barra superior (`AUDIO: ON/OFF`, moneda y CRT) y se enlazó `formatearDinero` en `src/engine/economia.ts` a `balance.json`.
- **Fase 7:** Se añadieron los parámetros `mapaCarga` en `src/data/balance.json` (capas, profundidad, velocidad de giro, inclinación, perspectiva, opacidad, desenfoque y tonos dorados).
- Se creó `src/components/MapaProvinciaFondo.tsx` usando `src/assets/mapas/Sevilla_-_Mapa_municipal.svg.webp` como máscara CSS en 14 capas extruidas en 3D con animación GPU (`transform: rotateX/rotateY`), respetando `prefers-reduced-motion`.
- Se integró detrás de la ventana de carga en `src/screens/CargaIntro.tsx` (`z-index: 0` frente a `z-index: 2`), con opacidad baja y desenfoque sutil para no tapar el contenido ni restar fluidez.
- Se añadió la atribución del mapa en `README.md` (Emilio Gómez Fernández, Wikimedia Commons, CC BY-SA 3.0 / GFDL).
- **Fase 8A:** Se añadieron las constantes `validacionClubes` en `src/data/balance.json` y se creó `src/data/divisiones.json` (12 divisiones pares de 20 equipos, semilla `2026` y `asignaciones_manuales`).
- Se implementó `src/engine/clubesV2.ts` con validador de esquema v2 sin excepciones (campos ausentes, tipos, ids duplicados o con tildes, estrellas, hex, estado y campos retirados), validador de divisiones (avisa descuadres de plazas) y asignación por estrellas con desempate por semilla y asignaciones manuales.
- Se generaron 242 clubes ficticios en `data/test/clubes_ficticios_242.json` y el script `scripts/verificarClubesV2.ts` para probar ambos conjuntos e imprimir el informe en consola.
- `src/data/clubes.json` NO se modificó; el informe detectó 74 válidos y 2 errores (`JD Valencina` con `"Historico"` sin tilde y `Brenes Balompié` con id `"brenes-balompié"` con tilde).
- **Fase 8B:** Se añadieron las constantes `jugadores` en `src/data/balance.json` (composición 3/8/8/5, edades 17-36, contrato 1-4 años, media objetivo `20 + 13 * estrellas`, dispersión ±6, oscilación ±8, perfiles por posición, pesos de media, fórmula de sueldo y tramos de valor de mercado).
- Se crearon `src/data/nombres.json` y `src/data/apellidos.json` (listas genéricas editables para pruebas, sin jugadores reales).
- Se implementó `src/engine/jugadoresV2.ts` determinista con semilla, compatible con plantillas propias parciales (Adenda 3.3), conservando intacto el generador legado `src/engine/generadorPlantillas.ts`.
- Se creó `scripts/verificarJugadoresV2.ts` (2.400 jugadores ficticios en 10 niveles de estrellas): desviación de la media real entre +0,4 y +1,1 respecto al objetivo, determinismo y variación por semilla OK, y plantilla propia parcial OK.
- **Fase 9:** Se rehizo `src/screens/BaseDatosClubes.tsx` con `src/styles/base-datos.css` sobre el esquema v2 (`clubesV2.ts`, `divisiones.json` y `jugadoresV2.ts`), agrupando clubes por división y conservando `MarcoEstadioRetro` para `PanelManager.tsx`.
- Se añadió `src/components/EquipacionSVG.tsx` (camiseta, pantalón y medias en SVG a partir de los 4 colores hex) y marcadores de posición SVG acordes a la estética cuando faltan escudo, foto de estadio o foto de jugador.
- Se integraron `MiniColores`, `Estrellas` en SVG, nombre en dorado e `InsigniaHistorico` (`HISTÓRICO`) para clubes históricos, filtros por búsqueda, división, comarca, estado y estrellas mínimas, y pestañas Ficha / Plantilla.
- Se implementó la ficha de jugador con las 8 `BarraAtributo` apiladas (paleta arcoíris), media ponderada, barras de moral, forma y energía, y navegación completa con ratón y teclado (flechas, Enter, Tab, Inicio/Fin y Esc).

## Conflictos detectados con ADENDA_v2.md (pendientes de fases posteriores)

- `src/data/clubes.json` ya sigue el esquema v2, pero `src/types/juego.ts` conserva campos eliminados (`ano_fundacion`, `estadio.direccion`, `colores_equipacion`) y le faltan `id`, `estadio.id`, `estadio.foto`, `escudo` y `curiosidades`.
- `src/types/juego.ts` define `JugadorPlantilla` con 6 atributos y `salarioSemanal`; la adenda exige 8 atributos (`velocidad`, `resistencia`, `agresividad`, `regate`, `pase`, `tiro`, `entrada`, `porteria`) y sueldo anual/mensual.
- `TacticaFormacion` omite `4-5-1` (incluida en la sección 11.2 de la adenda).
- `src/engine/guardado.ts` usa `localStorage` en lugar de IndexedDB (`localforage` ya está instalado en `package.json`).

## Hoja de ruta pendiente (sección 17 de ADENDA_v2.md)

| Orden | Fase | Contenido | Estado |
|---|---|---|---|
| 1 | 3.5 | Sincronizar la documentación (sin tocar código) | Completada |
| 2 | 4 | Sistema de diseño y componentes (React) | Completada |
| 3 | 5 | Filtros globales: paleta, tramado y CRT | Completada |
| 4 | 6 | Opciones funcionales y audio breakbeat | Completada |
| 5 | 7 | Pantalla de carga con mapa dorado | Completada |
| 6 | 8A | Datos de clubes y divisiones | Completada |
| 7 | 8B | Generador de jugadores | Completada |
| 8 | 9 | Base de datos: divisiones y fichas | Completada |
| 9 | 10 | Extras de la base de datos | Pendiente |
| 10 | 11 | Guardado y Cargar partida | Pendiente |
| 11 | 12 | Liga Manager: inicio, roles y calendario | Pendiente |
| 12 | 13 | Plantilla y estadísticas | Pendiente |
| 13 | 14 | Alineación y tácticas | Pendiente |
| 14 | 15 | Motor de simulación | Pendiente |
| 15 | 16 | Modo texto en vivo | Pendiente |
| 16 | 17A | Ascensos, descensos y play-offs | Pendiente |
| 17 | 17B | Copa Hispalis, premios y palmarés | Pendiente |
| 18 | 17C | Cierre de temporada: evolución, retiros y relevo | Pendiente |
| 19 | 18A | Economía y despido | Pendiente |
| 20 | 18B | Estadio | Pendiente |
| 21 | 19 | Fichajes, contratos y mercado | Pendiente |
| 22 | 20A | Empleados y entrenamiento | Pendiente |
| 23 | 20B | Cantera | Pendiente |
| 24 | 21 | Partidos amistosos | Pendiente |
| 25 | 22 | Escena 3D base | Pendiente |
| 26 | 23A | Director de escena y modo resumen | Pendiente |
| 27 | 23B | Partido 3D interactivo | Pendiente |
| 28 | 24 | Pulido, equilibrado y pruebas finales | Pendiente |
| 29 | 25 | Extras opcionales: Supercopa y derbis | Pendiente |
