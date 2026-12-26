# SPDX-License-Identifier: AGPL-3.0-only
"""Build the GitHub Pages artifact without contacting GitHub."""
import argparse
import hashlib
import json
from html import escape
from pathlib import Path
import re
import shutil
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("destination", type=Path, help="Novo diretório para o site")
parser.add_argument("--repository", required=True, help="Conta/repositório no GitHub")
parser.add_argument("--speech", type=Path, help="Pasta com uma pasta por pacote, com o nome da release: fala-en-1/ e vozes-en-1/")
parser.add_argument("--without-speech", action="store_true", help="Monta sem os pacotes: quem tocar em Baixar lê que ainda não está disponível")
parser.add_argument("--online", type=Path, help="Configuração pública do servidor, para o site ter conta. Sem ela, o site sai sem servidor")
options = parser.parse_args()
if not re.fullmatch(r"[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}", options.repository):
    parser.error("Use a conta e o nome exatos do repositório.")

# Only what is already public in the APK goes to the site: the address of the project, its publishable key and what is turned on.
online = None
if options.online:
    given = json.loads(options.online.read_text(encoding="utf-8"))
    flags = {"realtime", "allowSignUp", "emailSignupCode", "emailRecovery", "googleOAuth", "googleSignUp", "reports", "community"}
    if set(given) - flags - {"url", "publishableKey"} or not re.fullmatch(r"https://[a-z0-9]+\.supabase\.co/?", str(given.get("url"))) \
            or not re.fullmatch(r"sb_publishable_[A-Za-z0-9_-]{15,180}", str(given.get("publishableKey"))) \
            or any(type(given[flag]) is not bool for flag in flags & set(given)):
        raise SystemExit("A configuração do servidor não é a pública que o app espera. Nada foi montado.")
    if given.get("allowSignUp") and not (given.get("emailSignupCode") and given.get("emailRecovery")):
        raise SystemExit("Cadastro por e-mail pede o código e a recuperação de senha. Nada foi montado.")
    online = json.dumps(given, separators=(",", ":"))

# Each deploy replaces the whole site. Leaving the package out by accident would take it away from everybody.
listed = root/"app/core/packs-list.js"
packs = {}
if listed.exists() and not options.without_speech:
    packs = {release: pack for release, pack in json.loads(listed.read_text(encoding="utf-8").split("LancePackList=")[1]).items() if pack.get("site")}
    if not options.speech:
        parser.error("Informe --speech PASTA com os pacotes do site, ou --without-speech.")
    for release, pack in packs.items():
        for name, size, digest in pack["files"]:
            data = (options.speech/release/name).read_bytes()
            if len(data) != size or hashlib.sha256(data).hexdigest() != digest:
                raise SystemExit(f"{name} não é o arquivo que o app espera.")

manifest = ElementTree.parse(root/"android/AndroidManifest.xml").getroot()
version = manifest.attrib["{http://schemas.android.com/apk/res/android}versionName"]
github = "https://github.com/" + options.repository
destination = options.destination
destination.mkdir(parents=True, exist_ok=False)
source = root/"website"
template = (source/"index.html").read_text(encoding="utf-8")
# The English course is only announced when it is in the app that goes with the site.
english = (root/"app/raw/english-index.js").exists()
template = re.sub(r"<!--ingles-->(.*?)<!--/ingles-->\n?", r"\1\n" if english else "", template, flags=re.S)
# Who supports the project appears only when the owner turns the place on; the hidden one does not go out.
template = re.sub(r"<!--apoiadores (vazio|ligado)[^\n]*\n(.*?)/apoiadores-->\n?", lambda place: place[2] if place[1] == "ligado" else "", template, flags=re.S)
owner, name = options.repository.split("/")
values = {"version": version, "github": github, "repository": options.repository, "site": f"https://{owner.lower()}.github.io/{name}/"}
# The address and its QR code live in one place, in the app.
share = (root/"app/core/share.js").read_text(encoding="utf-8")
size, drawing = re.search(r'SHARE_QR=\{size:(\d+),path:"([Mhvz0-9 -]+)"\}', share).groups()
values |= {"qrSide": str(int(size) + 8), "qrPath": drawing}
if re.search(r'SHARE_URL="([^"]+)"', share).group(1) != values["site"]:
    print("Aviso: o QR code leva ao site oficial, não a " + values["site"])
for key, value in values.items():
    template = template.replace("{{" + key + "}}", escape(value))
if "{{" in template:
    raise SystemExit("Sobrou uma marca sem valor em website/index.html.")
destination.joinpath("index.html").write_text(template, encoding="utf-8")
destination.joinpath(".nojekyll").touch()
shutil.copytree(source/"assets", destination/"assets")
shutil.copytree(root/"app", destination/"app")
# In the browser the app can go to the home screen and open in its own window. On an iPhone that is the only way to have it, and
# Safari counts what the home screen app keeps apart from the sites it may clean up. The Android and computer apps do not need this.
page = destination/"app/index.html"
text = page.read_text(encoding="utf-8")
mark = '<link rel="icon" href="./raw/lancemate-monogram.svg" type="image/svg+xml">'
if text.count(mark) != 1:
    raise SystemExit("O endereço do ícone mudou em app/index.html. Nada foi montado.")
page.write_text(text.replace(mark, mark + '\n<link rel="manifest" href="./app.webmanifest"><link rel="apple-touch-icon" href="../assets/icon-180.png">'
    '<meta name="apple-mobile-web-app-title" content="LanceMate"><meta name="theme-color" content="#172123">'), encoding="utf-8")
(destination/"app/app.webmanifest").write_text(json.dumps({
    "id": "./", "start_url": "./", "scope": "./", "name": "LanceMate", "short_name": "LanceMate", "lang": "pt-BR",
    "description": "Xadrez e inglês, grátis e sem anúncio.", "display": "standalone", "background_color": "#172123", "theme_color": "#172123",
    "icons": [{"src": f"../assets/icon-{size}.png", "sizes": f"{size}x{size}", "type": "image/png", "purpose": "any"} for size in (192, 512)]
        + [{"src": "../assets/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, ensure_ascii=False), encoding="utf-8")
if online:
    (destination/"app/raw/online.json").write_text(online, encoding="utf-8")
for release, pack in packs.items():
    destination.joinpath(pack["site"]).mkdir(parents=True)
    for name, _, _ in pack["files"]:
        shutil.copyfile(options.speech/release/name, destination/pack["site"]/name)
