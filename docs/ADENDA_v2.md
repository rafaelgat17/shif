# SHIF - Adenda v2: decisiones cerradas y especificación ampliada

**Proyecto:** Sevilla Hispalis Imperial Fútbol: Sangre, sudor y albero (SHIF)
**Stack:** React + Vite
**Fecha:** 20 de diciembre de 2026

> **Regla de precedencia.** Este documento complementa a `docs/ESPECIFICACIONES.md`. Si ambos se contradicen, **prevalece esta adenda**. Todo lo que aquí no se menciona sigue como estaba. Las fases 0 a 3 ya ejecutadas no se ven afectadas.

---

## 1. Resumen de cambios sobre la especificación original

| Tema | Antes | Ahora |
|---|---|---|
| Paleta | Ambigüedad Windows 95 / 98 | **Windows 98** (confirmado) |
| Stack | Sin definir | **React + Vite** |
| Esquema de club | Propuesta de ~20 campos | Esquema reducido (sección 3) |
| Campos eliminados | `nombre_corto`, `ano_fundacion`, `ano_desaparicion`, `estadio.direccion`, `estadio.coordenadas`, `colores_equipacion` | Eliminados. `club_key` hace de nombre corto |
| Clubes históricos | Duda sobre si competían | **Compiten y son elegibles**. Solo llevan una marca visual dorada |
| Divisiones | Pendiente | **12 divisiones de 20 clubes** asignadas por estrellas (sección 4) |
| Ascensos y descensos | Automáticos y genéricos | Campeón directo, play-off, play-in/play-out y descenso directo (sección 4.2) |
| Copa de cada división | Existía | **Desaparece.** Cada liga tiene logo y trofeo propios. La única copa es la **Copa Hispalis** |
| Atributos de jugador | 10 (con calidad y remate) | **8 atributos** (sección 6) |
| Personal técnico | 5 perfiles | **4 empleados** con nivel 1 a 10 (sección 9) |
| Enfermería del estadio | Mejora de estadio | Sustituida por el **fisioterapeuta** |
| Cantera | Generar promesas | **Mejora permanente tipo power-up** (sección 10) |
| Estadio | Mejoras graduales | **5 niveles**, zonas desbloqueadas en el 5, césped natural o artificial (sección 8) |
| Economía | General | Detallada, con **despido por números rojos prolongados** (sección 7) |
| Motor de partido | General | Dado ponderado por minuto, contras de formación y rendimiento en momentos clave (sección 11) |
| Gameplay interactivo | Nivel 1 y control tipo Haxball | **Haxball descartado.** El 3D es una visualización (sección 12) |
| Música | Pendiente | **Breakbeat sintetizado** con Web Audio API (sección 13) |
| Guardado | localStorage o IndexedDB | **IndexedDB obligatorio** (sección 14) |
| Mapa de la provincia | Pendiente | SVG de Wikipedia, aportado por el autor |

---

## 2. Decisiones cerradas

- **Paleta:** Windows 98.
- **Nombre del juego:** "Sevilla Hispalis Imperial Fútbol: Sangre, sudor y albero", con tilde.
- **Clubes históricos:** están en las divisiones y son elegibles. En la base de datos su nombre se muestra en **dorado** junto a una pequeña insignia de texto "HISTÓRICO" con borde biselado (sin emojis).
- **Lista de clubes:** unos 240. Es ilustrativa, no se debe almacenar ni procesar. Los datos reales los aportará el autor en los JSON.
- **Estrellas de cada club:** las pone el autor en su JSON. Son la base de la división inicial y de la calidad de los jugadores.
- **Mapa:** el SVG de la provincia ya existe y se coloca en `assets/mapas/`. Si procede de Wikipedia, comprobar su licencia y añadir la atribución en el README.
- **Música:** no hay composiciones propias. Se genera música sintetizada tipo breakbeat (sección 13). Los efectos de sonido son simples.

---

## 3. Esquema de datos v2

### 3.1 Club

