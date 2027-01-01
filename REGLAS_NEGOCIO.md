# Reglas del juego de palabras

Referencia para el cliente y el servicio del juego de palabras. Las referencias C indican correcciones de la revisión conjunta. Se conservan los identificadores originales, incluida la numeración de las 29 reglas SAL vigentes. SAL-018 quedó retirada.

[Salas](#salas) · [Partida](#partida) · [Entregas](#entregas) · [Diccionario](#diccionario) · [Resultados](#resultados) · [Desempate](#desempate) · [Historial](#historial-y-estadísticas) · [Pendientes](#pendientes)

## Salas

La [plataforma](https://github.com/daguilastro/server_juegos/blob/server_local/REGLAS_NEGOCIO.md) autentica la cuenta. El servicio del juego de palabras crea, lista y administra sus salas, comprueba los permisos y coordina las partidas. Estas reglas se aplican a este juego.

- **S01.** Cada sala comparte una configuración y un estado de partida. Cada participante o pantalla recibe únicamente la información permitida para su vista.
- **S02.** Solo el anfitrión configura la partida durante la espera. La configuración queda fija desde el inicio hasta el final. Al regresar a la espera se mantienen los valores y las asignaciones de los jugadores que permanecen, hasta que el anfitrión los cambie (C08, C44).
- **S03.** El servicio coordina sus propias salas. Los despliegues local y online funcionan de forma independiente, con cuentas e historiales separados.
- **S04.** El juego define sus parámetros, fases, acciones válidas, revelación de resultados, puntuación y efectos sobre el historial. Un cambio de anfitrión durante la partida no modifica los ajustes.

### Identidad, acceso y plazas

| ID | Regla |
| --- | --- |
| SAL-026 | Los jugadores se identifican por el nombre de usuario de su cuenta. |
| SAL-027 | Crear una sala o entrar como jugador requiere iniciar sesión. |
| SAL-028 | Una cuenta solo puede pertenecer a una sala del juego de palabras a la vez. Puede estar simultáneamente en salas de juegos diferentes. |
| SAL-001 | El cliente del juego permite consultar las salas disponibles y elegir una para entrar. |
| SAL-002 | Todas las salas son públicas. |
| SAL-013 | Solo se admiten nuevos jugadores durante la espera. Recuperar una plaza reservada es una reconexión. |
| SAL-014 | Las salas con partida activa siguen visibles como «En curso» y no admiten nuevos jugadores. |
| SAL-024 | Se necesitan al menos dos jugadores para comenzar y se admiten hasta 16 por sala. |
| SAL-025 | Las salas completas permanecen visibles como «Llena» y no admiten nuevos jugadores. |

### Anfitrión, moderación y cierre

| ID | Regla |
| --- | --- |
| SAL-006 | El creador es el anfitrión inicial. |
| SAL-007 | El anfitrión puede transferir el rol a otro jugador. Al hacerlo pierde los permisos exclusivos. |
| SAL-008 | Si el anfitrión abandona la sala, lo sustituye el jugador con mayor antigüedad en ella. |
| SAL-003 | El anfitrión puede expulsar jugadores. |
| SAL-004 | La expulsión bloquea el regreso durante toda la existencia de esa sala. |
| SAL-005 | El bloqueo solo afecta a esa sala. |
| SAL-029 | Se puede expulsar durante la partida, incluso a alguien desconectado con plaza reservada. La expulsión cancela su reserva inmediatamente. |
| SAL-012 | Solo el anfitrión inicia la partida. Para las rondas siguientes rigen PAR-012 y las [reglas de desempate](#desempate). |
| SAL-011 | El anfitrión puede detener la partida y devolver a todos a la espera. |
| SAL-010 | El anfitrión puede eliminar la sala antes de iniciar la partida. |
| SAL-009 | Una sala vacía se elimina automáticamente. |

Eliminar una sala y conservar el resultado de una partida son operaciones distintas. La [política de historial](#historial-y-estadísticas) determina qué se descarta, qué se guarda y qué cuenta para las estadísticas.

### Desconexión y regreso

| ID | Regla |
| --- | --- |
| SAL-021 | Durante la espera, desconectarse equivale a abandonar la sala inmediatamente. |
| SAL-020 | Durante la partida se puede recuperar la plaza hasta que aquella termine, salvo expulsión o eliminación de la sala. |
| SAL-022 | Si se desconecta el anfitrión durante la partida, el rol pasa inmediatamente al jugador conectado con mayor antigüedad en la sala. El anterior conserva su plaza, pero no recupera automáticamente el rol al volver. |
| SAL-023 | Si todos los jugadores se desconectan durante la partida, se elimina la sala de inmediato y se cancelan las reservas. Una pantalla compartida no mantiene abierta la sala. |

La reserva de plaza, la elegibilidad para un desempate y la autoridad para revisar una entrega son decisiones distintas. SAL-022 sigue vigente durante el [desempate](#desempate) (C30).

### Acceso a la pantalla compartida y modalidad en papel

| ID | Regla |
| --- | --- |
| SAL-015 | No existe el rol de espectador. |
| SAL-016 | Cada sala permite generar un enlace para abrir la pantalla compartida en un navegador. |
| SAL-017 | La pantalla es de solo lectura, no ocupa plaza ni participa en la clasificación. |
| SAL-019 | Todos los jugadores tienen acceso al enlace durante la espera. |
| SAL-030 | Solo puede jugar en papel quien reciba esa asignación del anfitrión durante la espera. |

## Partida

**J01.** Cada ronda tiene un tablero común de 5 × 5, visible en los dispositivos y en la pantalla compartida.

**J05.** Solo el anfitrión configura la partida en la sala de espera. Al volver a ella se conservan los ajustes y las asignaciones de quienes permanecen. Rigen S02 y SAL-030 (C07–C09, C44–C45).

| Parámetro | Valores permitidos | Sala nueva |
| --- | --- | --- |
| Tiempo de búsqueda | 30 a 180 segundos, inclusive | 60 segundos |
| Meta de victoria | 15 a 200 puntos, inclusive | 100 puntos |
| Dificultad | Fácil, normal, difícil | Normal |
| Modalidad individual | Digital o papel, asignado por el anfitrión | Digital para todos |

### Rondas y búsqueda

| ID | Regla |
| --- | --- |
| PAR-001 | Una partida consta de una o más rondas. |
| PAR-005 | El límite de tiempo de la tabla se aplica solo a la búsqueda. |
| PAR-006 | La duración se fija en la espera y se mantiene durante toda la partida. |
| PAR-007 | No se puede pausar una ronda. |
| PAR-013 | Cada jugador mantiene su modalidad durante toda la partida. |
| PAR-012 | Tras mostrar los resultados, el anfitrión inicia manualmente la siguiente ronda ordinaria. El desempate tiene su propio responsable de inicio. |
| PAR-016 | Si por abandono o expulsión solo queda un jugador en toda la partida, termina sin ganador. Las desconexiones con reserva de plaza no reducen ese recuento (C06, C15). |
| J02 | Se puede escribir con teclado o trazar palabras con el ratón o el dedo. |
| EXP-019 | En computador se admiten teclado y ratón; en móvil, pantalla táctil y teclado. |
| EXP-020 | En computador se puede jugar solo con teclado y navegar con Tab. La interacción principal combina teclado y ratón. |

**Longitud mínima (C11).** No se pueden registrar secuencias de menos de cuatro letras. Es una restricción de registro, independiente de la validez lingüística.

**J04.** La recepción de palabras no revela aciertos ni errores durante la búsqueda o las entregas. Esto también se aplica a los mensajes que recibe el cliente. El indicador de lectura dudosa de una letra solo informa sobre la transcripción.

## Entregas

**J03.** Quien juega en papel registra su lista después de terminar la búsqueda. El fin de la búsqueda, el cierre de entregas y la publicación de resultados son momentos distintos.

| ID | Regla |
| --- | --- |
| PAR-009 | Al agotarse el tiempo se bloquean automáticamente las listas digitales. |
| PAR-008 | Se espera sin límite de tiempo a que terminen las entregas en papel y se resuelvan las revisiones pendientes, con las excepciones siguientes. |
| PAR-010 | Si un jugador en papel está desconectado al terminar la búsqueda o se desconecta mientras transcribe, deja de ser necesario esperar su confirmación. Se sigue esperando a los demás. Una solicitud ya enviada sigue pendiente de revisión (C03). |
| PAR-014 | Si regresa mientras la transcripción sigue abierta, puede retomarla y se vuelve a esperar su entrega. No se reabren rondas cerradas. |
| PAR-015 | Abandonar o ser expulsado libera la espera y elimina las palabras de esa persona de la ronda en curso. No puntúan ni bloquean palabras ajenas. Se respetan los resultados de rondas anteriores (C05). |
| PAR-011 | Los resultados solo se revelan cuando se han cerrado las entregas. |

Si la ronda se cierra antes de que alguien desconectado vuelva a terminar su transcripción, las palabras ya registradas cuentan para puntos y coincidencias aunque no haya confirmado la entrega (C04). Una desconexión temporal y un abandono tienen efectos distintos.

### Fotografía y transcripción manual

| ID | Regla |
| --- | --- |
| EXP-001 | Cada jugador usa su propio dispositivo para fotografiar la hoja. El reconocimiento de escritura es la vía principal. |
| EXP-002 | Se ofrece una plantilla imprimible que facilite la lectura. |
| EXP-003 | La plantilla es opcional. Se admiten hojas comunes. |
| EXP-007 | El jugador revisa la lista reconocida con las letras dudosas resaltadas, sin la fotografía original en esa vista. |
| EXP-021 | Las letras dudosas se distinguen mediante color y subrayado. |
| EXP-004 | El jugador puede corregir directamente una letra dudosa. Corregir las demás requiere autorización del anfitrión. |
| EXP-005 | Añadir una palabra omitida por el reconocimiento requiere autorización del anfitrión. |
| EXP-006 | Las palabras sobrantes detectadas se conservan. Cada jugador responde por su revisión. Una lectura accidental que produzca una palabra válida puede bloquear la de otro jugador (C01). |
| EXP-008 | Antes de confirmar se puede repetir la fotografía si la imagen sale borrosa o falla el reconocimiento. |
| EXP-009 | La transcripción manual es un respaldo tras intentar la captura, salvo que la cámara no esté disponible. |
| EXP-010 | Si no hay cámara o el dispositivo impide acceder a ella, se habilita directamente la transcripción manual. |
| EXP-011 | Si se reconoció alguna palabra, debe usarse la lista reconocida. No se permite cambiar a transcripción manual para completar omisiones. |
| EXP-015 | Si no se reconoce ninguna palabra, se abre automáticamente la transcripción manual sin exigir otra fotografía. |
| EXP-016 | En modo manual, Enter añade la palabra y permite escribir inmediatamente la siguiente. |
| EXP-017 | La lista manual se puede editar y corregir libremente, incluidas eliminaciones, hasta confirmarla. |

### Revisión de cambios

| ID | Regla |
| --- | --- |
| EXP-012 | El anfitrión puede consultar la fotografía original para comprobar las correcciones y adiciones solicitadas. |
| EXP-013 | El jugador envía todos los cambios en una solicitud. El responsable acepta o rechaza cada cambio por separado. |
| EXP-014 | El veredicto es definitivo. Se aplican los cambios aprobados y la entrega queda confirmada automáticamente, sin otra acción del jugador. |
| EXP-018 | El anfitrión puede revisar y aprobar sus propias correcciones. |
| EXP-026 | Si juega en papel, el anfitrión debe completar su entrega antes de acceder a fotografías o solicitudes ajenas. |

- **Cambio de anfitrión (C02).** El sucesor hereda las solicitudes y fotografías pendientes y debe cumplir EXP-026. Durante el desempate se aplica la excepción de asignación de revisión de C29–C32.
- **Desconexión del solicitante (C03).** Una solicitud enviada continúa en revisión y su resolución cuenta normalmente. El cierre espera el veredicto aunque el solicitante esté desconectado, salvo C32.
- **Fotografías (C33).** Se eliminan del servidor al finalizar cada ronda. Nunca forman parte del historial.

## Diccionario

**J06.** El Diccionario de la lengua española (DLE) de la RAE y la ASALE es la referencia. Las excepciones específicas siguientes prevalecen sobre el criterio general de inclusión. El grupo no concede excepciones durante la partida.

### Formas admitidas y excepciones

| ID | Regla |
| --- | --- |
| LEX-001 | Se admiten las palabras con entrada propia en el DLE, incluidas las regionales, arcaicas y en desuso, con las excepciones indicadas. |
| LEX-002 | Se admiten plurales, femeninos, conjugaciones y combinaciones gramaticalmente válidas con enclíticos aunque no tengan entrada propia, por ejemplo, «dámelo». |
| LEX-003 | Se admiten diminutivos, aumentativos y superlativos correctos sin exigir entrada propia. |
| LEX-004 | Se admiten adverbios en «-mente» correctamente formados sin exigir entrada propia. |
| LEX-005 | Se admiten formaciones correctas con prefijos productivos aunque no tengan entrada propia. |
| LEX-006 | Se excluyen los nombres propios. Una forma homónima puede valer como palabra común, por ejemplo, «rosa» como flor. |
| LEX-007 | Se excluyen las siglas que se escriben en mayúsculas, aunque figuren en el DLE. |
| LEX-008 | Se admiten siglas y acrónimos lexicalizados de uso común, como «ovni», «láser» y «radar». |
| LEX-009 | Se admiten extranjerismos recogidos en el DLE aunque conserven la grafía original y figuren en cursiva. |
| LEX-010 | Se excluyen las abreviaturas aunque figuren en el DLE. |
| LEX-011 | Solo se admiten palabras escritas en una unidad, sin espacios ni guiones. |
| LEX-012 | Se admiten las interjecciones del DLE que cumplan la longitud mínima. |
| LEX-013 | Se excluyen prefijos, sufijos y otros elementos sin uso como palabra independiente, aunque tengan entrada propia. |
| LEX-014 | Se admiten formas arcaicas gramaticalmente válidas con enclíticos, como «díjome». |
| LEX-015 | Se admiten otras formaciones correctas con sufijos productivos aunque carezcan de entrada propia. |
| LEX-016 | Se excluyen derivados de nombres propios, incluidos los gentilicios, aunque tengan entrada propia. Ejemplos: «madrileño» y «quijotesco». |
| LEX-017 | Se exceptúan de LEX-016 palabras de origen histórico en nombres propios ya lexicalizadas como palabras comunes independientes, como «sándwich» y «boicot». |
| LEX-018 | Se admiten verbos derivados de marcas para acciones de uso común, como «googlear», aunque no tengan entrada propia. |
| LEX-019 | Se admiten los derivados correctos de los verbos de LEX-018, como «googleable». |
| LEX-020 | Se admiten palabras compuestas únicamente si la base tiene entrada propia en el DLE. |
| LEX-021 | Se admiten las flexiones correctas de las bases compuestas admitidas. |
| LEX-022 | Se admiten conjugaciones regionales válidas, incluido el voseo y sus combinaciones con enclíticos. |
| LEX-027 | Se excluyen las formas que el DLE califique expresamente como incorrectas. |
| LEX-028 | Las marcas de uso vulgar u ofensivo no excluyen por sí solas una palabra. |

### Comparación, variantes y definiciones

| ID | Regla |
| --- | --- |
| LEX-023 | J07: al comparar se ignoran las tildes de las vocales y la diéresis de «ü». La «ñ» sigue siendo distinta de la «n». |
| LEX-024 | J08: basta una variante admitida. Cada secuencia normalizada se contabiliza una sola vez por jugador y ronda. |
| LEX-025 | J09: los resultados muestran todas las variantes admitidas con su ortografía correcta. |
| LEX-026 | La falta de definición no invalida la palabra. Se muestran las definiciones disponibles. |

Ejemplo: `TERMINO` puede corresponder a «término», «termino» y «terminó». Si dos jugadores registran variantes distintas, comparten una misma secuencia y ninguno puntúa por ella. `PINGUINO` permite recuperar «pingüino».

### Reportes y autoridad lingüística

| ID | Regla |
| --- | --- |
| PUN-008 | Cualquier jugador puede reportar la aceptación o el rechazo de una palabra propia o ajena. |
| LEX-029 | El administrador del diccionario evalúa los reportes y puede eliminar palabras inválidas. La sala no vota sobre su validez. |
| LEX-030 | El administrador puede incorporar palabras rechazadas si comprueba su validez. |
| LEX-031 | Puede retirar una variante o la base con sus formas dependientes. Se conservan las variantes válidas procedentes de otras bases. |
| LEX-032 | Eliminar una base incluye sus flexiones y derivados: diminutivos, aumentativos, superlativos, prefijaciones, sufijaciones y combinaciones con enclíticos. |
| PUN-009 | Un reporte no suspende la publicación ni modifica los resultados. |
| PUN-010 | Prevalece el veredicto del motor con la versión del diccionario de la partida. No se recalculan resultados anteriores. |

### Procesamiento delegado y versiones

| ID | Regla |
| --- | --- |
| LEX-033 | El servidor del entorno local u online conserva en disco el diccionario léxico (validación) y el semántico (definiciones). No necesita mantenerlos completos en RAM. |
| LEX-034 | El diccionario léxico se distribuye por separado de la aplicación. Cada cliente lo descarga del servidor si falta la versión requerida en su caché persistente. Actualizarlo no exige reinstalar la aplicación. |
| LEX-035 | La aplicación, el motor léxico y el diccionario léxico tienen versiones independientes. Cada partida conserva la misma versión del diccionario hasta su cierre, incluso si se publica otra. |
| LEX-036 | El servidor selecciona un único dispositivo procesador por partida. Una prueba breve del motor (microbenchmark) ordena los clientes conectados por rendimiento, sin umbral mínimo. Se elige al más capaz con motor compatible y la versión del diccionario de la partida. Ser anfitrión no otorga prioridad. |
| LEX-037 | Solo el dispositivo delegado carga el diccionario léxico en memoria para validar las palabras. Comunica los resultados al servidor, que coordina las entregas, resuelve coincidencias y calcula los puntos. Se respeta PAR-011 al publicar los resultados. |
| LEX-038 | Si el procesador se desconecta, el servidor transfiere la tarea al siguiente cliente elegible conectado según la clasificación de rendimiento. Esta selección es independiente de la sucesión del anfitrión (SAL-022). |
| LEX-039 | El servidor consulta las definiciones en disco bajo demanda. Los clientes no necesitan descargar el diccionario semántico. La disponibilidad de una definición no afecta a la puntuación (LEX-026). |

## Resultados

### Puntuación y clasificación de ronda

| ID | Regla |
| --- | --- |
| PUN-001 | Si al menos dos jugadores registran la misma secuencia válida en una ronda, nadie puntúa por ella. |
| PUN-002 | Una secuencia válida y exclusiva puntúa por longitud según la tabla, con un máximo de 21 puntos. |
| PUN-003 | Los errores valen cero y no descuentan puntos. |
| PUN-004 | Los empates de ronda comparten puesto, incluido el primero. No se desempata esa clasificación. |
| PUN-017 | Los puestos se numeran sin saltos: 1.º, 1.º, 2.º, 3.º. |
| PUN-011 | Al publicarse los resultados, todos los jugadores pueden consultar las listas, los aciertos, los errores y las coincidencias de todos. |

| Letras | 4 | 5 | 6 | 7 | 8 | 9 | 10 o más |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Puntos | 1 | 2 | 3 | 5 | 8 | 13 | 21 |

**C07, C14.** Se suman los puntos de cada ronda ordinaria al acumulado individual. Las posiciones sirven para mostrar el progreso de las rondas. El resultado final distingue ganadores y perdedores, sin ordenar a los perdedores por puestos.

### Pantalla compartida

La TV es de solo lectura (SAL-016–017). Durante la partida presenta lo siguiente:

| ID | Regla |
| --- | --- |
| EXP-024 | Durante la búsqueda muestra el tablero y el tiempo restante. |
| EXP-025 | Una señal sonora anuncia el fin de la búsqueda. |
| EXP-022 | Durante la espera muestra los nombres de quienes aún no han entregado su lista en papel. |
| EXP-023 | Quienes esperan una decisión del anfitrión aparecen «En revisión». |
| PUN-015 | Tras el cierre muestra la clasificación completa de la ronda con puntos de ronda y acumulados. |
| PUN-016 | Destaca hasta tres jugadores por acumulado. Para seleccionar entre empatados usa el orden alfabético del nombre sin alterar puestos compartidos. |
| PUN-012 | Por destacado muestra hasta cinco palabras más largas que puntuaron y tres errores. Para toda la sala muestra una sola lista de hasta tres palabras válidas más largas bloqueadas por coincidencia. |
| PUN-013 | Los errores seleccionados son los más largos. |
| PUN-014 | En los tres listados se resuelven longitudes iguales por orden lexicográfico ascendente. |

## Desempate

### Comprobación de la meta

| ID | Regla |
| --- | --- |
| PAR-003 | La meta se comprueba al finalizar cada ronda ordinaria. |
| PAR-002 | Si nadie alcanza la meta se continúa. Si solo una persona alcanza o supera la meta, gana. |
| PAR-004 | Si varias personas alcanzan o superan la meta, son finalistas aunque sus acumulados difieran. Solo ellas eligen entre compartir la victoria o desempatar. |
| PAR-017 | Si se aprueba un desempate, la partida sigue abierta hasta resolverlo. |

### Votación

1. **PUN-018 (C20, C24).** Se conceden cinco segundos. Solo se cierra antes si votaron todos los finalistas, incluidos quienes estén temporalmente desconectados. Si queda uno conectado y hay otros desconectados sin votar, se espera el plazo completo.
2. **PUN-005 (C17, C22–C23).** El conjunto para calcular la mayoría es la unión de los finalistas conectados al cierre y los finalistas desconectados que ya votaron. Cada persona cuenta una vez. El voto emitido se conserva. Se exige estrictamente más de la mitad de votos a favor; una abstención no suma a favor.
3. **C18–C21.** Solo los finalistas conectados al cierre pueden compartir la victoria o participar en la ronda adicional. Si no queda ninguno, termina sin ganador. Si queda uno, gana automáticamente. Si quedan varios y no se logra mayoría, comparten la victoria. Quien estaba desconectado al cierre no recupera la elegibilidad al regresar.

Ejemplo: de cuatro finalistas, dos votan a favor y dos en contra. Una persona que votó a favor se desconecta antes del cierre. Se cuentan los cuatro votos. Hacían falta tres a favor, así que los tres finalistas conectados comparten la victoria.

### Ronda adicional

- **PUN-006.** Solo juegan los finalistas habilitados. Se disputa una sola ronda adicional. Gana quien obtenga más puntos en ella, sin arrastrar el acumulado.
- **PUN-007.** Si varios empatan en el máximo de esa ronda, comparten la victoria. No hay más rondas.
- **Inicio manual (C13, C28).** Inicia el anfitrión si participa. En caso contrario inicia el finalista habilitado y conectado con mayor antigüedad en la sala. Si se desconecta, lo sustituye el siguiente por antigüedad. Si no hay finalistas conectados, puede iniciar el anfitrión. Iniciar no transfiere el rol.
- **Abandono o expulsión (C12, C15–C16).** Antes o durante el desempate, si quedan varios finalistas se continúa; si queda uno, gana; si no queda ninguno, termina sin ganador. Prevalece PAR-016 si solo queda un jugador en toda la partida. Se eliminan las palabras de quienes salen de la ronda en curso.
- **Desconexión posterior al cierre del voto (C25–C27, C31).** El habilitado conserva el derecho a reincorporarse durante el desempate. El tiempo sigue aunque quede uno o ningún finalista conectado. Se puntúan las palabras registradas. Si se desconectan todos los jugadores de la sala, prevalece SAL-023.
- **Revisiones (C29–C30).** El anfitrión revisa incluso si no juega el desempate. Si se desconecta, SAL-022 transfiere la administración de la sala al jugador conectado más antiguo; la revisión pasa al finalista conectado más antiguo. Ambas responsabilidades pueden recaer en personas distintas.
- **Excepción sin revisores (C31–C32).** Si al terminar el tiempo no hay finalistas conectados, se rechazan automáticamente las solicitudes pendientes y se puntúan las palabras originalmente reconocidas. Esta excepción prevalece sobre C03.

## Historial y estadísticas

**Primero se determina si la partida se conserva.** Después se decide el efecto para cada participante.

| Fin de la partida | Historial y estadísticas |
| --- | --- |
| Victoria individual o compartida (C34) | Se conserva el historial completo: participantes, configuración, fechas, duración, tableros, listas, aciertos, errores, coincidencias, puntuaciones por ronda, acumulados y resultado. Se excluyen las fotografías (C33). |
| Interrupción por el anfitrión o desconexión de toda la sala (C35) | Se elimina la partida sin historial ni estadísticas. |
| Cualquier final sin ganador (C36) | Se elimina la partida sin historial ni estadísticas. |

En una partida conservada:

- **C37.** Quien abandona voluntariamente o es expulsado figura como participante sin que cambien sus estadísticas personales.
- **C38.** Cada ganador recibe una victoria completa, también si es compartida.
- **C39–C42.** Hay ausencia solo si la persona permaneció desconectada durante toda la búsqueda de una ronda. Solo cuentan como abandono estadístico dos o más ausencias consecutivas que se prolonguen hasta el final. Una ausencia aislada o ausencias anteriores seguidas de un regreso en la última ronda no invalidan las estadísticas. Rige la misma exclusión estadística de C37 para quien termine en abandono.
- Un finalista que se desconecta durante la ronda adicional puede ganar con los puntos que registró y contabilizar esa victoria. Los jugadores que no tenían derecho a disputar esa ronda no se consideran ausentes por no jugarla.

## Pendientes

- **Tablero:** definir recorridos permitidos, distribución de los dados y representación de combinaciones de letras.
- **Dificultad (C10):** probar tableros y evaluar cómo se siente cada parámetro antes de establecer criterios, umbrales o ponderaciones.
- **Historial (C43):** decidir privacidad, permisos y opciones para compartir partidas.
- **Administración del diccionario:** concretar la gestión de los reportes. El administrador decide la validez lingüística y el anfitrión revisa las transcripciones.
- **Recursos lingüísticos:** comprobar cobertura efectiva, licencias, flexiones, enclíticos y definiciones. Las reglas describen el objetivo; aún no se ha elegido una fuente que lo cubra.

Los detalles de presentación, como una posible cuenta regresiva previa, se dejan para el diseño de la interfaz.
