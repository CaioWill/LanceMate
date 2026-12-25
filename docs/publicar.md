# Publicar

Para quem gera os arquivos que as pessoas baixam. Para só usar ou mudar o app no navegador, leia [Começar](comecar.md).

## Android

Você precisa do Android SDK (platform 35 e Build Tools 35.0.0), JDK 17 ou mais novo, Python 3 e `zip`.

```sh
export LANCE_ANDROID_JAR=$ANDROID_HOME/platforms/android-35/android.jar
export LANCE_ANDROID_BUILD_TOOLS=$ANDROID_HOME/build-tools/35.0.0
LANCE_UNSIGNED=1 bash tools/build-apk.sh aprender
```

O resultado é `release/Lance_Certo_unsigned.apk`. Ele ainda não instala: falta a assinatura.

Para assinar, informe `LANCE_KEYSTORE`, `LANCE_KEY_PASSWORD_FILE`, `LANCE_KEY_ALIAS` e `LANCE_DISTRIBUTION_PROFILE` (`development` ou `private`). A chave fica fora do repositório. O script confere a impressão digital esperada, para que uma versão não saia com a chave errada. Quem distribui uma edição própria precisa trocar essa impressão e o identificador do pacote.

O APK assinado sai como `release/LanceMate-vX.Y.Z.apk`, com a versão de `android/AndroidManifest.xml`.

Se existir `local/online.json`, o APK sai ligado àquele servidor. `LANCE_ONLINE_CONFIG=/caminho/arquivo.json` tem prioridade. O perfil `private` só aceita `"allowSignUp":true` junto com `emailSignupCode` e `emailRecovery`: sem o código por e-mail e sem o jeito de trocar a senha, o app não oferece criar conta. `googleSignUp` oferece criar conta com o Google. Antes de ligar, veja [Contas novas](../online/README.md#contas-novas).

## Uma versão nova

1. Atualize a versão em `android/AndroidManifest.xml` e `VERSION` em `app/sw.js`.
2. Descreva o que mudou em `CHANGELOG.md`, na seção `## vX.Y.Z`.
3. Rode `node tools/build-test-areas.cjs`, que marca as áreas que mudaram para o teste no aparelho.
4. Escreva em `app/core/whats-new.js` a versão e até cinco linhas curtas do que mudou, nas três línguas. É o que aparece na primeira abertura depois de atualizar.
5. Compile com `LANCE_UPDATE_REPOSITORY=proprietário/repositório`. Sem essa variável, o APK não procura atualizações.
6. Gere o manifesto assinado `Lance_Certo_Atualizacao.lcu` com `tools/write-update-manifest.sh`.
7. Publique a release com a tag `vX.Y.Z`, o APK, o `.deb`, os `.sha256` e o `.lcu`.
8. Publique o site de novo. Os botões de baixar passam a apontar para a versão nova sozinhos.

O app consulta `releases/latest` no GitHub, então só enxerga a versão estável mais recente. Rascunhos, pré-lançamentos e tags em outro formato são recusados.

O manifesto vale por um ano. Se nenhuma versão nova sair nesse prazo, renove o da versão publicada, sem recompilar:

```sh
bash tools/renew-update.sh dist/LanceMate-vX.Y.Z.apk CaioWill/LanceMate --publicar
```

Com o manifesto vencido, o app continua funcionando e só deixa de oferecer aquela versão.

## Computador

```sh
cd desktop && npm ci && npm run package -- linux
cd .. && bash desktop/deb.sh
```

O resultado é `release/desktop/LanceMate-vX.Y.Z-linux-amd64.deb`. Para Windows existe `node desktop/windows-installer.mjs`, que pede o `makensis` e o pacote `win32` já gerado, mas nenhum instalador para Windows é publicado hoje. O `.deb` não tem assinatura digital.

## Site

O site só tem conta quando recebe a configuração pública do servidor, a mesma do APK: `--online ARQUIVO` no programa, ou a variável `LANCE_SITE_ONLINE` do repositório no workflow. Antes, o servidor precisa aceitar o endereço do site: a origem em `LANCE_WEB_ORIGINS` e o retorno do Google (`app/raw/google-callback.html[?]flow=*`) em Redirect URLs. Tudo o que for publicado no mesmo endereço `usuario.github.io` divide a memória do navegador com o app: não ponha ali páginas de terceiros.

```sh
python3 tools/build-website.py site-local --repository CaioWill/LanceMate --without-speech
python3 -m http.server 3790 --directory site-local
```

Os pacotes opcionais, como o da fala em inglês (46 MB) e o das 16 vozes (72 MB), ficam cada um em uma release com o nome dele, como `fala-en-1`. A lista, com bytes e SHA-256, é `app/core/packs-list.js`. O app Android e o programa de computador baixam direto da release, com pausa e continuação. Uma página não consegue ler a resposta do Releases; por isso o navegador baixa do site, das pastas `fala/en-1/` e `vozes/en-1/`. Cada publicação troca o site inteiro, e o workflow põe os arquivos de volta toda vez. Para montar com eles aqui, troque `--without-speech` por `--speech PASTA`, com uma pasta por release dentro dela. O programa confere o tamanho e o SHA-256 de cada arquivo. Pacote sem `site` na lista só existe nos aplicativos.

A pasta `site-local` recebe o site e a versão web do app. No GitHub, o workflow **Preparar site do LanceMate** faz o mesmo e só publica com a opção marcada.

A ligação em inglês usa dois pacotes a mais, `ligacao-en-1` (1,05 GB) e `ouvido-en-1` (136 MB), só no app Android. O programa que roda o modelo vai dentro do APK. Para prepará-lo, baixe `llama-b13664-bin-android-arm64.tar.gz` da release oficial do llama.cpp e rode:

```sh
python3 tools/prepare-call.py llama-b13664-bin-android-arm64.tar.gz PASTA
LANCE_CALL_PROGRAM=PASTA bash tools/build-apk.sh aprender
```

Sem `LANCE_CALL_PROGRAM`, o APK sai sem a ligação, e o curso não mostra nada dela. A release `ligacao-en-1` leva junto a licença do modelo, `legal/LFM-Open-License-1.0.txt`.

As vozes em português usam o pacote `vozes-pt-1` (145 MB), só no app Android. A biblioteca que roda o modelo vai dentro do APK. Para prepará-la, baixe `sherpa-onnx-static-link-onnxruntime-2.0.4.aar` da release oficial do sherpa-onnx e rode:

```sh
python3 tools/prepare-voice.py sherpa-onnx-static-link-onnxruntime-2.0.4.aar PASTA
LANCE_VOICE_LIBRARY=PASTA bash tools/build-apk.sh aprender
```

Sem `LANCE_VOICE_LIBRARY`, o APK sai sem essas vozes, e o tutor lê com a voz do aparelho. A release `vozes-pt-1` leva junto a licença e o aviso de que os arquivos foram modificados. Ao assinar um APK com `LANCE_UPDATE_REPOSITORY`, a montagem para se faltar a biblioteca das vozes ou o programa da ligação.

## Fontes e coleções

`tools/build-fonts.py` refaz os subconjuntos de fontes conferindo o SHA-256 das fontes oficiais. `tools/build-collections.py` atualiza o catálogo depois de editar `app/collections/`.