```json
{
  "id": "cd-cabecense",
  "club_key": "CD Cabecense",
  "nombre_oficial_completo": "Club Deportivo Cabecense",
  "municipio": "Las Cabezas De San Juan",
  "barrio_distrito_pedania": null,
  "comarca": "Bajo Guadalquivir",
  "presidente": "Álvaro Raya Gómez",
  "estadio": {
    "id": "est-carlos-marchena",
    "nombre": "Estadio Municipal Carlos Marchena",
    "aforo": 3000,
    "inventado": false,
    "foto": "assets/estadios/est-carlos-marchena.jpg"
  },
  "colores_hex": {
    "camiseta_principal": "#BE0C1B",
    "camiseta_secundario": "#111111",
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

### 3.2 Reglas del esquema

| Campo | Regla |
|---|---|
| `id` | Slug único y estable en minúsculas, sin tildes ni espacios. Es el identificador interno. |
| `club_key` | Nombre visible corto. Se usa en tablas y marcadores. |
| `barrio_distrito_pedania` | `null` si no aplica. |
| `estadio.id` | Permite que clubes con campo compartido referencien el mismo estadio sin duplicar datos. |
| `estadio.inventado` | `true` si el estadio no existe. Cada club evoluciona su estadio por separado. |
| `estado` | `"Activo"` o `"Histórico"`. |
| `estrellas` | De 0,5 a 5, en saltos de 0,5. |
| `colores_hex` | Cuatro colores en formato `#RRGGBB`. `camiseta_secundario` es el color secundario de la camiseta. |
| `curiosidades` | Lista de textos cortos. Puede estar vacía. |

Notas de interfaz:

- La ficha del club muestra **dos cuadraditos** con `camiseta_principal` y `camiseta_secundario`, sin campo de texto de colores.
- La equipación se dibuja en SVG a partir de los cuatro colores hex.
- El fondo de la ficha es un degradado de los colores del club.

### 3.3 Jugadores

Los atributos **se generan automáticamente** a partir de las estrellas del club (sección 6). El autor solo necesita aportar nombres. Hay dos vías, combinables:

1. **Listas de nombres** (`nombres.json`, `apellidos.json`). El generador crea plantillas completas para los clubes sin archivo propio.
2. **Plantilla propia opcional** por club, para quien quiera escribir sus jugadores a mano:

```json
{
  "club_id": "cd-cabecense",
  "jugadores": [
    { "nombre": "Nombre Apellido", "posicion": "DEL", "ano_nacimiento": 1998 }
  ]
}
```

Solo `nombre` y `posicion` (`POR`, `DEF`, `MED`, `DEL`) son obligatorios. `ano_nacimiento`, `foto` y `atributos` son opcionales: lo que falte se genera.

### 3.4 Divisiones (`divisiones.json`)

Define la estructura, **no** la lista de equipos de cada división:

```json
{
  "semilla_asignacion": 2026,
  "divisiones": [
    { "nivel": 1, "nombre": "División 1", "equipos": 20, "logo": null, "trofeo": null },
    { "nivel": 2, "nombre": "División 2", "equipos": 20, "logo": null, "trofeo": null }
  ],
  "asignaciones_manuales": {}
}
```

El validador exige que la suma de `equipos` sea igual al número de clubes cargados y que cada tamaño sea par. Si no cuadra, indica cuántos clubes sobran o faltan.

---

## 4. Divisiones y competiciones

### 4.1 Estructura

- **12 divisiones de 20 clubes = 240 clubes.** La lista actual tiene 242: hay que quitar 2 o ajustar los tamaños (por ejemplo, una división de 18 y otra de 22). Tras revisar posibles clubes duplicados, el número puede bajar más. El sistema admite cualquier combinación de tamaños pares.
- **Asignación inicial:** se ordenan los clubes por `estrellas` de mayor a menor y se reparten por orden en las divisiones. Los empates se resuelven con un sorteo reproducible (la `semilla_asignacion`). `asignaciones_manuales` permite forzar un club en una división concreta.
- Cada división tiene su propio **logo** y **trofeo** (los diseña el autor).
- Liga a doble vuelta: **38 jornadas** por temporada.

### 4.2 Ascensos y descensos (20 clubes por división)

| Posición | División 1 (primera) | Divisiones 2 a 11 (intermedias) | División 12 (última) |
|---|---|---|---|
| 1º | Campeón único | Campeón. **Asciende directo** | Campeón. **Asciende directo** |
| 2º a 5º | Permanencia | **Play-off de ascenso** | **Play-off de ascenso** |
| 6º a 17º | Permanencia | Permanencia | Permanencia |
| 18º | **Play-out** (permanencia) | **Play-out** (permanencia) | Permanencia |
| 19º y 20º | **Descenso directo** | **Descenso directo** | Permanencia (no hay descenso) |

