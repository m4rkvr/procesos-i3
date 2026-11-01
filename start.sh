#!/bin/bash
# ============================================================
#  Tiempo continuo · Procesos I3 — arranque local
#  ./start.sh  (o ./start.sh 8800 para otro puerto)
#  Hace falta un servidor: con file:// los módulos ES fallan por CORS.
#  Es el servidor de funcional-i3, sin caché.
# ============================================================
cd "$(dirname "$0")" || exit 1

PUERTO="${1:-8794}"
libre() { ! (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
while ! libre "$PUERTO"; do PUERTO=$((PUERTO + 1)); done
URL="http://127.0.0.1:$PUERTO/"

echo ""
echo "  ◉→◉  Tiempo continuo · Procesos I3"
echo "  ─────────────────────────────────────────"
echo "  Sirviendo en $URL"
echo "  Para parar: Ctrl-C"
echo ""

if [ -z "$NO_ABRIR" ] && command -v xdg-open >/dev/null 2>&1; then
  ( sleep 1; xdg-open "$URL" >/dev/null 2>&1 ) &
fi

exec python3 - "$PUERTO" <<'PY'
import sys, http.server, socketserver

class SinCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = dict(http.server.SimpleHTTPRequestHandler.extensions_map,
                          **{'.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2'})

    def send_head(self):
        del self.headers['If-Modified-Since']
        del self.headers['If-None-Match']
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def log_message(self, formato, *args):
        sys.stderr.write("  %s\n" % (formato % args))

puerto = int(sys.argv[1])
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', puerto), SinCache) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
PY
