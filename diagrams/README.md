# Plataforma de juegos · Diagramas locales

- [Servidor y servicios](https://github.com/daguilastro/server_juegos/tree/server_local) · [Reglas de salas](https://github.com/daguilastro/server_juegos/blob/server_local/REGLAS_NEGOCIO.md)
- [Cliente del juego de palabras](https://github.com/daguilastro/server_juegos/tree/juego_de_palabras) · [Reglas de juego](https://github.com/daguilastro/server_juegos/blob/juego_de_palabras/REGLAS_NEGOCIO.md)

## Componentes y conectores · Despliegue local

Las dos vistas representan el mismo despliegue sin Internet: los procesos se ejecutan en un computador y los dispositivos acceden por la LAN. Los recuadros discontinuos identifican los límites de equipo. Los cuadrados son puertos de componente; la copa señala la interfaz requerida y la bola la provista. Un cruce de líneas sin puerto no conecta los canales.

Cada rama contiene su propio modelo y sus exportaciones en `diagrams/`. El [README de esta rama](../README.md) incluye la vista correspondiente.

**Por confirmar:** los números de puerto son ejemplos, y HTTP/WS y los frameworks indicados son la propuesta local. La consulta de sesión marcada con asterisco dependerá del contrato de identidad. No se ha fijado el mecanismo de descubrimiento inicial en LAN, la ubicación del reconocimiento de fotos ni un motor de almacenamiento.

## Regenerar las vistas

Se necesita Python 3, Pillow, las fuentes DejaVu Sans y `rsvg-convert` (librsvg). Desde la raíz de la rama:

```sh
python3 diagrams/render.py
```

Editar los archivos `diagrams/*.modelo.json` y regenerar. `box` contiene `[x, y, ancho, alto]`; `points` va del puerto requerido al provisto; `assembly` ubica el símbolo de interfaz y `at` centra el rótulo. El generador comprueba los extremos, los tramos ortogonales y los cruces con componentes antes de exportar SVG y PNG al doble de resolución.
