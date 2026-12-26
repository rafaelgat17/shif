Ver ADENDA_v2.md, que prevalece sobre este documento.

# Sevilla Hispalis Imperial Fútbol - Documento de especificaciones

**Subtítulo:** Sangre, sudor y albero  
**Proyecto:** Juego web de gestión de fútbol (SHIF)  
**Referencia:** PC Fútbol 5.0  
**Alcance:** Exclusivamente clubes de la provincia de Sevilla.

---

## Cómo usar este documento

- Las secciones **1 a 10** son la **especificación**: describen qué es el juego y cómo debe funcionar. Son el contexto fijo del proyecto.
- La sección **11** es la **hoja de ruta**: indica el orden exacto en que se deben lanzar los prompts, de lo más sencillo a lo más complejo.
- La sección **12** contiene los **prompts de cada fase**. Se envían de uno en uno, y no se pasa a la siguiente hasta haber probado la anterior.
- La sección **13** recoge las **decisiones abiertas** que conviene resolver cuanto antes.

---

## 1. Visión general del juego

**Sevilla Hispalis Imperial Fútbol: Sangre, sudor y albero** (en adelante, SHIF) es un juego web de gestión futbolística inspirado en el clásico *PC Fútbol 5.0*, del que toma gran parte de su estructura, pantallas y filosofía de juego. Su rasgo diferencial es que **todos los equipos pertenecen a la provincia de Sevilla**: desde la primera división hasta la tercera andaluza, incluyendo también clubes ya extintos.

### 1.1 Pilares del proyecto

- **Identidad sevillana:** clubes, estadios, municipios, comarcas, barrios y curiosidades locales como seña de identidad.
- **Profundidad de gestión:** táctica, plantilla, mercado, economía, infraestructura y cantera, con distintos niveles de control.
- **Estética propia:** fusión de la paleta retro de Windows 98 con tramado (dithering) y el estilo de interfaz de la web 2.0.
- **Contenido editable:** los datos (equipos, jugadores, noticias, curiosidades) viven en archivos externos que el autor puede ampliar sin tocar código.

### 1.2 Competiciones

- **Liga por divisiones:** cada división tiene su propia liga, con ascensos y descensos automáticos entre temporadas.
- **Copa de división:** cada división tiene su copa. El prestigio y el premio económico crecen cuanto más alta es la división.
- **Copa de Sevilla (tipo Copa del Rey):** torneo de eliminatorias por sorteo en el que participan todos los equipos de todas las divisiones.
- **Sin límite de temporadas:** el modo Liga Manager permite dirigir a un club indefinidamente.

### 1.3 Menú principal

| Opción | Descripción |
| :--- | :--- |
| 1. Liga Manager | Elegir cualquier equipo de cualquier división y dirigirlo sin límite de temporadas. Incluye cuatro roles (ver sección 2). |
| 2. Cargar partida | Cargar una de las ranuras de guardado existentes. |
| 3. Base de datos | Archivo enciclopédico: todos los equipos por divisiones, con datos, escudo, equipaciones y jugadores. |
| 4. Partidos amistosos | Partido rápido de un jugador contra la CPU, con equipos a elección. |
| 5. Opciones | Monitor CRT, filtro de tramado, audio, volúmenes y divisa (ver sección 4). |
| 6. Salir | Cierra la pestaña del juego. |

---

## 2. Liga Manager: roles de control

Al iniciar una partida en Liga Manager, el jugador elige libremente su equipo y el rol con el que lo dirigirá. Lo que el jugador no controla se resuelve de forma automática mediante la IA del juego.

| Rol | Controla el jugador | Lo gestiona la IA |
| :--- | :--- | :--- |
| Entrenador | Tácticas y alineaciones. | Finanzas, fichajes y contratos. |
| Manager | Tácticas, fichajes y finanzas. | Renovaciones de contratos. |
| Presidente | Gestión económica y fichajes. | Alineaciones (semiautomáticas: la IA propone y el jugador puede ajustar). |
| Total | Control absoluto de todas las áreas del club. | Nada. |

> **Pendiente de definir:** qué rol gestiona el entrenamiento, el staff técnico, la cantera y el estadio. Propuesta: Entrenador controla entrenamiento y staff técnico; Presidente controla estadio y cantera; Manager controla entrenamiento y cantera; Total controla todo. Confirmar o ajustar esta propuesta en la sección 13.

