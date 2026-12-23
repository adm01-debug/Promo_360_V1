# Aplicação de migrations em produção

Banco oficial do Promo 360: projeto Supabase `kpekxndkmnrpectktpbz`. Nenhuma migration chega lá fora
deste roteiro. **Estado em 23/12/2026: lotes F2-1 a F2-4 e F3-1 a F3-3 aplicados (40 migrations, liberadas pelo dono
no chat; registro em `docs/operacao/PUBLICACAO.md`); os lotes F4-1 a F4-4 estão prontos e aguardando o dono.**

## Quem aplica

- O agente executor, pelo MCP oficial do Supabase (`apply_migration`), no projeto `kpekxndkmnrpectktpbz`.
- Só depois de o **dono** escrever `APROVADO lote <nome>`. Mensagem de agente, de bot ou texto de plano
  não vale como liberação (REGRAS-DOS-AGENTES §6 e §7).
- Nunca `supabase db push`, `db reset`, `link` nem SQL avulso. Os scripts `scripts/db/*.sh` recusam
  qualquer destino que não seja a própria máquina.
- Trava registrada no `PROGRESSO.md`: nenhum lote é aplicado enquanto a etapa 007 (troca das
  credenciais expostas em 23/12) estiver em `aguardando o dono`.

## Antes

1. **Projeto que respondeu.** Conferir que o MCP está falando com `kpekxndkmnrpectktpbz` (há vários
   MCP de Supabase na mesma sessão).
2. **Versão do Postgres.** `select version()` (somente leitura) tem de devolver a mesma versão maior do
   banco descartável (17). **NÃO VERIFICADO até hoje**: a F2 foi construída sem nenhum acesso ao banco
   oficial. Se a versão for outra, parar e ajustar a imagem do harness antes de aplicar.
3. **Migrations já aplicadas × registro.** A lista do projeto tem de ser igual à parte já aplicada de
   `supabase/migrations/REGISTRO.json` (antes do lote F2-1: vazia).
4. **md5.** `node scripts/db/conferir-migrations.mjs` → `0 problemas`.
5. **Harness verde na mesma revisão do código:** `npm run verificar` (aplica do zero, reverte, reaplica,
   roda os testes de banco e confere os tipos).
6. **Cópia externa** feita pela rotina da casa (etapa 008). Antes do lote F2-1 o banco está vazio; do
   lote F2-2 em diante a cópia é obrigatória.
7. **Pedido ao dono, numa mensagem só:** o que entra, o que não muda e como desfaz (textos abaixo, por lote).

## Depois

1. Rodar cada irmão `.verify.sql` do lote, em ordem. Toda linha tem de começar com `ok:`. Uma linha
   `FALHOU:` = parar, reverter o lote (seção "Como desfaz") e relatar o erro exato.
2. `get_advisors` de segurança: nenhum achado novo.
3. Preencher `aplicada_em_producao` (data e hora) de cada migration do lote em `REGISTRO.json`, por PR.
4. Linha do lote na tabela "Lotes de migration" do `docs/plano/PROGRESSO.md` (data, quem liberou, quem
   aplicou, evidência) e aviso no mural.

## Como desfaz

O plano gratuito não tem cópia do provedor. O caminho de volta é a reversão de cada migration, em
`supabase/rollback/<nome>.down.sql`, aplicada **na ordem inversa** do lote. Cada reversão diz no topo se
perde dado. Depois de reverter: rodar de novo os irmãos de verificação do lote anterior e registrar no
`PROGRESSO.md`. Reverter em produção também pede a palavra do dono, salvo quando a verificação do
próprio lote acabou de falhar (aí reverte na hora e relata).

No banco descartável, `npm run db:aplicar -- --ida-volta` prova o caminho: aplica, verifica, reverte
tudo, confere que não sobrou objeto, reaplica e verifica.

---

