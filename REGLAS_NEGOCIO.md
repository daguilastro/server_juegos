# Reglas de la plataforma local

La plataforma comparte identidad y descubrimiento de servicios entre juegos independientes. Cada servicio de juego decide si utiliza salas y, en su caso, las crea y administra. La plataforma no mantiene un registro global de salas ni decide quién puede entrar en ellas.

## Cuentas e identidad

- `Identity` administra las cuentas y la autenticación del despliegue. Una misma cuenta identifica al usuario ante los distintos juegos de ese entorno.
- Solo `Identity` accede directamente a la base de datos de cuentas. Las cuentas locales se conservan al reiniciar el servidor.
- Los entornos local y online son independientes. El entorno local puede funcionar sin Internet.
- Cada juego aplica sus propios permisos a la identidad autenticada y conserva sus datos de juego.

## Registro y conexión

- Al iniciarse, cada servicio se registra en `Service Registry` y anuncia cómo conectarse a él.
- Los clientes y servicios pueden consultar la lista de servicios registrados o solicitar la dirección de uno en particular.
- El cliente se conecta directamente al servicio elegido. `Service Registry` no interviene en el intercambio de mensajes durante el juego.

## Catálogo y administración

- `Menu` es opcional. Permite consultar el catálogo y acceder a las versiones web o descargas distribuidas por cada juego.
- Los usuarios pueden acceder directamente a un juego sin pasar por `Menu`.
- El formulario de `Menu` envía el registro y el inicio de sesión directamente a `Identity`. El catálogo muestra las entradas con `is_game: true`.

## Límites y decisiones pendientes

Las reglas S01–S04 y SAL se conservan en [Salas del juego de palabras](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#salas). Los demás juegos definen sus propias reglas.

Los [contratos implementados](README.md#contratos-implementados) describen la autenticación, las sesiones y el descubrimiento por UDP. Quedan por concretar la recuperación de sesión tras reinicios, la gestión de disponibilidad y el tratamiento de mensajes simultáneos o repetidos.
