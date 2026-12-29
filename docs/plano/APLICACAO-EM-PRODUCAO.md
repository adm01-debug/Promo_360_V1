# Aplicação de migrations em produção

Banco oficial do Promo 360: projeto Supabase `kpekxndkmnrpectktpbz`. Nenhuma migration chega lá fora
deste roteiro. **Estado em 23/12/2026: lotes F2-1 a F2-4 e F3-1 a F3-3 aplicados (40 migrations, liberadas pelo dono
no chat; registro em `docs/operacao/PUBLICACAO.md`); os lotes F4-1 a F4-4 (25 migrations) foram aplicados no mesmo dia, também por liberação do dono (65 migrations no total).**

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

## Lote F4-1 — motor de indicadores (etapas 085 a 093 e o transporte da coleta) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F4-1`. Depende dos lotes F3-1 a F3-3 (já aplicados).

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261225100000_medida_indicador_catalogo.sql` | 085 | `965db177b452dd0a12b3885946c0e54a` |
| 2 | `20261225100100_carga_catalogo_indicadores.sql` | 085 | `5232fc2e2fa604847f9d86d2e77a706e` |
| 3 | `20261225100200_medida_recorte.sql` | 086 | `7d0eb8137d790d28af8a8fe079aeee12` |
| 4 | `20261225100300_medida_valor_atual.sql` | 087 | `c9e1528d81eba467891518e9c94f97c5` |
| 5 | `20261225100400_medida_serie_diaria.sql` | 088 | `c28c3713eadae386769f8f45b7db6954` |
| 6 | `20261225100500_medida_mediana.sql` | 089 | `604986629b478aad2e920bd7053795c3` |
| 7 | `20261225100600_nucleo_horas_uteis_setor.sql` | 090 | `4a7bb269da8a62d20ed7aa70f65a06d3` |
| 8 | `20261225100700_medida_comparacao.sql` | 091 | `196fde9582446ac25cd23efecaae42da` |
| 9 | `20261225100800_medida_recalcular.sql` | 092 | `db086b9bb7645f8c9ea9c82e942bda9a` |
| 10 | `20261225100900_ingestao_transporte.sql` | 068 | `cdfbfcd64242f3718d15e6a6df7febc4` |
| 11 | `20261225101000_medida_semaforo.sql` | 093 | `2c032788eb9803200607f195c8420fc0` |

**O que entra:** o catálogo de indicadores com unidade, sentido, fonte e forma de agregar; os recortes
(empresa, departamento, pessoa e os de negócio); o valor vigente e a série diária de cada indicador;
mediana e pior caso; horas úteis pela escala do setor; comparação com o período anterior e com a meta;
as rotinas `recalculo-medidas` (a cada minuto) e `semaforo-envelhecer` (uma vez por dia); o semáforo das
áreas; e o transporte configurável da coleta (a chave de leitura no cabeçalho que cada fonte cadastra).
**O que não muda:** nenhuma fonte é ligada. Com todas desligadas, as rotinas rodam sem nada para
aplicar e as 12 áreas ficam cinza ("sem dado"). Nenhuma meta é criada.

**Conferência própria do lote:**

- `select count(*) from medida.indicador` → 719 (642 indicadores e 77 números de entrada); `select count(*) from medida.valor_atual` → só os números do painel Sistemas (fonte `promo360`).
- `select jobname, schedule from cron.job where jobname in ('recalculo-medidas', 'semaforo-envelhecer') order by 1` → `* * * * *` e `5 3 * * *`.
- `select count(*) from medida.estado_semaforo where cor <> 'cinza'` → 0.
- `select count(*) from ingestao.fonte where ativa` → 0 (o lote não liga fonte).
- Depois de 15 minutos: `select status, count(*) from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'recalculo-medidas' group by 1` → só `succeeded`.

**Desfaz:** as 11 reversões, da última para a primeira. **Perde** os valores e a série já
medidos (voltam a ser calculados quando o lote for reaplicado, a partir do que as fontes mandarem).

## Lote F4-2 — regras e alertas (etapas 094 a 100) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F4-2`. Depende do lote F4-1.

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261225101100_alerta_regra.sql` | 094 | `9dff71ce96f170fb31ad9c16beab5957` |
| 2 | `20261225101200_carga_alerta_regras.sql` | 094 | `77a6a1b017b5a65575daaaf59cc82931` |
| 3 | `20261225101300_alerta_ocorrencia.sql` | 095 | `42d482bba4c911ac4f63b6851c4a4658` |
| 4 | `20261225101400_alerta_segundo_sinal.sql` | 096 | `f1053e7d01207f909637536f2b9bb1b2` |
| 5 | `20261225101500_alerta_supressao.sql` | 097 | `97a6abcfc10e560dd4452dfd36ded9f8` |
| 6 | `20261225101600_alerta_fase_silencio.sql` | 098 | `c3488bec5ad8b44eb06156fbfc11b99c` |
| 7 | `20261225101700_alerta_atencao.sql` | 099 | `6cb9b590c08a89af0f6eb0599ded3171` |
| 8 | `20261225101800_alerta_entrega.sql` | 100 | `171e885e9ae36946b1223853ffe4d784` |

**O que entra:** as 274 regras de alerta das fichas, com o tipo de cada uma; as ocorrências e a rotina
`avaliar-alertas` (a cada minuto); o segundo sinal de outro sistema; a supressão por contexto (saída
curta, intervalo, fora da escala, feriado, afastamento); a fase de silêncio; a lista "Precisa da sua
atenção"; os destinatários e a fila de avisos.
**O que não muda:** ninguém recebe mensagem. Das 274 regras, 272 nascem em silêncio (Q67): aparecem só
no painel até o dono liberar uma a uma. As 2 de segurança física (máquina de gravação em uso sem
operador e acionamento de pânico) nascem liberadas, mas só avisam quando a fonte delas for ligada e a
porta de envio existir. Hoje só 4 regras têm indicador ligado; as outras 270 não são avaliadas.

**Conferência própria do lote:**

- `select count(*) from alerta.regra` → 274; `select estado, count(*) from alerta.fase_silencio group by 1` → `liberada` 2, `silencio` 272.
- `select jobname, schedule from cron.job where jobname = 'avaliar-alertas'` → `* * * * *`.
- `select count(*) from alerta.entrega` → 0.
- `select count(*) from alerta.regra where indicador is not null` → 4.

**Desfaz:** as 8 reversões, da última para a primeira. **Perde** as ocorrências, a lista de atenção
e a fila de avisos; as decisões de silêncio ficam no histórico de `config.historico_alteracao`.

## Lote F4-3 — avisos, rotinas e desfecho (etapas 101 a 105) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F4-3`. Depende do lote F4-2. **O dono aprova junto o texto do resumo
das 8h** (modelo em `supabase/functions/resumo-diario/texto.ts`, teste ao lado).

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261225101900_alerta_despacho.sql` | 101 | `165545b304ba44fe6d382dd06f395198` |
| 2 | `20261225102000_alerta_resumo.sql` | 102 | `405ee843d4ec7e5c8bfe1479918ffe17` |
| 3 | `20261225102100_alerta_lista_presenca.sql` | 103 | `91c053dcf61ce41ccc297f714a405e5a` |
| 4 | `20261225102200_alerta_vigia.sql` | 104 | `e4a9306a93ed3053d36383cdede5e470` |
| 5 | `20261225102300_alerta_desfecho.sql` | 105 | `61a480aaf3eded7b90563349e63b73f4` |

**O que entra:** as rotinas `enviar-avisos` (a cada minuto), `resumo-8h` (dias úteis, 08:00 de São
Paulo), `lista-presenca` (a cada 5 minutos) e `vigia-avisos` (a cada 15 minutos); os modelos de texto;
o desfecho lido do sistema dono e a medição de cada regra (`alerta.qualidade_regra`).
**O que não muda:** nenhuma mensagem sai. A porta de envio do Zapp ainda não existe: com
`motor.enviar_aviso_url` vazio, a rotina não chama nada e o aviso fica `aguardando_porta` ("sem canal"),
só no painel. Nenhum canal alternativo é usado. A lista de presença só sai quando o DP abrir a porta de
ponto, faltas e afastamentos. O resumo das 8h não traz "mensagens", "contatos ativos" nem "execuções
de automação" (Q80); número sem fonte sai "sem dado".

**Passos do dono fora do banco (só com `APROVADO` próprio, depois das migrations e quando a porta do Zapp existir):**

1. Publicar as edge functions `enviar-aviso` e `resumo-diario` (`verify_jwt = false`, já declarado em
   `supabase/config.toml`). **Não estão publicadas.**
2. Gravar os segredos das funções (só os nomes; os valores nunca entram no repositório):
   `ENVIAR_AVISO_CHAVE`, `ZAPP_ALERTAS_URL`, `ZAPP_ALERTAS_SEGREDO` e `RESUMO_DIARIO_CHAVE`.
3. Gravar no Vault o segredo `promo360_edge_enviar_aviso` (o mesmo valor de `ENVIAR_AVISO_CHAVE`) e
   preencher `motor.enviar_aviso_url` na administração. Só então a rotina passa a chamar a função.
4. Cadastrar em `config.destinatario_aviso` o substituto do aviso de furto (Q78) e quem recebe o resumo
   e a lista de presença. Sem cadastro, vai só ao dono; o dono precisa ter a conta ligada à pessoa do DP.

**Conferência própria do lote:**

- `select jobname, schedule from cron.job where jobname in ('enviar-avisos', 'resumo-8h', 'lista-presenca', 'vigia-avisos') order by 1` → `* * * * *`, `*/5 * * * *`, `0 11 * * 1-5`, `*/15 * * * *`.
- `select valor from config.parametro where chave = 'motor.enviar_aviso_url'` → `null`.
- `select count(*) from net.http_request_queue` não cresce por causa destas rotinas (nenhuma chamada sem a porta).
- `select count(*) from alerta.entrega where estado = 'entregue'` → 0.

**Desfaz:** as 5 reversões, da última para a primeira (e despublicar as funções, se publicadas).
**Perde** o registro dos resumos e listas já enfileirados e as colunas `olhado_em` e `prova_preservada`.

## Lote F4-4 — o que a tela lê do motor (etapa 106) · **aplicado em 23/12/2026**

Liberação esperada: `APROVADO lote F4-4`. Depende dos lotes F4-1 a F4-3. Depois dele, republicar a tela
(a versão desta PR já chama as funções novas; sem o lote, os painéis continuam em "aguardando implantação").

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261225102400_api_motor.sql` | 106 | `69876861077d99b7fe7fd6297bc046a5` |

