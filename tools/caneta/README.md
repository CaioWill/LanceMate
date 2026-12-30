# Laboratório de escrita do LanceMate

Etapa 1, separada do curso. O curso usa uma integração própria e o pacote é opcional. O APK de teste tem outro identificador, não requer internet nem microfone e não usa a assinatura de produção. A variante QA inclui depuração do WebView e usa um terceiro identificador. Não a distribua.

## Sessão no tablet

1. Abra **LanceMate · Caneta 142**. Copie as 30 frases em letra normal, inclusive as que contêm erros de propósito. Não treine a sua letra para agradar ao leitor.
2. Aguarde “Li isto”. Se estiver igual à sua letra, confirme. Se estiver diferente, use **Li errado** e digite o que escreveu. Se você escreveu algo diferente da frase exibida, o que vale é a sua escrita. Para medir o primeiro resultado, prefira registrar a divergência antes de apagar e reescrever.
3. Experimente a borracha da tela e o botão da caneta sobre um traço. A seção “Leitura, caneta e privacidade” indica se a página recebeu o botão. Canetas passivas precisam do modo de toque. Nesse modo o dedo também desenha.
4. Pause e retome no mesmo app. Ao concluir, compare os números exibidos. São duas leituras da mesma tinta, com e sem o modelo de caracteres. Espaços, pontuação, maiúsculas e quebras de linha contam. Anote a taxa de erro, as frases exatas e o tempo. Não é preciso enviar traços. Guarde os exemplos no aplicativo até decidir se vai treinar.

O laboratório guarda cada exemplo confirmado e o rascunho no armazenamento local do WebView. Se faltar espaço, surge um aviso. Desinstalar o laboratório, limpar o armazenamento ou usar “Apagar meus dados de escrita” pode apagar a sessão. Não existe cópia na conta. Abrir o HTML em outro navegador cria uma sessão independente.

## Revisão 2

Segurar o botão lateral durante a escrita ativa a borracha temporária. Ao soltar, a ferramenta selecionada volta a valer. O círculo indica o ponto de contato e o alcance da borracha por traço. Os quatro ícones selecionam a caneta e a borracha ou permitem desfazer e limpar. Toque duas vezes no ícone da caneta para escolher uma esferográfica, uma pena de tinteiro ou um pincel. Há cinco cores e ajuste de espessura. As escolhas afetam somente os próximos traços. O reconhecimento continua independente da cor e da espessura.

Ao completar o roteiro, a pauta livre permite rabiscar sem recomeçar. O botão de resultado reabre as medidas. A pauta livre usa uma chave local separada e não grava nem acrescenta exemplos à sessão. A exclusão geral continua apagando os exemplos, preferências e rascunhos.

## Leitura e limites

A cada pausa de 500 ms, apenas as linhas alteradas são enviadas para um Worker com uma revisão por linha. O Worker descarta a frase de referência por construção, pois só recebe bytes do modelo e traços com coordenadas, pressão e tempo. A confirmação permanece desativada enquanto a leitura muda. Não há avaliação, envio automático, comparação com o gabarito, lista de palavras, serviço externo ou ajuste do modelo. O decodificador de caracteres ainda pode confundir letras e espaços. A saída bruta fica disponível para comparação.

A pauta tem quatro linhas. O início de cada traço determina a linha. A borracha remove traços inteiros tocados. Android, o driver e o WebView podem consumir o botão antes de a página recebê-lo. A simulação de um evento não comprova o funcionamento do botão físico. Na revisão 2, o WebView recebe os contatos da caneta sobre a pauta antes do tratamento padrão do navegador e encaminha os pontos e o estado dos botões para a página. O toque fora da pauta continua com o WebView. A rejeição de palma depende também do aparelho. O alfabeto é para respostas em inglês.

## Fontes e reprodução

