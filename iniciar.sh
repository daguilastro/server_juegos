#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
source ./scripts/servicios.bash

listo() {
    case "$1" in
        service_registry) consultar 8000 /services ;;
        identity) consultar 8000 /services/identity && consultar 8002 /session 401 ;;
        menu) consultar 8000 /services/menu && consultar 8001 /config.json && consultar 8001 / ;;
    esac
}

if listo service_registry && listo identity && listo menu; then
    exit 0
fi

if [[ ! -x build/bin/service_registry || ! -x build/bin/identity || ! -x build/bin/menu ]]; then
    cmake -S . -B build
    cmake --build build -j4
fi
if [[ ! -f services/menu/web/dist/index.html ]]; then
    npm --prefix services/menu/web ci
    npm --prefix services/menu/web run build
fi

iniciar() {
    local nombre=$1 pid
    if listo "$nombre"; then return; fi
    # Tras perder el Registry los servicios deben volver a hacer el handshake.
    detener "$nombre"
    echo "Iniciando $nombre..."
    nohup "./build/bin/$nombre" </dev/null >>".run/$nombre.log" 2>&1 9>&- &
    pid=$!
    echo "$pid" >".run/$nombre.pid"
    for ((i=0; i<80; i++)); do
        kill -0 "$pid" 2>/dev/null || break
        if listo "$nombre" && propio "$nombre" "$pid"; then return; fi
        sleep 0.1
    done
    echo "No se pudo iniciar $nombre. Revisa .run/$nombre.log y los puertos 8000–8002." >&2
    detener "$nombre"
    exit 1
}

iniciar service_registry
iniciar identity
iniciar menu
echo 'Pixel Club: http://localhost:8001/'
if [[ ${SIN_NAVEGADOR:-0} != 1 ]] && command -v xdg-open >/dev/null; then
    nohup xdg-open http://localhost:8001/ </dev/null >.run/navegador.log 2>&1 9>&- &
fi