**O que entra:** `api.indicadores`, `api.entrada`, `api.alertas`, `api.atencao`, `api.semaforo`,
`api.situacao_do_motor`, as ações `api.marcar_atencao_vista` e `api.decidir_silencio` (só o dono) e o
canal em tempo real do alerta crítico (`alerta.sinal_critico`, só identificador e painel).
**O que não muda:** os esquemas expostos continuam sendo só `api`. `alerta.ocorrencia` não entra no
canal em tempo real. Sem as duas etapas as leituras devolvem 0 linhas; sem o painel, recusam.

**Conferência própria do lote:**

- `select tablename from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'alerta'` → só `sinal_critico`.
- Pela API pública, sem sessão: `POST /rest/v1/rpc/indicadores` → 401.
- Com o dono logado, na tela: os painéis abrem; cada cartão mostra "aguardando implantação" até a primeira fonte ser ligada.

**Desfaz:** a reversão única. A tela volta a mostrar só as silhuetas; nenhum dado medido se perde.

## Lote F4-5 — resumo diário às 7h · **aplicado em 24/12/2026**

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261226000000_resumo_as_7h.sql` | 102 | `4056888ce44a51b61d7ee05b89910613` |

Pedido do dono no chat em 24/12. Verificação ok; rotina `resumo-8h` em `0 10 * * 1-5` (07:00 de São Paulo).

## Lote F4-6 — sigilo por tipo, filtros e períodos · **aplicado em 24/12/2026**

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261227000000_medida_sigilo.sql` | 087 | `90a8bb1a783f4bc92e5f29ab0d973182` |
| 2 | `20261227000100_medida_periodos.sql` | 091 | `06528f7cb4fca66b22944ba49660ce9e` |
| 3 | `20261227000200_medida_dimensoes.sql` | 106 | `a0f0b46493ed535c95243974be1fcf56` |
| 4 | `20261227000300_api_filtros.sql` | 106 | `853b673b78b9fd2a7a9e41d98372e5b7` |

