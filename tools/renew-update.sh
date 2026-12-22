#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# The signed update manifest is valid for one year. This signs a fresh one for the APK
# that is already published. The APK itself does not change.
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 || ( $# == 3 && "$3" != --publicar ) ]]; then
  echo 'Uso: bash tools/renew-update.sh APK proprietário/repo [--publicar]' >&2
  exit 2
fi
apk=$(realpath "$1")
repository=$2
cd "$(dirname "$0")/.."

name=$(basename "$apk")
[[ "$name" =~ ^LanceMate-(v[0-9]+\.[0-9]+\.[0-9]+)\.apk$ ]] || { echo 'O APK deve se chamar LanceMate-vX.Y.Z.apk.' >&2; exit 2; }
tag=${BASH_REMATCH[1]}
notes=$(mktemp "${TMPDIR:-/tmp}/lance-notes.XXXXXXXX")
trap 'rm -f -- "$notes"' EXIT
bash tools/release-notes.sh "$tag" --simples > "$notes"

LANCE_UPDATE_ISSUED=$(date +%s)
LANCE_UPDATE_COMMIT=$(git rev-parse --verify "$tag^{commit}")
export LANCE_UPDATE_ISSUED LANCE_UPDATE_COMMIT LANCE_UPDATE_STATE=active
export LANCE_UPDATE_SEQUENCE="$LANCE_UPDATE_ISSUED" LANCE_UPDATE_EXPIRES=$((LANCE_UPDATE_ISSUED + 365*86400))
manifest="$(dirname "$apk")/Lance_Certo_Atualizacao.lcu"
bash tools/write-update-manifest.sh "$apk" "$repository" stable "$notes" > "$manifest.novo"
mv -- "$manifest.novo" "$manifest"
if [[ "${3:-}" == --publicar ]]; then
  gh release upload "$tag" "$manifest" --repo "$repository" --clobber
fi
date -d "@$LANCE_UPDATE_EXPIRES" "+Manifesto de $tag válido até %d/%m/%Y %H:%M"