---

## 3. Áreas de juego

### 3.1 Área deportiva

#### Alineación y tácticas
- Selección del once inicial y de los suplentes sobre un campo interactivo.
- Asignación de roles: capitán, lanzador de faltas, de córners y de penaltis.
- Dibujo táctico configurable sobre el campo (4-4-2, 4-3-3, etc.).
- Instrucciones colectivas: presión, mentalidad ofensiva o defensiva (con ajustes específicos contra rivales superiores), tipo de pase.
- Instrucciones individuales: marcaje al hombre o zonal, libertad de movimientos, agresividad.

#### Entrenamiento
- Planificación semanal por grupos o de forma individual, con cuatro áreas: físico, técnico, táctico y porteros.
- Contratación de personal técnico: segundo entrenador, preparador físico, psicólogo, ojeador y fisioterapeuta.
- **Se empieza sin ningún empleado.** Cada contratación desbloquea funciones o mejoras concretas para el equipo (por ejemplo, el ojeador habilita la búsqueda ampliada de jugadores y el fisioterapeuta reduce los tiempos de lesión).

#### Estadísticas y estado de la plantilla
- **Atributos numéricos fijos:** velocidad, resistencia, agresividad, calidad, regate, remate, pase, tiro, entrada y portero.
- **Variables dinámicas:** moral, estado de forma, fatiga, lesiones y sanciones.

### 3.2 Mercado y cantera

#### Fichajes y cartera
- Búsqueda de jugadores con filtros: posición, edad, media y precio.
- Negociación del traspaso con el club vendedor y, por separado, negociación de salario y duración del contrato con el jugador.
- Todo ocurre en una ventana de negociación propia.
- **Disponibilidad:** durante la liga solo se puede fichar a jugadores libres; en los mercados de invierno y verano hay mucha más oferta.

#### Juveniles y cantera
- Inversión en categorías inferiores para descubrir promesas que pueden ascender al primer equipo con salarios bajos.

### 3.3 Economía e infraestructura

#### Caja y finanzas
- Balance detallado de **ingresos** (taquillas, abonos, televisión, publicidad, ventas) y **gastos** (salarios, mantenimiento, fichajes).
- Posibilidad de pedir préstamos bancarios y de renegociar los derechos televisivos y las vallas publicitarias.

#### Estadio y remodelación
- Precio de las entradas por zonas y número de socios.
- Ampliación gradual del campo, aparcamiento, tienda oficial y enfermería (esta última acelera la recuperación de los lesionados).
- Cada equipo evoluciona su estadio de forma independiente, incluso si en la vida real varios clubes comparten campo (ver el campo `inventado` en la sección 7).

### 3.4 Simulación de partidos

Los cuatro modos comparten **un único motor de simulación**. El motor genera el resultado y los eventos; cada modo solo cambia la forma de mostrarlos. Esto evita incoherencias entre modos y simplifica el desarrollo.

| Modo | Descripción |
| :--- | :--- |
| Resultado directo | Cálculo instantáneo del marcador y de los eventos clave. |
| Solo texto y estadísticas en vivo | Narración escrita minuto a minuto, con estadísticas en vivo y posibilidad de hacer cambios tácticos. |
| Modo resumen | Simulación rápida que muestra en 3D únicamente las jugadas de peligro, los goles y las expulsiones. |
| Partido visionado 3D interactivo | Visualización completa en motor 3D con posibilidad de intervenir tácticamente en tiempo real. |

### 3.5 Enciclopedia y base de datos

- **Fichas de clubes:** nombre, escudo, equipación, estadio (ubicación, foto, aforo), municipio, barrio/distrito/pedanía, comarca, año de fundación, presidente, colores, equipador, estado (activo o histórico) y calidad en estrellas (0,5 a 5).
- **Fichas de jugadores:** nombre, año de nacimiento, atributos técnicos de juego, altura y foto.
- **Seguimiento de competiciones:** clasificaciones completas, tabla de goleadores (Pichichi), porteros menos goleados (Zamora), calendario interactivo y hemeroteca de resultados jornada a jornada.

---

## 4. Estética y sistema visual

SHIF fusiona dos lenguajes visuales que normalmente no conviven: el color y el tramado retro de **Windows 98** y la forma de los elementos de interfaz de la **web 2.0** (2004-2013). El resultado debe sentirse coherente, no como un collage.

