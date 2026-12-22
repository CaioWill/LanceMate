# SPDX-License-Identifier: AGPL-3.0-only
"""Build the GitHub Pages artifact without contacting GitHub."""
import argparse
from html import escape
from pathlib import Path
import re
import shutil
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("destination", type=Path, help="Novo diretório para o site")
parser.add_argument("--repository", required=True, help="Conta/repositório no GitHub")
options = parser.parse_args()
if not re.fullmatch(r"[A-Za-z0-9-]{1,39}/[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}", options.repository):
    parser.error("Use a conta e o nome exatos do repositório.")

manifest = ElementTree.parse(root/"android/AndroidManifest.xml").getroot()
version = manifest.attrib["{http://schemas.android.com/apk/res/android}versionName"]
github = "https://github.com/" + options.repository
destination = options.destination
destination.mkdir(parents=True, exist_ok=False)
source = root/"website"
template = (source/"index.html").read_text(encoding="utf-8")
destination.joinpath("index.html").write_text(
    template.replace("{{version}}", escape(version)).replace("{{github}}", escape(github)), encoding="utf-8"
)
destination.joinpath(".nojekyll").touch()
shutil.copytree(source/"assets", destination/"assets")
shutil.copytree(root/"app", destination/"app")
