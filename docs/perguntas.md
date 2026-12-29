# Perguntas frequentes

## Quanto custa?

Nada. Não há plano pago, anúncio nem compra dentro do app, e o código é aberto. A licença garante que continue assim para qualquer cópia.

## Como apoiar o LanceMate?

No app, em Mais, toque em **Apoiar o LanceMate**. A tela mostra para onde vai o dinheiro e quanto falta em cada meta. A doação acontece fora do app: por Pix, no [LivePix](https://livepix.gg/lancemate), ou por cartão, no [GitHub Sponsors](https://github.com/sponsors/CaioWill). Apoiar é opcional e não libera nenhuma função: o app é igual para todo mundo.

Quem quiser recebe um agradecimento no perfil. Entre na sua conta, abra a mesma tela e toque em **Já apoiei**. A equipe confere à mão, porque o Pix e o GitHub não dizem qual é a sua conta no app. Quem apoiou uma vez ganha a conquista Apoiador. Quem apoia todo mês ganha também a conquista Patrocinador e um selo no nome, até a data marcada. O valor nunca aparece, e dá para desligar o selo no perfil.

## É seguro instalar fora da loja?

O APK só vem da página de [versões](https://github.com/CaioWill/LanceMate/releases/latest) deste projeto. O código que gera o arquivo está aqui, para quem quiser ler. Cada versão traz um arquivo `.sha256`: compare com o que você baixou.

```sh
sha256sum -c LanceMate-vX.Y.Z.apk.sha256
```

Não instale LanceMate enviado por mensagem ou por outro site.

## Por que o Android mostra um aviso ao instalar?

O Android avisa sempre que um app vem de fora da loja. O Google Play Protect também pode dizer que não conhece o desenvolvedor, porque o app não está na Play Store e tem poucas instalações. O aviso não quer dizer que ele achou um vírus. Se o aviso disser que o app é **prejudicial**, não instale e [conte para nós](https://github.com/CaioWill/LanceMate/issues).

## Meus dados saem do celular?

Sem conta, partidas, progresso, anotações e preferências ficam no aparelho. Com conta, uma cópia privada vai para ela, e você pode desligar em Sincronização. O app não tem telemetria nem rastreador. Ele só usa a internet para o que você liga ou toca:

- procurar versão nova, no GitHub;
- buscar suas partidas públicas no Lichess ou no Chess.com;
- ver transmissões e procurar torneios e jogadores no Lichess;
- conta e partidas pela internet, se você criar uma conta.

O texto completo está em [Privacidade](../PRIVACY.md).

## Funciona sem internet?

Sim. Jogar, analisar, estudar e o tutor funcionam sem internet no Android e no computador. No navegador, abra uma vez com internet e espere carregar.

## Funciona no iPhone?

Não há app para iPhone. A [versão do navegador](https://caiowill.github.io/LanceMate/app/) deve abrir no Safari atual, mas ainda não foi testada num iPhone de verdade. Se você testar, conte como foi.

## E no Windows?

Não há instalador para Windows. Use a versão do navegador.

## Qual Android eu preciso?

Android 8 ou mais novo, com o Android System WebView atualizado (versão 111 ou mais nova). Se ele estiver antigo, atualize pela Play Store.

## Posso jogar com outras pessoas pela internet?

Sim, com uma conta, que é grátis, no app do Android ou no navegador. O app do Linux ainda não tem contas. Sem conta dá para jogar contra o app, com outra pessoa no mesmo aparelho e, com um celular Android ou um computador abrindo as salas, na rede de casa.

## Como crio uma conta?

No app do Android ou no navegador, toque em **Criar conta** na primeira tela, em Meu perfil ou em Configurações → Conta e dados. Dá para usar o Google ou o seu e-mail. Pelo e-mail, chegam 6 números para digitar no app. Se não chegarem, olhe também o spam: quem envia é `lancemate.app@gmail.com`.

## Por que a conta é só para maiores de 18 anos?

Por causa da lei que protege crianças e adolescentes na internet. Contas de menores precisam ser ligadas à de um responsável, e o LanceMate ainda não tem isso. O app faz a pergunta e não guarda a resposta. Aulas, exercícios, inglês e partidas contra o app funcionam sem conta.

## O tutor usa inteligência artificial?

O tutor não conversa e não usa IA que escreve texto. O motor de xadrez encontra o erro, o app confere no tabuleiro o que aconteceu, e as explicações foram escritas antes. O adversário Maia é uma rede neural treinada em partidas de pessoas, e roda no próprio aparelho.

## Como é o curso de inglês?

É para quem fala português e vai do começo ao avançado (A1 a C1). Você escreve frases inteiras, e o tutor marca o que saiu errado e explica em português. Há cartões com desenho, histórias, livros, uma série para ouvir e revisão no dia certo. Para trocar de curso, toque no desenho do cavalo no alto da tela.

Três partes são downloads opcionais: as vozes, a pronúncia e a ligação. Depois de baixadas, funcionam sem internet.

## Na ligação em inglês, quem responde é uma pessoa?

Não. São personagens do app, e quem escreve as respostas é uma inteligência artificial que roda dentro do aparelho. Ela pode errar. O som e o texto somem quando a ligação termina. Só existe no Android, em aparelhos com memória suficiente, e o app confere isso antes de baixar.

## Um professor revisou o conteúdo?

Não. Os lances e as avaliações foram conferidos por programas; a didática ainda não passou por professor de xadrez, nem o curso de inglês por professor de inglês. Se você ensina uma das duas coisas, sua leitura vale muito: veja [Como contribuir](../CONTRIBUTING.md).

## Perco meu progresso se trocar de celular?

Não. Com conta, entre no aparelho novo com a Sincronização ligada, e o progresso aparece sozinho. Sem conta, antes de trocar, vá em Configurações → Conta e dados e exporte um backup. No aparelho novo, restaure o arquivo.