Liberado pelo dono em 24/12. Verificação de cada migration ok; 70 migrations, 0 tabela sem RLS.

## Lote F4-7 — correções do motor de alertas · **aplicado em 24/12/2026**

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261228000000_motor_reavaliacao.sql` | 095 | `697876bbdcff72345c64a77d1aa59c52` |
| 2 | `20261228000100_fila_validade.sql` | 101 | `ba65b9f6d0f73b9ee43298e216cb16c7` |
| 3 | `20261228000200_resumo_periodo.sql` | 102 | `b8400dc902d205ab535cdb9eb7cf9400` |
| 4 | `20261228000300_lista_presenca_meia_noite.sql` | 103 | `961cacc5af0428d3cb5c5b122009ac12` |
| 5 | `20261228000400_coleta_pede_recusado.sql` | 068 | `7a598388104d8d61bfdd75c4c72652b5` |
| 6 | `20261228000500_consumidor_de_avisos.sql` | 074 | `dea8ff52dd3088bf5b62d5caab82459b` |
| 7 | `20261228000600_api_estado_da_fonte.sql` | 106 | `1ccdd81a5fcf0d47581f1ac48cc9ba32` |

Liberado pelo dono em 24/12. Verificação de cada migration ok; 77 migrations, 0 tabela sem RLS, 10 rotinas agendadas.

## Lote F9-1 — metas dos OKRs (etapa 228, parte) · **aplicado em 24/12/2026** (ver a seção da PR #42)

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20261229000000_config_okr_meta.sql` | 228 | `027102fd24ee37b167c344013e7d7dc1` |

