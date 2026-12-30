# Privacidade

O jogo local funciona sem conta. Histórico, preferências, rating, notas e progresso ficam no armazenamento local associado ao app ou ao navegador. Você pode exportar um backup e restaurar um arquivo de sua escolha. O backup contém dados pessoais inseridos no histórico e nas anotações, então compartilhe-o apenas se desejar.

Você pode excluir uma partida do histórico atual deste aparelho. O histórico legado, arquivos de backup anteriores e cópias de sincronização já criadas podem conservar a partida. Uma exportação feita depois da exclusão contém o histórico atualizado. A área Sincronização permite administrar a cópia da conta.

A partida local em andamento fica guardada no aparelho a cada lance, para você continuar depois de fechar o app. Ela sai de lá quando termina ou quando você a abandona.

O aparelho guarda um registro local das preferências da última restauração concluída para reaplicá-las se o aplicativo for interrompido. Esse registro fica no IndexedDB do próprio aplicativo.

O Bot de repertório calcula preferências de abertura no dispositivo, usando partidas locais já salvas. O cálculo roda quando o modo é selecionado e fica em memória durante a partida.

Na mesma rede, um computador ou um celular Android abre as salas e guarda a sessão e a partida só na memória, enquanto o app ou o programa está aberto. Os jogadores usam códigos de convite, e cada aparelho registra o resultado no histórico local. O celular só atende pelo Wi‑Fi, pelo cabo ou pelo próprio ponto de acesso, nunca pela rede móvel, e só enquanto você deixa as salas abertas. A conta e o progresso não passam por ali. A partida vai de um aparelho ao outro sem criptografia, e quem tem acesso à rede pode observá-la: use uma rede de confiança.

A aba Ao vivo consulta o Lichess quando aberta e pode atualizar a rodada enquanto a partida é acompanhada. O Lichess recebe os dados normais de uma conexão HTTP, como endereço IP. Ao buscar um torneio, o que você escreveu também vai ao Lichess. Os dados das partidas locais não são enviados para a transmissão.

Ao tocar em Buscar em Jogadores seguidos, o nome digitado vai ao Lichess, que procura no registro público da FIDE. Quem você segue fica só neste aparelho. Enquanto você segue alguém com os avisos ligados e o app aberto, ele consulta as partidas ao vivo no Lichess sem dizer quem você procura.

Em Histórico, "Importar do Lichess ou Chess.com" consulta o Lichess ou o Chess.com só quando você toca. O site escolhido recebe o nome de usuário que você escreveu, a quantidade, o período e os dados normais da conexão, como o endereço IP. Não há senha. As partidas ficam no aparelho e o app lembra o site e o nome usados por último, também só no aparelho. Nada das suas partidas locais é enviado a esses sites.

As salas privadas usam Auth do Supabase configurado pelo operador. Para você continuar conectado ao reabrir o aplicativo, a credencial de sessão (tokens de acesso e de renovação) fica guardada neste aparelho: no Android, cifrada por uma chave do Android Keystore em armazenamento privado; na Web e no computador, cifrada em um banco local por uma chave não exportável do navegador, o que protege o registro armazenado, mas não contra código malicioso executado na página ou acesso completo ao perfil do navegador. Ela não entra em backups, exportações ou registros e é apagada ao sair da conta, ao excluir a conta ou quando o servidor recusa a renovação. O código da sala fica somente na sessão da página. O servidor recebe os IDs dos participantes, lances, tempos e resultado. O aplicativo não tem telemetria própria. Este repositório não opera um serviço público. Quem operar um servidor precisa publicar contato de privacidade, prazos de retenção e o fluxo para pedidos da LGPD que excedam a exclusão de conta do aplicativo.

Em builds Android com repositório configurado, o aplicativo pode verificar atualizações automaticamente ao abrir ou voltar ao primeiro plano. Você também pode iniciar a verificação manualmente. O GitHub recebe a requisição e os dados normais da conexão, como o endereço IP. A data da última consulta e a escolha "Agora não" ficam no aparelho.

No computador, o aplicativo consulta o GitHub apenas quando você toca em "Verificar atualizações".