### 4.1 Capa de color y tramado (retro)

- Paleta restringida propia de Windows 98 (colores de sistema de 16 y 256 colores).
- Los degradados se representan mediante **tramado dithering de píxel muy fino** (matriz Bayer 4x4), para que el resultado no sea tosco.
- El filtro de color y de tramado se aplica a **absolutamente todo lo que se muestra**: botones, imágenes, vídeos, ventanas, textos y fondos.
- Debe poder activarse en tres niveles (Suave, Clásico y Desactivado) y no debe degradar de forma apreciable el rendimiento.

> **Nota técnica:** aplicar un filtro a toda la pantalla sobre una interfaz HTML no es trivial. La extensión debe proponer y justificar la técnica antes de implementarla (por ejemplo, capa de postprocesado en WebGL, filtros SVG o un renderizado del juego en canvas), comparando calidad visual y rendimiento, y esperar confirmación.

### 4.2 Capa de estilo de interfaz (web 2.0)

| Rasgo | Especificación |
| :--- | :--- |
| Brillo y volumen | Botones de cristal, degradados suaves, biseles, reflejos y skeuomorfismo. |
| Bordes y composición | Esquinas muy redondeadas y fondos blancos limpios. |
| Tipografía | Sans serif humanista o redondeada, en la órbita de Frutiger o Mac OS X. |
| Color y motivos | Combinaciones optimistas de azules, verdes y blancos, con acentos vivos de coral o amarillo; burbujas, agua y destellos. |

> **Regla estricta:** no se admite el uso de emojis ni de ningún símbolo similar, ni en la interfaz ni en textos, logs o mensajes del juego.

### 4.3 Opciones del juego

| Opción | Valores | Notas |
| :--- | :--- | :--- |
| Monitor CRT | Desactivado / Activado | Efecto de curvatura, scanlines y brillo de monitor antiguo. |
| Filtro tramado Bayer 4x4 | Suave / Clásico / Desactivado | Intensidad del tramado de la sección 4.1. |
| Audio Retro Synth | Activado / Silenciado | Audio generado por síntesis (Web Audio API), sin archivos pesados. |
| Volumen SFX | Barra interactiva 0 a 100 % | Se aplica en tiempo real. |
| Volumen música | Barra interactiva 0 a 100 % | Se aplica en tiempo real. |
| Divisa oficial | Euros / Pesetas | Solo cambia la visualización. Internamente todo se guarda en euros (1 EUR = 166,386 pesetas). |

Todas las opciones se guardan de forma persistente en el navegador y se aplican al arrancar.

---

## 5. Correcciones del menú principal existente

Estado actual: el menú principal está maquetado pero sin funcionalidades. Estas son las correcciones y mejoras detalladas.

### 5.1 Fondo dinámico

- **Ahora:** carrusel de filas que se desplazan en bucle, una hacia la izquierda y la siguiente hacia la derecha, alternándose.
- **Debe ser:** movimiento en **orientación diagonal con efecto de perspectiva**. La esquina inferior izquierda se acerca a la pantalla, y el resto se aleja progresivamente hacia la esquina superior derecha.
- Movimiento continuo, suave y en bucle sin saltos visibles, manteniendo un buen rendimiento.

### 5.2 Barra superior

- Debe contener **únicamente** los controles rápidos: divisa (euro/peseta), SFX y CRT.
- Sin fondo (completamente transparente).
- Se elimina el nombre de la versión ("Edición 5.0...").

### 5.3 Pie de pantalla

- Esquina inferior derecha: el texto `"SHIF © 2026"`.
- La barra inferior se alinea con ese copyright y muestra **mensajes de prensa deportiva** (tipo teletipo), elegidos al azar en cada arranque.
- Los mensajes se guardan en un archivo externo (por ejemplo, `data/noticias.json`) que el autor puede editar y ampliar libremente.
- Hay que validar el archivo al cargarlo y, si algún mensaje es inválido, ignorarlo sin romper el juego.

### 5.4 Pantalla de carga

- El texto de copyright **no** debe aparecer durante la carga, solo cuando el menú ya esté cargado.
- Los mensajes tipo terminal que aparecen ahora se eliminan o se sustituyen por otro elemento que no sean mensajes (por ejemplo, una barra de progreso con estética Win98 y web 2.0).

