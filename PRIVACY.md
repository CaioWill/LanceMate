# Privacidade

O jogo local funciona sem conta. Histórico, preferências, rating, notas e progresso ficam no armazenamento local associado ao app ou ao navegador. Você pode exportar um backup e restaurar um arquivo de sua escolha. O backup contém dados pessoais inseridos no histórico e nas anotações, então compartilhe-o apenas se desejar.

Você pode excluir uma partida do histórico atual deste aparelho. O histórico legado, arquivos de backup anteriores e cópias de sincronização já criadas podem conservar a partida. Uma exportação feita depois da exclusão contém o histórico atualizado. A área Sincronização permite administrar a cópia da conta.

O aparelho guarda um registro local das preferências da última restauração concluída para reaplicá-las se o aplicativo for interrompido. Esse registro fica no IndexedDB do próprio aplicativo.

O Bot de repertório calcula preferências de abertura no dispositivo, usando partidas locais já salvas. O cálculo roda quando o modo é selecionado e fica em memória durante a partida.

Na rede local, um computador da rede guarda temporariamente a sessão e a partida em memória. Os jogadores usam códigos de convite e o navegador registra o resultado no histórico local. O tráfego HTTP fica na rede compartilhada e pode ser observado por quem tem acesso a ela.

A aba Ao vivo consulta o Lichess quando aberta e pode atualizar a rodada enquanto a partida é acompanhada. O Lichess recebe os dados normais de uma conexão HTTP, como endereço IP. Os dados das partidas locais não são enviados para a transmissão.

As salas privadas usam Auth do Supabase configurado pelo operador. Para você continuar conectado ao reabrir o aplicativo, a credencial de sessão (tokens de acesso e de renovação) fica guardada neste aparelho: no Android, cifrada por uma chave do Android Keystore em armazenamento privado; na Web e no computador, cifrada em um banco local por uma chave não exportável do navegador, o que protege o registro armazenado, mas não contra código malicioso executado na página ou acesso completo ao perfil do navegador. Ela não entra em backups, exportações ou registros e é apagada ao sair da conta, ao excluir a conta ou quando o servidor recusa a renovação. O código da sala fica somente na sessão da página. O servidor recebe os IDs dos participantes, lances, tempos e resultado. O aplicativo não tem telemetria própria. Este repositório não opera um serviço público. Quem operar um servidor precisa publicar contato de privacidade, prazos de retenção e o fluxo para pedidos da LGPD que excedam a exclusão de conta do aplicativo.

Em builds Android com repositório configurado, o aplicativo pode verificar atualizações automaticamente ao abrir ou voltar ao primeiro plano. Você também pode iniciar a verificação manualmente. O GitHub recebe a requisição e os dados normais da conexão, como o endereço IP. A data da última consulta e a escolha "Agora não" ficam no aparelho.

No computador, o aplicativo consulta o GitHub apenas quando você toca em "Verificar atualizações".

Na área online, o nome de usuário e o avatar são exibidos aos jogadores com quem você tem contato ou joga. Você escolhe se outras pessoas podem enviar solicitações pelo nome. A equipe de moderação pode acessar denúncias, seus motivos e partidas relacionadas. E-mails de login ficam no serviço de autenticação.

A sincronização é opcional e acionada pelo usuário. O servidor guarda até 512 KiB em uma cópia privada da conta. Só as categorias selecionadas são enviadas. Histórico de partidas locais pode incluir nomes e anotações. Ratings online, tokens, sessões, APKs e arquivos de coleções ficam fora dessa cópia. A área Sincronização permite apagar a cópia da conta. Antes de receber dados, o app guarda uma cópia de recuperação das categorias afetadas neste aparelho.

A exclusão de conta remove os dados privados e finaliza jogos abertos. O outro jogador pode conservar o resultado dos jogos concluídos, com o perfil e o identificador da conta removidos. O histórico, configurações e progresso locais no aparelho são preservados.

Salas de estudo guardam a posição inicial, lances, setas, variantes compartilhadas e anotações no serviço. Integrantes têm acesso a essas informações. Compartilhe o código apenas com quem pode ver e editar o estudo. A conta anfitriã pode encerrar a edição ou excluir um estudo encerrado.

## Notificações

Os avisos e suas preferências ficam neste aparelho e não entram em backups. Não há serviço de envio remoto. Convites são consultados na sua própria conta enquanto você está conectado; os avisos ligados à conta são apagados ao sair. Nomes e quantidades só aparecem se você ativar essa opção. No Android, o horário, o título e o texto do lembrete de estudo são guardados no app para que ele continue agendado depois de reiniciar o aparelho.