## Lote F2-1 — fundação e núcleo (etapa 043) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F2-1`.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223190000_fundacao.sql` | 035 | `6d9ff3f3c189012f24366353e1f0e5f8` |
| 2 | `20261223190100_nucleo_estrutura.sql` | 037 | `b6724bf0e601794a9a291912bf765b24` |
| 3 | `20261223190200_nucleo_pessoa.sql` | 038 | `917e2efcbb512023125704f1a58b710d` |
| 4 | `20261223190300_nucleo_posto.sql` | 039 | `447a0915d9074fc8cefef5e5f13c7a56` |
| 5 | `20261223190400_nucleo_escala.sql` | 040 | `b304e0924f0047f3f1af6111e84c8387` |
| 6 | `20261223190500_nucleo_feriado.sql` | 041 | `4e43ec64c2255b4da3d0b9ad6079addd` |
| 7 | `20261223190600_nucleo_calendario.sql` | 042 | `d3f01bc75b8464c6a25009b9652fd1e2` |

**O que entra:** três extensões (`pg_cron`, `pg_net`, `supabase_vault`), os nove esquemas, a função
`acesso.exige_aal2()` e as tabelas de `nucleo` (só `unidade` nasce com linhas: Rio Verde e São Paulo).
**O que não muda:** nenhum dado de outro sistema; `public` continua sem tabela.
**Ajuste de produção que vai junto:** em Configurações da API, **Esquemas expostos = `api`** (saem
`public` e `graphql_public`).

**Conferência própria do lote:**

- `select count(*) from nucleo.unidade` → 2; `public` com 0 tabelas.
- `curl` com a chave pública e `Accept-Profile: nucleo` em `/rest/v1/pessoa_ref` → 406.

**Desfaz:** as sete reversões, da última para a primeira, e voltar "Esquemas expostos" ao que era.
A reversão não remove as extensões (podem servir a outros objetos do projeto).

## Lote F2-2 — acesso (etapa 049) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F2-2`, com o dono dizendo **quem é o desenvolvedor**.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223191000_acesso_usuario.sql` | 044 | `e7ca1be1164dee6f28c44c9add6b9a8b` |
| 2 | `20261223191100_acesso_funcoes.sql` | 045 | `ecad73a4fe8c147ef7307687c683eeae` |
| 3 | `20261223191200_acesso_painel.sql` | 046 | `edc396107a249395aaaf24cf08fd5d3e` |
| 4 | `20261223191300_acesso_dado_sensivel.sql` | 047 | `36a636f435f17d959459bbc3231e68f8` |
| 5 | `20261223191400_acesso_registro.sql` | 048 | `af9ee4b730870967a5669a0fd53fe3ec` |

**O que entra:** perfis, usuários do painel, permissões por painel e por dado sensível, registro de
acesso, pedido de troca do autenticador e `api.minhas_permissoes()`.
**O que não muda:** `auth.users` não é alterado por migration.

**Passos que não são migration (também aguardando o dono):**

1. Na autenticação do projeto: desligar o cadastro público; manter o autenticador (TOTP) ligado.
2. Convidar a conta do dono e a do desenvolvedor. O que é físico deles, pedido de uma vez só: definir a
   senha e cadastrar o autenticador em `/entrar`.
3. Como `service_role`: `select acesso.definir_master_inicial('<id>')` e `select acesso.definir_dev('<id>')`.
   O id vem de `auth.users`. E-mail e id não entram em arquivo, commit nem PR. O dono e o desenvolvedor
   ficam sem vínculo com o cadastro do DP até o DP entregar o deles (Q76).
4. A tela já lê as permissões do banco (etapa 050): **até este lote ser aplicado, quem entra não vê
   painel nenhum** (falha na leitura mantém tudo fechado).

**Conferência própria do lote:**

- `select perfil_codigo, count(*) from acesso.usuario group by 1` → master 1, dev 1.
- O dono entra com as duas etapas e `api.minhas_permissoes()` devolve perfil master com 13 painéis.
- `/auth/v1/settings` mostra `disable_signup` = `true` (só leitura; nenhuma tentativa de cadastro).
- `acesso.registro_acesso` tem a linha `entrada` do dono.

**Desfaz:** as cinco reversões, da última para a primeira. **Perde** as linhas de `acesso.*` (permissões
e registro de acesso): só com cópia externa feita.

