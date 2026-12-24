# Bateria de segurança do servidor

Ataques de verdade contra uma **cópia local** do servidor, nunca contra o projeto real. Procuram o que um invasor procuraria, para achar e fechar buracos antes de abrir o cadastro.

## `battery.test.mjs` / `run.mjs` — camada do banco (roda no CI)

Sobe o esquema inteiro (todas as migrações, inclusive as opcionais 027–041) num Postgres em processo (`pglite`, sem Docker) e ataca como um usuário logado e como anônimo:

- **IDOR:** ler sala, estudo, conta, relato ou qualquer tabela de outra pessoa — direto na tabela.
- **Escalonamento:** chamar **todas** as ~30 funções `lance_admin_*` sem ser da equipe; virar dono; agir como outro usuário.
- **Injeção:** SQL, script e bytes de controle, inclusive por um caminho de usuário que **grava** o texto (o relato "!"), conferindo que fica literal e nada executa.
- **Enxurrada:** o teto de 5 relatos/dia por remetente.
- **Estático:** toda função `security definer` fixa `search_path`; `authenticated`/`anon` não herdam `service_role`; só as tabelas de sinal de tempo-real são legíveis direto, com RLS por dono.

Rodar: `node --test online/security/battery.test.mjs` (exige `npm ci --prefix online`). Exige 0 furos.

## `network.mjs` — a porteira, pela rede (manual)

Testa a função `rooms` por HTTP, com login verdadeiro (GoTrue + TOTP), num Supabase descartável local. Recusa de token ausente, estragado, de outro projeto, origem estranha, método e corpo grande; e que um jogador não age na sala de outro nem joga fora da vez; e o teto de 4 salas.

Precisa de Docker e da CLI do Supabase. Suba uma instância descartável, aponte o workdir e rode:

```sh
LANCE_SUPABASE_CLI=supabase LANCE_SEG_WORKDIR=/caminho/da/instancia node online/security/network.mjs
```

Nunca aponte para um projeto de produção.

## `panel-network.mjs` — o painel, pela rede (manual)

O dono chama cada leitura do painel pela API, como o app faz, e depois as falhas do app: de fora, com campo a mais e da equipe. Mesmo servidor descartável e mesmas variáveis da `network.mjs`.

## `new-accounts.mjs` — criar conta, pela rede (manual)

Ataca o cadastro com o serviço de contas de verdade: provedor que não é o Google, conta anônima, telefone, e-mail do Google sem confirmar, conta em nome de outra pessoa, tomada de conta pelo e-mail igual, tetos, e uma conta nova tentando ler dados alheios ou o painel. Mesmas variáveis da `network.mjs`. Rode numa instância limpa, antes das outras duas: ela apaga todas as contas do servidor de teste. O servidor descartável precisa da 041, do gancho ligado, da caixa de e-mail local e de um provedor de mentira no lugar do Google; o começo do arquivo diz o que ele espera.

Com o gancho desligado de propósito, `node online/security/new-accounts.mjs --sem-gancho` confere a segunda trava.