Na área online, o nome de usuário e o avatar são exibidos aos jogadores com quem você tem contato ou joga. Você escolhe se aparece na procura de jogadores, que mostra só o nome de usuário e o avatar, e se recebe solicitações por ela. Quem é da equipe tem um distintivo ao lado do nome. O servidor conta suas partidas online e suas sugestões aceitas para dar as conquistas, que ficam guardadas na sua conta e somem com ela. Sem conta, as conquistas ficam só no aparelho, e só entram na sua conta se você tocar em "Juntar à minha conta". A equipe de moderação pode acessar denúncias, seus motivos e partidas relacionadas. E-mails de login ficam no serviço de autenticação.

A conta é opcional e só para quem tem 18 anos ou mais. O aplicativo pergunta isso antes de criar a conta e não guarda a resposta, nem no aparelho nem no servidor. Quem ainda não tem 18 anos continua usando tudo o que funciona sem conta.

Para criar a conta por e-mail, o serviço de autenticação recebe o e-mail e a senha, que fica guardada de forma que ninguém consegue lê-la, e envia um código de 6 números para confirmar que o e-mail é seu. Um cadastro que ninguém confirma é apagado depois de dois dias. Ao criar a conta ou entrar com Google, o Google informa ao serviço de autenticação o seu e-mail, o nome e a foto do perfil. O aplicativo não mostra esse nome nem essa foto: os outros jogadores veem o apelido e o avatar que você escolher. Em uma conta criada no app, a Sincronização já começa ligada, e o progresso do aparelho vai para ela. Ao entrar em uma conta que já existia, o app pergunta antes de enviar progresso que ainda não é dela.

Na ligação em inglês, quem responde é uma inteligência artificial que funciona dentro do aparelho. Não é uma pessoa, e nada da conversa é enviado.

A sincronização é opcional. Em uma conta criada no app, ela já começa ligada, e a tela da conta nova avisa. Ao entrar em uma conta que já existia, se o aparelho tiver progresso que ainda não é dela, o app pergunta antes de enviar. Dá para desligar quando quiser, em Sincronização, e quem desligou continua desligado. Com ela ligada, o app envia e recebe sozinho, enquanto está aberto, o que mudou nas partidas locais, no treino, nas anotações, nos ajustes, no inglês, nas conquistas e nos dias de estudo, para os seus aparelhos ficarem iguais. Quem já tinha uma cópia na conta é avisado antes do primeiro envio automático. O servidor guarda cópias privadas da conta: até 512 KiB para o xadrez e os ajustes, 128 KiB para as conquistas e 256 KiB para os dias de estudo. O inglês vai inteiro, com o histórico, as respostas e os textos dos seus erros, em arquivos comprimidos e privados, de até 8 MB por conta. Só a sua conta consegue baixá-los pelo app. Quando um arquivo completo novo entra no lugar, o anterior fica guardado por até 7 dias, para refazer um que se estrague, e depois é apagado. Se um aparelho seu usa uma versão antiga do app, fica também uma cópia do inglês de até 512 KiB para ela; 90 dias depois do último uso dessa versão, o app a esvazia. As cópias se juntam às do aparelho em vez de trocá-las. Histórico de partidas locais pode incluir nomes e anotações. Do inglês não vai o que você disse nas ligações, só em quais unidades já houve uma. Para um aparelho saber que o outro mudou algo, o servidor guarda também o número da versão de cada cópia, sem nenhum conteúdo. Dos dias de estudo vão só a data, o curso, a hora da primeira e da última lição e o fuso horário. Ratings online, tokens, sessões, APKs e arquivos de coleções ficam fora dessa cópia. A área Sincronização permite apagar a cópia da conta. Os arquivos do inglês deixam de valer na hora e saem do servidor em algumas horas. Desligar a sincronização ou apagar a cópia não apaga nada dos aparelhos. Antes de juntar o que veio da conta, o app guarda uma cópia de recuperação neste aparelho.

Os widgets da tela inicial do Android mostram o que o aplicativo deixou pronto no aparelho e não usam a internet. O personagem que você escolhe fica só no aparelho. O da Administração existe só para a equipe, mostra só números (quantidades e o valor de apoio) e some quando a pessoa sai da conta.