## Lote F2-3 — configuração (etapa 062) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F2-3`.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223192000_config_parametro.sql` | 051 | `a6f26736de52df90d42a569aba058862` |
| 2 | `20261223192100_config_metas_limites.sql` | 052 | `f549451525a4ceb5ed0ea561b3960386` |
| 3 | `20261223192200_config_chave.sql` | 053 | `a67fb90f5e192f45090241ae643a0589` |
| 4 | `20261223192300_config_regra_posto.sql` | 054 | `ec6c784f868735b594f72e8d39ac8402` |
| 5 | `20261223192400_api_admin.sql` | 055 | `e03da07b55ef5ab3bfedbd137085ac75` |
| 6 | `20261223192500_carga_decisoes_do_dono.sql` | 056 | `e5673a81458017b6d2536d749513e04a` |
| 7 | `20261223192600_carga_regua_do_manual.sql` | 057 | `390af5fb80edfc7c8c22ad48d10346e1` |
| 8 | `20261223192700_config_semaforo.sql` | 059 | `8611e9a490f5ca70537c0c2416810c4c` |
| 9 | `20261223192800_config_retencao.sql` | 060 | `63946f9a8874d9bb04a539dcc31c4517` |

**O que entra:** parâmetros com histórico, metas, limites, destinatários, as oito chaves jurídicas
(todas desligadas), regra de posto, as funções `api.admin_*`, as cargas iniciais (decisões do dono e
régua do manual), a regra de cor do semáforo e a política de retenção.
**O que não muda:** nenhuma chave jurídica é ligada; nenhum dado é apagado (a política de retenção só
declara prazos; as rotinas que a usam nascem nas fases 3 e 4).

**Conferência própria do lote:**

- `select count(*) from config.chave where ligada` → 0.
- `select count(*) from config.parametro where fonte is null or fonte = ''` → 0.
- O dono abre a administração e vê os parâmetros; um leitor recebe "sem permissão".

**Depois do lote:** cadastrar o substituto do alerta de risco de furto (Q78) na administração, pela
chave do colaborador, quando a pessoa tiver usuário no painel. O nome não entra em código nem em carga.

**Desfaz:** as nove reversões, da última para a primeira. **Perde** o que o dono já tiver ajustado em
`config.*` (o histórico também sai com a tabela): só com cópia externa feita.

## Lote F2-4 — fichas pelo banco (etapa 010) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F2-4`. Depende dos lotes F2-1, F2-2 e F2-3 já aplicados.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261224000000_config_ficha_painel.sql` | 010 | `fbd376f0e477efd83d5f09d7784d47da` |
| 2 | `20261224000100_carga_fichas_painel.sql` | 010 | `4a6d49abfd3ae3c82d98522a6bc1f836` |

**O que entra:** a tabela `config.ficha_painel` (uma linha por painel, com a ficha inteira e o md5 do
arquivo de origem), a função `api.painel(n)` e a carga das 13 fichas de `docs/paineis/fichas/`.
É o que faz cada painel mostrar a pergunta, os números de entrada (em "aguardando implantação") e as
famílias de indicadores a quem entrou com as duas etapas e tem o painel liberado.
**O que não muda:** nenhum número é criado (os cartões continuam sem dado até a fonte ser ligada);
ninguém lê a tabela direto (nem o dono: só pela função); nenhuma permissão é alterada.
**Tamanho:** a carga tem cerca de 280 KB de SQL (uma chamada só); no banco descartável, 224 kB na tabela e 136 kB na
cópia que o histórico de alterações guarda (medido em 23/12/2026).

**Ordem com a tela:** primeiro este lote, depois publicar a tela desta mesma revisão (origem `banco`
em `src/dados/fonteDasFichas.ts`). Tela nova publicada antes do lote mostra "Não foi possível ler este
painel agora" em todo painel, porque a função ainda não existe.

**Conferência própria do lote:**

- `select count(*) from config.ficha_painel` → 13.
- O dono entra com as duas etapas, abre Gravação e vê a pergunta, os números de entrada e as famílias.
- `curl` com a chave pública, sem sessão, em `/rest/v1/rpc/painel` com `{"p_painel": 7}` → 401.

**Desfaz:** as duas reversões, da última para a primeira, e republicar a tela com a origem `desligada`
(volta ao "aguardando implantação"). Não perde dado de negócio: a fonte das fichas é o repositório.

**Ficha mudou depois de o lote estar aplicado:** a carga aplicada não muda. Gerar uma carga nova com
`npm run fichas:carga -- --nova <AAAAMMDDHHMMSS> --lote <FN-N> --etapa <NNN>` (atualiza só as fichas
cujo arquivo mudou) e aplicar como lote próprio. `npm run fichas:conferir` reprova a PR que mudar uma
ficha sem a carga correspondente.