### 5.5 Elementos que se mantienen

- Las mini ventanas descriptivas de cada opción del menú **se conservan tal como están**.

### 5.6 Mejora adicional: mapa 3D de la provincia

- En el fondo de la pantalla de carga previa al menú: silueta de la provincia de Sevilla en volumen (3D), girando muy lentamente.
- Color dorado, casi difuminado con el fondo, discreto.
- Se necesita el contorno de la provincia en SVG o GeoJSON. Si no existe, la extensión debe indicarlo y el autor lo aportará; no debe inventarlo.

---

## 6. Contenido editable por el autor

Todo el contenido artístico debe poder ampliarse sin tocar el código. Estructura de carpetas recomendada para datos y recursos:

```text
data/
  clubes/          (un JSON por club, o uno por división)
  jugadores/       (un JSON por club)
  divisiones.json  (divisiones y sus equipos)
  noticias.json    (mensajes de la barra de prensa)
  config.json      (parámetros generales del juego)
assets/
  escudos/         (un SVG o PNG por club, nombrado con su id)
  estadios/        (una foto por estadio)
  jugadores/       (fotos de jugadores)
  mapas/           (contorno de la provincia)
docs/
  ESPECIFICACIONES.md
  HOJA_DE_RUTA.md
```

---

## 7. Modelo de datos

### 7.1 Estructura del equipo (versión actual)

```json
{
  "club_key": "CD Cabecense",
  "nombre_oficial_completo": "Club Deportivo Cabecense",
  "municipio": "Las Cabezas De San Juan",
  "barrio_distrito_pedania": null,
  "comarca": "Bajo Guadalquivir",
  "ano_fundacion": 1942,
  "presidente": "Álvaro Raya Gómez",
  "estadio": {
    "nombre": "Estadio Municipal Carlos Marchena",
    "direccion": "Calle Pepillo Salvador, s/n, C.P. 41730, Las Cabezas de San Juan, Sevilla",
    "aforo": 3000,
    "inventado": false
  },
  "colores_equipacion": "Negro y Rojo",
  "colores_hex": {
    "camiseta_principal": "#BE0C1B",
    "camiseta_secundario": "#111111",
    "pantalon": "#111111",
    "medias": "#BE0C1B"
  },
  "equipador": "Kappa",
  "estado": "Activo",
  "estrellas": 2.5
}
```

### 7.2 Significado de los campos

| Campo | Definición |
| :--- | :--- |
| `barrio_distrito_pedania` | `null` si el club no pertenece a un barrio, distrito o pedanía concreto; en caso contrario, cadena con su nombre. |
| `estadio.inventado` | `true` si el estadio no existe realmente. Sirve para separar clubes que en la vida real comparten campo, de modo que cada uno pueda evolucionar su estadio por separado. |
| `estado` | `"Activo"` si el club existe; `"Histórico"` si ha desaparecido. |
| `estrellas` | Calidad del club, de 0,5 a 5 en saltos de 0,5. Determina su nivel y, en consecuencia, su división. |
| `colores_hex` | Colores de camiseta (principal y secundaria), pantalón y medias, en formato hexadecimal. |

### 7.3 Mejoras propuestas al esquema

- Añadir un campo `id` estable en formato slug (por ejemplo, `cd-cabecense`) y usarlo como identificador interno. `club_key` contiene hoy un nombre visible, que puede cambiar; conviene separar identificador y nombre.
- Añadir `nombre_corto` para tablas y marcadores.
- Corregir `camiseta_secundario` por `camiseta_secundaria` (concordancia).
- Eliminar el carácter `"•"` que aparece al inicio de la dirección del estadio (se ha colado en el texto).
- Añadir `estadio.id` para que los estadios compartidos puedan referenciarse sin duplicar datos y `estadio.foto` con la ruta de la imagen.
- Añadir `escudo` (ruta al archivo) y `ano_desaparicion` (`null` si el club está activo).
- Añadir `curiosidades`: lista de textos cortos sobre el club o su localidad (ver sección 9).
- Añadir `estadio.coordenadas` (latitud y longitud, opcionales) para localizar el estadio en el mapa de la provincia.
- Color de fondo de la ficha: se genera automáticamente con un degradado de los colores del club; opcionalmente se puede sobrescribir con un campo propio.