**Play-off de ascenso:** semifinales 2º-5º y 3º-4º a doble partido, y final a doble partido. Si hay empate global, pasa el mejor clasificado en liga. **El ganador asciende.** El finalista perdedor se convierte en **aspirante**.

**Play-in / play-out:** eliminatoria a doble partido entre el **aspirante** (finalista perdedor del play-off de la división inferior) y el **defensor** (18º de la división superior). Es la misma eliminatoria vista desde los dos lados: el aspirante juega el *play-in* y el defensor juega el *play-out*. Si hay empate global, gana el de la división superior. El ganador juega en la división superior la temporada siguiente.

**Equilibrio:** entre dos divisiones consecutivas suben 2 clubes directos (campeón y ganador del play-off) y bajan 2 (19º y 20º), más el intercambio del play-in/play-out. Los tamaños de las divisiones se mantienen constantes en todas las temporadas.

### 4.3 Copa Hispalis

- Formato Copa del Rey: **sorteo completamente aleatorio** entre los 240 clubes de todas las divisiones.
- Eliminatorias a partido único, con el campo del local sorteado. Si hay empate: prórroga de 30 minutos y, si persiste, penaltis (el motor usa `tiro` contra `porteria`).
- **8 rondas.** Con 240 clubes, la primera ronda la juegan 224 y 16 pasan directamente, elegidos por sorteo. Después quedan 128, 64, 32, 16, 8, 4 y 2 clubes.
- La final se juega en **campo neutral**, sin ventaja de campo.
- Se disputan entre semana, repartidas a intervalos regulares. La final se juega al terminar la liga.
- Los premios económicos crecen con cada ronda superada y se configuran en `balance.json`.
- Tiene su propio logo y trofeo (los diseña el autor).

### 4.4 Palmarés

Cada club guarda en la partida su **palmarés**: ligas ganadas por división, Copas Hispalis y ascensos. Se muestra en su ficha de la base de datos con el trofeo correspondiente.

### 4.5 Competiciones adicionales (propuesta, opcional)

- **Supercopa Hispalis:** al inicio de cada temporada, el campeón de la División 1 contra el campeón de la Copa Hispalis (si coinciden, contra el subcampeón de liga). Un partido, con premio económico.
- **Derbis:** un archivo `derbis.json` con parejas de clubes (por ejemplo, el derbi sevillano) y un multiplicador de asistencia, moral y tarjetas para esos partidos.

Se implementan al final (Fase 25) y no bloquean nada.

### 4.6 Calendario de temporada

| Semanas | Contenido |
|---|---|
| 1 a 5 | Pretemporada y mercado de verano. Supercopa (si se activa) |
| 6 a 43 | Jornadas 1 a 38 de liga |
| 24 a 27 | Mercado de invierno (se solapa con las jornadas 19 a 22) |
| 44 a 47 | Play-offs y play-in/play-out |
| 48 | Cierre de temporada: ascensos, descensos, premios, evolución de jugadores |
| 49 a 52 | Vacaciones y renovaciones |

Cada jornada de liga ocupa una semana. Las rondas de copa se disputan entre semana. Los **pagos de sueldos son mensuales**: el calendario agrupa las semanas en 12 meses y cobra al cambiar de mes.

---

## 5. Roles y permisos

El jugador elige un rol al empezar. Lo que no controla lo resuelve la IA.

| Área | Entrenador | Manager | Presidente | Total |
|---|---|---|---|---|
| Tácticas y alineaciones | Sí | Sí | Semiautomático (la IA propone y el jugador ajusta) | Sí |
| Entrenamiento | Sí | IA | IA | Sí |
| Fichajes | IA | Sí | Sí | Sí |
| Finanzas (precios, abonos, patrocinios) | IA | Sí | Sí | Sí |
| Renovaciones y contratos | IA | IA | Sí | Sí |
| Staff técnico (empleados) | IA | IA | Sí | Sí |
| Estadio (ampliar, publicidad, bares, tiendas) | IA | IA | Sí | Sí |
| Cantera | IA | IA | Sí | Sí |

Notas:

