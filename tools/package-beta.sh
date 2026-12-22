#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."
version=$(python3 -c 'from xml.etree import ElementTree; print(ElementTree.parse("android/AndroidManifest.xml").getroot().attrib["{http://schemas.android.com/apk/res/android}versionName"])')
sha_file="release/SHA256SUMS_${version}.txt"
apk="release/Lance_Certo_Aprender_${version}.apk"
while IFS= read -r -d '' file; do
  cmp <(unzip -p "$apk" "assets/${file#app/}") "$file"
done < <(printf '%s\0' app/index.html; find app/core app/runtime app/raw -type f -print0)
temp=$(mktemp -d "${TMPDIR:-/tmp}/lance-beta-archive.XXXXXXXX")
trap 'rm -r -- "$temp"' EXIT
python3 - "$temp" "$apk" <<'PY'
from pathlib import Path
from sys import argv
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

destination, apk = map(Path, argv[1:])
version = apk.stem.removeprefix("Lance_Certo_Aprender_")
source = """
AGENTS.md PLANS.md GOAL_02.md BASELINE_02.md CURRICULUM.md STATUS.md HANDOFF.md BUILD.md PROMPT_RETOMADA.md README.md DISTRIBUTION.md INTEGRACAO_LANCEMATE.md LICENSE THIRD_PARTY_NOTICES.md
CONTENT_SOURCES.md PRIVACY.md SECURITY.md CHANGELOG.md CONTRIBUTING.md
CODE_OF_CONDUCT.md .gitignore .github app android desktop tools tests online legal website
""".split()
excluded_components = {"node_modules", ".temp", "__pycache__"}
excluded_suffixes = {".p12", ".jks", ".keystore", ".pyc"}

def permitted(path):
    return (not excluded_components.intersection(path.parts)
            and path.suffix not in excluded_suffixes
            and not path.name.startswith(".env") and not path.name.endswith("-build.log"))

def members(roots):
    for item in map(Path, roots):
        for path in (item.rglob("*") if item.is_dir() else (item,)):
            if permitted(path) and path.is_file():
                if path.is_symlink():
                    raise ValueError(f"Unexpected symbolic link: {path}")
                yield path

def package(label, files, compression, flatten=False):
    output = destination / f"Lance_Certo_{label}_{version}.zip"
    with ZipFile(output, "w") as archive:
        for path in sorted(files):
            member = ZipInfo(path.name if flatten else path.as_posix(), (1980, 1, 1, 0, 0, 0))
            member.create_system = 3
            executable = bool(path.stat().st_mode & 0o111)
            member.external_attr = (0o100755 if executable else 0o100644) << 16
            archive.writestr(member, path.read_bytes(), compress_type=compression)

package("Android", (apk,), ZIP_STORED, flatten=True)
package("Web", members(("app",)), ZIP_DEFLATED)
package("Fonte", members(source), ZIP_DEFLATED)
PY
mv "$temp/"*.zip release/
(cd release && sha256sum "${apk#release/}" "Lance_Certo_Android_${version}.zip" "Lance_Certo_Web_${version}.zip" "Lance_Certo_Fonte_${version}.zip") > "$sha_file"
unzip -tq "release/Lance_Certo_Web_${version}.zip"
unzip -tq "release/Lance_Certo_Fonte_${version}.zip"
