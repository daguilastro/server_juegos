# Identity

Gestiona cuentas persistentes y sesiones comunes a los juegos de esta LAN. Es el único servicio con acceso a SQLite. Cada juego decide qué acciones permite a la cuenta autenticada.

Desde la raíz de la rama: `./build/bin/identity [puerto] [archivo_sqlite] [ip_anunciada]`. Valores predeterminados: **8002/TCP**, `accounts.sqlite3` en el directorio de trabajo e IP automática. Los scripts mantienen la base en la raíz del proyecto para conservar las cuentas existentes.

## Registro e inicio de sesión

1. Al arrancar, inicializa libsodium y SQLite, crea la tabla si falta y anuncia `identity` con `is_game: false` mediante [descubrimiento](../../shared/discovery/README.md).
2. El cliente resuelve `GET /services/identity` en el registro. Envía las credenciales directamente a Identity.
3. Al crear una cuenta, Identity calcula el hash Argon2id con sal aleatoria e inserta el usuario. Para iniciar sesión verifica la contraseña y genera un token aleatorio de 256 bits.
4. El cliente o el juego presenta `Authorization: Bearer <token>` a `GET /session` para obtener el nombre autenticado.

Los dos POST esperan JSON con `Content-Type: application/json`, por ejemplo `{"username":"ana","password":"ejemplo local"}`. El nombre ocupa de 1 a 64 bytes, sin caracteres de control ASCII ni espacios al principio o al final. La contraseña ocupa de 1 a 1024 bytes.

| Ruta | Éxito | Errores específicos |
| --- | --- | --- |
| `POST /register` | `201` con `{"username":"ana"}` | `409` si el usuario existe. |
| `POST /login` | `200` con `{"token":"…"}` | `401` si falla la autenticación. |
| `GET /session` | `200` con `{"username":"ana"}` | `401` si falta el token, es inválido o venció. |

Los POST pueden devolver `400` por entrada inválida, `503` si la cola está llena o `500` por fallo interno. Los errores de la aplicación usan `{"error":"código"}`. El token es opaco y tiene 64 caracteres hexadecimales. Caduca a las 24 horas o al reiniciar Identity. Salir desde Menu elimina la copia de la pestaña; aún no hay revocación en el servidor.

## Almacenamiento y concurrencia

SQLite crea `users` con `id INTEGER PRIMARY KEY`, `username TEXT UNIQUE`, `password_hash TEXT` y `created_at TEXT` (fecha y hora UTC automáticas). La comparación de nombres distingue mayúsculas. Las consultas se parametrizan y los recursos de SQLite se liberan con RAII. La restricción de unicidad resuelve registros duplicados.

Un hilo dedicado procesa el hash y las consultas de credenciales para mantener disponible el bucle HTTP de Drogon. La cola admite 32 trabajos pendientes. Para usuarios desconocidos también se ejecuta la verificación contra un hash de referencia. Las sesiones se mantienen en memoria bajo un mutex y se purgan al emitir o consultar tokens.

**Seguridad:** HTTP transmite contraseñas y tokens en claro. La protección Argon2id de los datos almacenados no cifra el transporte. Utilizar cuentas de prueba en una red de confianza.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [identity.cpp](identity.cpp) | C++23, Drogon, CORS, validación de entradas, cola de trabajos, Argon2id, tokens y sesiones. |
| [accounts.hpp](accounts.hpp) | Interfaz `Accounts` para crear una cuenta y consultar su hash. |
| [accounts.cpp](accounts.cpp) | Apertura de SQLite, esquema, inserción y lectura por nombre con sentencias preparadas. |
| [CMakeLists.txt](CMakeLists.txt) | Define `identity` y enlaza SQLite, libsodium y `discovery`. |

Comprobación sin credenciales: `curl -i http://localhost:8002/session` debe devolver `401`.
