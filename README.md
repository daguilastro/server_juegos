# Juego de palabras en español

Esta rama reúne el cliente y el servicio del juego de palabras. El objetivo es que un grupo pueda compartir un tablero de **5 × 5** en computador, Android, iOS o un televisor, combinando participantes que usan sus dispositivos con otros que prefieren escribir a mano.

**Estado:** reglas consolidadas y arquitectura por definir. Aún no hay una aplicación ejecutable.

## Una partida

1. Los jugadores inician sesión y entran a una sala. El anfitrión configura la partida y asigna quiénes jugarán en papel. Por defecto, todos juegan en digital, con 60 segundos de búsqueda, dificultad normal y meta de 100 puntos.
2. Todos ven el mismo tablero. Se puede escribir, trazar palabras o anotarlas en papel. Durante la búsqueda nadie recibe pistas sobre los aciertos.
3. Al terminar el tiempo se bloquean las listas digitales. Quienes jugaron en papel fotografían su hoja con su propio dispositivo. La transcripción manual sirve de respaldo. El anfitrión revisa los cambios que requieren autorización.
4. Una vez cerradas las entregas se publican las palabras, las coincidencias y los puntos. La TV resume la ronda; cada jugador puede consultar los detalles.
5. Los puntos se acumulan hasta alcanzar la meta. Si la alcanzan varios, pueden compartir la victoria o votar por un desempate. Al final se distinguen ganadores y perdedores.

## Documentación y responsabilidades

- [Salas](REGLAS_NEGOCIO.md#salas): el servicio del juego gestiona la creación, el acceso, los permisos, la reconexión y el cierre de sus salas.
- [Reglas del juego](REGLAS_NEGOCIO.md): referencia común para el cliente y el backend sobre participación, léxico, entregas, puntuación e historial.
- [Plataforma](https://github.com/daguilastro/server_juegos/tree/server_local): proporciona cuentas, autenticación, descubrimiento de servicios y un catálogo opcional.
- [Componentes y conectores de una partida local](#partida-local) · [Regenerar los diagramas](diagrams/README.md).

El cliente presenta el estado permitido, recoge las acciones y ofrece vistas de jugador y TV. Un [cliente delegado por partida](REGLAS_NEGOCIO.md#procesamiento-delegado-y-versiones) valida las palabras. El servidor decide qué entregas cuentan, calcula los resultados y sirve las definiciones bajo demanda. La revisión de una foto corrige la transcripción; un reporte lingüístico se dirige al administrador del diccionario.

## Partida local

[PNG](diagrams/juego-cc-local.png) · [SVG](diagrams/juego-cc-local.svg) · [Modelo editable](diagrams/juego-cc-local.modelo.json)

![Cliente con caché léxica y motor delegado, pantalla compartida y almacenamiento del juego](diagrams/juego-cc-local.svg)

Esta vista concreta el componente «Juego» para el juego de palabras. Cada jugador dispone de la caché. Solo el delegado carga el diccionario para validar. Las llamadas entre cliente y motor suceden en el propio dispositivo. El servidor calcula los resultados y consulta las definiciones.

## Decisiones técnicas abiertas

Evaluar una interfaz web adaptable y su distribución en móviles. Three.js es candidato para el tablero y [Krillion](https://krillion.io/) es una referencia visual. Los primeros prototipos deberán probar legibilidad a distancia, interacción táctil y lectura de manuscritos en hojas comunes y plantillas.

La fotografía ya es el método principal acordado para el papel. Falta seleccionar la tecnología de reconocimiento y dónde se ejecutará. También quedan abiertos los recursos lingüísticos y los experimentos de dificultad.
