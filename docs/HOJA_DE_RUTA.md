# Hoja de ruta de desarrollo (SHIF)

El desarrollo se divide en **25 fases pequeñas (0 a 24)**, agrupadas en **6 bloques**. Cada fase tiene un único objetivo, se puede probar por sí sola y no depende de nada que no esté hecho en fases anteriores. El orden va de lo más sencillo a lo más complejo.

## Ciclo de trabajo de cada fase

1. Enviar el prompt de la fase (junto con el prompt base de la sección 12.1 de `docs/ESPECIFICACIONES.md` al abrir una conversación nueva).
2. Probar el resultado con los criterios de aceptación de la fase.
3. Si hay fallos, enviar una corrección concreta ("el botón X no hace Y"), no un documento nuevo.
4. Cuando la fase esté aprobada, hacer una copia de seguridad o un commit y pasar a la siguiente.

## Tabla resumen de fases

| Fase | Contenido | Parte del autor en paralelo |
| :--- | :--- | :--- |
| **BLOQUE A - CIMIENTOS** | | |
| 0 | Auditoría del proyecto y documentación | Revisar el resumen. |
| 1 | Correcciones del menú: barra superior, copyright y carga | - |
| 2 | Fondo dinámico diagonal con perspectiva | - |
| 3 | Barra de noticias de prensa con archivo editable | Escribir noticias. |
| **BLOQUE B - IDENTIDAD VISUAL** | | |
| 4 | Sistema de diseño y componentes de interfaz | Elegir tipografía. |
| 5 | Filtros globales: paleta, tramado Bayer 4x4 y CRT | - |
| 6 | Opciones funcionales, persistencia y audio retro synth | - |
| 7 | Pantalla de carga con mapa dorado de la provincia | Aportar contorno SVG. |
| **BLOQUE C - DATOS Y ENCICLOPEDIA** | | |
| 8 | Capa de datos: carga, validación y migración del esquema | Seguir creando JSON de clubes. |
| 9 | Base de datos: listado por divisiones y fichas | Escudos y fotos. |
| 10 | Extras de la base de datos: giro, curiosidades y degradados | Escribir curiosidades. |
| **BLOQUE D - NÚCLEO DEL JUEGO** | | |
| 11 | Guardado y Cargar partida | - |
| 12 | Liga Manager: club, rol, temporada, calendario y clasificación | Definir divisiones. |
| 13 | Plantilla y estadísticas de jugadores | Crear plantillas. |
| 14 | Alineación y tácticas | - |
| 15 | Motor de simulación y resultado directo | - |
| 16 | Modo texto y estadísticas en vivo | - |
| 17 | Competiciones completas: ascensos, copas, Pichichi y Zamora | - |
| **BLOQUE E - PROFUNDIDAD** | | |
| 18 | Economía y estadio | - |
| 19 | Fichajes, contratos y mercado | - |
| 20 | Entrenamiento, personal técnico y cantera | - |
| 21 | Partidos amistosos | - |
| **BLOQUE F - 3D Y CIERRE** | | |
| 22 | Motor 3D: campo, estadio con gradas, jugadores y modo resumen | Equipaciones finales. |
| 23 | Partido visionado 3D interactivo | - |
| 24 | Pulido, equilibrado y pruebas finales | Probar y anotar. |

## Justificación del orden

Primero se corrige lo que ya existe (fases 1 a 3), después se construye la base visual que usarán todas las pantallas (fases 4 a 7), luego los datos (8 a 10), y solo entonces el juego propiamente dicho. El 3D va al final porque es lo más costoso y depende del motor de simulación. El trabajo artístico (escudos, equipaciones, datos, jugadores) avanza en paralelo desde la fase 0.
