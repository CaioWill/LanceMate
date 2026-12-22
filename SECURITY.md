# Segurança

## Como relatar uma falha

Use o relato privado de vulnerabilidades do GitHub (aba **Security → Report a vulnerability**). Não abra uma issue pública com detalhes exploráveis e não inclua tokens nem dados de outras pessoas.

## Controles principais

- **Android:** a WebView lê o app de uma origem interna, sem acesso a arquivos, não navega para fora e aplica política de conteúdo. A sessão salva é cifrada com chave do Android Keystore. Pontes nativas aceitam listas fechadas de rotas e tamanhos.
- **Computador:** Electron com `sandbox`, isolamento de contexto, sem Node na página, navegação e novas janelas bloqueadas.
- **Servidor:** RLS em todas as tabelas, funções `security definer` com `search_path` fixo, lances e relógios validados no servidor, limites por conta, administração com papel verificado no banco, TOTP (AAL2) e trilha de auditoria.
- **Atualização:** manifesto assinado vincula repositório, canal, pacote, versão, tamanho e SHA-256; versões antigas são recusadas e o Android pede confirmação para instalar.
- **Conteúdo importado:** PGN, nomes e coleções entram como texto; coleções são conferidas por tamanho e SHA-256.

## Limites conhecidos

- A rede local usa HTTP e deve ser usada apenas em redes de confiança.
- A cifragem da sessão na Web protege o registro armazenado, não contra código malicioso executado na própria página.
- `npm audit` aponta o pacote `plist` no empacotador do computador (`@electron/packager`). É dependência apenas de compilação, usada para pacotes de macOS, que não são gerados, e não entra no aplicativo distribuído.
- Quem opera um servidor deve testar as políticas com duas contas e revisar limites de abuso antes de abrir o cadastro.