- **Pendiente de confirmar:** en el documento de decisiones, el Entrenador aparece controlando finanzas, fichajes y contratos, lo que contradice la tabla original y dejaría el rol Manager casi idéntico. Esta tabla mantiene la versión original. La matriz de permisos vive en un único archivo de configuración, por lo que cambiarla es trivial.
- Cuando el estadio lo gestiona la IA, mejora solo con el paso del tiempo y cuando el capital del club lo permite.
- El **despido por números rojos** afecta a todos los roles (sección 7.5).

---

## 6. Jugadores

### 6.1 Atributos

Ocho atributos en escala **1 a 100**, que se muestran en la ficha del jugador como **barras horizontales apiladas**, cada una de un color distinto en orden de arcoíris:

| Atributo | Color de la barra |
|---|---|
| Velocidad | `#E02020` rojo |
| Resistencia | `#F08020` naranja |
| Agresividad | `#E8D020` amarillo |
| Regate | `#40B040` verde |
| Pase | `#20B0B0` turquesa |
| Tiro | `#2060E0` azul |
| Entrada | `#5030C0` añil |
| Portería (solo porteros) | `#A030B0` violeta |

Se calcula una **media** (número X) ponderada por posición. Los porteros pesan sobre todo `porteria`.

### 6.2 Generación a partir de las estrellas

Los atributos base giran en torno a una **media objetivo** que depende de las estrellas del club:

`media_objetivo = 20 + 13 x estrellas`

| Estrellas | 0,5 | 1 | 2 | 2,5 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| Media objetivo | 27 | 33 | 46 | 53 | 59 | 72 | 85 |

- **Dispersión por jugador:** la media de cada jugador varía unos ±6 puntos alrededor del objetivo del club, de modo que cada plantilla tiene estrellas y suplentes.
- **Oscilación por atributo:** cada atributo se desvía unos ±8 puntos de la media del jugador. Valores acotados entre 1 y 100.
- **Perfil por posición** (se suma antes de la oscilación; la suma de cada perfil es cero):

| Posición | Velocidad | Resistencia | Agresividad | Regate | Pase | Tiro | Entrada |
|---|---|---|---|---|---|---|---|
| DEF | 0 | +4 | +5 | -6 | -3 | -8 | +8 |
| MED | -2 | +5 | -8 | +4 | +8 | -2 | -5 |
| DEL | +6 | -4 | -7 | +5 | -1 | +9 | -8 |

- **Porteros:** `porteria` = media + 10; el resto de atributos, media - 15 con oscilación.
- **Plantilla estándar:** 24 jugadores (3 POR, 8 DEF, 8 MED, 5 DEL), con edades entre 17 y 36 años.
- Todos los valores se leen de `balance.json` y se pueden afinar sin tocar código.

### 6.3 Variables dinámicas

Todas en escala 0 a 100, guardadas en la partida (no en los archivos del autor).

| Variable | Cómo cambia | Efecto |
|---|---|---|
| **Energía / cansancio** | Baja con los minutos jugados (unos 0,4 puntos por minuto) y se recupera cada semana (+30 base, más cuanto mayor sea la `resistencia`). | Con energía baja, los atributos rinden menos y la **probabilidad de lesión aumenta** (se triplica por debajo de 30). |
| **Estado de forma** | Sube con los entrenamientos entre jornadas y con la actividad regular. Baja si no entrena o está lesionado. | Multiplica el rendimiento de los atributos. |
| **Moral** | Depende de los resultados y la racha del equipo, de los minutos que juega y de la situación del club. | En **momentos clave** (empate o diferencia de un gol a partir del minuto 80) un jugador con moral baja empeora sus atributos hasta un 10 % y uno con moral alta mejora hasta un 5 %. |

Además: **lesiones** (leve 7 a 21 días, media 22 a 60, grave 61 a 200; el fisioterapeuta las acorta) y **sanciones** (5 amarillas = 1 partido; roja directa = 1 a 3 partidos).

### 6.4 Estadísticas de partido

Cada jugador acumula, por temporada y en su carrera: partidos, minutos, goles, asistencias, remates, remates a puerta, tarjetas amarillas y rojas, y para porteros paradas y goles encajados. Alimentan el **Pichichi** y el **Zamora** (este último exige un mínimo de partidos jugados).

### 6.5 Sueldos y valor de mercado

