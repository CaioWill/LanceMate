#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
set -euo pipefail
cd "$(dirname "$0")/.."
bundle='release/desktop/Lance Certo-linux-x64'
test -x "$bundle/lance-certo"
version=$(node -p 'require("./desktop/package.json").version')
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
output="release/desktop/LanceMate-v${version}-linux-amd64.deb"
stage=$(mktemp -d)
trap 'rm -r -- "$stage"' EXIT

mkdir -p "$stage/DEBIAN" "$stage/usr/lib/lance-certo" "$stage/usr/share/applications"
cp -a "$bundle/." "$stage/usr/lib/lance-certo/"
mkdir -p "$stage/usr/share/icons/hicolor/scalable/apps"
cp app/raw/lancemate-monogram.svg "$stage/usr/share/icons/hicolor/scalable/apps/br.com.lancecerto.desktop.svg"
cat > "$stage/DEBIAN/control" <<CONTROL
Package: lance-certo
Version: $version
Architecture: amd64
Section: games
Priority: optional
Maintainer: LanceMate
Homepage: https://github.com/CaioWill/LanceMate
Depends: libasound2t64 | libasound2, libatk-bridge2.0-0t64 | libatk-bridge2.0-0, libatk1.0-0t64 | libatk1.0-0, libc6, libcairo2, libcups2t64 | libcups2, libdbus-1-3, libdrm2, libexpat1, libgbm1, libglib2.0-0t64 | libglib2.0-0, libgtk-3-0t64 | libgtk-3-0, libnspr4, libnss3, libpango-1.0-0, libx11-6, libxcb1, libxcomposite1, libxdamage1, libxext6, libxfixes3, libxkbcommon0, libxrandr2
Description: Plataforma de xadrez e aprendizado offline
 Inclui o aplicativo LanceMate, os motores locais e o currículo interativo.
CONTROL
cat > "$stage/usr/share/applications/br.com.lancecerto.desktop" <<'DESKTOP'
[Desktop Entry]
Name=LanceMate
Comment=Plataforma de xadrez e aprendizado
Exec=/usr/lib/lance-certo/lance-certo
Icon=br.com.lancecerto.desktop
Terminal=false
Type=Application
Categories=Game;BoardGame;Education;
DESKTOP
# mktemp and the packager create private folders; an installed app must be readable by every user.
chmod -R u=rwX,go=rX "$stage"
chmod 4755 "$stage/usr/lib/lance-certo/chrome-sandbox"
dpkg-deb --root-owner-group -Zzstd -z9 --build "$stage" "$output"
(cd "$(dirname "$output")" && sha256sum "$(basename "$output")" > "$(basename "$output").sha256")
echo "$output"
