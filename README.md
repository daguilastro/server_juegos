# Servidor de juegos

Plataforma multijugador para juegos que pueden usar distintas tecnologías. Una instancia central coordina a los clientes tanto en una red local como en la nube. Este proyecto alojará la plataforma y los componentes de servidor de cada juego.

**Estado:** documentación y diseño. Los servicios son procesos independientes. Aún están abiertos los contratos y la selección final de tecnologías.

## Qué leer

- [Componentes y conectores locales](#despliegue-local) · [Regenerar los diagramas](diagrams/README.md).
- [Reglas de la plataforma](REGLAS_NEGOCIO.md): cuentas, salas, autoridad del anfitrión, presencia y reconexión.
- [Reglas del primer juego](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md): partida, entregas, diccionario, resultados, historial y estadísticas. Estas reglas también rigen su backend.
- [Proyecto de cliente](https://github.com/daguilastro/server_juegos/tree/juego_de_palabras): experiencia individual y pantalla compartida.

## Despliegue local

[PNG](diagrams/plataforma-cc-local.png) · [SVG](diagrams/plataforma-cc-local.svg) · [Modelo editable](diagrams/plataforma-cc-local.modelo.json)

![Registro de servicios locales y conexión directa del cliente a un juego](diagrams/plataforma-cc-local.svg)

«Juego» representa cualquier servicio de juego conectado a la plataforma. Cada juego elige sus tecnologías y su puerto, y gestiona sus propias salas y partidas.

`Identity` es el único servicio que lee y escribe en la base de datos de cuentas locales. Las cuentas se conservan al reiniciar el servidor y son independientes de las del entorno online.

El navegador del catálogo y el cliente del juego pueden ser dos vistas del mismo navegador. `Menu` enlaza a la web o a la descarga servida por cada juego. Quien ya tenga la URL puede entrar directamente. Una aplicación instalada puede pedir el endpoint al Registry. Los procesos pueden registrarse por `localhost`; los otros dispositivos necesitan una dirección accesible por la LAN.

## Responsabilidades

| Proceso | Responsabilidad |
| --- | --- |
| Service Registry | Recibe el registro de los servicios al iniciar, lista los registrados y resuelve sus direcciones. |
| Identity | Administra cuentas y autenticación comunes a los juegos de un mismo despliegue. |
| Menu | Catálogo y administración opcionales. Enlaza a los clientes web y descargas de cada juego. |
| Cada servicio de juego | Administra sus salas, roles, conexiones, partidas, historial y estadísticas. Distribuye sus propios clientes. |

El cliente se conecta directamente al servicio de juego. La partida puede continuar sin el menú. El registro no retransmite mensajes de juego. En la LAN todos los servicios pueden compartir el mismo computador sin requerir Internet.

## Contratos y diagramas pendientes

La arquitectura orientada a servicios permite incorporar juegos escritos en otros lenguajes. Se evaluará arquitectura hexagonal dentro de cada servicio. C++ con Drogon, HTTP y WebSocket son candidatos para el primer juego.

La primera discusión debería delimitar dos contratos: **cliente–plataforma** y **plataforma–juego**. Para cada operación hay que acordar autoridad, datos, resultado, errores, visibilidad, reintentos, orden de eventos y evolución de versiones.

Un caso para comprobar esos límites: el anfitrión se desconecta con fotografías pendientes de revisión. ¿Qué componente transfiere el rol, cuál asigna la revisión y cómo se retira el acceso anterior? Después de acordarlo, los diagramas de contexto, estados y secuencia podrán fundamentar los de clases y conectores.
