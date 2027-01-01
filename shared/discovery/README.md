# Descubrimiento de servicios en la LAN

Biblioteca estática de C++23 que usan los tres procesos. Asio independiente maneja UDP sobre IPv4; Drogon y Trantor envían el registro HTTP. Centralizar este protocolo permite que cada servicio anuncie sus propios datos sin conocer la IP del directorio de antemano.

## Secuencia al arrancar

```mermaid
sequenceDiagram
    participant S as Servicio
    participant R as Service Registry
    S->>R: UDP broadcast a 255.255.255.255:8000 (JUEGOS/1 DISCOVER)
    R-->>S: UDP unicast (JUEGOS/1 REGISTRY 192.168.1.10:8000)
    S->>R: POST /services con name, ip, port, is_game
    R-->>S: HTTP 200 con la entrada guardada
```

Los mensajes UDP son texto sin salto de línea. El puerto de descubrimiento es siempre **8000/UDP**. El puerto que aparece en la respuesta es el de HTTP, configurable al ejecutar el registro. La IP de ejemplo cambia según la interfaz elegida por la tabla de rutas.

- `serve_discovery(puerto_http)` escucha en un hilo con un `io_context` de Asio. Solo responde al mensaje exacto. Destruir el `std::jthread` solicita la parada y detiene el bucle.
- `register_service(nombre, puerto, es_juego, ip, callback)` envía un broadcast y escucha hasta un segundo. Acepta la primera respuesta válida desde UDP 8000 cuya IP anunciada coincide con la del remitente. Con `ip` vacía calcula la IP local de salida hacia el registro.
- La publicación HTTP tiene un límite de dos segundos. Solo tras un `200` se invoca el callback opcional con la URL del directorio, sin barra final. Se ejecuta en el hilo de registro: el consumidor debe sincronizar cualquier dato compartido.

El llamador conserva el `std::jthread` mientras se registra. Un error se escribe en stderr. No hay reintentos, anuncios periódicos ni negociación entre múltiples registros. Para diagnosticar un fallo, comprobar que el directorio esté activo antes que los demás procesos, que la red permita broadcast y que el cortafuegos admita UDP 8000 y los puertos HTTP.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [discovery.hpp](discovery.hpp) | API de escucha, publicación y devolución de la URL. |
| [discovery.cpp](discovery.cpp) | Elección de interfaz, formato de mensajes, validación de la respuesta, envío HTTP y gestión de hilos. |
| [CMakeLists.txt](CMakeLists.txt) | Define `discovery` y publica las cabeceras de Asio y la dependencia de Drogon. |

Véase el [contrato HTTP del registro](../../services/service_registry/README.md).
