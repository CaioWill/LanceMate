# SPDX-License-Identifier: AGPL-3.0-only
"""Serve the administrative panel on a separate loopback origin."""
from argparse import ArgumentParser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

DIRECTORY = Path(__file__).resolve().parent
ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/index.html": ("index.html", "text/html; charset=utf-8"),
    "/panel.css": ("panel.css", "text/css; charset=utf-8"),
    "/panel.js": ("panel.js", "text/javascript; charset=utf-8"),
    "/capacity-admin.js": ("../../app/core/capacity-admin.js", "text/javascript; charset=utf-8"),
    "/player-find.js": ("../../app/core/player-find.js", "text/javascript; charset=utf-8"),
    "/code-squares.js": ("../../app/core/code-squares.js", "text/javascript; charset=utf-8"),
    "/code-squares.css": ("../../app/core/code-squares.css", "text/css; charset=utf-8"),
    "/admin-panel.js": ("../../app/core/admin-panel.js", "text/javascript; charset=utf-8"),
    "/admin-panel.css": ("../../app/core/admin-panel.css", "text/css; charset=utf-8"),
    "/.env.panel.json": (".env.panel.json", "application/json"),
}


class PanelHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        origin = f"127.0.0.1:{self.server.server_port}"
        if self.headers.get("Host") != origin:
            self.send_error(421)
            return
        asset = ASSETS.get(urlsplit(self.path).path)
        if not asset or not (DIRECTORY / asset[0]).is_file():
            self.send_error(404)
            return
        content = (DIRECTORY / asset[0]).read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", asset[1])
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Security-Policy", "frame-ancestors 'none'")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cross-Origin-Opener-Policy", "same-origin")
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=3794)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), PanelHandler) as server:
        print(f"http://127.0.0.1:{server.server_port}/", flush=True)
        server.serve_forever()
