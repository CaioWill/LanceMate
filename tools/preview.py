# SPDX-License-Identifier: AGPL-3.0-only
"""Serve the app and explicitly selected beta artifacts on the existing Cloud preview."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import html
import mimetypes
import shutil
from urllib.parse import urlsplit, unquote

root = Path(__file__).resolve().parents[1]
beta = 18
artifacts = {
    "Lance_Certo_Aprender_1.5-beta{}.apk": "APK para Android",
    "Lance_Certo_Android_1.5-beta{}.zip": "APK compactado",
    "Lance_Certo_Web_1.5-beta{}.zip": "Pacote web offline",
    "Lance_Certo_Fonte_1.5-beta{}.zip": "Código-fonte e testes",
}
files = {
    **{template.format(beta): label for template, label in artifacts.items()},
    "SHA256SUMS.txt": "SHA-256 dos arquivos",
    "PLANS.md": "Progresso e próximos passos",
    "taticas-lichess-v1.json": "Coleção Táticas do Lichess",
    "xadrez-classico-v1.json": "Coleção Xadrez clássico · Xeque duplo",
}
archived = {template.format(version) for version in range(11, beta) for template in artifacts}
mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("text/javascript", ".mjs")
mimetypes.add_type("application/vnd.android.package-archive", ".apk")
mimetypes.add_type("application/octet-stream", ".onnx")

class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        path=unquote(urlsplit(self.path).path)
        if path=="/":
            links=''.join(f'<li><a href="/baixar/{html.escape(name)}">{html.escape(label)}</a></li>' for name,label in files.items())
            document=('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" '
                'content="width=device-width,initial-scale=1"><title>Lance Certo 1.5 beta</title>'
                '<style>body{font:1rem system-ui;max-width:34rem;margin:4rem auto;padding:0 1rem;'
                'background:#eef2ef;color:#16261e}main{background:white;padding:1.5rem;border-radius:1rem}'
                'li{margin:.8rem 0}a{color:#176740}</style><main><h1>Lance Certo 1.5 beta</h1>'
                '<a href="/beta/">Abrir aplicativo no navegador</a><ul>'+links+'</ul></main>').encode()
            from io import BytesIO
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length",str(len(document)))
            self.end_headers()
            return BytesIO(document)
        if path.startswith("/baixar/"):
            name=path[len("/baixar/"):]
            if name not in files and name not in archived:
                self.send_error(404)
                return None
            directory=root/"app"/"collections" if name.endswith(".json") else root if name=="PLANS.md" else root/"release"
            file=directory/name
            try:
                handle=file.open("rb")
            except FileNotFoundError:
                self.send_error(404)
                return None
            self.send_response(200)
            self.send_header("Content-Type", mimetypes.guess_type(name)[0] or "application/octet-stream")
            self.send_header("Content-Length", str(file.stat().st_size))
            self.send_header("Content-Disposition", f'attachment; filename="{name}"')
            self.send_header("X-Content-Type-Options","nosniff")
            self.end_headers()
            return handle
        if path=="/beta" or path.startswith("/beta/"):
            return super().send_head()
        self.send_error(404)
        return None

    def translate_path(self,path):
        request=unquote(urlsplit(path).path)
        relative=request.removeprefix("/beta/").lstrip("/")
        if request=="/beta":
            relative=""
        candidate=(root/"app"/relative).resolve()
        if not candidate.is_relative_to(root/"app"):
            return str(root/"app"/".not-found")
        return str(candidate)

    def list_directory(self,path):
        self.send_error(404)
        return None

    def copyfile(self,source,output):
        try:
            shutil.copyfileobj(source,output,1024*1024)
        except (BrokenPipeError,ConnectionResetError):
            pass

parser=argparse.ArgumentParser()
parser.add_argument("--port",type=int,default=3000)
args=parser.parse_args()
ThreadingHTTPServer(("0.0.0.0",args.port),Handler).serve_forever()
