<div align="center">

# Sevilla Hispalis Imperial Fútbol

### Sangre, sudor y albero

**Juego web de gestión de fútbol con equipos exclusivamente sevillanos.**
Inspirado en el clásico PC Fútbol 5.0, con estética retro de Windows 98 y estilo de interfaz web 2.0.

![Estado](https://img.shields.io/badge/estado-en%20desarrollo-orange)
![Plataforma](https://img.shields.io/badge/plataforma-navegador-blue)
![Licencia](https://img.shields.io/badge/licencia-por%20definir-lightgrey)

<!-- Sustituye esta línea por una captura del menú principal:
![Menú principal de SHIF](docs/img/menu-principal.png)
-->

</div>

---

## Sobre el proyecto

**SHIF** es un juego de gestión futbolística que recupera la esencia de los managers de los años noventa, pero con una particularidad: **todos los clubes pertenecen a la provincia de Sevilla**, desde la primera división hasta la tercera andaluza, incluyendo clubes históricos ya desaparecidos.

El jugador elige cualquier club, decide cómo quiere dirigirlo y se enfrenta a temporadas sin límite, con ligas, copas, mercado de fichajes, economía y simulación de partidos.

> Proyecto en desarrollo temprano. El menú principal está maquetado y el resto de funciones se irán incorporando por fases (ver [Hoja de ruta](#hoja-de-ruta)).

## Características

### Modo Liga Manager

Elige cualquier equipo de cualquier división y dirígelo sin límite de temporadas, con cuatro niveles de control:

| Rol | Controlas | Lo gestiona la IA |
|---|---|---|
| Entrenador | Tácticas y alineaciones | Finanzas, fichajes y contratos |
| Manager | Tácticas, fichajes y finanzas | Renovaciones de contratos |
| Presidente | Economía y fichajes | Alineaciones (semiautomáticas) |
| Total | Todo el club | Nada |

### Áreas de juego

- **Deportiva:** alineación sobre campo interactivo, tácticas colectivas e individuales, entrenamiento semanal y personal técnico.
- **Mercado y cantera:** búsqueda con filtros, negociación de traspasos y contratos, mercados de invierno y verano, y promesas de la cantera.
- **Economía e infraestructura:** ingresos y gastos detallados, préstamos, derechos televisivos, precio de entradas y ampliación del estadio.
- **Simulación de partidos:** cuatro modos de visionado sobre un único motor de simulación: resultado directo, texto en vivo, modo resumen y partido 3D interactivo.
- **Enciclopedia:** fichas de clubes y jugadores, clasificaciones, goleadores, porteros menos goleados y hemeroteca de resultados.

### Competiciones

- Liga por divisiones, con ascensos y descensos automáticos.
- Copa de cada división.
- **Copa de Sevilla**, torneo de eliminatorias por sorteo con todos los equipos de todas las divisiones.

### Estética

Una fusión de dos lenguajes visuales:

- **Color y tramado retro:** paleta de Windows 98 y degradados con tramado Bayer 4x4 aplicados a toda la pantalla, con efecto opcional de monitor CRT.
- **Interfaz web 2.0:** botones de cristal, esquinas redondeadas, azules, verdes y blancos con acentos coral o amarillo.
- **Audio sintetizado** con Web Audio API, sin archivos pesados.

## Estado actual

| Área | Estado |
|---|---|
| Menú principal (maquetación) | Hecho |
| Correcciones del menú y fondo dinámico | En curso |
| Sistema de diseño y filtros visuales | En curso |
| Base de datos de clubes y jugadores | Pendiente |
| Liga Manager y motor de simulación | Pendiente |
| Modo 3D | Pendiente |

## Hoja de ruta

El desarrollo se divide en fases pequeñas y probables por separado:

1. **Cimientos:** correcciones del menú, fondo dinámico y barra de noticias de prensa.
2. **Identidad visual:** sistema de diseño, filtros globales, opciones y audio retro.
3. **Datos y enciclopedia:** capa de datos, fichas de clubes y extras de la base de datos.
4. **Núcleo del juego:** guardado, Liga Manager, plantilla, tácticas, motor de simulación y competiciones.
5. **Profundidad:** economía, fichajes, entrenamiento, cantera y amistosos.
6. **3D y cierre:** motor 3D, partido interactivo, pulido y equilibrado.

La especificación completa y el detalle de cada fase están en [`docs/ESPECIFICACIONES.md`](docs/ESPECIFICACIONES.md) y [`docs/HOJA_DE_RUTA.md`](docs/HOJA_DE_RUTA.md).

## Datos y contenido

Todo el contenido artístico se puede ampliar sin tocar el código:

```text
data/
  clubes/          Un JSON por club o por división
  jugadores/       Un JSON por club
  divisiones.json  Divisiones y sus equipos
  noticias.json    Mensajes de la barra de prensa
assets/
  escudos/         Un archivo por club, nombrado con su id
  estadios/        Una foto por estadio
  jugadores/       Fotos de jugadores
  mapas/           Contorno de la provincia
```

Ejemplo de ficha de club:

```json
{
  "id": "cd-cabecense",
  "club_key": "CD Cabecense",
  "nombre_oficial_completo": "Club Deportivo Cabecense",
  "municipio": "Las Cabezas De San Juan",
  "comarca": "Bajo Guadalquivir",
  "ano_fundacion": 1942,
  "colores_hex": {
    "camiseta_principal": "#BE0C1B",
    "camiseta_secundario": "#111111",
    "pantalon": "#111111",
    "medias": "#BE0C1B"
  },
  "estado": "Activo",
  "estrellas": 2.5
}
```

## Instalación y uso

<!-- Ajusta esta sección al stack real del proyecto. -->

```bash
# Clonar el repositorio
git clone https://github.com/TU_USUARIO/NOMBRE_DEL_REPO.git
cd NOMBRE_DEL_REPO

# Instrucciones de ejecución (completar según el stack)
```

Navegadores recomendados: versiones recientes de Chrome, Firefox y Edge.

## Contribuir

El proyecto está en una fase muy temprana y por ahora lo desarrolla su autor. Si encuentras un error o tienes una idea, abre un *issue*.

Si conoces datos sobre clubes sevillanos (fundación, estadios, colores, curiosidades), también son bienvenidos, siempre que sean verificables.

## Créditos

- Inspirado en **PC Fútbol 5.0**, de Dinamic Multimedia. Este proyecto es un homenaje sin ánimo de lucro y no está afiliado a sus creadores.
- Escudos, nombres y datos de clubes: autoría y recopilación propias.
- Mapa municipal de la provincia de Sevilla (`src/assets/mapas/Sevilla_-_Mapa_municipal.svg.webp`): derivado de *Sevilla - Mapa municipal.svg* en Wikimedia Commons, obra de **Emilio Gómez Fernández**, bajo licencias **CC BY-SA 3.0 Unported** y **GFDL 1.2 o posterior**.

## Licencia

Por definir.

---

<div align="center">

**SHIF © 2026**

</div>
