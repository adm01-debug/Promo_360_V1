# Convenções do banco do Promo 360

Valem para toda migration. `node scripts/db/conferir-migrations.mjs`, `scripts/verificar-migrations.ts` e os
testes em `supabase/tests/guardas/` conferem a maior parte; o resto é revisão de PR.

## Onde cada coisa mora

Nove esquemas, nenhum objeto em `public`:

| Esquema | O que guarda | A tela enxerga? |
|---|---|---|
| `nucleo` | referências da empresa (pessoa, setor, cargo, posto, escala, feriado) e a régua de dias e horas úteis | não |
| `acesso` | quem entra, perfil, painéis e dados sensíveis liberados, registro de acesso | não |
| `config` | parâmetros, metas, limites, destinatários, chaves jurídicas, regra de posto, retenção, histórico | não |
| `ingestao`, `medida`, `alerta`, `previsao`, `cruzamento` | nascem nas fases seguintes | não |
| `api` | views e funções que a tela chama | **sim, só este** |

A API de dados expõe só `api` (`supabase/config.toml`, `[api] schemas = ["api"]`); em produção o ajuste
"Esquemas expostos" é feito no lote F2-1 (`docs/plano/APLICACAO-EM-PRODUCAO.md`). O teste
`supabase/tests/api/so_api.sh` prova que os outros oito esquemas e `public` respondem 406.

## Três arquivos por mudança

Modelo em `supabase/migrations/_modelo.md`.

1. **Migration** `supabase/migrations/AAAAMMDDHHMMSS_nome.sql`. Primeira linha: `-- Etapa NNN · lote FN-N · o que faz`.
2. **Irmão de verificação** `…_nome.verify.sql`. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
   Roda depois de aplicar, no banco descartável e em produção.
3. **Reversão** `supabase/rollback/…_nome.down.sql`. O plano gratuito não tem cópia do provedor: a reversão
   é o caminho de volta. Se reverter perde dado, o arquivo diz isso no topo.

`supabase/migrations/REGISTRO.json` guarda nome, md5, lote e etapa de cada migration
(`npm run db:registrar`). Migration com `aplicada_em_producao` preenchido **nunca muda**: correção é
migration nova.

## Padrão de policy

Toda tabela, na mesma migration em que nasce:

- `alter table … enable row level security`;
- `grant` explícito (nada para `anon`, nunca; `authenticated` só o que a regra permite; escrita por
  `service_role` ou por função `api.*`);
- a policy **restritiva** `duas_etapas`, sem papel, para tudo:
  `as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2())`;
- pelo menos uma policy **permissiva** com a regra de negócio, usando as funções de `acesso`
  (`usuario_ativo()`, `eh_master()`, `eh_dev()`, `pode_ver_painel(n)`, `pode_ver_dado_sensivel(tipo)`).

Sem a segunda etapa (`aal2`) nenhuma linha é lida nem gravada, por mais que a policy permissiva deixe.
A única chamada que funciona só com a senha é `api.pedir_troca_autenticador()`.

Leitura de colaborador identificado (jornada, posto, tempo fora, onde esteve) passa antes por
`config.chave_ligada('<código>')`: chave desligada = a função ou view não devolve o bloco. As oito
chaves nascem desligadas e só o dono liga, com parecer do advogado e termo de ciência
(`api.admin_ligar_chave`).

## Funções

- Toda função: `set search_path = ''` e nomes qualificados no corpo.
- `revoke execute … from public` e `grant` explícito a quem pode. (`alter default privileges` por esquema
  não tira o `EXECUTE` que o Postgres dá a `PUBLIC`; por isso o revoke é por função e o teste
  `guardas/catalogo.sql` reprova função executável por `anon`.)
- `SECURITY DEFINER` só quando a função precisa ler além da RLS de quem chama; sempre com
  `set search_path = ''` e com a **prova de autorização como primeira instrução** do corpo (padrão do DP).
  Quem não pode recebe erro `42501`.
- Views em `api`: `with (security_invoker = true)`.
- Mexeu em `api`: `npm run db:tipos` na mesma PR (`npm run db:tipos:conferir` reprova a diferença).
- Objeto novo em `nucleo`, `acesso`, `config` ou `api`: linha nova em `supabase/tests/rls/matriz.sql` e
  `npm run db:matriz` (o teste reprova objeto sem linha).

## Configuração e histórico

- Valor ajustável mora em `config.parametro` (com `fonte` obrigatória), nunca fixo no código.
- Toda tabela de `config` e as de permissão têm o gatilho `config.registrar_alteracao`: cada mudança
  vira uma linha em `config.historico_alteracao` (valor anterior, valor novo, autor, motivo).
- `config.historico_alteracao` e `acesso.registro_acesso` só recebem acréscimo: nem `service_role` altera
  ou apaga.
- A administração escreve só pelas funções `api.admin_*` (e `api.administracao_definir_meta_okr`), sempre com motivo,
  e lê por `api.administracao_*`. Parâmetro só aceita valor do mesmo tipo do atual.
- Carga inicial usa `on conflict do nothing`: reaplicar nunca sobrescreve o que o dono ajustou.

## Dados

- Nenhum dado pessoal além da referência: `nucleo.pessoa_ref` guarda a chave do colaborador no DP e o
  nome de exibição. CPF, salário, endereço e afins não entram (teste `guardas/catalogo.sql`).
- Dono único de cada dado: pessoa, escala e feriado vêm do DP; clientes do Singu; produtos do Gifts.
  O painel guarda cópia de referência, nunca a fonte.
- Nome de pessoa real nunca fixo em migration, carga ou teste. Destinatário de aviso é papel; pessoa
  específica é cadastrada na administração.
- Horários: `timestamptz`. `pg_cron` agenda em UTC; a hora de negócio (resumo das 8h) é convertida do
  fuso `America/Sao_Paulo`.

## Como a mudança chega à produção

Nunca por `db push`, `db reset`, `link` nem SQL direto. Só pelo roteiro de
`docs/plano/APLICACAO-EM-PRODUCAO.md`, em lotes, cada um com a liberação escrita do dono.