- **Sueldo anual** = `2000 x e^(0,126 x (media - 27))` euros. Ejemplos: media 30, 2.900 €; media 50, 36.000 €; media 70, 450.000 €; media 85, 3.000.000 €.
- **Valor de mercado** = sueldo anual x 5 x factor de edad (hasta 21 años 1,5; de 22 a 27 años 1,0; de 28 a 31 años 0,7; desde 32 años 0,3).

Son valores de partida, calibrables en `balance.json`.

### 6.6 Evolución, retiro y relevo (sin añadir jugadores infinitos)

Con temporadas ilimitadas, sin esto las plantillas se vaciarían por jubilaciones. La solución no aumenta el número de jugadores:

- **Al cerrar cada temporada** cada jugador evoluciona: hasta 21 años mejora (+2 a +5 de media), de 22 a 28 oscila (±1), de 29 a 31 baja (-1) y desde los 32 baja (-2 a -4).
- **Retiro:** desde los 34 años con probabilidad creciente, y obligatorio a los 38.
- **Relevo automático e invisible:** cada jugador retirado se sustituye en su club por **un jugador joven generado** (17 a 19 años) con la media objetivo del club menos unos 8 puntos, más el bono de la cantera. El número de jugadores por club se mantiene constante.
- El autor solo aporta las listas de nombres y apellidos.

---

## 7. Economía

### 7.1 Presupuesto y caja

- Cada club empieza con un **presupuesto anual** y una **caja** (dinero líquido en el banco) proporcionales a sus estrellas. Se calcula a partir de su masa salarial para que los clubes medios estén aproximadamente en equilibrio.
- Reparto objetivo inicial de ingresos: televisión 30 %, taquilla 25 %, patrocinio 20 %, abonos 15 %, merchandising y bares 10 %.

### 7.2 Ingresos

| Fuente | Cómo se calcula |
|---|---|
| **Taquilla** | Asistencia x precio de la entrada. La asistencia depende del aforo, el precio fijado, el rendimiento del equipo y el rival (derbi). Si subes el precio, va menos gente. |
| **Abonos / socios** | Número de socios según estrellas y resultados, x precio del abono. |
| **Merchandising, cafeterías y bares** | Crecen con el nivel del club y con las instalaciones construidas. |
| **Derechos televisivos** | Se asignan **al inicio de cada temporada**, según el nivel de la división y la posición del club en la temporada anterior. |
| **Patrocinadores** | Contratos asignados al inicio de la temporada según el rendimiento del año anterior. Con rol Presidente o Total, el jugador elige entre varias ofertas. |
| **Premios** | Por título de liga, ascensos y rondas de Copa Hispalis. |
| **Venta de jugadores** | Según el valor de mercado. |

Los ingresos suben o bajan de forma progresiva con el nivel que adquiere el club.

### 7.3 Gastos

- **Sueldos de la plantilla**, proporcionales a la calidad del jugador, **pagados a fin de mes**. Fichar a un jugador libre también aumenta esa nómina.
- **Sueldos de los empleados** (suben al mejorarlos de nivel).
- **Fichajes** (traspasos).
- Mantenimiento del estadio y obras. Cantera.

### 7.4 Préstamos (opcional)

Un préstamo a la vez, de hasta el 50 % del presupuesto, con interés anual y devolución en varias temporadas. No se puede usar para pagar obras de estadio. Se puede eliminar sin consecuencias para el resto del sistema.

### 7.5 Números rojos y despido

1. Si la caja cae por debajo de cero, el club recibe un **aviso**.
2. Si el saldo sigue negativo durante **10 jornadas seguidas** (valor configurable), el jugador es **despedido**, sea cual sea su rol. Hay avisos intermedios a las 3 y a las 7 jornadas.
3. Tras el despido, el jugador puede cargar una partida o elegir otro club.
4. **Cómo recuperarse:** vender jugadores transferibles, rescindir o bajar fichas altas, no incorporar a nadie (ni siquiera libres), subir el precio de las entradas o los abonos.

---

## 8. Estadio