### 7.4 Estructura propuesta resultante

```json
{
  "id": "cd-cabecense",
  "club_key": "CD Cabecense",
  "nombre_oficial_completo": "Club Deportivo Cabecense",
  "nombre_corto": "Cabecense",
  "municipio": "Las Cabezas De San Juan",
  "barrio_distrito_pedania": null,
  "comarca": "Bajo Guadalquivir",
  "ano_fundacion": 1942,
  "ano_desaparicion": null,
  "presidente": "Álvaro Raya Gómez",
  "estadio": {
    "id": "est-carlos-marchena",
    "nombre": "Estadio Municipal Carlos Marchena",
    "direccion": "Calle Pepillo Salvador, s/n, 41730, Las Cabezas de San Juan",
    "aforo": 3000,
    "inventado": false,
    "coordenadas": { "lat": null, "lon": null },
    "foto": "assets/estadios/est-carlos-marchena.jpg"
  },
  "colores_equipacion": "Negro y Rojo",
  "colores_hex": {
    "camiseta_principal": "#BE0C1B",
    "camiseta_secundaria": "#111111",
    "pantalon": "#111111",
    "medias": "#BE0C1B"
  },
  "equipador": "Kappa",
  "estado": "Activo",
  "estrellas": 2.5,
  "escudo": "assets/escudos/cd-cabecense.svg",
  "curiosidades": []
}
```

### 7.5 Jugadores (propuesta)

```json
{
  "id": "cd-cabecense-001",
  "nombre": "Nombre Apellido",
  "ano_nacimiento": 1998,
  "altura_cm": 180,
  "foto": "assets/jugadores/cd-cabecense-001.jpg",
  "posicion": "DEL",
  "club_id": "cd-cabecense",
  "atributos": {
    "velocidad": 70, "resistencia": 65, "agresividad": 50, "calidad": 72,
    "regate": 68, "remate": 75, "pase": 60, "tiro": 74, "entrada": 40, "portero": 5
  },
  "contrato": { "salario_anual_eur": 30000, "fin_temporada": 2028 }
}
```

Los atributos fijos van de 0 a 99. Las variables dinámicas (moral, forma, fatiga, lesión, sanción) no se almacenan en el archivo del autor, sino en el estado de la partida guardada.

### 7.6 Divisiones

El número total de equipos aún no está cerrado, por lo que la estructura de divisiones queda en espera. El archivo `divisiones.json` debe ser flexible: cada división define su nombre, nivel, formato y lista de ids de equipos, de modo que se puedan añadir o reorganizar divisiones sin modificar código.

---

## 8. Jugabilidad y motor de partido

Se deja a criterio técnico cómo resolver el gameplay interactivo. Esta es la propuesta de diseño:

### 8.1 Arquitectura

- **Motor de simulación separado de la vista.** El motor calcula posiciones, acciones y eventos; las vistas (texto, resumen 3D, 3D completo) solo lo representan.
- **El motor debe ser determinista a partir de una semilla**, lo que facilita las pruebas y la reproducción de partidos.
- Los resultados deben depender de forma realista de atributos, tácticas, forma, moral, fatiga y ventaja de campo.

### 8.2 Vista 3D

- Estilo 3D sencillo (low poly o figuras estilizadas), con los **colores de la equipación de cada equipo bien distinguibles**.
- Cámara retransmisión elevada y lateral, con opción cenital.
- **Estadio:** las gradas llevan los colores del equipo local, y el nombre del club aparece escrito con las propias sillas.
- Si se usa Three.js u otra biblioteca equivalente, debe respetar el filtro global de la sección 4.

### 8.3 Interacción en tiempo real

- **Nivel 1 (base):** pausar y cambiar táctica, formación y sustituciones durante el partido.
- **Nivel 2 (opcional, tipo Haxball):** en los amistosos, control directo de un jugador con teclado, con física sencilla. Es la forma más rápida de ofrecer interactividad real sin construir un simulador completo.

Recomendación: implementar primero el Nivel 1 y valorar el Nivel 2 una vez el motor esté estable.

---

## 9. Base de datos: detalles y easter eggs

### 9.1 Detalles solicitados

