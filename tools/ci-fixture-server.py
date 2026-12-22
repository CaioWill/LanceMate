#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Serve app fixtures on loopback; never expose the configured online project."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "app"


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        target = Path(self.translate_path(unquote(urlsplit(self.path).path))).resolve()
        if not target.is_relative_to(ROOT.resolve()) or target == ROOT / "raw/online.json":
            self.send_error(404)
            return None
        return super().send_head()

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
print(f"Serving HTTP on 127.0.0.1 port {server.server_port} ...", flush=True)
server.serve_forever()