A exclusão pede a senha ou uma nova entrada com a mesma conta Google. Ela remove os dados privados, também os arquivos do inglês, e finaliza jogos abertos. O outro jogador pode conservar o resultado dos jogos concluídos, com o perfil e o identificador da conta removidos. O histórico, configurações e progresso locais no aparelho são preservados.

Salas de estudo guardam a posição inicial, lances, setas, variantes compartilhadas e anotações no serviço. Integrantes têm acesso a essas informações. Compartilhe o código apenas com quem pode ver e editar o estudo. A conta anfitriã pode encerrar a edição ou excluir um estudo encerrado.

As imagens que você escolher para peças e tabuleiro ficam neste aparelho e entram no arquivo de backup. Elas não vão para a cópia da conta.

## Treino de fala no inglês

O treino de fala é opcional. O microfone só abre quando você toca nele e fecha quando você para de falar, sai do exercício ou deixa o app em segundo plano. Sua voz é conferida dentro do próprio aparelho: o som fica só na memória, não é gravado em arquivo, não vai para a internet, não entra no backup e some quando você sai do exercício. O app guarda apenas as palavras que não entendeu, para trazê-las de volta, e quais frases você já falou. O pacote de voz é baixado do GitHub só quando você toca em "Baixar". O GitHub recebe os dados normais da conexão, como o endereço IP. Você pode apagar o pacote quando quiser. A permissão do microfone pode ser retirada nas configurações do aparelho, e o resto do curso continua igual.

## Vozes em inglês

As 16 vozes em inglês são opcionais e vêm em um pacote baixado do GitHub só quando você toca em "Baixar". O GitHub recebe os dados normais da conexão, como o endereço IP. Depois disso, a leitura em voz alta é feita dentro do aparelho: nenhum texto e nenhum som saem dele. Você pode apagar o pacote quando quiser, em Configurações.

## Ligação em inglês

A ligação é opcional e existe só no app Android, em aparelhos que aguentam. Ela usa um pacote baixado do GitHub só quando você toca em "Baixar" (o GitHub recebe os dados normais da conexão, como o endereço IP). Quem conversa com você é uma inteligência artificial que roda dentro do seu aparelho: o que você fala, o que você escreve e o que ela responde não saem dele. O som fica só na memória e some no fim da ligação, e a conversa não é gravada. O microfone abre quando a ligação começa e fecha quando ela termina ou quando o app sai da tela.

O app guarda, só neste aparelho: até seis frases curtas do que cada pessoa da ligação lembra de você, quantas ligações você fez, em que unidades, e uma frase sua com um jeito melhor de dizer, que aparece no Tutor. Em Configurações você pode fazer com que esqueçam e apagar o pacote. Se você tocar em "!" durante a ligação, o relato leva só a última fala dela, e nada é enviado sem você mandar.

## Convites com o app fechado, no Android

Se você ligar os avisos fora do aplicativo e a categoria Convites, o celular pode perguntar ao servidor, de tempos em tempos, quantos convites e pedidos de contato esperam por você. Ele usa um código próprio, que só serve para isso: a resposta traz quantidades, sem nome, sala ou conta. O servidor guarda uma versão embaralhada do código, ligada à sua conta, e quando ele foi usado. O código some do celular quando você sai da conta e do servidor quando você sai, exclui a conta ou passa 90 dias sem usar. Nenhuma empresa de avisos participa.

## Avisos e suspensões nas partidas online

Depois de uma denúncia confirmada, a equipe pode mandar um aviso ou suspender as partidas online por um prazo. O servidor guarda o motivo, as datas, quem decidiu e a sua resposta, se você mandar uma. Você lê o motivo e o prazo na área online, sem o nome de quem decidiu. Só a equipe que cuida de denúncias vê o seu registro, e ele é apagado junto com a sua conta. Estudar e jogar no aparelho não mudam.

## Sugestões da comunidade

Com a conta aberta, você pode mandar ideias, avisos de falha, traduções e conteúdo. O servidor guarda o texto, a categoria, a data e a resposta da equipe, ligados à sua conta. Sem a sua autorização, só você e a equipe que cuida das sugestões leem.

