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

Atualizações pelo próprio app: defina `LANCE_UPDATE_REPOSITORY=proprietário/repositório` na compilação e publique, na mesma release, o APK e o manifesto gerado por `tools/write-update-manifest.sh`. O canal beta usa a tag `lance-beta` e o estável `lance-stable`.

## Computador (Linux e Windows)

```sh
cd desktop && npm ci && npm run package -- linux    # ou win32
```

## Site e versão web

```sh
python3 tools/build-website.py site-local --repository CaioWill/LanceMate
```

## Fontes e coleções

`tools/build-fonts.py` regenera os subconjuntos de fontes conferindo o SHA-256 das fontes oficiais. `tools/build-collections.py` atualiza o catálogo depois de editar `app/collections/`.