- **Aforo total** y **5 niveles de transformación**. Todos los clubes parten de un estadio adaptado a su nivel: por ejemplo, el Sevilla FC parte del Ramón Sánchez-Pizjuán actual.
- **Nivel inicial** según estrellas: 0,5 a 1,5 estrellas, nivel 1; 2 a 2,5, nivel 2; 3 a 3,5, nivel 3; 4 a 5, nivel 4. Nadie empieza en el nivel 5.
- **Capacidad:** cada nivel multiplica el aforo base por 1,25.
- **Coste** de subir de nivel, como múltiplo de los ingresos anuales del club: nivel 1 a 2, x0,8; 2 a 3, x1,2; 3 a 4, x1,8; 4 a 5, x2,5. Solo se puede iniciar **una mejora por temporada** y se completa al inicio de la siguiente. No se pueden hacer de golpe aunque el club tenga mucho dinero.
- **Foto:** cambia al subir de nivel. Para no obligar al autor a fotografiar 240 estadios en 5 niveles, `estadio.foto` es la imagen del nivel inicial y los niveles superiores usan **imágenes genéricas por nivel** (`assets/estadios/niveles/`) o un dibujo en SVG con los colores del club.
- **Zonas** (nivel 5): General (45 % del aforo), Preferencia (25 %), Tribuna (20 %), Palcos (7 %) y VIP (3 %), cada una con su precio. Antes del nivel 5 hay un único precio de entrada.
- **Instalaciones** (rol Presidente o Total): bares y cafeterías, tienda de ropa, aparcamiento y vallas publicitarias (los huecos publicitarios aumentan con el nivel del estadio). Cada una tiene un coste y genera ingresos.
- **Césped:** artificial (barato de mantener) o natural (mantenimiento doble). El césped natural hace el juego **más rápido**: aumenta un 6 % el ritmo de ocasiones de ambos equipos y un 3 % la precisión de pase. Cambiarlo cuesta dinero.

---

## 9. Empleados

Se empieza **sin ningún empleado**. Se contratan en el nivel 1 y se mejoran hasta el **nivel 10** (estrellas). Cada nivel cuesta dinero y sube su sueldo. Solo con rol Presidente o Total.

| Empleado | Efecto por nivel (máximo en el nivel 10) |
|---|---|
| **Segundo entrenador** | Multiplicador de mejora en tácticas y forma física general: +2 % por nivel (hasta +20 %). |
| **Fisioterapeuta** | Reducción de días de baja por lesión: -5 % por nivel (hasta -50 %). |
| **Ojeador** | Cantidad y precisión de los datos visibles de jugadores rivales. En el nivel 10 se ven todos los atributos con error cero y la formación probable del rival. |
| **Secretario técnico** | Descuento en las negociaciones de fichajes y fichas: -1,5 % por nivel (hasta -15 %). |

Sueldo de un empleado: 5.000 € anuales en el nivel 1, multiplicado por 1,5 en cada nivel siguiente. Coste de mejora: 1,5 veces el nuevo sueldo anual. Las cifras se calibran en `balance.json`.

---

## 10. Cantera

Es una **mejora permanente** que se compra poco a poco, no una fábrica de jugadores.

- 10 niveles, que se compran con dinero (coste creciente por nivel). Con rol Presidente o Total la gestiona el jugador; con otros roles la IA invierte una pequeña parte del presupuesto cuando hay caja.
- **Efecto acumulativo:** cada nivel añade +0,3 puntos al crecimiento anual de los jugadores de hasta 21 años y +1 a la media de los **relevos generados** (sección 6.6).
- **Enfoque:** al comprar un nivel, el jugador elige un área (técnica, física, ataque o defensa) y los relevos generados reciben un bono extra en esos atributos. Se puede cambiar una vez por temporada.
- No añade jugadores: el tamaño de las plantillas no crece nunca.

---

## 11. Motor de simulación

Un único motor para los cuatro modos de visionado. Debe ser **determinista a partir de una semilla** y no depender de la interfaz.

### 11.1 Fuerza por líneas

Antes del partido se calculan tres valores por equipo: **defensa, medio y ataque**. Se obtienen de los atributos de los jugadores en el campo, ajustados por energía, forma, moral, mentalidad táctica, ventaja de campo (+3 % al local) y césped.

### 11.2 Contras de formación

Cada formación (4-4-2, 4-3-3, 4-5-1, 3-5-2, 5-3-2, 4-2-3-1) pertenece a un estilo. Los estilos se contrarrestan con un bono o malus oculto de +3 % y -3 % a las tres líneas:

