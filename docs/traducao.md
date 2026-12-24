# Tradução

O app fala português do Brasil, inglês e espanhol. O português é o original: a própria frase em português é a chave da tradução.

## Textos das telas

Ficam em `app/core/i18n.js` e, para telas mais novas, no fim do arquivo da própria tela:

```js
Object.assign(UI_MESSAGES,{
  "Jogar de novo":["Play again","Jugar de nuevo"]
});
```

A primeira posição é inglês, a segunda é espanhol. O que está entre chaves, como `{count}`, é trocado pelo app e precisa aparecer igual nas três línguas.

Para corrigir uma tradução, procure a frase em português e altere só a língua errada.

## Textos de xadrez

Ficam em `content/`. Cada campo tem três linhas: português, inglês e espanhol. Veja [Conteúdo](conteudo.md).

## Site

As frases do site estão em `website/assets/site.js`, na ordem português, inglês e espanhol.

## Conferir

```sh
node tests/error-messages.cjs        # frases sem tradução ou repetidas
node tools/check-chess-content.cjs   # conteúdo sem um dos idiomas
```

Depois troque o idioma em Configurações e olhe a tela num celular: inglês e espanhol costumam ocupar mais espaço.

## Um idioma novo

Ainda não há como acrescentar um quarto idioma só com um arquivo. Se você quer ajudar com isso, abra uma ideia nas issues antes de começar.
