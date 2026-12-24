# Como contribuir

Obrigado por querer ajudar. Você não precisa ser programador nem jogar bem xadrez.

## Sem programar

- **Conte um erro.** Abra uma [issue](https://github.com/CaioWill/LanceMate/issues/new/choose) e diga o que fez, o que esperava e o que aconteceu. Uma foto da tela ajuda.
- **Teste no seu celular.** Diga o modelo, a versão do Android e o que ficou estranho.
- **Corrija um texto.** Uma frase confusa numa aula, uma tradução que soa errada, uma variante duvidosa.
- **Escreva conteúdo.** Um exercício, uma aula, um estudo de posição. Veja [Conteúdo](docs/conteudo.md).
- **Ensina xadrez?** Nenhum professor revisou as aulas ainda. Sua leitura é a ajuda mais difícil de conseguir.

Está sem ideia? Há uma lista em [Primeiras tarefas](docs/primeiras-tarefas.md).

## Seu primeiro pull request

1. Toque em **Fork** no GitHub e clone a sua cópia.
2. Abra o app no computador com os três comandos de [Começar](docs/comecar.md).
3. Crie um ramo: `git switch -c corrige-texto-da-aula`.
4. Faça uma mudança só. Mudança pequena é lida e aceita mais rápido.
5. Rode as conferências rápidas de [Testes](docs/testes.md).
6. Salve com `git commit -s`. O `-s` acrescenta seu nome e confirma que você pode ceder o material.
7. Envie com `git push -u origin corrige-texto-da-aula` e abra o pull request. O modelo pergunta o que mudou e o que você testou.

Travou em algum passo? Abra o pull request mesmo assim e escreva onde parou.

## Padrão dos commits

Uma linha em português, no presente, dizendo o que muda para quem usa:

```text
Tutor: explica a cravada com a peça certa
Aulas: corrige a legenda do diagrama de Philidor
```

## O que é aceito

- Correções, com a forma de reproduzir o problema.
- Conteúdo próprio, com a fonte das posições que vieram de outro lugar.
- Melhorias que deixam uma tela mais simples ou mais acessível.
- Funções novas, depois de uma conversa numa issue.

## O que não é aceito

- Anúncio, rastreador, telemetria ou serviço pago.
- Texto, diagrama ou comentário copiado de livro, curso, vídeo ou site.
- Biblioteca nova sem necessidade clara. O app funciona sem internet e precisa continuar leve.
- Ajuda do motor em partidas online.
- Segredo, senha, chave ou dado pessoal em arquivo, print ou log.

## Licenças

Código entra sob [AGPL-3.0-only](LICENSE). Textos, posições e ilustrações entram sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Falhas de segurança seguem outro caminho: veja [SECURITY.md](SECURITY.md). A convivência segue o [código de conduta](CODE_OF_CONDUCT.md).
