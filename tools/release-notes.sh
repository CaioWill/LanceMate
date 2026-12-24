#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# Prints one version's section from CHANGELOG.md. With --simples, drops the Markdown marks for the
# Android dialog, which shows plain text.
set -euo pipefail
[[ $# -ge 1 && $# -le 2 && "$1" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ && "${2:---simples}" == --simples ]] || {
  echo 'Uso: bash tools/release-notes.sh vX.Y.Z [--simples]' >&2; exit 2; }
awk -v heading="## $1" '
  $0 == heading || index($0, heading " — ") == 1 { selected = 1; next }
  selected && /^## / { exit }
  selected && (NF || started) { print; started = 1 }
  END { if (!started) exit 1 }
' "$(dirname "$0")/../CHANGELOG.md" | if [[ "${2:-}" == --simples ]]; then sed -e 's/^### *//' -e 's/^- /• /' -e 's/[`*]//g'; else cat; fi