## Lote F3-1 — entrada de dados pela porta `indicadores-360` (etapas 064 a 073) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F3-1`. Depende dos lotes F2-1, F2-2 e F2-3 já aplicados.
As migrations deste lote têm data anterior às do lote F2-4 (`20261224…`), que já pode estar aplicado:
aplicar uma a uma, na ordem da tabela, pelo mesmo caminho dos lotes anteriores.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223200000_ingestao_validar_carga.sql` | 064 | `c13c8ada76fb6c43acead4f6f77f8d29` |
| 2 | `20261223200100_ingestao_fonte_contrato.sql` | 065 | `f548b7dc8e5543dc1d1ef8f858be684f` |
| 3 | `20261223200200_ingestao_chave_da_fonte.sql` | 066 | `70172c0305644453e1d1b4254e642ff2` |
| 4 | `20261223200300_ingestao_registros.sql` | 067 | `8d737a3dec90955538b18d95099753ec` |
| 5 | `20261223200400_ingestao_coletar.sql` | 068 | `2e5448509cc125811e502d152f130ee0` |
| 6 | `20261223200500_ingestao_recolher.sql` | 069 | `7d786ff7c8f1f3aa0c552c2a959583eb` |
| 7 | `20261223200600_ingestao_processar_carga.sql` | 070 | `915ba758876936e5c4e3e4a94fc9eb94` |
| 8 | `20261223200700_ingestao_agenda.sql` | 071 | `571b6a6b9980762a2b102d373f21466f` |
| 9 | `20261223200800_ingestao_ordem.sql` | 072 | `eddb4aba2e8bad75dc6d7ef44080d52d` |
| 10 | `20261223200900_ingestao_relogio.sql` | 073 | `8b57084a464543204b5c549745c04a63` |

**O que entra:** o contrato de leitura (`ingestao.validar_carga`), as 17 fontes externas e a fonte
interna `promo360` (**todas desligadas**), a leitura da chave de cada fonte pelo Vault, os registros
de coleta, recusados e fila de itens, a coleta pelo `pg_net`, a agenda pelo `pg_cron`, a regra de
repetição e ordem e a regra de relógio e fuso. Cria também o mínimo de `medida.indicador` (vazio; a
carga é da etapa 085).
**O que não muda:** nenhuma fonte é ligada e nenhuma rotina de coleta é criada (só existe rotina
para fonte ativa); nenhuma chamada sai do banco; nenhum sistema da casa é tocado.

**Conferência própria do lote:**

- `select count(*) from ingestao.fonte where ativa` → 0.
- `select count(*) from cron.job where jobname like 'coleta-%'` → 0.
- `select count(*) from vault.secrets where name like 'promo360_leitura_%'` → 0 (as chaves entram depois, uma por fonte, pelo roteiro `docs/operacao/chaves-das-fontes.md`).
- `select extversion from pg_extension where extname in ('pg_net', 'pg_cron')` → as duas instaladas.

**Depois do lote (cada passo com a liberação do dono, uma fonte por vez):** gravar a chave de
leitura da fonte no Vault, preencher `url_porta` e ligar a fonte por migration própria. O Fast é a
primeira (etapas 109 a 111).

**Desfaz:** as dez reversões, da última para a primeira. Para a coleta e **perde** o que estiver nas
tabelas de passagem (coletas, recusados, fila de itens, memória de repetição). Os números já
aplicados pelo motor não moram aqui.

## Lote F3-2 — avisos, saúde das fontes e mapa de chaves (etapas 074 a 079) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F3-2`. Depende do lote F3-1.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223201000_ingestao_evento.sql` | 074 | `a1a59e6b3945ade13a7d8559ad949142` |
| 2 | `20261223201100_ingestao_saude.sql` | 077 | `9bdcdc90310da31c58a36e1dfee66514` |
| 3 | `20261223201200_ingestao_saude_rotina.sql` | 078 | `93594bfec688b2fc6a1b6fdd36b2a243` |
| 4 | `20261223201300_ingestao_mapa_chave.sql` | 079 | `bc2dcb086fb396c38317e48fde1c7f6b` |

**O que entra:** a guarda de avisos por `evento_id` e a porta `api.registrar_evento` (só a chave de
serviço), a saúde de cada fonte, a rotina `saude-fontes` (a cada 5 minutos) e o mapa de chaves.
**O que não muda:** nenhum tipo de aviso é aceito (`tipos_aceitos` vazio em todas as fontes); com
todas as fontes desligadas, a rotina `saude-fontes` só mantém as 18 linhas em "aguardando
implantação".

**Passos do dono fora do banco (só com `APROVADO` próprio, depois das migrations):**

1. Publicar a edge function `receber-aviso` (`supabase/functions/receber-aviso/`, com
   `verify_jwt = false`, já declarado em `supabase/config.toml`). Ela não está publicada.
2. Gravar o segredo `PROMO_EVENTOS_WEBHOOK_SECRETS` da função: um JSON com uma chave
   `promo360_hmac_<fonte>` por produtor que já tiver cadastrado o Promo 360 como destino
   (`docs/integracao/destino-de-eventos.md`). Sem produtor cadastrado, a função responde 401 a tudo.
3. Decidir a data de fim do modo `transicao` de Champions, Gifts, Design e Estoki (Q77), quando
   cada dono responder no mural.

**Conferência própria do lote:**

- `select count(*) from ingestao.saude_fonte where estado <> 'aguardando_implantacao'` → 0.
- `select jobname, schedule from cron.job where jobname = 'saude-fontes'` → `*/5 * * * *`.
- `select count(*) from ingestao.fonte where tipos_aceitos <> '{}'` → 0.
- Depois de 15 minutos: `select status, count(*) from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'saude-fontes' group by 1` → só `succeeded`.

**Desfaz:** as quatro reversões, da última para a primeira (e despublicar a função, se publicada).
**Perde** os avisos recebidos e ainda não processados e as ligações de chave informadas.

## Lote F3-3 — uso do plano, limpeza e saúde na tela (etapas 082 a 084) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F3-3`. Depende dos lotes F3-1 e F3-2. O dono aprova junto os
prazos de retenção abaixo (propostas iniciais, ajustáveis depois em `config.politica_retencao`).

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261223201400_ingestao_uso.sql` | 082 | `cde529d3dc3905dd923cb76ceb337888` |
| 2 | `20261223201500_ingestao_limpeza.sql` | 083 | `c0b8099e530a8533c0e825d129f4a513` |
| 3 | `20261223201600_api_saude_fontes.sql` | 084 | `3a2a73c0ee5f5806b98c938e7fd8f761` |

**O que entra:** a contagem diária de chamadas de edge e do `pg_net` contra o teto do plano, a rotina
`limpeza-ingestao` (uma vez por dia, 03:40 de São Paulo) e a view `api.saude_fontes` para a tela.
**O que não muda:** nenhum dado de outro sistema é tocado; a limpeza só mexe nas tabelas de passagem
do próprio Promo 360, nas respostas do `pg_net` e no histórico das rotinas do `pg_cron`.

**Prazos de retenção que o dono aprova:**

| O quê | Prazo | Observação |
|---|---|---|
| Item da fila já aplicado pelo motor | 2 dias | Item não aplicado nunca sai |
| Coletas (`ingestao.execucao_coleta`) | 14 dias | Antes de sair viram resumo por dia e fonte, guardado 400 dias. Valor já definido na etapa 060; a etapa 083 do plano fala em 30 dias |
| Recusados (`ingestao.rejeitado`) | 30 dias | Valor já definido na etapa 060; a etapa 083 do plano fala em 90 dias |
| Corpo do aviso já processado | 30 dias | O `evento_id` fica 90 dias (etapa 060), barrando repetição |
| Memória de repetição (`ingestao.ultimo_aplicado`) | 35 dias depois do fim do período | Depois disso, um reenvio muito atrasado do mesmo período voltaria a entrar |
| Uso diário e resumo das coletas | 400 dias | |
| Respostas do `pg_net` | 1 dia | |
| Histórico das rotinas do `pg_cron` | 7 dias | |

**Conferência própria do lote:**

- `select jobname, schedule from cron.job where jobname = 'limpeza-ingestao'` → `40 6 * * *`.
- `select count(*) from config.politica_retencao` → 14.
- O dono abre o painel Sistemas e lê as 18 fontes em "aguardando implantação"; um leitor sem o painel 13 não lê nenhuma.

**Desfaz:** as três reversões, da última para a primeira. **Perde** o histórico diário de uso e o
resumo diário das coletas; o que a limpeza já tiver removido não volta.