Cria `config.okr_meta` (3 metas já escritas pelo dono) e `api.okr_metas(n)`. A tela funciona sem ela: os OKRs aparecem pela ficha, só sem meta numérica nem percentual. Desfaz: `supabase/rollback/20261229000000_config_okr_meta.down.sql`.

## OKRs, alertas ligados e decisões do dono · **aplicados em 24/12/2026**

| Migration | md5 |
|---|---|
| `20261229000000_config_okr_meta.sql` | `027102fd24ee37b167c344013e7d7dc1` |
| `20261230000000_alertas_ligados.sql` | `f214eced4f865d21eda961def6c55025` |
| `20261231000000_alertas_decisoes_do_dono.sql` | `0dd426024c5eb8b0b7e40318348b5d04` |

Liberado pelo dono em 24/12. Verificação de cada uma ok; 80 migrations, 56 de 274 regras ligadas.

## Correções dos defeitos de 24/12 — **aplicado em 24/12/2026** (ver a seção da PR #42)

| Ordem | Migration | Etapa | md5 |
|---|---|---|---|
| 1 | `20270101000000_medida_fonte_dona.sql` | 087 | `b7479b79eb46b1a23453b731afdb380c` |
| 2 | `20270101000100_motor_chave_desconhecida.sql` | 087 | `419fac7b8c818129eeaaa12c472f7c06` |
| 3 | `20270101000200_fila_porta_do_zapp.sql` | 101 | `6420d9a642eeff866c2df631affee47b` |