- **Ofensiva** (4-3-3) gana a **Control de medio** (4-5-1, 3-5-2).
- **Control de medio** gana a **Defensiva** (5-3-2).
- **Defensiva** gana a **Ofensiva**.
- **Equilibrada** (4-4-2, 4-2-3-1): neutra.

El jugador elige su formación **sin conocer la del rival**. El ojeador (sección 9) puede revelar la formación probable antes del partido.

### 11.3 Dado ponderado por minuto

En cada minuto simulado, el motor tira un dado ponderado por la **diferencia entre líneas** para decidir si ocurre: **ocasión de gol, falta, tarjeta o lesión**. Valores de partida, afinables en `balance.json`:

| Suceso | Probabilidad base | Se ajusta con |
|---|---|---|
| Ocasión de gol (por equipo y minuto) | 0,14 | Ataque propio frente a defensa rival, ritmo del césped |
| Gol (dada una ocasión) | 0,11 | `tiro` del tirador frente a `porteria` del portero |
| Falta (por partido y minuto) | 0,28 | Agresividad de los jugadores y mentalidad |
| Tarjeta amarilla (dada una falta) | 0,15 | Agresividad. La roja directa es mucho más rara |
| Lesión (por partido y minuto) | 0,004 | Energía del jugador (se triplica por debajo de 30) |

Se añaden los efectos de moral en momentos clave (sección 6.3). Los partidos de los demás clubes usan el mismo motor sin narración.

### 11.4 Objetivos de calibración

Una herramienta de prueba debe simular 1.000 partidos y comprobar que: la media de goles por partido está entre 2,4 y 2,9; el local gana alrededor del 45 %, empata el 25 % y pierde el 30 %; y un equipo de 5 estrellas gana a uno de 1 estrella más del 70 % de las veces, sin ganar siempre.

---

## 12. Gameplay y 3D (decisión final)

**El motor decide todo; el 3D solo lo representa.** Todas las mecánicas descritas (atributos, moral, energía, tácticas, contras) funcionan en el motor de simulación, no en el 3D. Por eso el 3D puede ser básico sin comprometer nada.

- **Tecnología:** `three` con `@react-three/fiber` y `@react-three/drei`, que encajan con React + Vite.
- **Estilo:** *low poly* con jugadores estilizados y colores de equipación bien distinguibles. Se renderiza a **baja resolución interna** (por ejemplo, 480 x 270) y se escala con `image-rendering: pixelated`. Es barato y encaja con la estética Windows 98.
- **Estadio:** gradas con los colores del club local y el nombre del club formado con las sillas.
- **Director de escena:** una capa que traduce cada evento del motor (ocasión, gol, falta, tarjeta) en una breve coreografía de 6 a 10 segundos. Los jugadores se colocan según la formación y se desplazan siguiendo el balón. **No hay física realista ni control directo de un jugador.**
- **Interactividad:** pausar en cualquier momento para cambiar táctica, formación y sustituciones, con efecto inmediato en el motor.
- **Modo resumen:** el mismo director, pero solo reproduce las jugadas de peligro, los goles y las expulsiones.
- **Descartado:** el control directo tipo Haxball. Es incompatible con un motor basado en atributos y probabilidades.
- **Compatibilidad con el filtro global:** el filtro de la Fase 5 debe afectar también al `<canvas>` del 3D.

---

## 13. Audio

Todo se genera con la **Web Audio API**, sin archivos de audio pesados.

- **Música:** breakbeat sintetizado con secuenciador de pasos. Propuesta: entre 130 y 140 BPM, bombo sincopado, caja en los tiempos 2 y 4 con notas fantasma, hi-hats con *swing*, bajo con onda cuadrada y sierra, y acordes cortos tipo *chiptune*. Como guiño local, la progresión armónica puede usar la **cadencia andaluza** (La menor, Sol, Fa, Mi).
- **Temas:** al menos tres variantes: menú, gestión y partido (esta última más tensa).
- **Efectos:** simples y sintetizados: clic y *hover* de botón, silbato, ambiente de público (ruido filtrado), gol, error y sonido de caja registradora para el dinero.
- **Restricción del navegador:** el audio solo puede empezar tras la primera interacción del usuario. Debe estar contemplado.
- Volúmenes de música y SFX independientes y persistentes. Opción de silenciar.