- Al hacer clic en el escudo de un club, este realiza un **giro de 360 grados** suave.
- Cada ficha incluye una ventana o barra con una **curiosidad entre comillas** sobre el lugar del club.
- Cada club tiene un **color de fondo propio**: degradado con los colores de su equipación.

### 9.2 Ideas adicionales

- **Equipación dibujada automáticamente:** camiseta, pantalón y medias generados en SVG a partir de los colores hex. Ahorra trabajo gráfico y permite previsualizar equipaciones.
- **Mapa de localización:** la silueta de la provincia con el municipio del club resaltado.
- **Curiosidades rotativas:** varias por club, que cambian cada pocos segundos o con cada visita a la ficha.
- **Etiquetas de derbi:** en la ficha, enlaces a rivales del mismo municipio o de la misma comarca.
- **Filtros en la BBDD:** por comarca, por estado (activo o histórico), por estrellas y por equipador.
- **Club del día:** el menú principal destaca un club distinto cada vez, con su curiosidad.
- **Clubes históricos:** sello visual especial (por ejemplo, tono sepia dentro de la paleta) y año de desaparición.
- **Código secreto:** una combinación de teclas en la pantalla principal que activa un detalle o mensaje oculto.
- **Sonidos por club:** un sonido retro sintético breve al abrir cada ficha, distinto según la comarca.

---

## 10. Requisitos técnicos transversales

- **No cambiar de tecnología.** La extensión debe inspeccionar el proyecto actual y trabajar con el stack existente, salvo que justifique un cambio y el autor lo apruebe.
- **Guardado:** ranuras de guardado en el navegador (`localStorage` o `IndexedDB`), con número de versión del formato para poder migrar partidas antiguas.
- **Dinero:** importes internos en euros; la divisa elegida solo afecta a la visualización.
- **Rendimiento:** el juego debe funcionar con fluidez en un portátil de gama media; los filtros visuales deben poder desactivarse.
- **Navegadores:** versiones recientes de Chrome, Firefox y Edge.
- **Código:** modular, comentado en español y organizado por áreas (interfaz, datos, motor, guardado, audio).
- **Datos:** nunca inventar datos reales de clubes o jugadores. Para pruebas, usar datos ficticios claramente marcados.
- **Pruebas:** cada fase termina con una lista de pasos para comprobar que funciona.
- **Prohibido:** emojis o símbolos equivalentes en cualquier parte del juego.

---

## 11. Hoja de ruta: orden de los prompts

El desarrollo se divide en **25 fases pequeñas (0 a 24)**, agrupadas en 6 bloques. Cada fase tiene un único objetivo, se puede probar por sí sola y no depende de nada que no esté hecho en fases anteriores. El orden va de lo más sencillo a lo más complejo.

### 11.1 Ciclo de trabajo de cada fase

1. Enviar el prompt de la fase (junto con el prompt base de la sección 12.1 al abrir una conversación nueva).
2. Probar el resultado con los criterios de aceptación de la fase.
3. Si hay fallos, enviar una corrección concreta ("el botón X no hace Y"), no un documento nuevo.
4. Cuando la fase esté aprobada, hacer copia de seguridad o commit y pasar a la siguiente.

### 11.2 Tabla resumen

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

---

## 12. Prompts por fase

### 12.1 Prompt base (se incluye al abrir una conversación nueva)

```text
Trabajas en "Sevilla Hispalis Imperial Fútbol: Sangre, sudor y albero" (SHIF), un
juego web de gestión de fútbol inspirado en PC Fútbol 5.0, con equipos solo de la
provincia de Sevilla. La especificación completa está en docs/ESPECIFICACIONES.md.
Antes de modificar nada, lee la sección que te indique la fase y revisa el código
existente.
Reglas:
1. Trabaja solo en la fase indicada; no adelantes funciones de otras fases.
2. No cambies la estética ni funciones existentes salvo que se pida.
3. No inventes datos reales de clubes o jugadores; usa mis JSON o datos de prueba
claramente marcados como ficticios.
4. Prohibido usar emojis o símbolos similares en cualquier parte del juego.
5. Si algo es ambiguo o hay varias formas razonables de hacerlo, pregúntame antes.
6. Al terminar, resume: qué has cambiado, qué queda pendiente y cómo probarlo paso
a paso.
```

### 12.2 Bloque A - Cimientos