Duas fontes no mesmo número passam a respeitar a fonte dona (a outra fica em `medida.valor_preterido`); item com setor ou outra chave fora do cadastro fica registrado e avisa na atenção; a fila entende o "duplicado" da porta do Zapp. A `enviar-aviso` nova exige a 3ª migration: aplicar antes de publicar a função. Desfaz: as 3 reversões, da última para a primeira (perde só as leituras preteridas e a marca de duplicado).

## Setor, fontes e porta de envio (PR #42) · **aplicado em 24/12/2026**

| Migration | md5 |
|---|---|
| `20270101000000_medida_fonte_dona.sql` | `b7479b79eb46b1a23453b731afdb380c` |
| `20270101000100_motor_chave_desconhecida.sql` | `419fac7b8c818129eeaaa12c472f7c06` |
| `20270101000200_fila_porta_do_zapp.sql` | `6420d9a642eeff866c2df631affee47b` |

Liberado pelo dono em 24/12. Verificação de cada uma ok.

## Administração, papéis de aviso e etapa do pedido (PRs #49, #51 e #52) · **aplicado em 25/12/2026**

| Ordem | Migration | md5 |
|---|---|---|
| 1 | `20270102000000_administracao_leituras.sql` | `d35578b81df244185cd4f942dc61ca59` |
| 2 | `20270105000000_papeis_de_aviso.sql` | `ae81d714e2fcc0813324b1019f7deb5f` |
| 3 | `20270106000000_dimensao_etapa.sql` | `4ac57880cbc1c7f1a32cae2592befe3e` |

