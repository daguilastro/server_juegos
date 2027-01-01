# Menu · Pixel Club

Servidor web opcional para entrar en los juegos de la LAN, crear cuentas e iniciar sesión. Un cliente que ya conoce la dirección del juego puede abrirlo directamente.

Desde la raíz de la rama: `./build/bin/menu [puerto] [carpeta_web] [ip_anunciada]`. Por defecto sirve `services/menu/web/dist/` en **8001/TCP** y elige automáticamente la IP que anuncia. Si falta `index.html`, el proceso termina con un mensaje de error.

## Flujo del navegador

1. El servidor C++23 con Drogon se anuncia como `menu`, con `is_game: false`. El [descubrimiento UDP](../../shared/discovery/README.md) se ejecuta en el servidor porque el navegador no dispone de sockets UDP para broadcast.
2. La página solicita `GET /config.json`. Devuelve `200` y `{"registry":"http://192.168.1.10:8000"}` con la dirección descubierta, o `503` con `registry_unavailable` si el anuncio no se ha completado.
3. JavaScript consulta `GET /services` directamente en el directorio al cargar o pulsar **Actualizar**. Muestra solo las entradas con `is_game: true`. Cada enlace abre `http://ip:puerto/`. Si el servidor de juego distribuye una descarga, debe indicarla desde esa URL.
4. Para el primer acceso a una cuenta, el navegador consulta `GET /services/identity` en el directorio y después envía las credenciales a [Identity](../identity/README.md). Crear cuenta ejecuta `POST /register` seguido de `POST /login`.
5. `sessionStorage` conserva en la pestaña la URL confirmada de Identity y el token. Recargar valida el token directamente con `GET /session`. **Salir** descarta el token local. La dirección continúa en caché hasta que termine la sesión de la pestaña.

El menú no recibe las credenciales ni incluye el token en los enlaces de los juegos. El almacenamiento del navegador está aislado por origen: entrar en un juego en otro puerto no le entrega automáticamente la sesión.

## Interfaz y compilación

Vite empaqueta los módulos de JavaScript, CSS y la fuente VT323 de Fontsource. Three.js compone el cielo, la ciudad, el tablero y las dos jugadoras con proyección ortográfica y texturas sin suavizado. Cada figura se dibuja sobre una cuadrícula de 120 × 144 píxeles, con contornos de un píxel y una escala común para ambos ejes. La fila 128 coincide con el borde de la mesa. La ciudad se desplaza con el puntero para dar profundidad. Sin WebGL 2, Canvas 2D compone las capas. La opción de movimiento reducido del sistema deja una escena estática.

Para reconstruir desde la raíz después de cambiar la interfaz:

```bash
npm --prefix services/menu/web ci
npm --prefix services/menu/web run build
```

Con las dependencias ya instaladas basta el segundo comando. `dist/` es generado; editar las fuentes y conservar `package-lock.json` para reproducir la instalación.

| Archivo | Contenido |
| --- | --- |
| [menu.cpp](menu.cpp) | Configuración del servidor, comprobación de `index.html`, publicación de la URL del registro bajo mutex y entrega de estáticos. |
| [CMakeLists.txt](CMakeLists.txt) | Ejecutable `menu` y enlace con `discovery`. |
| [web/index.html](web/index.html) | Estructura del catálogo, lienzo del título y diálogo de acceso. |
| [web/main.js](web/main.js) | Resolución de servicios, llamadas HTTP, formularios, sesión y renderizado de enlaces. |
| [web/style.css](web/style.css) | Tipografía, paleta, controles y adaptación a pantallas pequeñas. |
| [web/scene.js](web/scene.js) | Cámara, capas, cielo, ciudad, tablero, animación y ajuste de tamaño. |
| [web/art.js](web/art.js) | Primitivas de dibujo por píxeles y logotipo. |
| [web/players.js](web/players.js) | Compone las capas de cada jugadora y controla el movimiento del pelo, la respiración, los parpadeos y los gestos. |
| [web/players.png](web/players.png) | Hoja de sprites indexada de 8 × 4 celdas de 120 × 144 píxeles. Las dos primeras filas son de la jugadora rosa y las dos últimas, de la índigo. En cada par, la primera contiene ocho fotogramas del pelo y la segunda, el cuerpo, tres expresiones, tres posiciones de manos con su dispositivo y el destello. |
| [web/package.json](web/package.json) y [lockfile](web/package-lock.json) | Comando de compilación, dependencias y versiones resueltas. |

## Comprobación manual

Abrir `http://localhost:8001/`. Con solo los servicios comunes debe aparecer el catálogo vacío. Probar el registro de una cuenta, recargar y salir. En la pestaña de red del navegador, comprobar que `/register`, `/login` y `/session` van al puerto de Identity y que las operaciones posteriores reutilizan la dirección.
