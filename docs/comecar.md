# Começar

Do clone ao app aberto em cinco minutos. Você precisa de Git, Python 3 e um navegador atual. Não há etapa de compilação nem pacote para instalar.

```sh
git clone --depth 1 https://github.com/CaioWill/LanceMate.git
cd LanceMate
python3 -m http.server 3780 --directory app
```

Abra `http://localhost:3780/`. O app inteiro roda daí: tabuleiro, motores, aulas e puzzles.

## Mudar uma coisa e ver

1. Abra `app/core/learning-home.js` e troque um texto entre aspas dentro de `uiText("…")`.
2. Recarregue a página.

Se a mudança não aparecer, o navegador está usando a cópia guardada para funcionar sem internet. Use uma janela anônima, ou marque **Bypass for network** em DevTools → Application → Service workers.

## Conferir antes de enviar

Com Node.js 22 ou mais novo:

```sh
node tests/asset-lists.cjs
node tests/error-messages.cjs
node tools/check-chess-content.cjs
```

Eles levam poucos segundos e não pedem instalação. Os testes que abrem o navegador estão em [Testes](testes.md).

## Para onde ir

- Como as partes conversam: [Arquitetura](arquitetura.md).
- Escrever conteúdo de xadrez: [Conteúdo](conteudo.md).
- Enviar a mudança: [Como contribuir](../CONTRIBUTING.md).