- **Fase 0:** Auditoría del proyecto y documentación (sin modificar código).
- **Fase 1:** Correcciones del menú principal (secciones 5.2, 5.3 y 5.4).
- **Fase 2:** Fondo dinámico diagonal con perspectiva (sección 5.1).
- **Fase 3:** Barra de noticias de prensa con archivo editable `data/noticias.json` (sección 5.3).

### 12.3 Bloque B - Identidad visual

- **Fase 4:** Sistema de diseño y librería de componentes web 2.0 + galería de prueba (sección 4.2).
- **Fase 5:** Filtros visuales globales: paleta Windows 98, Bayer 4x4 y CRT (secciones 4.1 y 4.3).
- **Fase 6:** Pantalla de Opciones funcional, persistencia y audio Web Audio API (sección 4.3).
- **Fase 7:** Pantalla de carga con mapa 3D dorado de la provincia usando contorno de `assets/mapas/` (sección 5.6).

### 12.4 Bloque C - Datos y enciclopedia

- **Fase 8:** Capa de datos, validación y migración al esquema 7.4 + `data/divisiones.json` (secciones 6 y 7).
- **Fase 9:** Pantalla Base de datos por divisiones y fichas completas (secciones 3.5 y 7).
- **Fase 10:** Extras de Base de datos: giro 360 del escudo, curiosidades, degradado por club y equipación SVG (sección 9).

### 12.5 Bloque D - Núcleo del juego

- **Fase 11:** Sistema de guardado en ranuras y pantalla Cargar partida (sección 10).
- **Fase 12:** Liga Manager: selección de club y rol, calendario y clasificación (secciones 1, 2 y 3.5).
- **Fase 13:** Plantilla y estadísticas de jugadores (secciones 3.1 y 7.5).
- **Fase 14:** Editor interactivo de alineación y tácticas (sección 3.1).
- **Fase 15:** Motor de simulación determinista, resultado directo y simulador de prueba de 1000 partidos (secciones 3.4 y 8.1).
- **Fase 16:** Modo texto y estadísticas en vivo con pausa táctica y textos editables (sección 3.4).
- **Fase 17:** Competiciones completas: ascensos, descensos, copas, Pichichi y Zamora (secciones 1.2 y 3.5).

### 12.6 Bloque E - Profundidad

- **Fase 18:** Economía, préstamos, derechos y mejoras de estadio (sección 3.3).
- **Fase 19:** Mercado de fichajes, contratos e IA de traspasos (sección 3.2).
- **Fase 20:** Entrenamiento, personal técnico desbloqueable y cantera (secciones 3.1 y 3.2).
- **Fase 21:** Partidos amistosos rápidos (sección 1.3).

### 12.7 Bloque F - 3D y cierre

- **Fase 22:** Motor 3D sencillo y modo resumen (secciones 3.4 y 8.2).
- **Fase 23:** Partido visionado 3D interactivo y valoración de Nivel 2 tipo Haxball (sección 8.3).
- **Fase 24:** Pulido, equilibrado de 10 temporadas, revisión de emojis/logs y pruebas finales.

---

## 13. Decisiones abiertas

| Tema | Pregunta | Antes de la fase |
| :--- | :--- | :--- |
| Paleta | El texto original habla de Windows 98 en la estética y de Windows 95 en la conversación inicial. Este documento usa Windows 98. ¿Es correcto? | 4 |
| Divisiones | Número de divisiones, equipos por división y criterio de asignación (por estrellas). Pendiente de cerrar. | 12 |
| Clubes históricos | ¿Compiten en las mismas ligas que los activos, o solo se pueden elegir en la Base de datos y en amistosos? | 12 |
| Roles | Qué rol controla entrenamiento, personal técnico, cantera y estadio (propuesta en la sección 2). | 12 |
| Copas | Formato de la copa de cada división y de la Copa de Sevilla; premios y calendario. | 17 |
| Nombre | Se ha escrito "Fútbol" con tilde en este documento. Si el nombre oficial va sin tilde, hay que corregirlo. | 1 |
| Gameplay 3D | Si, además de pausar y cambiar tácticas, se quiere control directo de un jugador (tipo Haxball). | 23 |
| Mapa | Fuente del contorno de la provincia de Sevilla (SVG o GeoJSON). | 7 |
| Música | Si la música será totalmente sintetizada o se admiten composiciones del autor en archivos. | 6 |