---

## 14. Persistencia y rendimiento

- **Guardado en IndexedDB**, no en localStorage. Una partida contiene unos 240 clubes y unos 5.800 jugadores con su historial, lo que supera el límite de localStorage (unos 5 MB) en cuanto se guardan varias ranuras.
- Versión de formato en cada ranura, para poder migrar partidas antiguas.
- Los partidos de los clubes controlados por la IA se simulan por una **vía rápida** (sin narración ni eventos de visionado). En una jornada hay unos 120 partidos y debe resolverse en menos de un segundo.
- Dinero guardado siempre en euros. La divisa solo afecta a la visualización.

---

## 15. Archivo de balance

Todas las constantes del juego se concentran en un único archivo (`balance.json`), no en el código:

- Estrellas a media objetivo, perfiles por posición, dispersión y oscilación.
- Sueldos, valor de mercado y salarios de empleados.
- Reparto de ingresos, precios de referencia, derechos de televisión, premios.
- Probabilidades por minuto del motor y bonos de formación.
- Costes y capacidades del estadio, niveles de la cantera.
- Jornadas de números rojos hasta el despido.
- Matriz de permisos por rol.

El autor puede ajustar el equilibrio del juego sin tocar código.

---

## 16. Puntos a confirmar

| # | Tema | Valor por defecto aplicado |
|---|---|---|
| 1 | El Entrenador, ¿controla finanzas, fichajes y contratos? | No, los gestiona la IA (sección 5) |
| 2 | Play-in y play-out | Misma eliminatoria vista desde los dos lados; el defensor es el 18º (sección 4.2) |
| 3 | Copa por división | Eliminada; cada liga solo tiene logo y trofeo |
| 4 | Zonas del estadio | Se desbloquean en el nivel 5; antes, precio único |
| 5 | Retiro y relevo de jugadores | Automáticos e invisibles (sección 6.6) |
| 6 | 242 clubes | Quitar 2 o ajustar tamaños de las divisiones |
| 7 | Fotos de estadio por nivel | Foto propia solo en el nivel inicial; niveles superiores genéricos |

**Posibles clubes duplicados en la lista** (por si son el mismo): UD Pilas / Pilas Atlético, Camas CF / Atlético Camas, Valencina FC / JD Valencina, Cañada Rosal CF / UD Cañada Rosal, CD Tabladilla / UD Tabladilla.

---

## 17. Hoja de ruta v2

Orden de ejecución. Las fases 0 a 3 ya están hechas. Los prompts de cada fase están en el documento de prompts.

| Orden | Fase | Contenido |
|---|---|---|
| 1 | 3.5 | Sincronizar la documentación (sin tocar código) |
| 2 | 4 | Sistema de diseño y componentes (React) |
| 3 | 5 | Filtros globales: paleta, tramado y CRT |
| 4 | 6 | Opciones funcionales y audio breakbeat |
| 5 | 7 | Pantalla de carga con mapa dorado |
| 6 | 8A | Datos de clubes y divisiones |
| 7 | 8B | Generador de jugadores |
| 8 | 9 | Base de datos: divisiones y fichas |
| 9 | 10 | Extras de la base de datos |
| 10 | 11 | Guardado y Cargar partida |
| 11 | 12 | Liga Manager: inicio, roles y calendario |
| 12 | 13 | Plantilla y estadísticas |
| 13 | 14 | Alineación y tácticas |
| 14 | 15 | Motor de simulación |
| 15 | 16 | Modo texto en vivo |
| 16 | 17A | Ascensos, descensos y play-offs |
| 17 | 17B | Copa Hispalis, premios y palmarés |
| 18 | 17C | Cierre de temporada: evolución, retiros y relevo |
| 19 | 18A | Economía y despido |
| 20 | 18B | Estadio |
| 21 | 19 | Fichajes, contratos y mercado |
| 22 | 20A | Empleados y entrenamiento |
| 23 | 20B | Cantera |
| 24 | 21 | Partidos amistosos |
| 25 | 22 | Escena 3D base |
| 26 | 23A | Director de escena y modo resumen |
| 27 | 23B | Partido 3D interactivo |
| 28 | 24 | Pulido, equilibrado y pruebas finales |
| 29 | 25 | Extras opcionales: Supercopa y derbis |
