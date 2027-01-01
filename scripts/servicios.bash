# Funciones compartidas por iniciar.sh y cerrar.sh (Linux).
umask 077
mkdir -p .run
exec 9>.run/control.lock
flock 9

consultar() {
    local codigo
    codigo=$(curl --noproxy '*' -s --max-time 1 -o /dev/null -w '%{http_code}' \
        "http://127.0.0.1:$1$2") || return 1
    [[ $codigo == "${3:-200}" ]]
}

propio() {
    [[ $2 =~ ^[1-9][0-9]*$ && /proc/$2/exe -ef build/bin/$1 ]]
}

detener() {
    local nombre=$1 archivo=".run/$1.pid" pid
    [[ -f $archivo ]] || return 0
    pid=$(<"$archivo")
    if propio "$nombre" "$pid"; then
        echo "Deteniendo $nombre..."
        kill -TERM "$pid" 2>/dev/null || true
        for ((i=0; i<50; i++)); do
            propio "$nombre" "$pid" || break
            sleep 0.1
        done
        if propio "$nombre" "$pid"; then
            echo "No se pudo detener $nombre (PID $pid)." >&2
            return 1
        fi
    fi
    rm -f -- "$archivo"
}