Liberado pelo dono em 25/12. As 13 conferências das três e as 10 das migrations cujas funções foram trocadas deram ok; 86 migrations no projeto, 0 tabelas sem RLS, 0 rotinas com falha. A fonte `fast` (PR #47, hoje `20270108000000`) é de outra frente e ainda não foi aplicada. A pausa de expurgos (PR #50) entrou depois, em 25/12, como `20270107000000`.

## Ficha do colaborador e linha do pedido (PR #56) · **aplicado em 25/12/2026**

| Migration | md5 |
|---|---|
| `20270109000000_telas_de_detalhe.sql` | `8ba78c932c74738bb93c85c9aa9c55e3` |

Só três funções de leitura. As 3 conferências deram ok e, sem login, as duas leituras respondem 401.

## Fonte `champions` (PR #58) · **aplicado em 25/12/2026, 16:50**

`20270110000000_fonte_champions.sql`, depois da PR #1808 do Champions entrar em produção (sem a chave, a porta responde 401 com e sem `desde`). As 4 conferências deram ok. Três coletas seguidas `ok`, HTTP 200, 204 a 407 ms, a segunda e a terceira com `desde`; 0 itens, 0 recusados, saúde `viva_sem_movimento`. O Champions só manda número a partir de 05/01/2027.

## Medição do próprio banco e livro de previsões (PRs #57 e #59) · **aplicado em 27/12/2026**

`20270111000000_sistemas_medicao_propria.sql` e `20270112000000_livro_de_previsoes.sql`. Com as duas, a seção "Previsões" existe nos painéis (vazia até o Fator X publicar).

## Termo de ciência por pessoa (etapa 237) · **aplicado em 27/12/2026**

`20270113000000_termo_por_pessoa.sql`. Já vale: chave jurídica ligada não mostra quem não assinou. As oito chaves seguem desligadas.

## Cadastros do DP e do Finance (etapas 115 e 121) · **aplicado em 27/12/2026**

`20270114000000_cadastros_do_dono.sql`, depois da `20270113000000` (usa a tabela do termo). Sozinha não muda nada na tela: nenhum sistema manda o bloco ainda.

## Histórico e lista do maior ao menor (etapas 143 a 203) · **aplicado em 27/12/2026**

`20270116000000_abertura_do_numero.sql`, depois da `20270113000000`. Só funções de leitura. O detalhe do número já desenha o histórico.

## Listas de casos, um por um · **aplicado em 27/12/2026**

`20270117000000_casos_do_numero.sql`, depois da `20270116000000`. Sozinha não muda nada na tela: nenhum sistema manda casos ainda.

## Botões "Delegar" e "Abrir a fila" (etapa 139) · **aplicado em 27/12/2026**

`20270118000000_enderecos_das_fontes.sql`, depois da `20270117000000`. Sozinha não muda nada na tela: nenhum sistema manda endereço ainda.

## Canal de aviso anônimo (etapa 214) · **aplicado em 27/12/2026**

`20270119000000_canal_anonimo.sql`, depois da `20270118000000`. Enquanto o DP não mandar a contagem, o bloco diz "aguardando implantação".

## Aplicação das nove: ordem, ensaio (26/12) e resultado (27/12/2026)

Ordem: `20270111` → `20270112` → `20270113` → `20270114` → `20270116` → `20270117` → `20270118` → `20270119`
(a `20270115`, da fonte Fast, está na PR #47 e espera o Fast). Depois de cada uma, rodar **só o `.verify.sql` dela**.

**Ensaiado** em banco descartável com as 89 migrations de produção, o Champions ligado e 200 leituras: as oito entraram,
as 28 linhas de verificação delas deram `ok`, e a leitura seguinte e as rotinas funcionaram. Os `.verify.sql` antigos que
esperam "nenhuma fonte ligada" reprovam em qualquer banco com fonte ligada, como o de produção: não são sinal de erro.

**Revisão independente** antes da produção achou cinco defeitos (um deles parava a coleta de todos os sistemas), corrigidos
nas próprias migrations e cobertos por `135_revisao_antes_da_producao.sql`.

`20270120000000_caixa_minimo` (etapa 220) veio depois do pedido das oito: cria só o parâmetro do caixa mínimo, em branco.
Pode entrar em seguida, com o `.verify.sql` dela; sem ela a tela pede para definir o mínimo e não marca nada.

**Ensaio refeito com as nove (26/12, tarde):** banco descartável com as 89 migrations de produção, fonte ligada e 200
leituras; as nove entraram, as 29 linhas dos `.verify.sql` delas deram `ok`, e a leitura seguinte e as rotinas funcionaram.
Produção lida no mesmo dia: última migration `fonte_champions`, sem leitura com erro em 24 horas.

**Aplicadas em 27/12/2026, com a aprovação do dono**, uma a uma, na ordem acima e a `20270120` no fim. Depois:

- 98 migrations em produção (89 + 9); 29 de 29 conferências ok, cada pergunta dos `.verify.sql` rodada em separado (a API
  de gestão só devolve a resposta da última quando vão juntas);
- leitura dos 13 painéis pela conta do diretor, dentro de um bloco desfeito no fim: 164 leituras, 0 erros (o canal anônimo
  recusa os painéis fora do 10, 11 e 12, como desenhado);
- rotinas agendadas e coletas seguidas sem erro; 5 valores que já existiam preservados, mais os dois números novos do
  painel de Sistemas (mensagens paradas e banco em 5,5% do limite);
- site publicado a partir da `main` (versão `bd9c87a6`), que estava uma correção de acessibilidade atrás.

## Trilhas do dia por função (Q29) · **ainda não aplicado, espera o dono**

`20270121000000_trilhas_por_funcao.sql`: uma coluna em `config.regra_posto` e as duas funções da administração que a
gravam e leem. A PR fica aberta até a aprovação: a tela nova só pode ser publicada depois da mudança no banco (antes, o
que o dono marcasse seria descartado). Ordem: aplicar, rodar o `.verify.sql`, mergear, publicar.

