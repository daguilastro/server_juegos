# Plataforma de juegos · Diagramas locales

- [Servidor y servicios](../README.md) · [Reglas de la plataforma](../REGLAS_NEGOCIO.md)
- [Juego de palabras](https://github.com/daguilastro/server_juegos/tree/juego_de_palabras) · [Reglas de salas y partidas](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md#salas)

## Componentes y conectores · Despliegue local

Las dos vistas representan el mismo despliegue sin Internet: los procesos se ejecutan en un computador y los dispositivos acceden por la LAN. Los recuadros discontinuos identifican los límites de equipo. Los cuadrados son puertos de componente; la copa señala la interfaz requerida y la bola la provista. Un cruce de líneas sin puerto no conecta los canales.

Cada rama contiene su propio modelo y sus exportaciones en `diagrams/`. El [README de esta rama](../README.md) incluye la vista correspondiente.

La vista aún no representa el descubrimiento por broadcast UDP ni las peticiones directas desde el navegador del catálogo al registro y a Identity. Identity utiliza SQLite y ofrece `GET /session`. Los [contratos implementados](../README.md#contratos-implementados) detallan los puertos y mensajes actuales. El servicio de juego sigue en diseño.

## Regenerar las vistas

Se necesita Python 3, Pillow, las fuentes DejaVu Sans y `rsvg-convert` (librsvg). Desde la raíz de la rama:

```sh
python3 diagrams/render.py
```

Editar los archivos `diagrams/*.modelo.json` y regenerar. `box` contiene `[x, y, ancho, alto]`; `points` va del puerto requerido al provisto; `assembly` ubica el símbolo de interfaz y `at` centra el rótulo. El generador comprueba los extremos, los tramos ortogonales y los cruces con componentes antes de exportar SVG y PNG al doble de resolución.