Se você marcar "Deixar os outros verem e votarem", a equipe lê o texto antes e, se liberar, quem tem conta passa a ver o título, o texto, a categoria, a situação e os votos. O seu nome e a resposta da equipe não aparecem. Você pode tirar a sugestão da Comunidade quando quiser, em Minhas. Não escreva senhas, telefone, e-mail nem dados seus ou de outra pessoa no texto.

Quando você vota, o servidor guarda a sua conta, a sugestão, se o voto foi a favor ou contra e a data, para contar um voto por conta. No app, os outros jogadores e a equipe veem só os totais, nunca quem votou. Tirar o voto apaga esse registro. Excluir a conta apaga os seus votos e as suas sugestões.

## Palavrões

O nome de jogador, o título e as notas de um estudo em grupo e a sugestão que os outros vão ver passam por uma lista de palavrões, no nosso servidor, na hora de salvar. Se houver um, o app pede para você reescrever. O texto não vai para nenhuma outra empresa, e a recusa não fica registrada. Um relato para a equipe chega sempre: o palavrão só aparece coberto na tela de quem lê.

## Relatos de problema no conteúdo

O botão "!" serve para contar que algo no xadrez ou no inglês está errado. Seus relatos ficam em "Meus relatos", neste aparelho, e você pode apagá-los.

Nas versões em que o envio à equipe está ligado, o relato só sai quando você toca em "Enviar relato". Vão junto: o código do item e da parte, o texto do app que aparece na tela, o tipo do problema, o que você escreveu, a versão do app e o idioma. No inglês, vai também a resposta que o curso esperava; a sua só vai se você marcar que ela estava certa. Nome, conta, e-mail, modelo do aparelho e suas partidas não vão no relato.

Para limitar o uso indevido, o app cria um número aleatório que serve só para os relatos. Ele não vem do aparelho nem da conta, não entra no backup e some quando você desinstala o app. Com ele, a equipe sabe quantos relatos vieram da mesma pessoa e pode impedir que ela mande outros. Isso não afeta o estudo, as partidas nem a conta.

Como em qualquer conexão, o servidor recebe o endereço IP. Ele não é guardado com o relato: vira um código embaralhado, usado para contar os envios do dia por rede e apagado no primeiro envio do dia seguinte. Os relatos resolvidos são apagados depois de 180 dias. Se você for da equipe e estiver com a conta aberta, o relato vai marcado como "da equipe", sem dizer de quem.

## Quando o app falha

Se algo dá errado no programa, o app guarda neste aparelho o tipo do erro, o arquivo e a linha do programa que falharam, quantas vezes e em que dia. Antes de guardar, ele tira da mensagem tudo o que vem entre aspas, endereços e códigos compridos, para não levar junto algo que você escreveu.

Nada disso sai sem a sua permissão. O app pergunta uma vez, e você muda quando quiser em Configurações, Conta e dados, "Avisar a equipe quando o app falhar". Quem desliga apaga também o que esperava para ir.

Com a permissão, vão à equipe: o que está no primeiro parágrafo, a versão do app, o modelo do aparelho, a versão do Android, a do navegador e o idioma. Nunca vão nome, conta, e-mail, partidas, respostas, o que você escreve ou a sua voz. Um número aleatório, que serve só para isto e some quando você desinstala o app, diz à equipe quantos aparelhos viram a mesma falha. O endereço IP é tratado como nos relatos: vira um código embaralhado e some no dia seguinte. Tudo é apagado depois de 90 dias.

Quem é da equipe e já abriu a Administração no aparelho manda as falhas sem a pergunta, e pode desligar no mesmo lugar. Os resultados dos "Testes do app", que só a equipe abre, também vão, com a conta da equipe.

## Apoiar o LanceMate

A doação é opcional e acontece fora do app, no LivePix (Pix) ou no GitHub Sponsors (cartão), serviços de outras empresas, com regras próprias de privacidade. O app só abre o endereço. Quando uma doação é confirmada, o LivePix e o GitHub avisam o nosso servidor, que guarda um identificador do pagamento, o valor e a data, para somar nas metas. O aviso do GitHub chega com os dados da conta de lá de quem doou: o servidor confere a assinatura, embaralha o identificador e não guarda o resto. Ele não guarda o seu nome, a sua mensagem nem outro dado de quem doou, e o pagamento nunca é ligado à sua conta. A tela pede ao servidor só os totais das metas, sem enviar conta nem dado seu; como em qualquer pedido, o servidor recebe os dados normais da conexão, como o endereço IP.

