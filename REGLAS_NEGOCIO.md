# Reglas de negocio del servidor de juegos

Este documento conserva los identificadores S01–S04 y las 29 reglas SAL vigentes. SAL-018 se retiró sin renumerar las demás. Las referencias C indican correcciones de la revisión conjunta. Las reglas específicas del [juego de palabras](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md) se mantienen allí para que el cliente y el servidor consulten la misma versión.

## Alcance y configuración

- **S01.** Cada sala comparte una configuración y un estado de partida. Cada participante o pantalla recibe únicamente la información permitida para su vista.
- **S02.** Solo el anfitrión configura la partida durante la espera. La configuración queda fija desde el inicio hasta el final. Al regresar a la espera se mantienen los valores y las asignaciones de los jugadores que permanecen, hasta que el anfitrión los cambie. Sustituye la edición compartida (C08, C44).
- **S03.** Cada servicio de juego coordina sus propias salas. Los despliegues local y online funcionan de forma independiente, con cuentas e historiales separados.
- **S04.** Cada juego define sus parámetros, fases, acciones válidas, revelación de resultados, puntuación y efectos sobre el historial. Un cambio de anfitrión durante la partida no modifica los ajustes.

En el juego de palabras, el servidor coordina el [procesamiento delegado y las versiones del diccionario](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#procesamiento-delegado-y-versiones). Esta distribución de responsabilidades es específica de ese juego.

## Identidad, acceso y plazas

| ID | Regla |
| --- | --- |
| SAL-026 | Los jugadores se identifican por el nombre de usuario de su cuenta. |
| SAL-027 | Crear una sala o entrar como jugador requiere iniciar sesión. |
| SAL-028 | Una cuenta solo puede pertenecer a una sala a la vez por juego. Puede estar simultáneamente en salas de juegos diferentes. |
| SAL-001 | El cliente de cada juego permite consultar sus salas disponibles y elegir una para entrar. |
| SAL-002 | Todas las salas son públicas. |
| SAL-013 | Solo se admiten nuevos jugadores durante la espera. Recuperar una plaza reservada es una reconexión. |
| SAL-014 | Las salas con partida activa siguen visibles como «En curso» y no admiten nuevos jugadores. |
| SAL-024 | Se necesitan al menos dos jugadores para comenzar y se admiten hasta 16 por sala. |
| SAL-025 | Las salas completas permanecen visibles como «Llena» y no admiten nuevos jugadores. |

## Anfitrión, moderación y cierre

| ID | Regla |
| --- | --- |
| SAL-006 | El creador es el anfitrión inicial. |
| SAL-007 | El anfitrión puede transferir el rol a otro jugador. Al hacerlo pierde los permisos exclusivos. |
| SAL-008 | Si el anfitrión abandona la sala, lo sustituye el jugador con mayor antigüedad en ella. |
| SAL-003 | El anfitrión puede expulsar jugadores. |
| SAL-004 | La expulsión bloquea el regreso durante toda la existencia de esa sala. |
| SAL-005 | El bloqueo solo afecta a esa sala. |
| SAL-029 | Se puede expulsar durante la partida, incluso a alguien desconectado con plaza reservada. La expulsión cancela su reserva inmediatamente. |
| SAL-012 | Solo el anfitrión inicia la partida. El juego define quién inicia las rondas posteriores. |
| SAL-011 | El anfitrión puede detener la partida y devolver a todos a la espera. |
| SAL-010 | El anfitrión puede eliminar la sala antes de iniciar la partida. |
| SAL-009 | Una sala vacía se elimina automáticamente. |

## Desconexión y regreso

| ID | Regla |
| --- | --- |
| SAL-021 | Durante la espera, desconectarse equivale a abandonar la sala inmediatamente. |
| SAL-020 | Durante la partida se puede recuperar la plaza hasta que aquella termine, salvo expulsión o eliminación de la sala. |
| SAL-022 | Si se desconecta el anfitrión durante la partida, el rol pasa inmediatamente al jugador conectado con mayor antigüedad en la sala. El anterior conserva su plaza, pero no recupera automáticamente el rol al volver. |
| SAL-023 | Si todos los jugadores se desconectan durante la partida, se elimina la sala de inmediato y se cancelan las reservas. Una pantalla compartida no mantiene abierta la sala. |

La reserva de plaza, la elegibilidad para un desempate y la autoridad para revisar una entrega son decisiones distintas. En particular, SAL-022 sigue vigente durante el desempate del juego de palabras (C30). Véanse las [reglas de desempate](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#desempate).

## Pantalla compartida y papel

| ID | Regla |
| --- | --- |
| SAL-015 | No existe el rol de espectador. |
| SAL-016 | Cada sala permite generar un enlace para abrir la pantalla compartida en un navegador. |
| SAL-017 | La pantalla es de solo lectura, no ocupa plaza ni participa en la clasificación. |
| SAL-019 | Todos los jugadores tienen acceso al enlace durante la espera. |
| SAL-030 | En el juego de palabras solo puede jugar en papel quien reciba esa asignación del anfitrión durante la espera. |

## Datos y decisiones pendientes

Eliminar una sala y conservar el resultado de una partida son operaciones distintas. Para el primer juego, la [política de historial](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#historial-y-estadísticas) determina qué se descarta, qué se guarda y qué cuenta para las estadísticas.

- Se aplazaron la privacidad del historial y sus permisos de consulta (C43).
- Queda por definir la gestión de cuentas y la administración del diccionario. El administrador del diccionario tiene una responsabilidad distinta de la del anfitrión de sala.
- El mecanismo de autenticación, la recuperación de sesión y el tratamiento de mensajes simultáneos o repetidos se discutirán al especificar los contratos.