- LanceMate, AGPL-3.0-only. Adaptador e interface em worker.js, lab.js, page.html e tablet/.
- [Grape 3.0 de Joost](https://github.com/Joost-8/Grape/tree/1ca7e4a), Apache-2.0. O arquivo original tem 5.689.784 bytes. SHA-256 `43db407cee241db9ec009a0469e370c5cc68f37568352d6739f46ccf02701692`. Distribuir o modelo com grape/LICENSE e grape/NOTICE, incorporados também à página gerada.
- [FineNotes de Joost](https://github.com/Joost-8/FineNotes/tree/47f9017/src/recognition/hwr), GPL-3.0-or-later. Subconjunto TypeScript em finenotes/src/recognition/hwr. Em tune.ts, LanceMate adicionou a comparação com os pesos personalizados e a leitura da reserva com as mesmas opções do curso. A seleção de módulos e o adaptador para a interface do LanceMate ficam fora dos arquivos originais. leitor.js é a compilação com o adaptador e inclui a indicação de origem. Não há dados de penStroke nem código do Readest.

Na raiz do repositório, com Node 22 e npm, instale o compilador apenas em uma pasta temporária. Quem recebeu o arquivo de fontes pode usar a cópia de grape-3.0.bin que acompanha as licenças em vez de baixar novamente.

```bash
tmp=$(mktemp -d)
npm install --prefix "$tmp" --no-save esbuild@0.25.12
curl -fL https://raw.githubusercontent.com/Joost-8/Grape/1ca7e4a/grape-3.0.bin -o "$tmp/grape-3.0.bin"
NODE_PATH="$tmp/node_modules" node tools/caneta/build.cjs "$tmp/grape-3.0.bin" "$tmp/Caneta-LanceMate.html"
node tests/caneta-lab.cjs "$tmp/Caneta-LanceMate.html"
```

O teste usa Playwright e Chromium do ambiente de testes do projeto. Sem arquivo HTML, apenas verifica o adaptador. Para a versão Android local, defina JAVA_HOME (JDK 21) e ANDROID_HOME (Android 35 e build-tools 35.0.0). Na raiz, execute o comando abaixo. A chave de laboratório fica no diretório temporário. Para atualizar o mesmo APK sem perder os exemplos, preserve essa chave localmente, fora do Git.

```bash
script="$PWD/tools/caneta/tablet/build.sh"
(cd "$tmp" && bash "$script" Caneta-LanceMate.html Caneta-142.apk)
```

## Ponto de parada

Não iniciar o treino durante a sessão. Após a revisão dos resultados, a próxima etapa é avaliar o ajuste em frases separadas. O download opcional e a integração ao curso dependem de aprovação posterior. A escrita não entra na sincronização nem no backup do LanceMate.

## Revisão 3 do laboratório

Dois toques no ícone da caneta abrem os estilos. O Android trata a S Pen antes do WebView na área do ícone. A página também recebe toques de dedo e mouse e tem o atalho “Estilo da caneta”. O seletor usa sete cores prontas e uma cor personalizada. Selecione a matiz, ajuste saturação e brilho ou informe o hexadecimal. Cada traço novo guarda a própria cor.

## Proposta para o curso, aguardando aprovação

O roteiro de 30 frases serviu somente ao laboratório. No curso não haverá cópia inicial obrigatória. O modelo geral funciona logo após instalar o pacote. Com a personalização ativada, o aluno pode confirmar a transcrição na própria aula ou transcrever o que escreveu em “Li errado”. Esses exemplos são locais, separados por perfil, e nunca usam o gabarito. Conferir sem confirmação explícita avalia a resposta sem criar amostra. Uma mudança de traço invalida a confirmação. O ajuste só substitui o modelo anterior se houver ganho nas amostras reservadas. A integração, o treino e a publicação estão pendentes.

## Integração no curso a partir da 1.4.2

O laboratório continua independente. O app inclui a interface e o Worker gerado. O modelo Grape vem somente no pacote opcional. Com esbuild 0.25.12 disponível em NODE_PATH, rode na raiz do projeto

```sh
node tools/caneta/build-course.cjs
node tools/caneta/pack.cjs "$tmp/grape-3.0.bin" "$tmp/pacotes"
export LANCE_INK_PACK="$tmp/pacotes/escrita-en-1/caneta.bin"
node tests/english-ink.cjs
node tests/english-ink-browser.cjs
```

O último teste usa o servidor local do app em LANCE_TEST_URL. O primeiro mede o caminho de treino com tinta sintética, sem avaliar caligrafia real. O pacote contém os 5.689.784 bytes do modelo, seguidos do NOTICE e da licença Apache. O gerador verifica o SHA-256 do modelo e a lista de distribuição verifica o arquivo completo.

Um Worker lê apenas a linha alterada após 500 ms. Outro ajusta a rede geral em 70 passos. A cada cinco linhas válidas, uma fica reservada para comparar os erros de caracteres com o modelo geral e o personalizado anterior. Somente uma melhora estrita permite substituir o leitor. A partir de cinco linhas confirmadas há ajuste manual. Com informação de bateria disponível, dez novas linhas podem iniciar o ajuste ao confirmar uma linha durante a carga. O botão Cancelar encerra esse Worker. Uma aula em curso preserva a leitura em andamento. O aplicativo não usa listas de palavras da página, correção ortográfica nem informações do exercício no reconhecimento.
