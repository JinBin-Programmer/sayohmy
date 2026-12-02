#!/bin/sh
# 本地打开编辑器：./serve.sh 然后浏览器开 http://localhost:8000
# 加了 no-cache：改了文件刷新就能看到，不会拿到浏览器缓存的旧版
cd "$(dirname "$0")" && exec python3 - "${1:-8000}" <<'PY'
import sys, http.server
class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
port = int(sys.argv[1])
print(f'购买页：http://localhost:{port}   编辑器：http://localhost:{port}/editor.html', flush=True)
http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
PY
