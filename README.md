# Plataforma de juegos en LAN

Esta rama contiene tres procesos independientes en C++23. Comparten el descubrimiento de servicios y permiten usar una misma cuenta en los juegos de un despliegue. Cada juego sirve su cliente y gestiona sus propias salas, reglas e historial.

| Servicio y documentación | Puertos predeterminados | Responsabilidad |
| --- | --- | --- |
| [Service Registry](services/service_registry/README.md) | 8000 UDP y TCP | Responde al descubrimiento y mantiene el directorio en memoria. |
| [Identity](services/identity/README.md) | 8002 TCP | Registra cuentas en SQLite, autentica y valida sesiones. |
| [Menu](services/menu/README.md) | 8001 TCP | Sirve Pixel Club, el catálogo web con acceso a cuentas. |

## Iniciar y cerrar en Linux

Con las [dependencias instaladas](#compilación), desde la raíz de `server_local`:

```bash
./iniciar.sh
```

Abre [Pixel Club](http://localhost:8001/). Desde otro dispositivo de la misma red, sustituir `localhost` por la IPv4 del servidor. Para omitir el navegador, usar `SIN_NAVEGADOR=1 ./iniciar.sh`. Si los tres servicios están disponibles, el script termina sin abrir otra pestaña ni duplicar procesos.

```bash
./cerrar.sh
```

Detiene Menu, Identity y Service Registry en ese orden. Mantiene el archivo `accounts.sqlite3` en la raíz y deja el navegador abierto. Reiniciar Identity invalida las sesiones.

**Usar solo en una LAN de confianza.** Los procesos escuchan en todas las interfaces IPv4. HTTP transmite credenciales y tokens en claro y el registro carece de autenticación. Las consultas al directorio y las rutas de Identity admiten CORS desde cualquier origen.

## Contratos implementados

```mermaid
sequenceDiagram
    participant R as Service Registry
    participant I as Identity
    participant M as Menu
    participant C as Navegador
    I->>R: Descubrimiento UDP y POST /services
    M->>R: Descubrimiento UDP y POST /services
    C->>M: GET / y GET /config.json
    M-->>C: Web y dirección del registro
    C->>R: GET /services
    R-->>C: Catálogo de servicios con is_game
    C->>R: GET /services/identity en el primer acceso
    R-->>C: IP y puerto
    C->>I: POST /login
    I-->>C: Token de sesión
    C->>I: GET /session con el token
```

El [descubrimiento compartido](shared/discovery/README.md) se realiza una sola vez al arrancar cada servicio. Si el registro se reinicia, pierde las entradas. Volver a ejecutar `./iniciar.sh` para que los procesos gestionados que falten en el directorio se registren de nuevo. No hay anuncios periódicos ni comprobaciones automáticas de disponibilidad.

El cliente abre cada juego directamente. Con solo los tres procesos de esta rama el catálogo está vacío. Para integrar un juego, publicar su dirección con `is_game: true` según el [contrato del directorio](services/service_registry/README.md). El [juego de palabras](https://github.com/daguilastro/server_juegos/tree/juego_de_palabras) se desarrolla en otra rama.

## Compilación

- **Servicios:** compilador C++23, CMake ≥ 3.22, pkg-config, Drogon con Trantor, Asio independiente, SQLite ≥ 3.24 y libsodium con Argon2id. Instalar las cabeceras y bibliotecas de desarrollo. CMake busca también los paquetes en `.deps/` o en el prefijo indicado por `CMAKE_PREFIX_PATH`.
- **Web:** Node.js 22.12+ y npm. La primera instalación necesita acceso al registro npm o una caché completa. Los recursos de la web compilada se sirven localmente.
- **Ejecución y pruebas:** Linux, Bash, curl, flock y Python ≥ 3.9 para CTest. `xdg-open` es opcional.

`iniciar.sh` compila si faltan ejecutables o la web. Para reconstruir después de editar o cambiar de rama, detener antes los procesos y ejecutar:

```bash
./cerrar.sh
cmake -S . -B build
cmake --build build -j4
npm --prefix services/menu/web ci
npm --prefix services/menu/web run build
ctest --test-dir build --output-on-failure
```

Para compilar un único ejecutable, usar por ejemplo `cmake --build build --target identity`. Para depurar, ejecutar en terminales separadas desde la raíz, empezando por el registro:

```bash
./build/bin/service_registry 8000
./build/bin/identity 8002 accounts.sqlite3
./build/bin/menu 8001 services/menu/web/dist
```

Los procesos iniciados a mano se detienen desde sus terminales. El script de cierre solo gestiona los que arrancó `iniciar.sh`.

### Pruebas y diagnóstico

[tests/integration.py](tests/integration.py) inicia los tres procesos con una base y una página temporales. Comprueba el broadcast real, la publicación y consulta de servicios, la clasificación, CORS, los errores HTTP, los hashes, las sesiones y la persistencia tras reiniciar Identity. Requiere UDP 8000 y TCP 18000–18002 libres, sin otro registro que responda en la LAN. La interfaz real tiene una [prueba manual](services/menu/README.md#comprobación-manual).

| Síntoma | Qué comprobar |
| --- | --- |
| Falla el arranque | Consultar `.run/<servicio>.log` y los puertos ocupados. El registro debe estar listo primero. |
| La web abre pero el catálogo da error | Revisar `curl http://localhost:8001/config.json` y `curl http://localhost:8000/services`. |
| Otro dispositivo no conecta | Comprobar la red, el cortafuegos y la IP publicada. Identity y Menu aceptan una IPv4 como último argumento. |

## Organización

- [CMakeLists.txt](CMakeLists.txt) configura C++23, añade la biblioteca y los servicios, genera `build/bin/` y registra la prueba. Cada servicio mantiene su código, reglas de compilación y documentación en `services/`.
- [iniciar.sh](iniciar.sh) comprueba las rutas HTTP antes de iniciar el siguiente proceso. [cerrar.sh](cerrar.sh) solicita una parada ordenada con `SIGTERM`. [scripts/servicios.bash](scripts/servicios.bash) centraliza el bloqueo `flock`, las consultas y la verificación de PID y ejecutable en `/proc`.
- `.run/`, `.deps/`, `build/`, `uploads/`, `node_modules/`, `dist/` y los archivos SQLite son locales. `uploads/` lo crea Drogon para datos temporales.
- [Reglas de negocio](REGLAS_NEGOCIO.md) · [Diagrama de componentes y conectores](diagrams/plataforma-cc-local.svg) · [Modelo y regeneración](diagrams/README.md).
