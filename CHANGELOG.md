# Changelog

Este arquivo segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [versionamento semântico](https://semver.org/lang/pt-BR/).

## v1.0.1 — 2026-12-22

### Alterado

- Atualizar no Android ficou simples: ao abrir, o aplicativo procura uma versão nova sozinho e mostra um aviso. Toque em Atualizar e confirme a instalação.
- As novidades de cada versão ficam em "Saiba mais", só para quem quiser ler.
- O aviso não aparece no meio de uma partida ou atividade. "Agora não" adia por um dia.

### Corrigido

- As atualizações continuam disponíveis para quem fica mais de uma semana sem abrir o aplicativo.

## v1.0.0 — 2026-12-22

Primeira versão oficial do LanceMate, para Android e Linux, em português, inglês e espanhol.

### Adicionado

- Menu inferior flutuante no celular e no tablet, agora o padrão. Em Configurações → Aparência você pode voltar para a barra fixa.
- 123 novos estudos de posição na Biblioteca, em 14 temas. São 288 no total, com todos os lances conferidos nas regras do xadrez.
- Atualização pelo próprio aplicativo no Android: ele consulta a versão oficial no GitHub, confere assinatura, tamanho e SHA-256 e pede sua confirmação para instalar.
- No computador, um botão em Configurações → Conta e dados avisa quando há versão nova e abre a página de download. Nada é baixado ou instalado sozinho.
- Pacote `.deb` para Linux de 64 bits.

### Alterado

- O bot que acompanha a sua força agora se chama Maia. Se você já tinha dado um nome a ele, o seu nome continua.
- Os 165 estudos anteriores foram revisados nos três idiomas, com títulos e explicações mais claros.
- As versões passam a usar o formato `v1.0.0`, em um único canal estável.

### Corrigido

- Erros de xadrez em estudos já publicados, encontrados na revisão com regras e motor.
- Notas internas de autoria que apareciam em alguns estudos.
- As partidas comentadas da Biblioteca acompanham o aplicativo e abrem sem internet no Android.

### Segurança

- O atualizador aceita somente a versão estável publicada, recusa versões antigas e manifestos vencidos e nunca instala sem confirmação.
- Dependência de empacotamento do computador atualizada: `npm audit` sem avisos.
