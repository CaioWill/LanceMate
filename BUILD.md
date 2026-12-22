# Compilação

## Android

Requisitos: Android SDK platform 35, Build Tools 35.0.0, JDK 17 ou mais novo, Python 3 e `zip`.

```sh
export LANCE_ANDROID_JAR=$ANDROID_HOME/platforms/android-35/android.jar
export LANCE_ANDROID_BUILD_TOOLS=$ANDROID_HOME/build-tools/35.0.0
LANCE_UNSIGNED=1 bash tools/build-apk.sh aprender      # gera release/Lance_Certo_unsigned.apk
```

Para assinar, informe `LANCE_KEYSTORE`, `LANCE_KEY_PASSWORD_FILE`, `LANCE_KEY_ALIAS` e `LANCE_DISTRIBUTION_PROFILE` (`development` ou `private`). A chave fica fora do repositório. O script confere o certificado esperado da edição, para impedir que uma atualização seja assinada por engano com outra chave; quem distribui uma edição própria precisa trocar essa impressão digital e o identificador do pacote.

Servidor online: `local/online.json` é usado quando existe; `LANCE_ONLINE_CONFIG=/caminho/arquivo.json` tem prioridade. O perfil `private` exige um servidor com cadastro público desligado.

O APK assinado sai como `release/LanceMate-vX.Y.Z.apk`, com a versão de `android/AndroidManifest.xml`.

### Atualização pelo próprio app

1. Compile com `LANCE_UPDATE_REPOSITORY=proprietário/repositório`. Sem essa variável, o APK não procura atualizações.
2. Descreva a versão em `CHANGELOG.md`, na seção `## vX.Y.Z`.
3. Gere o manifesto assinado `Lance_Certo_Atualizacao.lcu` com `tools/write-update-manifest.sh`.
4. Publique a release com a tag `vX.Y.Z`, o APK, o `.sha256` e o `.lcu`.

O app consulta `releases/latest` no GitHub, então só enxerga a versão estável mais recente. Rascunhos, pré-lançamentos e tags fora do formato `vX.Y.Z` são recusados.

O manifesto vale por sete dias, para que uma cópia antiga não esconda uma atualização. Para renovar o da versão publicada, sem recompilar o APK:

```sh
bash tools/renew-update.sh dist/LanceMate-v1.0.0.apk CaioWill/LanceMate --publicar
```

Com o manifesto vencido, o app continua funcionando e avisa que a consulta expirou.

## Computador (Linux e Windows)

```sh
cd desktop && npm ci && npm run package -- linux    # ou win32
cd .. && bash desktop/deb.sh                         # release/desktop/LanceMate-vX.Y.Z-linux-amd64.deb
```

O instalador para Windows (`node desktop/windows-installer.mjs`) exige o `makensis` e o pacote `win32` já gerado. O `.deb` e o instalador não têm assinatura digital. O programa do computador apenas avisa sobre versões novas e abre a página da release.

## Site e versão web

```sh
python3 tools/build-website.py site-local --repository CaioWill/LanceMate
```

## Fontes e coleções

`tools/build-fonts.py` regenera os subconjuntos de fontes conferindo o SHA-256 das fontes oficiais. `tools/build-collections.py` atualiza o catálogo depois de editar `app/collections/`.
