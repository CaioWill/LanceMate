#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Serve app fixtures on loopback; never expose the configured online project."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit
from io import BytesIO
import json
import sys

ROOT = Path(__file__).resolve().parents[1] / "app"
LAB = "--id01-p4b3" in sys.argv[1:]

def replace_once(text, old, new):
    if text.count(old) != 1:
        raise RuntimeError("ID01-P4B3 fixture anchor changed")
    return text.replace(old, new, 1)

def copy_lab_assets():
    # Do not put the feature in app/, nor offer a URL switch on a normal host.
    data = (ROOT / "core/data.js").read_text()
    data = replace_once(data,
        'return {kind:r.kind,body:b,label,...(v3?{origin:r.documentOrigin}:{})};',
        'return {kind:r.kind,body:b,label,...(v3?{origin:r.documentOrigin}:{}),source:{schema:data.schema,ref:r.ref,revision:r.revision,digest:m.digest,sourceAttribution:r.sourceAttribution,attribution:r.attribution,authorRef:r.authorRef,credit:label||null,sourceRevision:r.sourceRevision,originalDates:{updatedAt:b.updatedAt??null,resolvedAt:b.resolvedAt??null}}};')
    data = replace_once(data, 'const close=dialog.querySelector("#portableReaderClose");close.onclick=()=>dialog.close();',
        'const close=dialog.querySelector("#portableReaderClose");close.onclick=()=>dialog.close();\n        attachPortableCopyLab({dialog,view,s,current,status,close});')
    data = replace_once(data, 'panel.append(group);\n  const opener=group.querySelector("#portableReaderOpen")',
        'group.querySelector("p").append(" "+uiText("Laboratório experimental: a cópia só está disponível offline, sem conta."));\n  panel.append(group);\n  const opener=group.querySelector("#portableReaderOpen")')
    data += "\n" + (ROOT.parent / "tests/integration/id01-p4b3-lab.js").read_text()
    messages = {
        "Laboratório experimental: a cópia só está disponível offline, sem conta.": ["Experimental lab: copying is available only offline, without an account.", "Laboratorio experimental: la copia solo está disponible sin conexión y sin cuenta."],
        "Confirmar nova cópia": ["Confirm new copy", "Confirmar nueva copia"],
        "Será criado um novo estudo local, sem substituir o original. O crédito recebido não será alterado.": ["A new local study will be created without replacing the original. Received credit will not change.", "Se creará un nuevo estudio local sin sustituir el original. El crédito recibido no cambiará."],
        "Use somente versões compatíveis com o formato 2. Exporte um backup e guarde-o fora do aparelho. Versões antigas podem perder a origem.": ["Use only versions supporting backup format 2. Export a backup and keep it off the device. Older versions may lose provenance.", "Usa solo versiones compatibles con el formato de copia 2. Exporta una copia de seguridad y guárdala fuera del dispositivo. Las versiones antiguas pueden perder la procedencia."],
        "Declaro que tenho direito de copiar e utilizar este documento.": ["I declare that I have the right to copy and use this document.", "Declaro que tengo derecho a copiar y utilizar este documento."],
        "Salvar como cópia": ["Save as copy", "Guardar como copia"],
        "Confirmar cópia": ["Confirm copy", "Confirmar copia"],
        "Cópia experimental salva no aparelho.": ["Experimental copy saved on this device.", "Copia experimental guardada en el dispositivo."],
        "Limite de 16 níveis documentais atingido. A consulta continua disponível.": ["The limit of 16 document levels has been reached. Reading remains available.", "Se alcanzó el límite de 16 niveles documentales. La consulta sigue disponible."],
        "Não foi possível criar a cópia. Confira o contexto e reabra o documento.": ["Could not create the copy. Check the context and reopen the document.", "No se pudo crear la copia. Comprueba el contexto y vuelve a abrir el documento."]
    }
    i18n = replace_once((ROOT/"core/i18n.js").read_text(), '  "Dados locais":',
        "".join("  "+json.dumps(k,ensure_ascii=False)+":"+json.dumps(v,ensure_ascii=False)+",\n" for k,v in messages.items())+'  "Dados locais":')
    css = (ROOT/"core/navigation.css").read_text() + """
.portable-copy-lab { margin-top:16px; padding-top:14px; border-top:1px solid var(--line); }
.portable-copy-lab h4 { margin:0 0 8px; }
.portable-copy-lab p { margin:0 0 10px; }
.portable-copy-lab label { display:flex; align-items:center; gap:10px; padding:8px 0; min-height:44px; }
.portable-copy-lab label input { flex:none; width:22px; height:22px; }
#portableCopyStatus { margin:0 0 8px; }
"""
    sw = replace_once((ROOT/"sw.js").read_text(), 'beta72-id01p4d-local', 'beta72-id01p4b3-lab-only')
    return {name:body.encode("utf-8") for name,body in {"core/data.js":data,"core/i18n.js":i18n,"core/navigation.css":css,"sw.js":sw}.items()}

LAB_ASSETS = copy_lab_assets() if LAB else {}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        target = Path(self.translate_path(unquote(urlsplit(self.path).path))).resolve()
        if not target.is_relative_to(ROOT.resolve()) or target == ROOT / "raw/online.json":
            self.send_error(404)
            return None
        relative = target.relative_to(ROOT.resolve()).as_posix()
        if relative in LAB_ASSETS:
            body = LAB_ASSETS[relative]
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(target)) + "; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return BytesIO(body)
        return super().send_head()

server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
print(f"Serving HTTP on 127.0.0.1 port {server.server_port} ...", flush=True)
server.serve_forever()