Quem tem conta pode tocar em "Já apoiei" e pedir um agradecimento no perfil. É opcional. O pedido leva só a sua conta, se foi Pix ou cartão, se foi uma vez ou todo mês, e o dia. Só o proprietário do projeto vê e decide. O pedido é apagado quando ele decide, ou quando você desiste. Se for confirmado, ficam na sua conta a conquista, a data em que o selo "Patrocinador" termina e a sua escolha de mostrar ou não. O selo aparece ao lado do seu nome para os outros jogadores, e você desliga no perfil. O valor da doação não aparece para ninguém no app. Para limitar pedidos repetidos, o servidor guarda quando você pediu, sem dizer o quê, e limpa isso depois de 30 dias. Apagar a conta apaga tudo isso. No histórico da Administração fica só que o proprietário confirmou, recusou ou encerrou, com o código interno da conta, sem o nome e sem dizer como você apoiou.

## Site

O site do projeto fica no GitHub Pages. Para o botão de baixar apontar sempre para a versão mais nova, a página pergunta ao GitHub qual é ela. O GitHub recebe os dados normais da conexão, como o endereço IP. O site não tem rastreador nem cookie; o idioma e o tema que você escolher ficam só no seu navegador.

## Notificações

Os avisos e suas preferências ficam neste aparelho e não entram em backups. Não há serviço de envio remoto. Convites são consultados na sua própria conta enquanto você está conectado; os avisos ligados à conta são apagados ao sair. Nomes e quantidades só aparecem se você ativar essa opção. No Android, o horário, o título e o texto dos lembretes de estudo e de revisão são guardados no app para que cheguem com ele fechado e continuem agendados depois de reiniciar o aparelho. Se o aviso de atualizações estiver ligado, o app pergunta ao GitHub uma vez por dia qual é a versão mais recente, sem enviar conta, nome do aparelho ou outro dado seu.

## Testes do app

Em Administração, o dono e os administradores podem pedir que o app se confira sozinho. O teste usa uma área separada, sem conta e sem servidor, apagada no fim. Os últimos dez resultados ficam só neste aparelho. O relatório exportado traz versão, modelo, Android, tamanho da janela, tempos e falhas. Não traz nome, e-mail, conta, número de série, partidas nem anotações, e nada é enviado.

## Laboratório separado de escrita

A página de teste da caneta guarda os traços, tempos de leitura e transcrições no armazenamento local da página. Não envia dados, não treina o modelo e não participa da sincronização ou da cópia de segurança do LanceMate. O APK do laboratório não pede acesso à internet e desativa a cópia de segurança do Android. Use “Apagar meus dados de escrita” no próprio laboratório para excluir os exemplos e o rascunho. O curso não instala o laboratório.

## Escrita nas aulas de inglês

Baixar o pacote de escrita consulta o site do LanceMate ou o GitHub, como os demais pacotes. Depois, a leitura e o ajuste à sua letra funcionam no aparelho. O rascunho inclui os traços, a pressão, o horário dos pontos e o estilo. Marcar “É isso que escrevi” ou confirmar uma transcrição em “Li errado” guarda a linha e o texto para o ajuste. O gabarito não participa desse processo. O modelo pode interpretar uma palavra de forma diferente da que você escreveu. Revise “Li isto” antes de conferir.

Os traços, os exemplos, as medições do ajuste e o leitor personalizado ficam em uma base local separada por perfil. Eles não entram na sincronização nem na cópia de segurança do LanceMate. Pessoas que usam o mesmo perfil local sem conta compartilham essa personalização. A resposta em texto segue as regras normais da aula. Nas configurações do inglês, você pode voltar ao leitor original ou apagar os dados da letra do perfil atual. O pacote é compartilhado pelo aparelho. Removê-lo também apaga os dados de escrita do perfil atual. As preferências visuais da caneta são locais.
