# Service Registry

Directorio de servicios disponibles en un despliegue. Los juegos conservan la responsabilidad de gestionar sus salas. El registro entrega direcciones y queda fuera del tráfico de las partidas.

Desde la raíz de la rama: `./build/bin/service_registry [puerto_http]`. Por defecto usa **8000/TCP** para HTTP y **8000/UDP** para [descubrimiento](../../shared/discovery/README.md). Iniciar este proceso primero.

## Flujo y decisiones

1. El servicio que quiere anunciarse descubre la dirección del directorio por UDP.
2. Publica su entrada completa por HTTP. La clave es `name`: publicar otra vez el mismo nombre sustituye la dirección, puerto y clasificación anteriores.
3. El cliente consulta la lista o busca un nombre concreto. Se comunica directamente con la IP y el puerto recibidos.

El proceso usa C++23, Drogon para HTTP, JsonCpp para los cuerpos y Asio para validar IPv4. Un `std::map` mantiene una entrada por nombre, ordenada por clave. Un único hilo de E/S de Drogon realiza las lecturas y escrituras. El hilo UDP no accede al mapa.

El directorio comienza vacío y sus entradas duran hasta que se sobrescriben o termina el proceso. La presencia en la lista no garantiza que el servicio siga activo. Si se reinicia el registro, volver a arrancar los servicios que deban aparecer.

## HTTP

| Operación | Respuesta |
| --- | --- |
| `POST /services` con `Content-Type: application/json` | `200` con la entrada guardada; `400` y `invalid_service` si faltan campos o son inválidos. |
| `GET /services` | `200` con un arreglo de entradas; `[]` al iniciar. |
| `GET /services/{name}` | `200` con la entrada o `404` con `service_not_found`. |

Ejemplo de entrada de un juego que ofrece su cliente web en `/`:

```json
{"name":"juego_de_palabras","ip":"192.168.1.10","port":8100,"is_game":true}
```

`name` admite de 1 a 64 caracteres ASCII entre letras, dígitos, `_` y `-`. Distingue mayúsculas y minúsculas. `ip` debe ser una IPv4 en formato decimal canónico; se rechazan `0.0.0.0`, multicast y `255.255.255.255`. Usar una dirección accesible desde los otros equipos. `port` va de 1 a 65535. `is_game` es un booleano JSON obligatorio. Identity y Menu envían `false`.

Las consultas permiten CORS y la publicación carece de autenticación. Usar únicamente en una LAN de confianza: otro proceso podría sustituir una dirección registrada.

## Archivos

- [registry.cpp](registry.cpp): interpreta el puerto, inicia el descubrimiento, valida los anuncios, administra el mapa y define rutas, errores y CORS.
- [CMakeLists.txt](CMakeLists.txt): genera `service_registry` y enlaza `discovery`.

Comprobación local: `curl http://localhost:8000/services`. Con la plataforma iniciada deben figurar al menos `identity` y `menu`.
