#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# Prints one version's section from CHANGELOG.md.
set -euo pipefail
[[ $# == 1 && "$1" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo 'Uso: bash tools/release-notes.sh vX.Y.Z' >&2; exit 2; }
awk -v heading="## $1" '
  $0 == heading || index($0, heading " — ") == 1 { selected = 1; next }
  selected && /^## / { exit }
  selected && (NF || started) { print; started = 1 }
  END { if (!started) exit 1 }
' "$(dirname "$0")/../CHANGELOG.md"
