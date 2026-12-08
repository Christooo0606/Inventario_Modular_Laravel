#!/bin/sh
set -eu

case "$PORT" in
  ''|*[!0-9]*) echo "Define un puerto PORT válido." >&2; exit 1 ;;
esac
if [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
    echo "Define un puerto PORT válido." >&2
    exit 1
fi
printf 'Listen %s\n' "$PORT" > /etc/apache2/ports.conf
install -d -o www-data -g www-data -m 0750 "$TERMINALES_DATA"
if [ -z "${APP_KEY:-}" ]; then
    key_path="$TERMINALES_DATA/laravel.key"
    if [ ! -s "$key_path" ]; then
        (umask 077; php -r 'echo "base64:".base64_encode(random_bytes(32)).PHP_EOL;' > "$key_path")
    fi
    APP_KEY=$(cat "$key_path")
    export APP_KEY
fi
runuser -u www-data -- php artisan inventario:preparar
exec supervisord -c /var/www/html/docker/supervisor.conf
