# Servidor de juegos

Esta rama reúne los servicios comunes de la plataforma: registro, identidad y menú. Cada juego se desarrolla como un servicio independiente con su propio cliente y sus propias reglas.

**Estado:** documentación y diseño. Los servicios son procesos independientes. Aún están abiertos los contratos y la selección final de tecnologías.

## Qué leer

- [Componentes y conectores locales](#despliegue-local) · [Regenerar los diagramas](diagrams/README.md).
- [Reglas de la plataforma](REGLAS_NEGOCIO.md): cuentas, autenticación, registro, acceso directo y catálogo.
- [Juego de palabras](https://github.com/daguilastro/server_juegos/tree/juego_de_palabras): cliente, servicio de juego y [reglas de salas y partidas](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#salas).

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
| Cada servicio de juego (externo a esta rama) | Distribuye sus clientes y gestiona sus propias reglas, conexiones y datos. |

El cliente se conecta directamente al servicio de juego. La partida puede continuar sin el menú. El registro no retransmite mensajes de juego. En la LAN todos los servicios pueden compartir el mismo computador sin requerir Internet.

## Contratos y diagramas pendientes

La arquitectura orientada a servicios permite incorporar juegos escritos en otros lenguajes. Se evaluará arquitectura hexagonal dentro de cada servicio.

La primera discusión debería delimitar dos contratos: **cliente–plataforma** y **plataforma–juego**. Para cada operación hay que acordar autoridad, datos, resultado, errores, visibilidad, reintentos, orden de eventos y evolución de versiones.

Un caso para comprobar esos límites: un servicio nuevo se registra y un cliente lo localiza y se autentica sin abrir el menú. Los contratos deben permitir este recorrido sin introducir dependencias sobre la lógica interna del juego.
