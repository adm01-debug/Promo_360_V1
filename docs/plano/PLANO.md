# Plano de construção do Promo 360 V1 — espinha (vale para as 250 etapas)

Documento escrito para **agentes de IA executarem**. Cada etapa é uma unidade de trabalho com entrega e checklist verificável. Quem executa lê primeiro: `~/REGRAS-DOS-AGENTES.md`, `AGENTS.md` deste repositório e `docs/MELHORIAS-E-DECISOES.md` (seção 1: decisões Q1 a Q69 do dono, que valem sobre tudo). A especificação vigente de cada painel é `docs/paineis/fichas/NN.json`; as pesquisas de apoio estão em `docs/paineis/complementos/` (27a furto, 27b ausência, 36 previsões, 42 cruzamento).

## 1. Estado de partida (23/12/2026)

- Repositório privado `adm01-debug/Promo_360_V1`; clone espelho em `~/projetos/Promo_360_V1`; trabalho sempre em `~/projetos/_worktrees/Promo_360_V1/<nome>`.
- Banco oficial: Supabase ref `kpekxndkmnrpectktpbz`, plano gratuito, vazio (0 tabelas em `public`).
- Código existente (PR #2): Vite + React 19 + TypeScript strict + Tailwind 3 + React Router 7 + supabase-js; `src/auth/` (entrada em duas etapas, `permissoes.ts` com a pendência de permissões), `src/casca/` (navegação, filtros), `src/paineis/` (`fichas.ts`, `estado.ts`, `PaginaPainel.tsx`), `src/paginas/` (`Entrar.tsx`, `Administracao.tsx`), `supabase/config.toml`, `supabase/migrations/` vazia. Testes Vitest (47). Sem workflow de CI. Sem hospedagem.
- Manual do ecossistema: PR #124 em `adm01-debug/Promo_Ecossistema` (DD-08 revista; cada sistema reprocessa a própria fila).

## 2. Regras invioláveis (toda etapa herda)

1. **Só enxergar (Q4, Q57).** O Promo 360 não grava em nenhum outro sistema. Botões abrem o item no sistema dono.
2. **Dono único do dado.** Produtos = Gifts; colaboradores, ponto, escala, posto = DP V3; clientes, fornecedores, transportadoras = Singu; IA = Fator X; comunicação interna e entrega de avisos = Zapp. O Promo 360 guarda só indicador agregado, referência e hora; nunca cópia de dado bruto sensível (Q18: print, foto e vídeo abrem no Sentinela ou no Visão).
3. **Só sistemas novos (Q6, Q51) e sem carga do passado (Q55).** Nada de VPS, Bling, Whaticket ou Bitrix. Painel sem dado mostra "aguardando implantação"; série curta mostra "histórico em formação".
4. **Sem mock, sem número fixo, sem TODO espalhado.** Sem dado = cinza "sem dado". Cinza nunca é verde.
5. **Nenhuma informação sai do sistema.** Sem exportar, baixar, copiar tudo ou imprimir.
6. **Banco:** DDL só por migration em PR; aplicação em produção só com liberação explícita do dono (portão). Toda tabela nova: GRANT + RLS + policy na mesma migration; `SECURITY DEFINER` com `SET search_path = ''` e checagem de autorização. Teste de migration e de RLS em Postgres descartável (Docker local), nunca em produção. Produção = só leitura para diagnóstico.
7. **Segredos** só no Vault do Supabase ou em secret de edge function; nunca em código, commit, log ou resposta. `VITE_*` é público.
8. **Git:** branch `claude/<tipo>-<slug>-<AAMMDD-HHMM>` (ou o prefixo do agente), um commit atômico por etapa, PR com evidência, squash. Sem commit em `main`. Mural `~/projetos/_registros/mural-agentes.md` antes de mexer.
9. **Outro sistema só muda pelo chat dono dele.** Pedido vai pelo mural com campo, formato e para quê; contrato combinado antes de codar.
10. **Sem percentual composto** (nada de "produtividade %", "segurança %", eficiência única, pedido perfeito). Tempos em mediana e pior caso, nunca média. Ticket e margem sempre com a mediana ao lado.
11. **Plano gratuito do Supabase (Q69):** 500 MB de banco, sem cópia de segurança do provedor, cerca de 500 mil chamadas de edge function por mês. Por isso: coleta por `pg_cron` + `pg_net` direto do Postgres (não consome chamada de edge), edge function só onde for indispensável, retenção e compactação de série, monitor de tamanho, cópia de segurança externa pela rotina da casa.
12. **Jurídico:** blocos de colaboradores nascem atrás de chave desligada em `config.chave`: `pessoa_onde_esteve`, `reconhecimento_facial`, `tempo_fora_por_pessoa`, `sentinela_tela_e_teclas`, `resumo_ia_ligacoes`. Só ligam com registro do parecer (advogado) e do termo de ciência (RN-36).

## 3. Arquitetura

```
Sistemas donos (cada um com o seu Supabase)
   │  (a) porta de leitura "indicadores-360" (somente leitura, chave própria)      ← puxado
   │  (b) aviso crítico assinado (kit de eventos, HMAC)                              ← empurrado
   ▼
Promo 360 — Postgres (kpekxndkmnrpectktpbz)
   ingestao  →  medida  →  alerta  →  api (views para a tela)
        ▲            ▲          │
   pg_cron+pg_net   config      └─ edge `enviar-aviso` → porta de envio do Zapp → WhatsApp e e-mail
   nucleo (pessoa, setor, posto, empresa: referências lidas do DP e do Finance)
   acesso (perfis, o que cada um vê, registro de acesso)
   previsao (lê o livro de previsões guardado no Fator X)
   cruzamento (linha do dia e linha do pedido)
   ▼
Tela (Vite/React) → supabase-js → views `api.*` com RLS e exigência de duas etapas (aal2)
```

### 3.1 Esquemas e tabelas centrais (nomes fixos; não renomear)

| Esquema | Objetos | Para quê |
|---|---|---|
| `nucleo` | `empresa_emissora`, `setor`, `cargo`, `pessoa_ref` (chave única do colaborador, sem dado pessoal além de nome de exibição e setor), `posto_ref`, `cobertura_ref` (quem cobre quem), `escala_ref` (turno por setor/cargo/pessoa com vigência), `feriado_ref`, `unidade` (Rio Verde, São Paulo) | Referências lidas do DP e do Finance; nunca editadas aqui |
| `acesso` | `perfil` (master, dev, leitor), `usuario` (liga `auth.users` a `nucleo.pessoa_ref`), `permissao_painel`, `permissao_dado_sensivel`, `registro_acesso`, funções `acesso.eh_master()`, `acesso.eh_dev()`, `acesso.pode_ver_painel(int)`, `acesso.exige_aal2()` | Quem vê o quê (Q8, Q14, Q50, Q52, Q53) |
| `config` | `parametro` (período padrão, tolerâncias), `meta` (KPI e OKR por trimestre, [SUA META]), `limite_alerta`, `destinatario_aviso`, `regra_posto` (por cargo e setor: sinal de "em posto", tolerância, pausas, zonas válidas, quando alerta, quem vê; Q59), `excecao_pessoa`, `chave` (liga/desliga com parecer), `historico_alteracao` (quem, quando, valor anterior; Q50) | Área de administração (Q29/Q30) |
| `ingestao` | `fonte` (um registro por sistema dono), `contrato` (versão do contrato de indicadores por fonte), `execucao_coleta`, `evento_recebido` (idempotência por id), `rejeitado`, `saude_fonte` (sinal de vida × movimento), funções `ingestao.coletar(fonte)`, `ingestao.registrar_evento(...)` | Entrada de dados e saúde das ligações |
| `medida` | `indicador` (catálogo gerado das fichas: código `P07.F2.I03`, painel, família, nome, unidade, sentido, fonte), `valor_atual` (indicador × recorte × período → valor, fonte, atualizado_em, estado), `serie_diaria`, `recorte` (empresa, setor, pessoa, cliente, ramo, produto), `estado_semaforo`, funções `medida.gravar_lote(...)`, `medida.recalcular(...)` | Números dos painéis |
| `alerta` | `regra` (catálogo gerado das fichas: código `A-P12-G3-07`), `ocorrencia` (com segundo sinal, gravidade, estado: silencio, ativo, lido, desfecho), `entrega` (tentativas de envio, "não chegou a ninguém"), `fase_silencio` (Q67), `atencao` ("Precisa da sua atenção": máx. 7, um por causa) | Alertas e avisos |
| `previsao` | `leitura` (espelho do livro do Fator X: número mais provável, faixa, fato × estimado, selo, data), `acerto` (erro, viés, cobertura da faixa, ganho sobre a conta simples) | Previsões (Q36, Q64, Q66) |
| `cruzamento` | `trecho_dia` (pessoa × dia × trecho × estado: ativo, parado, fora_previsto, sem_dado × trilha), `linha_pedido` (pedido × etapa × tempo trabalhado × espera), `indicio` (duas fontes + repetição), `taxa_descarte` | Linha do dia e linha do pedido (Q42) |
| `api` | Views e RPCs que a tela chama: `api.painel(n)`, `api.entrada(n)`, `api.indicadores(n, recorte, periodo)`, `api.alertas(n)`, `api.atencao()`, `api.semaforo()`, `api.ficha_colaborador(id)`, `api.linha_do_dia(id, dia)`, `api.linha_do_pedido(id)`, `api.comparacao(grupo, indicador)`, `api.previsoes(n)`, `api.saude_fontes()`, `api.admin_*` | Única superfície exposta ao PostgREST |

Somente o esquema `api` fica exposto na API do Supabase. Views com `security_invoker = true`. Toda policy exige `acesso.exige_aal2()`.

### 3.2 Rotinas agendadas (`pg_cron`, nomes fixos)

`coleta-<fonte>` (1 min, via `pg_net`), `recalculo-medidas` (1 min), `avaliar-alertas` (1 min), `enviar-avisos` (1 min, fila de saída), `resumo-8h` (dias úteis 08:00 America/Sao_Paulo), `lista-presenca` (30 min após o início de cada escala), `semaforo-envelhecer` (diário: amarelo vira vermelho após 5 dias úteis), `saude-fontes` (5 min), `vigia-avisos` (15 min: alerta que não chegou a ninguém; último envio do resumo), `acerto-previsoes` (diário), `retencao-series` (diário), `monitor-tamanho` (diário: uso dos 500 MB), `limpeza-ingestao` (diário).

### 3.3 Edge functions (poucas, por causa do teto de chamadas)

`receber-aviso` (aviso crítico assinado dos sistemas donos; valida HMAC do kit de eventos, idempotência), `enviar-aviso` (entrega ao Zapp: WhatsApp e e-mail), `resumo-diario` (monta o texto das 8h), `saude` (verificação de vida para o monitor). Tudo o mais é SQL (funções e `pg_net`).

### 3.4 Contrato de indicadores (o que cada sistema dono entrega)

Cada dono publica uma porta somente-leitura `indicadores-360` que devolve, por chamada: `contrato_versao`, `gerado_em`, lista de `{codigo, recorte{empresa,setor,pessoa,cliente,ramo,produto}, periodo, valor, unidade, n_amostra, referencia_abrir (link para o item no sistema dono)}` e `sinal_de_vida`. Sem dado pessoal além da chave única do colaborador. O Promo 360 guarda a chave de leitura no Vault e registra cada coleta em `ingestao.execucao_coleta`. Avisos críticos chegam pelo kit de eventos (`evento_destinos` do produtor), assinados.

### 3.5 Tela

- Pastas: `src/design/` (tokens, componentes base), `src/casca/`, `src/auth/`, `src/paineis/<nn-nome>/`, `src/pessoas/` (ficha, linha do dia, comparação), `src/administracao/`, `src/dados/` (cliente, hooks), `src/alertas/`, `src/previsoes/`.
- Hooks (React Query): `usePainel(n)`, `useEntrada(n)`, `useIndicadores(n, recorte, periodo)`, `useAlertas(n)`, `useAtencao()`, `useSemaforo()`, `useFichaColaborador(id)`, `useLinhaDoDia(id, dia)`, `useLinhaDoPedido(id)`, `useComparacao(...)`, `usePrevisoes(n)`, `useSaudeFontes()`, `useRecorte()` (empresa, período, nível), `usePermissoes()`, `useParametros()`.
- Componentes do design system: `CartaoNumero` (valor, unidade, comparação, meta, fonte e hora, estado), `Semaforo`, `Pilula`, `FaixaPrevisao` (número mais provável + faixa + fato × estimado + selo), `ListaAtencao`, `TabelaIndicadores`, `LinhaDoDia` (trilhas por horário, quatro estados), `LinhaDoPedido`, `Cascata` (margem), `BarraEtapas` (jornada do pedido), `MapaCalor`, `Tendencia` (minigráfico), `ComparacaoLadoALado`, `SeloOrigem`, `EstadoVazio` (sem dado, aguardando implantação, histórico em formação, sem permissão, erro), `Gaveta` (detalhe por clique), `SeletorEmpresa`, `SeletorPeriodo`, `MigalhasNivel` (empresa → departamento → pessoa).
- Atualização: consulta a cada 60 s e canal em tempo real só para `alerta.ocorrencia` crítica.

### 3.6 Design (o que o dono gosta)

Referência: kit "MO CRM", tela d-01 (`https://mouikit.xyz/store#mo-crm/d-01`). Não copiar o kit (é pago): reproduzir a **linguagem** com código próprio. Material local: `~/projetos/_tmp/claude/ref-mo/` (`live.png`, `live.html`, `kit.css`) e o protótipo aprovado `~/projetos/_tmp/claude/painel-diretor/project/Main.dc.html`. Traços: fundo claro suave com profundidade (vidro fosco: superfícies translúcidas com desfoque e borda clara), cartões muito arredondados, trilho lateral compacto com ícones e rótulo, tipografia grande nos números, pílulas de estado, destaque em preto, gráficos limpos, espaçamento generoso; tema escuro equivalente (Q10). A cor da marca aparece só no logotipo. A base atual (PR #2) usa barra lateral com nomes e não tem o vidro: a Fase 1 alinha.

## 4. Fases, ondas e numeração

| Fase | Etapas | Assunto |
|---|---|---|
| F0 | 001–012 | Governança, ambiente e preparação |
| F1 | 013–032 | Sistema de design e casca no padrão MO CRM |
| F2 | 033–062 | Banco: fundação, núcleo, acesso, RLS e configuração |
| F3 | 063–084 | Ingestão e contrato de indicadores |
| F4 | 085–108 | Motor de medidas, alertas e avisos |
| F5 | 109–140 | Integração com cada sistema dono |
| F6 | 141–180 | Painéis 01 a 08 |
| F7 | 181–214 | Painéis 09 a 13, ficha do colaborador, cruzamento e comparação |
| F8 | 215–226 | Previsões e resumos por IA |
| F9 | 227–234 | Telas da área de administração |
| F10 | 235–240 | Segurança, privacidade e jurídico |
| F11 | 241–250 | Validação final, publicação e operação |

Ondas de execução (a numeração organiza por assunto; a **onda** diz a ordem real): **A** fundação (F0, F1, F2); **B** motor (F3, F4); **C** primeiro valor: Gravação, Sistemas e Visão geral, com Fast e a saúde das fontes; **D** operação e dinheiro: Comercial, Rentabilidade, Financeiro, Compras, Estoque, Logística; **E** pessoas e monitoramento: Comunicação, Pessoas, Sentinela, Visão (só depois dos portões jurídicos); **F** previsões, administração completa, validação e publicação.

## 5. Formato obrigatório de cada etapa

```
### Etapa NNN — Título curto no imperativo
- **Fase:** Fx · **Onda:** A–F · **Tipo:** governança | design | tela | banco | rls | cron | edge | integração | regra | teste | validação | operação
- **Depende de:** NNN, NNN (ou "nenhuma") · **Portão do dono:** não | sim — <o que ele libera>
- **Objetivo:** uma ou duas frases.
- **Entrega:** arquivos, tabelas, funções, rotas e componentes com o nome exato.
- **Como fazer:**
  - passos concretos (3 a 7), com os nomes desta espinha.
- **Regras que não pode quebrar:** decisões (Qnn, DD-nn, RN-nn) e itens da seção 2 desta espinha.
- **Checklist de conclusão:**
  - [ ] item verificável, com a evidência exigida (comando e saída, consulta, imagem, link da PR)
  - [ ] … (4 a 7 itens)
```

Regras de redação das etapas: PT-BR; frases curtas; cada etapa cabe em uma PR; nada de "etc."; cite sempre o código do indicador ou do alerta quando a etapa tratar de um deles; toda etapa de banco inclui teste em Postgres descartável e a linha "migration aplicada em produção só após o portão"; toda etapa de tela inclui estados vazio, carregando, erro e sem permissão; toda etapa que depende de outro sistema diz o pedido exato no mural e o que fazer enquanto o dono do sistema não entrega (a tela continua "aguardando implantação"); toda etapa termina verificável por quem não participou dela.

## 6. Convenções fechadas na montagem (valem sobre o texto das etapas)

As etapas foram escritas em sete frentes. Onde duas etapas citarem o mesmo objeto, a de número menor cria o mínimo e a de número maior completa; ninguém recria. Nomes canônicos:

| Assunto | Vale |
|---|---|
| Referência visual | Template "Kinora" (decisão do dono, Q91). Vale sobre toda menção a "MO CRM", "vidro" e ao protótipo antigo nas etapas 013 a 032. Linguagem e capturas em `docs/design/REFERENCIA-VISUAL.md`. Cor de destaque = verde-limão `#9ae600` (Q92); o "ok" do semáforo usa outro verde e estado nunca vem só pela cor |
| Código de indicador | `Pnn.Fx.Iyy` (painel, família, ordem). Número de entrada: `Pnn.E.yy`. Nascem no gerador da etapa de catálogo (F0) e ficam em `docs/paineis/catalogo/codigos.json`; código nunca muda nem é reaproveitado (estado `aposentado`) |
| Código de alerta | `A-Pnn-Gg-yy`. Painel sem grupo usa `G0` (ex.: `A-P07-G0-03`). Onde uma etapa citar o alerta só pelo nome ou por `A-Pnn-*`, vale o código do catálogo gerado |
| Código de previsão | `PRV-01` a `PRV-20` |
| Código de fonte | `fast`, `dp`, `champions`, `finance`, `supply`, `estoki`, `loggi`, `lalamove`, `design`, `gifts`, `singu`, `zapp`, `hello`, `fuxico`, `sentinela`, `visao`, `fatorx`, e `promo360` (o que o próprio painel mede) |
| Segredos no Vault | `promo360_leitura_<fonte>` e `promo360_hmac_<fonte>` |
| Testes de banco | `supabase/tests/` (harness em `supabase/tests/harness/`, comandos `npm run db:*`, scripts em `scripts/db/`) |
| Cargas iniciais | `supabase/carga/` (`medida_indicador.sql`, `alerta_regra.sql`) |
| Dias e horas úteis | Funções canônicas no esquema `nucleo` (`nucleo.eh_dia_util`, `nucleo.horas_uteis_entre`, `nucleo.somar_dias_uteis`, `nucleo.prazo_em_horas_uteis`). O motor chama essas; não duplica |
| Cor do semáforo | `config.calcular_cor(...)` guarda a regra; `medida.calcular_semaforo(...)` aplica a regra a cada indicador |
| Contratos | `docs/contratos/indicadores-360/` (um arquivo por fonte, `_modelo.md`, `LEIAME.md`), `docs/contratos/envio-zapp.md`, `livro-de-previsoes.md`, `resumos-ia.md`, `tarefas.md` |
| Aceite por painel | `docs/aceite/pNN-<nome>.md` |
| Acompanhamento | `docs/plano/PROGRESSO.md` (uma linha por etapa: estado, PR, evidência) e `docs/plano/PEDIDOS-AOS-DONOS.md` |
| Dependência citada por fase | Quando "Depende de" traz a fase em vez do número (ex.: "F2 (acesso)"), a etapa só começa depois de todas as etapas daquela fase que tratam do assunto citado estarem concluídas no `PROGRESSO.md` |

Chaves jurídicas em `config.chave` (todas nascem desligadas; só ligam com parecer e termo registrados): `pessoa_onde_esteve`, `reconhecimento_facial`, `tempo_fora_por_pessoa`, `sentinela_tela_e_teclas`, `resumo_ia_ligacoes`, `linha_do_dia_individual`, `comparacao_entre_pessoas`, `sentinela_por_pessoa`.

**Data de estreia por fonte.** Vários sistemas donos ainda têm dado de demonstração. Cada fonte só é ligada com a data de estreia informada pelo chat dono dela (`ingestao.fonte.ligada_em`, `estagio`); antes dessa data nada é lido, e o painel mostra "aguardando implantação".

**Pausa do plano gratuito.** O projeto gratuito do Supabase pausa depois de uma semana sem uso. As rotinas de coleta mantêm o banco em uso; o painel Sistemas vigia a última atividade e o uso dos 500 MB.

## 7. Decisões em aberto que o plano leva a portão

O plano não decide estes pontos: cada um está escrito na etapa indicada como portão, com a proposta e a alternativa.

| Ponto | Proposta do plano | Onde |
|---|---|---|
| Coleta direta por leitura × regra do kit de eventos, que reprova chamada de rede fora do kit | Registrar a porta `indicadores-360` como contrato do kit. Alternativa: receber só por eventos do kit, em lotes | F3, primeira etapa de coleta |
| Avisos assinados sem carimbo de hora (Champions, Gifts, Design, Estoki) | Aceitar em modo de transição até o dono de cada sistema corrigir | F3 (`receber-aviso`) |
| O que o desenvolvedor vê | Administração e painel Sistemas; os demais só com liberação do master; nunca Rentabilidade nem dado sensível | F2 (acesso) |
| Quem liga as chaves jurídicas | Só o master; o desenvolvedor apenas vê | F9 |
| Cinco ou seis números na tela de entrada | Cinco em destaque e o sexto em "ver todos" | F1 e F6/F7 |
| Substituto do dono nos alertas de risco de furto e escalonamento em 10 e 30 minutos | Só o dono recebe; substituto a nomear | F4 e F7 (Visão) |
| Critério para um alerta sair do silêncio (Q67) | O painel mede a taxa de acerto; o dono libera alerta a alerta na administração | F4 e F9 |
| Três números do resumo das 8h herdado sem indicador nas fichas (mensagens, contatos ativos, execuções de automação) | Ficam "sem dado" até haver fonte, ou saem do resumo | F4 |
| Texto dos resumos por IA guardado no banco do painel | Guardar por prazo curto, a definir com o advogado | F8 e F10 |
| Primeira resposta ao cliente: 15 e 30 minutos × 1 hora útil (RN-16) | 15 minutos dispara, 30 é o segundo marco | F2 (carga) e F7 (Comunicação) |
| Tolerância de atraso no ponto: 5 × 10 minutos | A regra do DP | F5 (DP) |
| Conta de quem foi desligado: no mesmo dia × 1 dia depois | No mesmo dia | F7 (Sentinela, Sistemas) |
| Volume não localizado: 2 h × 24 h; envio parado: 24 h úteis × 48 h | A proposta da ficha, ajustável | F6 (Estoque, Logística) |
| Lista de etapas da jornada do pedido | A lista reconstruída precisa do "de acordo" do dono | F6 (Visão geral) |
| Definição dos quatro sinais do bloco Controles (Q56) | Definição mínima, a confirmar | F6 (Financeiro) |
| Onde a tela fica hospedada | Decisão do dono: GitHub exige plano pago para repositório privado; alternativa sem custo | F0 e F11 |
| Verificação automática no GitHub | Sem ela enquanto o dono não aprovar o gasto de minutos | F0 |
| Sistema dono do canal de aviso anônimo (Q62) | DP V3 | F5 (DP) e F7 |
| Dias de guarda de vídeo do Visão (DD-82) | Sem número; decisão do dono | F5 (Visão) |
| Campo "empresa prevista" no orçamento (Q65) | Não pedir; estimar pelo histórico do cliente | F5 (Champions) e F8 |
| Usuário master sem cadastro no DP enquanto o DP não tiver porta de saída | Permitir master e desenvolvedor sem vínculo até o DP entregar | F2 |

> **Tamanho do plano:** 250 etapas, 1333 itens de checklist, 148 portões do dono. Ondas: A = 62, B = 47, C = 22, D = 45, E = 41, F = 33.


## 8. Índice das etapas


**F0**

- 001 — Fixar o procedimento-padrão do executor
- 002 — Criar o registro de decisões e o quadro de progresso
- 003 — Preparar o ambiente local e o banco descartável
- 004 — Criar o comando único `npm run verificar`
- 005 — Decidir a CI no GitHub
- 006 — Proteger a `main` e fixar as convenções de PR
- 007 — Trocar as credenciais expostas em 23/12
- 008 — Incluir o banco na cópia de segurança externa da casa
- 009 — Gerar o catálogo de indicadores e alertas a partir das fichas
- 010 — Tirar o texto das fichas do pacote público da tela
- 011 — Decidir a hospedagem da tela
- 012 — Levar a base atual para a estrutura de pastas da espinha

**F1**

- 013 — Definir os tokens de design nos dois temas
- 014 — Fixar tipografia, números tabulares e formatos
- 015 — Construir o fundo com profundidade e a superfície de vidro
- 016 — Adotar uma biblioteca de ícones e o logotipo oficial
- 017 — Criar os componentes de estado: `Pilula`, `Semaforo` e `SeloOrigem`
- 018 — Criar o `EstadoVazio` e o esqueleto de carregamento
- 019 — Criar o `CartaoNumero`
- 020 — Preparar o tema dos gráficos e a `Tendencia`
- 021 — Criar a `FaixaPrevisao`
- 022 — Criar a `TabelaIndicadores` e a `ListaAtencao`
- 023 — Criar a `Gaveta` de detalhe
- 024 — Criar `BarraEtapas`, `Cascata` e `MapaCalor`
- 025 — Criar a `LinhaDoDia` e a `LinhaDoPedido`
- 026 — Criar a `ComparacaoLadoALado`
- 027 — Trocar a barra lateral pelo trilho compacto
- 028 — Montar o topo: empresa, período, nível, tema e saída
- 029 — Fechar a acessibilidade do sistema de design
- 030 — Publicar o catálogo interno de componentes
- 031 — Refazer a `Casca` e a `PaginaPainel` com os componentes novos
- 032 — Conferir a tela por imagem contra a referência e o protótipo

**F2**

- 033 — Montar o Postgres descartável e o executor de testes
- 034 — Fixar o padrão de migration, verificação, reversão e aplicação em produção
- 035 — Criar extensões, esquemas, GRANTs de base e a exigência de duas etapas
- 036 — Expor só o esquema `api` e gerar os tipos da tela
- 037 — Criar `nucleo.unidade`, `empresa_emissora`, `setor` e `cargo`
- 038 — Criar `nucleo.pessoa_ref` com a chave única do colaborador
- 039 — Criar `nucleo.posto_ref` e `nucleo.cobertura_ref`
- 040 — Criar `nucleo.escala_ref` e a regra "escala não cadastrada"
- 041 — Criar `nucleo.feriado_ref`
- 042 — Criar as funções de dias úteis e de horas úteis
- 043 — Aplicar o lote F2-1 em produção (fundação e núcleo)
- 044 — Criar `acesso.perfil` e `acesso.usuario`
- 045 — Criar as funções de perfil e exigir duas etapas dentro da RLS
- 046 — Criar `acesso.permissao_painel` e `acesso.pode_ver_painel(int)`
- 047 — Criar `acesso.permissao_dado_sensivel` e `api.minhas_permissoes()`
- 048 — Criar `acesso.registro_acesso` e o pedido de troca do autenticador
- 049 — Aplicar o lote F2-2 e criar o master e o desenvolvedor
- 050 — Ler as permissões do banco e esconder menus e rotas
- 051 — Criar `config.parametro` e `config.historico_alteracao` com gatilho
- 052 — Criar `config.meta`, `config.limite_alerta` e `config.destinatario_aviso`
- 053 — Criar `config.chave` com os cinco blocos jurídicos desligados
- 054 — Criar `config.regra_posto` e `config.excecao_pessoa`
- 055 — Criar as RPCs `api.admin_*`
- 056 — Carregar os valores iniciais decididos pelo dono
- 057 — Carregar a régua do manual (DD-159 e seções 7.1 e 7.2)
- 058 — Tratar autenticador perdido, sessão expirada e acesso revogado
- 059 — Fixar as regras de cor do semáforo e do envelhecimento
- 060 — Declarar a política de retenção e de tamanho do banco
- 061 — Fechar a suíte de RLS com os sete personagens
- 062 — Aplicar o lote F2-3 e encerrar a fase

**F3**

- 063 — Escrever o contrato de indicadores
- 064 — Criar o esquema de validação do contrato
- 065 — Criar `ingestao.fonte` e `ingestao.contrato`
- 066 — Guardar a chave de leitura de cada fonte no Vault
- 067 — Criar `ingestao.execucao_coleta`, `ingestao.rejeitado` e a fila de itens aceitos
- 068 — Implementar o disparo de `ingestao.coletar(fonte)` com `pg_net`
- 069 — Recolher a resposta assíncrona do `pg_net` e tratar erro
- 070 — Validar a carga contra o contrato e separar aceitos de rejeitados
- 071 — Agendar as rotinas `coleta-<fonte>` de 1 minuto, escalonadas
- 072 — Garantir idempotência e ordem na aplicação dos itens
- 073 — Tratar relógio, fuso e dado atrasado
- 074 — Criar `ingestao.evento_recebido` e `ingestao.registrar_evento`
- 075 — Construir a edge function `receber-aviso`
- 076 — Definir segredos por produtor, modo de assinatura e o cadastro como destino
- 077 — Criar `ingestao.saude_fonte`: sinal de vida separado de movimento
- 078 — Agendar a rotina `saude-fontes`
- 079 — Criar o mapa de chaves entre os sistemas
- 080 — Construir o simulador local de fonte
- 081 — Montar o conjunto de casos de contrato
- 082 — Contar chamadas de edge function e uso do `pg_net` contra o teto
- 083 — Agendar a rotina `limpeza-ingestao`
- 084 — Medir "até 1 minuto" de ponta a ponta: idade do dado por fonte

**F4**

- 085 — Carregar o catálogo `medida.indicador` a partir das fichas
- 086 — Criar `medida.recorte`: empresa, três níveis e recortes de negócio
- 087 — Criar `medida.valor_atual` e `medida.gravar_lote`
- 088 — Criar `medida.serie_diaria`
- 089 — Criar as funções de mediana e pior caso
- 090 — Criar as funções de horas e dias úteis
- 091 — Comparar com o período anterior e com a meta; marcar "histórico em formação"
- 092 — Implementar `medida.recalcular` e a rotina `recalculo-medidas`
- 093 — Criar `medida.estado_semaforo` e a rotina `semaforo-envelhecer`
- 094 — Carregar `alerta.regra` a partir das fichas, com tipo de regra
- 095 — Criar `alerta.ocorrencia`, o avaliador e a rotina `avaliar-alertas`
- 096 — Avaliar o segundo sinal de outro sistema e definir a gravidade
- 097 — Aplicar a supressão por contexto
- 098 — Criar `alerta.fase_silencio`
- 099 — Criar `alerta.atencao` ("Precisa da sua atenção")
- 100 — Resolver os destinatários e criar a fila `alerta.entrega`
- 101 — Construir a edge `enviar-aviso` e a rotina `enviar-avisos`
- 102 — Montar o resumo das 8h: rotina `resumo-8h` e edge `resumo-diario`
- 103 — Agendar a rotina `lista-presenca`
- 104 — Agendar a rotina `vigia-avisos`
- 105 — Ler o desfecho do sistema dono e medir cada regra
- 106 — Publicar as views e RPCs de `api` e o canal em tempo real do crítico
- 107 — Criar os hooks de medidas, alertas, atenção e semáforo
- 108 — Testar o motor inteiro em Postgres descartável

**F5**

- 109 — Registrar o pedido comum a todos os produtores
- 110 — Fast: pedir os campos que faltam e fechar o contrato
- 111 — Fast: ligar a coleta e provar com dado real
- 112 — DP V3: pedir a porta de saída e a chave única do colaborador
- 113 — DP V3: pedir usuários do painel, coordenadores, canal anônimo e aviso de desligamento
- 114 — DP V3: pedir escalas, posto, cobertura e destino do trabalho fora do expediente
- 115 — DP V3: ligar a coleta, preencher as referências e provar
- 116 — Champions: pedir pedidos, orçamentos, metas, etapas e os campos obrigatórios
- 117 — Champions: combinar empresa emissora, previsão única e o fim do módulo Diretoria
- 118 — Champions: ligar a coleta e provar
- 119 — Finance: pedir títulos, caixa, impostos, despesas e as três empresas
- 120 — Finance: pedir o bloco Controles, o caixa mínimo e a leitura da previsão única
- 121 — Finance: ligar a coleta, carregar as empresas e provar
- 122 — Supply: pedir, ligar e provar compras, cotações, fornecedor e prazos
- 123 — Estoki: pedir, ligar e provar recebimento, triagem, tempo parado e inventário
- 124 — Loggi e Lalamove: pedir expedição, transporte, corrida urbana e data-limite de despacho
- 125 — Loggi e Lalamove: ligar as coletas, receber o frete final e provar
- 126 — Promo Design: pedir, ligar e provar fila de arte, marcos de horário e rodadas
- 127 — Gifts: pedir, ligar e provar orçamentos, valor orçado, tempo padrão e catálogo
- 128 — Singu: pedir, ligar e provar clientes, ramo e carteira
- 129 — Zapp: pedir e ligar a porta de envio de alertas
- 130 — Zapp: pedir, ligar e provar tempo de resposta, quem respondeu e ativas × passivas
- 131 — Hello: pedir, ligar e provar as ligações por colaborador
- 132 — Fuxico: pedir, ligar e provar os e-mails por colaborador
- 133 — Fator X: pedir e ligar o livro de previsões
- 134 — Fator X: pedir e ligar os resumos por IA e o custo de IA
- 135 — Sentinela: pedir a trava do termo, as regras, os eventos e a cobertura de agentes
- 136 — Visão: pedir a trava do termo, a guarda de vídeo, as zonas e o estado de posto e doca
- 137 — Sentinela e Visão: ligar as coletas atrás das chaves jurídicas e provar
- 138 — Kit de tarefas: pedir a publicação de criação e mudança e ligar as tarefas delegadas
- 139 — Pedir a cada sistema a tela da própria fila de integração e ligá-la ao painel Sistemas
- 140 — Gerar do banco a matriz indicador × fonte × estado da ligação

**F6**

- 141 — Mapear e publicar os dados da Visão geral
- 142 — Construir a tela de entrada da Visão geral
- 143 — Abrir o detalhe por clique da Visão geral
- 144 — Ligar alertas e objetivos da Visão geral
- 145 — Fazer o aceite da Visão geral com dado real
- 146 — Mapear e publicar os dados do Comercial
- 147 — Construir a tela de entrada do Comercial
- 148 — Abrir o detalhe por clique do Comercial
- 149 — Ligar alertas e objetivos do Comercial
- 150 — Fazer o aceite do Comercial com dado real
- 151 — Mapear e publicar os dados da Rentabilidade
- 152 — Construir a tela de entrada da Rentabilidade
- 153 — Abrir o detalhe por clique da Rentabilidade
- 154 — Ligar alertas e objetivos da Rentabilidade
- 155 — Fazer o aceite da Rentabilidade com dado real
- 156 — Mapear e publicar os dados do Financeiro
- 157 — Construir a tela de entrada do Financeiro
- 158 — Abrir o detalhe por clique do Financeiro
- 159 — Ligar alertas e objetivos do Financeiro
- 160 — Fazer o aceite do Financeiro com dado real
- 161 — Mapear e publicar os dados de Compras
- 162 — Construir a tela de entrada de Compras
- 163 — Abrir o detalhe por clique de Compras
- 164 — Ligar alertas e objetivos de Compras
- 165 — Fazer o aceite de Compras com dado real
- 166 — Mapear e publicar os dados do Estoque
- 167 — Construir a tela de entrada do Estoque
- 168 — Abrir o detalhe por clique do Estoque
- 169 — Ligar alertas e objetivos do Estoque
- 170 — Fazer o aceite do Estoque com dado real
- 171 — Mapear e publicar os dados da Gravação
- 172 — Construir a tela de entrada da Gravação
- 173 — Abrir o detalhe por clique da Gravação
- 174 — Ligar alertas e objetivos da Gravação
- 175 — Fazer o aceite da Gravação com dado real do Fast
- 176 — Mapear e publicar os dados da Logística
- 177 — Construir a tela de entrada da Logística
- 178 — Abrir o detalhe por clique da Logística
- 179 — Ligar alertas e objetivos da Logística
- 180 — Fazer o aceite da Logística com dado real

**F7**

- 181 — Registrar no motor os dados do painel Comunicação
- 182 — Construir a tela de entrada do painel Comunicação
- 183 — Construir o detalhe por clique, os níveis e os recortes do painel Comunicação
- 184 — Ligar os alertas e os objetivos do painel Comunicação
- 185 — Validar o painel Comunicação com dado real
- 186 — Registrar no motor os dados do painel Pessoas
- 187 — Construir a tela de entrada do painel Pessoas
- 188 — Construir o detalhe, os níveis e a produtividade por função do painel Pessoas
- 189 — Ligar os alertas e os objetivos do painel Pessoas
- 190 — Validar o painel Pessoas com dado real
- 191 — Registrar no motor os dados do painel Sentinela
- 192 — Construir a tela de entrada do painel Sentinela
- 193 — Construir o detalhe e o risco em componentes abertos do painel Sentinela
- 194 — Ligar os alertas e os objetivos do painel Sentinela
- 195 — Validar o painel Sentinela com dado real
- 196 — Registrar no motor os dados do painel Visão
- 197 — Construir a tela de entrada do painel Visão
- 198 — Construir o detalhe por setor, posto e prova do painel Visão
- 199 — Ligar os alertas e os objetivos do painel Visão
- 200 — Validar o painel Visão com dado real
- 201 — Registrar no motor os dados do painel Sistemas
- 202 — Construir a tela de entrada do painel Sistemas
- 203 — Construir o detalhe e a saúde das filas do painel Sistemas
- 204 — Ligar os alertas e os objetivos do painel Sistemas
- 205 — Validar o painel Sistemas com dado real
- 206 — Montar os dados da ficha do colaborador
- 207 — Construir a tela da ficha do colaborador
- 208 — Montar os trechos da linha do dia
- 209 — Construir o componente LinhaDoDia e a tela do dia
- 210 — Montar a linha do pedido e o componente LinhaDoPedido
- 211 — Gerar os indícios e medir a taxa de descarte
- 212 — Montar os dados da comparação entre pessoas
- 213 — Construir a tela da comparação entre pessoas
- 214 — Ler a contagem e o desfecho do canal de aviso anônimo

**F8**

- 215 — Combinar o contrato do livro de previsões e a previsão única
- 216 — Criar o espelho do livro: `previsao.leitura`, `previsao.acerto` e `previsao.ler_livro()`
- 217 — Construir `FaixaPrevisao` e o cartão padrão de previsão
- 218 — Mostrar a escada de maturidade e a regra de subir de degrau
- 219 — Ligar a previsão de vendas do dia 1 e a divisão por empresa
- 220 — Ligar o caixa em 13 semanas, os cenários e a semana que cruza o mínimo
- 221 — Ligar impostos em três estados com ficha tributária por empresa
- 222 — Ligar as demais previsões do catálogo nos painéis donos
- 223 — Construir a página "posso confiar?" e a rotina `acerto-previsoes`
- 224 — Derivar alertas de previsão com entrada dupla e saída com folga
- 225 — Mostrar os resumos por IA com conferência de números e pendências
- 226 — Travar o resumo de ligações na chave jurídica e acompanhar o custo de IA

**F9**

- 227 — Abrir a casca da administração com período padrão e parâmetros
- 228 — Construir a tela de metas e OKRs do trimestre
- 229 — Construir a tela de limites de alerta e fase de silêncio
- 230 — Construir a tela de destinatários e canais
- 231 — Construir a tela de regras de tempo fora por cargo e setor
- 232 — Construir a tela de usuários e do que cada um vê
- 233 — Construir a tela das chaves jurídicas com parecer e termo
- 234 — Construir a tela de histórico de alterações e registro de acesso

**F10**

- 235 — Montar a pauta do advogado e registrar cada resposta
- 236 — Montar a pauta do contador e a ficha tributária das três empresas
- 237 — Usar o termo de ciência como portão dos blocos de colaboradores
- 238 — Escrever o relatório de impacto e aplicar a política de retenção
- 239 — Auditar a segurança do banco e da tela
- 240 — Varrer a regra "nenhuma informação sai do sistema"

**F11**

- 241 — Testar cada painel de ponta a ponta com dado real
- 242 — Medir desempenho e os limites do plano gratuito
- 243 — Testar a restauração da cópia de segurança externa
- 244 — Medir o período de silêncio e calibrar os limites
- 245 — Fazer o aceite painel a painel com o dono
- 246 — Publicar a tela no endereço definitivo
- 247 — Vigiar o próprio painel e o resumo das 8h
- 248 — Escrever o manual de operação e de incidentes
- 249 — Escrever o guia de uso para o dono
- 250 — Encerrar a V1: manual do ecossistema, pendências e relatório final

---

# As 250 etapas

## Fase F0 — Governança, ambiente e preparação (etapas 001 a 012)

Entrega o chão de trabalho dos executores: procedimento único antes de cada etapa, registro de decisões e quadro de progresso, ambiente local com banco descartável, o comando `npm run verificar` (não há CI), as decisões que só o dono toma (CI, proteção da `main`, troca de credenciais, hospedagem, fichas fora do pacote público), a cópia de segurança externa e o gerador de catálogo que dá código estável a cada indicador e alerta.
**Critério de saída da fase:** `npm run verificar` verde na `main`; catálogo gerado com 13 fichas, 642 indicadores e 274 alertas; `docs/plano/PROGRESSO.md` com as 250 linhas; os cinco portões do dono registrados em `docs/decisoes/` (decididos ou "aguardando o dono", com o que fica travado).

### Etapa 001 — Fixar o procedimento-padrão do executor
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** nenhuma · **Portão do dono:** não
- **Objetivo:** Todo agente começa cada etapa do mesmo jeito: lê as regras, se apresenta no mural e confere as PRs abertas antes de tocar em arquivo.
- **Entrega:** `docs/plano/PROCEDIMENTO-DO-EXECUTOR.md` e a seção "Antes de cada etapa" no `AGENTS.md` apontando para ele.
- **Como fazer:**
  - Listar a leitura obrigatória: `~/REGRAS-DOS-AGENTES.md`, `AGENTS.md`, `docs/MELHORIAS-E-DECISOES.md` (seção 1), a ficha `docs/paineis/fichas/NN.json` da etapa e o plano.
  - Escrever o passo do mural: ler `~/projetos/_registros/mural-agentes.md` e acrescentar a linha `AAAA-MM-DD HH:MM | agente/chat | Promo_360_V1 | etapa NNN: o que vai mexer`.
  - Escrever o passo das PRs: `gh pr list -R adm01-debug/Promo_360_V1 --state open`; PR aberta nos mesmos arquivos = parar e avisar o dono.
  - Fixar worktree `~/projetos/_worktrees/Promo_360_V1/<nome>`, branch `claude/<tipo>-<slug>-<AAMMDD-HHMM>`, um commit, squash e `git worktree remove`.
  - Fixar o fecho: atualizar a linha da etapa em `docs/plano/PROGRESSO.md` (etapa 002).
- **Regras que não pode quebrar:** espinha 2.8 e 2.9; REGRAS §1, §5 e §6; nada de trabalho no clone espelho.
- **Checklist de conclusão:**
  - [ ] Arquivo existe com os cinco passos numerados (link da PR).
  - [ ] `grep -n "Antes de cada etapa" AGENTS.md` devolve uma linha.
  - [ ] Linha desta etapa no mural (colar a linha na PR).
  - [ ] Saída de `gh pr list --state open` colada na PR, sem conflito de arquivos.
  - [ ] `git diff --stat origin/main` mostra só os dois arquivos.

### Etapa 002 — Criar o registro de decisões e o quadro de progresso
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** 001 · **Portão do dono:** não
- **Objetivo:** Dar um lugar único para decisões de arquitetura e para o andamento das 250 etapas, sem espalhar pendência no código.
- **Entrega:** `docs/decisoes/LEIAME.md`, `docs/decisoes/0000-modelo.md`, `docs/decisoes/0001-espinha-do-plano.md`, `docs/plano/PROGRESSO.md`, `docs/plano/PLANO.md` (o plano completo) e `scripts/conferir-progresso.ts`.
- **Como fazer:**
  - Modelo de decisão com os campos: contexto, opções, decisão, quem decidiu (dono ou agente), data, consequência, etapas afetadas.
  - Registrar em `0001` a espinha: esquemas, rotinas e edge functions de nomes fixos.
  - Gerar `PROGRESSO.md` com uma linha por etapa: `| NNN | título | fase | onda | estado | PR | evidência |`; estados aceitos: `a fazer`, `em curso`, `aguardando o dono`, `aguardando sistema dono`, `feita`.
  - `conferir-progresso.ts` falha se faltar número entre 001 e 250, se houver estado fora da lista ou etapa `feita` sem link de PR.
  - Mover as pendências 1 a 7 do `AGENTS.md` para a etapa que as resolve, citando o número.
- **Regras que não pode quebrar:** espinha 2.4 (sem TODO espalhado); REGRAS §3 (evidência).
- **Checklist de conclusão:**
  - [ ] `npx tsx scripts/conferir-progresso.ts` imprime `250 etapas, 0 problemas`.
  - [ ] `ls docs/decisoes` mostra os três arquivos.
  - [ ] Cada pendência do `AGENTS.md` cita uma etapa (trecho na PR).
  - [ ] Teste Vitest do conferidor cobre número faltando e estado inválido (saída colada).
  - [ ] Link da PR na linha 002 do quadro.

### Etapa 003 — Preparar o ambiente local e o banco descartável
- **Fase:** F0 · **Onda:** A · **Tipo:** operação
- **Depende de:** 001 · **Portão do dono:** não
- **Objetivo:** Qualquer executor sobe a tela e testa migration e RLS na própria máquina, sem encostar em produção.
- **Entrega:** `.nvmrc` (22), `docs/plano/AMBIENTE.md`, `scripts/db/subir.sh` (`subir`, `aplicar`, `testar`, `derrubar`), pasta `supabase/tests/` com `000_ambiente.sql`.
- **Como fazer:**
  - Documentar `nvm use`, `npm ci`, `cp .env.example .env.local`, `npm run dev`.
  - `banco-descartavel.sh subir` cria o contêiner `promo360-descartavel` com a imagem `supabase/postgres` da mesma versão maior do projeto oficial (anotar a versão em `AMBIENTE.md`), porta 54329, dados em memória.
  - `aplicar` roda, em ordem, cada arquivo de `supabase/migrations/` com `psql -v ON_ERROR_STOP=1`; `testar` roda `supabase/tests/*.sql` com pgTAP.
  - `000_ambiente.sql` confere que existem os papéis `anon`, `authenticated`, `service_role` e as extensões `pg_cron`, `pg_net`, `pgtap` disponíveis.
  - Documentar a Supabase CLI só local (`supabase start`, `supabase functions serve`) e a lista proibida: `link`, `login`, `db push`, `db reset` remoto.
- **Regras que não pode quebrar:** espinha 2.6; `AGENTS.md` (banco oficial); REGRAS §7; segredo nenhum no script.
- **Checklist de conclusão:**
  - [ ] `scripts/db/subir.sh subir && scripts/db/subir.sh testar` termina com `ok` (saída colada).
  - [ ] `docker ps --filter name=promo360-descartavel` mostra a porta 54329 e, após `derrubar`, nada.
  - [ ] `grep -rnE "db push|supabase link|kpekxndkmnrpectktpbz" scripts/` devolve vazio.
  - [ ] `node -v` começa com `v22` e `npm ci` termina sem erro.
  - [ ] `AMBIENTE.md` traz a versão da imagem e a lista proibida.

### Etapa 004 — Criar o comando único `npm run verificar`
- **Fase:** F0 · **Onda:** A · **Tipo:** teste
- **Depende de:** 003 · **Portão do dono:** não
- **Objetivo:** Substituir a CI que não existe por um comando só, que roda na máquina antes de toda PR e cuja saída vai colada nela.
- **Entrega:** `scripts/verificar.ts`, `scripts/verificar-migrations.ts`, scripts `verificar` e `verificar:migrations` no `package.json`, seção nova no `AGENTS.md`.
- **Como fazer:**
  - `verificar.ts` executa em ordem e para no primeiro erro: `typecheck`, `lint`, `test`, `build`, `gitleaks detect --config .gitleaks.toml`, `verificar:migrations`, verificação das fichas (hoje `src/paineis/fichas.test.ts`; a etapa 009 acrescenta `catalogo:conferir`) e `conferir-progresso`.
  - Ferramenta ausente (gitleaks, Docker) é erro com instrução de instalação; nunca "pulado".
  - `verificar-migrations.ts` faz a conferência estática: nome `AAAAMMDDHHMMSS_slug.sql`; todo `create table` com `enable row level security`, `grant` e `create policy` no mesmo arquivo; todo `security definer` com `set search_path = ''`; nenhum objeto em `public`.
  - Depois aplica tudo no banco descartável (`aplicar` e `testar`).
  - Imprimir no fim uma tabela passo × resultado × duração.
- **Regras que não pode quebrar:** espinha 2.6 e 2.7; REGRAS §3 (erro de ferramenta nunca vira "ok"); sem dependência nova além de `tsx`.
- **Checklist de conclusão:**
  - [ ] `npm run verificar` termina com todos os passos `ok` (tabela colada na PR).
  - [ ] Teste com migration de exemplo sem RLS (fixture em `scripts/__fixtures__/`) faz `verificar:migrations` sair com código 1.
  - [ ] Com o gitleaks fora do `PATH`, o comando falha e diz como instalar.
  - [ ] `AGENTS.md` troca "rode typecheck, lint, test e build" por `npm run verificar`.
  - [ ] Os 47 testes existentes seguem passando.

### Etapa 005 — Decidir a CI no GitHub
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** 004 · **Portão do dono:** sim — liga ou não um workflow em `.github/` (repositório privado gasta minutos)
- **Objetivo:** Levar ao dono a escolha entre continuar só com a verificação local ou ligar uma CI mínima, com custo estimado.
- **Entrega:** `docs/decisoes/0002-ci-no-github.md`; se o dono aprovar, `.github/workflows/verificar.yml` em PR própria, deixada aberta para ele.
- **Como fazer:**
  - Medir a duração de `npm run verificar` e estimar minutos por mês para o ritmo de 250 PRs.
  - Registrar o limite conhecido da conta: fila e cobrança do Actions já travaram outros repositórios da casa; ler a anotação do job antes de culpar o código.
  - Descrever as opções: (a) sem CI, saída colada na PR; (b) workflow único que roda `npm run verificar` só em PR para `main`, com cancelamento de execução repetida.
  - Recomendar (a) até a onda B e rever na etapa 241 (F11).
  - Perguntar ao dono em uma linha e registrar a resposta com data.
- **Regras que não pode quebrar:** `AGENTS.md` ("sem workflow em `.github/` enquanto o dono não aprovar"); REGRAS §6 (CI = chame o dono e deixe aberta).
- **Checklist de conclusão:**
  - [ ] `0002-ci-no-github.md` traz duração medida, minutos estimados e as duas opções.
  - [ ] Campo "decisão" preenchido com a resposta do dono e a data, ou "aguardando o dono".
  - [ ] `ls .github/workflows 2>/dev/null` vazio enquanto não houver "sim".
  - [ ] Se aprovado: PR do workflow aberta, não mergeada pelo agente (link).
  - [ ] Linha 005 do `PROGRESSO.md` atualizada.

### Etapa 006 — Proteger a `main` e fixar as convenções de PR
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** 004 · **Portão do dono:** sim — configuração do repositório (regra de proteção)
- **Objetivo:** Impedir commit direto na `main` e padronizar a PR para que quem não executou consiga conferir.
- **Entrega:** `.github/pull_request_template.md`, `docs/plano/CONVENCOES-DE-PR.md`, `scripts/guarda-main.sh` (gancho `pre-push`) e `docs/decisoes/0003-protecao-da-main.md`.
- **Como fazer:**
  - Modelo de PR com: etapa NNN, causa, o que mudou, saída de `npm run verificar`, imagens (tela clara e escura), checklist da etapa copiado, o que não foi verificado.
  - Convenções: título `tipo(escopo): assunto` em PT-BR, um commit, squash, branch apagada, PR de migration fica aberta para o dono.
  - Conferir com `gh api repos/adm01-debug/Promo_360_V1/branches/main/protection` se o plano da conta aceita proteção em repositório privado; se devolver 403, registrar e usar só o gancho local.
  - `guarda-main.sh` recusa `git push` para `main`; instalar com `git config core.hooksPath`.
  - Pedir ao dono a regra: PR obrigatória, sem push forçado, sem exclusão.
- **Regras que não pode quebrar:** REGRAS §6; espinha 2.8; `.github/**` só por PR.
- **Checklist de conclusão:**
  - [ ] Saída do `gh api .../protection` colada (regra ativa ou 403 registrado).
  - [ ] `git push origin HEAD:main` em teste é recusado pelo gancho (mensagem colada).
  - [ ] Modelo aparece ao abrir PR nova (imagem).
  - [ ] `0003` registra a decisão do dono ou "aguardando o dono".
  - [ ] `npm run verificar` verde.

### Etapa 007 — Trocar as credenciais expostas em 23/12
- **Fase:** F0 · **Onda:** A · **Tipo:** operação
- **Depende de:** 001 · **Portão do dono:** sim — só ele troca a senha do banco e revoga o token de acesso
- **Objetivo:** Invalidar a senha do banco (igual à de outros 19 sistemas) e o token de acesso colados no chat, sem que nenhum valor apareça em tela, log ou arquivo.
- **Entrega:** `docs/operacao/ROTEIRO-TROCA-DE-CREDENCIAIS.md` e `docs/decisoes/0004-credenciais-de-23-12.md` (só data, hora e quem; nenhum valor).
- **Como fazer:**
  - Roteiro para o dono: gerar senha nova e única para o projeto `kpekxndkmnrpectktpbz`; revogar o token `sbp_` e criar outro, guardado só no cofre dele.
  - Listar, sem valores, os 19 sistemas que usam a mesma senha e registrar no mural o pedido a cada chat dono: "trocar a senha do banco; exposta em 23/12".
  - Rodar `gitleaks detect` no histórico inteiro do repositório.
  - Contar arquivos com o padrão do token em `~/projetos/_tmp/claude` com `grep -rlE 'sbp_[A-Za-z0-9]{20,}' | wc -l` (só a contagem e os caminhos; não apagar nada, avisar o dono).
  - Conferir que `.env.example` traz só URL e chave pública.
- **Regras que não pode quebrar:** espinha 2.7; REGRAS §8 (exposto em chat → rotacionar) e §5 (não apagar arquivo alheio).
- **Checklist de conclusão:**
  - [ ] `gitleaks detect --log-opts="--all"` devolve `no leaks found` (saída colada).
  - [ ] `0004` tem data e hora da troca informadas pelo dono, ou "aguardando o dono".
  - [ ] Contagem do `grep` colada, com caminhos e sem valores.
  - [ ] 19 linhas de pedido no mural (colar as linhas).
  - [ ] Nenhuma etapa de banco (F2) começa com esta linha em "aguardando o dono" (nota no `PROGRESSO.md`).

### Etapa 008 — Incluir o banco na cópia de segurança externa da casa
- **Fase:** F0 · **Onda:** A · **Tipo:** operação
- **Depende de:** 007 · **Portão do dono:** sim — credencial somente-leitura do banco entregue à rotina de cópia
- **Objetivo:** O plano gratuito não tem cópia do provedor (Q69); o banco do Promo 360 entra na rotina de cópia para a pasta de rede que já existe.
- **Entrega:** `docs/operacao/COPIA-DE-SEGURANCA.md`, linha de pedido no mural e `docs/decisoes/0005-copia-de-seguranca.md`.
- **Como fazer:**
  - Descrever o que copiar: esquemas `nucleo`, `acesso`, `config`, `ingestao`, `medida`, `alerta`, `previsao`, `cruzamento`, `api`, mais papéis e agendamentos; frequência diária; onde fica.
  - Registrar no mural, para `claude/coordenador`: "incluir o projeto kpekxndkmnrpectktpbz na rotina de cópia do Supabase; cópia diária por `pg_dump` com usuário somente-leitura; para quê: plano gratuito sem cópia do provedor".
  - Anotar o risco do plano gratuito: projeto pausa após uma semana sem uso (`docs/CUSTO-MENSAL.md`).
  - Agendar o teste de restauração na F11 (etapa 241 em diante) e o indicador "último teste de restauração" do painel Sistemas (Q28).
  - Enquanto a rotina não confirma, o painel Sistemas mostra esse item como "aguardando implantação".
- **Regras que não pode quebrar:** espinha 2.11 e 2.9; Q69; Q28; cópia nunca roda com `service_role` em script do repositório.
- **Checklist de conclusão:**
  - [ ] Linha do pedido no mural (colada) e resposta `ACEITO` ou `IMPEDIDO` registrada.
  - [ ] `COPIA-DE-SEGURANCA.md` lista esquemas, frequência, destino e responsável.
  - [ ] `0005` cita a etapa da F11 que faz o teste de restauração.
  - [ ] Primeira cópia confirmada pela rotina (tamanho e data), ou estado "aguardando sistema dono" no quadro.
  - [ ] Nenhum segredo no repositório (`npm run verificar` verde).

### Etapa 009 — Gerar o catálogo de indicadores e alertas a partir das fichas
- **Fase:** F0 · **Onda:** A · **Tipo:** regra
- **Depende de:** 004 · **Portão do dono:** não
- **Objetivo:** Dar a cada indicador e alerta das 13 fichas um código estável, usado pelo banco (F4), pelos contratos (F3) e pela tela.
- **Entrega:** `scripts/gerar-catalogo.ts`; `docs/paineis/catalogo/indicadores.json`, `alertas.json`, `entrada.json`, `codigos.json` (trava de códigos); `supabase/carga/medida_indicador.sql` e `alerta_regra.sql` (arquivos de carga da F4); scripts `catalogo:gerar` e `catalogo:conferir`.
- **Como fazer:**
  - Ler `docs/paineis/fichas/NN.json` com `validarFicha`.
  - Indicador: `Pnn.Fx.Iyy` (painel, família na ordem da ficha, posição). Alerta: `A-Pnn-Gx-yy`, com `G0` para a lista `alertas` e `G1…` para `grupos_de_alerta`. Número de entrada: `Pnn.E.yy`.
  - Gravar em `codigos.json` o par código × nome; código atribuído nunca muda nem é reaproveitado; item retirado da ficha fica `aposentado`.
  - Gerar a carga como `insert … on conflict (codigo) do update`, sem valor de negócio.
  - `catalogo:conferir` falha se os arquivos gerados diferirem das fichas e entra em `verificar.ts`.
- **Regras que não pode quebrar:** `AGENTS.md` (as fichas são a especificação); espinha 3.1 (`medida.indicador`, `alerta.regra`); não inventar indicador.
- **Checklist de conclusão:**
  - [ ] `npm run catalogo:gerar` imprime `13 fichas, 642 indicadores, 274 alertas`.
  - [ ] Teste Vitest fixa os três totais e, por ficha, a soma; diferença acusa a ficha e a quantidade.
  - [ ] Teste: trocar a ordem de dois indicadores não muda os códigos já travados.
  - [ ] `jq 'length' docs/paineis/catalogo/indicadores.json` devolve 642 e não há código repetido.
  - [ ] `npm run verificar` verde com o passo `catalogo:conferir`.

### Etapa 010 — Tirar o texto das fichas do pacote público da tela
- **Fase:** F0 · **Onda:** A · **Tipo:** regra
- **Depende de:** 009 · **Portão do dono:** sim — aceita o texto das fichas no pacote público ou manda servir só depois da entrada
- **Objetivo:** Resolver a pendência 4 do `AGENTS.md`: definições e regras de alerta não podem ir no pacote que qualquer um baixa.
- **Entrega:** `docs/decisoes/0006-fichas-fora-do-pacote.md`, `src/dados/fonteDasFichas.ts`, ajuste em `src/paineis/fichas.ts`, `scripts/conferir-pacote.ts`.
- **Como fazer:**
  - Recomendar ao dono: servir pelo banco, só a quem entrou com as duas etapas (`api.painel(n)`, F4).
  - `fonteDasFichas.ts` expõe `obterFicha(n)` com duas origens: `local` (só em `import.meta.env.DEV`, lê `docs/`) e `banco` (chama `api.painel`).
  - No pacote de produção o `import.meta.glob` das fichas não entra; sem a origem `banco` ligada, a página do painel mostra o nome e "aguardando implantação".
  - `PAINEIS` (número, endereço, nome) continua no código.
  - `conferir-pacote.ts` procura em `dist/` três frases tiradas das fichas e falha se achar; entra em `verificar.ts` depois do `build`.
- **Regras que não pode quebrar:** espinha 2.5 e 2.4; Q14; `VITE_*` é público.
- **Checklist de conclusão:**
  - [ ] `npm run build && npx tsx scripts/conferir-pacote.ts` imprime `0 trechos de ficha em dist/`.
  - [ ] `npm run dev` segue abrindo os 13 painéis com o conteúdo da ficha (imagem).
  - [ ] `npm run preview` mostra "aguardando implantação" em cada painel, sem erro no console (imagem).
  - [ ] `0006` registra a resposta do dono ou "aguardando o dono".
  - [ ] Testes de `fichas.test.ts` ajustados e verdes.

### Etapa 011 — Decidir a hospedagem da tela
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** 010 · **Portão do dono:** sim — escolhe onde a tela fica e aprova custo, se houver
- **Objetivo:** O dono disse "GitHub" (Q69). GitHub Pages em repositório privado exige plano pago e o site publicado fica aberto a quem tiver o endereço; levar a escolha com a alternativa sem custo.
- **Entrega:** `docs/decisoes/0007-hospedagem.md` e, conforme a decisão, o arquivo da regra de rota única (`public/_redirects` ou `public/404.html`).
- **Como fazer:**
  - Conferir na documentação oficial, na data da etapa, a exigência de plano do GitHub Pages para repositório privado; citar o endereço consultado.
  - Opções: (a) GitHub Pages com plano pago; (b) Cloudflare Pages gratuito, publicado por envio do `dist/` feito na máquina, sem minutos de Actions; (c) tornar o repositório público — não recomendado.
  - Regra de rota única: toda rota abre o `index.html` (pendência 7); em (a) cópia do `index.html` como `404.html` e `base` do Vite; em (b) `/* /index.html 200`.
  - Listar o que a publicação exige no Supabase: endereço do site e endereços de retorno da entrada.
  - A publicação em si fica na F11.
- **Regras que não pode quebrar:** Q69, Q17 revista; espinha 2.5 e 2.7; custo novo só com aprovação do dono.
- **Checklist de conclusão:**
  - [ ] `0007` traz as três opções com custo mensal e a fonte consultada.
  - [ ] Decisão do dono registrada com data, ou "aguardando o dono".
  - [ ] Com `npm run preview`, abrir direto `/painel/gravacao` não dá 404 (imagem).
  - [ ] Etapa 010 concluída antes de qualquer publicação (nota no `PROGRESSO.md`).
  - [ ] Nenhum serviço criado nesta etapa.

### Etapa 012 — Levar a base atual para a estrutura de pastas da espinha
- **Fase:** F0 · **Onda:** A · **Tipo:** governança
- **Depende de:** 004, 010 · **Portão do dono:** não
- **Objetivo:** Reorganizar o que já existe (PR #2) nas pastas da seção 3.5 da espinha, sem perder arquivo, histórico nem teste.
- **Entrega:** pastas `src/design/`, `src/dados/`, `src/administracao/`, `src/pessoas/`, `src/alertas/`, `src/previsoes/`; `src/paineis/registro.ts`; `docs/plano/ESTRUTURA.md`; regra de fronteiras no `eslint.config.js`.
- **Como fazer:**
  - Mover com `git mv`: `src/lib/supabase.ts` → `src/dados/cliente.ts`; `src/lib/tema.ts` → `src/design/tema.ts`; `src/paginas/Administracao.tsx` → `src/administracao/Administracao.tsx`; `src/paginas/Entrar.tsx` → `src/auth/Entrar.tsx`.
  - `registro.ts` liga cada endereço de `PAINEIS` à página; hoje todos apontam para `PaginaPainel`; cada painel ganha a pasta `src/paineis/<nn-nome>/` na sua etapa (F6, F7).
  - Pasta nova só nasce com arquivo real; as que ficarem para depois constam em `ESTRUTURA.md` com a etapa que as cria.
  - `no-restricted-imports`: `src/design/` não importa `src/dados/`; só `src/dados/` importa `@supabase/supabase-js`.
  - Atualizar os caminhos no `AGENTS.md` e no `README.md`.
- **Regras que não pode quebrar:** REGRAS §4 (diff mínimo) e §5 (zero perda); espinha 3.5.
- **Checklist de conclusão:**
  - [ ] `git diff --stat -M origin/main` mostra os quatro arquivos como renomeados.
  - [ ] `npm run test` mantém 47 testes ou mais, todos verdes.
  - [ ] `grep -rn "@supabase/supabase-js" src --include=*.ts* -l` lista só arquivos de `src/dados/`.
  - [ ] `ls src/lib src/paginas` devolve "não existe".
  - [ ] `npm run verificar` verde e imagem da tela abrindo igual a antes.

## Fase F1 — Sistema de design e casca no padrão MO CRM (etapas 013 a 032)

Entrega a linguagem visual que o dono escolheu (referência MO CRM d-01 e protótipo aprovado), escrita com código próprio: tokens nos dois temas, fundo com profundidade e vidro fosco, trilho lateral compacto, topo com empresa, período e nível, e todos os componentes da seção 3.5 da espinha, cada um com propriedades, estados e teste. Nenhum componente carrega número: sem dado é cinza.
**Critério de saída da fase:** os 13 painéis abrem na casca nova, só com componentes de `src/design/`; catálogo `/dev/componentes` mostra todos os estados; conferência por imagem contra `ref-mo/live.png` e `Main.dc.html` aprovada no claro e no escuro; `npm run verificar` verde; nenhum número fictício na tela.

### Etapa 013 — Definir os tokens de design nos dois temas
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 012 · **Portão do dono:** não
- **Objetivo:** Ter uma única fonte de cor, raio, sombra e espaçamento, no claro e no escuro (Q10), no padrão da referência.
- **Entrega:** `src/design/tokens.css` (importado por `src/index.css`), `tailwind.config.ts` ampliado, `docs/design/TOKENS.md`, `src/design/tokens.test.ts`.
- **Como fazer:**
  - Manter os tokens atuais (`--fundo`, `--superficie`, `--relevo`, `--borda`, `--texto`, `--suave`, `--destaque`, `--sobre-destaque`, cinza, âmbar, erro) e acrescentar `--ok-fundo`, `--ok-texto`, `--critico-fundo`, `--critico-texto`.
  - Vidro: `--vidro-preenchimento`, `--vidro-borda`, `--vidro-sombra`, `--vidro-desfoque`.
  - Raios: `--raio-cartao` (28px), `--raio-controle` (14px), `--raio-pilula` (999px). Sombras `--sombra-1` a `--sombra-3`. Espaçamento em passos de 4px.
  - Valores escritos à mão, olhando `ref-mo/live.png` e `Main.dc.html`; nada copiado de `kit.css`.
  - O teste lê o CSS e confere que todo token do claro existe no escuro.
- **Regras que não pode quebrar:** espinha 3.6 (não copiar o kit; cor da marca só no logotipo); `AGENTS.md` (cores só por token).
- **Checklist de conclusão:**
  - [ ] `npm run test -- tokens` verde: mesma lista de tokens nos dois temas.
  - [ ] `grep -rnE "#[0-9a-fA-F]{3,8}|rgb\(" src --include=*.tsx` devolve vazio.
  - [ ] `grep -rn -- "--mo-" src` devolve vazio (nenhum nome do kit).
  - [ ] `TOKENS.md` com a tabela token × claro × escuro × uso.
  - [ ] Imagem da tela de entrada no claro e no escuro.

### Etapa 014 — Fixar tipografia, números tabulares e formatos
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 013 · **Portão do dono:** não
- **Objetivo:** Números grandes e alinhados, como na referência, e um só jeito de escrever moeda, percentual, tempo e data em PT-BR.
- **Entrega:** fonte Inter servida pelo próprio pacote (`@fontsource-variable/inter`, dependência nova a avisar na PR), escala em `tokens.css` (`--texto-numero-grande`, `--texto-numero`, `--texto-titulo`, `--texto-corpo`, `--texto-legenda`), `src/design/formato.ts` e teste.
- **Como fazer:**
  - Sem fonte carregada de outro site: nada de CDN.
  - Classe `.numero` com `font-variant-numeric: tabular-nums` e espaçamento apertado.
  - `formato.ts`: `moeda`, `moedaCurta` (R$ 1,28 mi), `percentual`, `inteiro`, `duracao` (min, h, dias úteis), `dataHora`, `haQuantoTempo`.
  - Todo formatador recebe `null` e devolve a constante `SEM_DADO`; nunca devolve zero no lugar de ausência.
  - Fuso fixo `America/Sao_Paulo`.
- **Regras que não pode quebrar:** espinha 2.4 (cinza nunca é verde; sem dado não é zero) e 2.10 (mediana e pior caso têm rótulo próprio); Q2 (computador).
- **Checklist de conclusão:**
  - [ ] `npm run test -- formato` verde, com caso `null → "sem dado"` em cada função.
  - [ ] Aba de rede do navegador sem pedido a domínio de fontes (imagem).
  - [ ] Imagem de coluna de números alinhada pela direita com `.numero`.
  - [ ] PR cita a dependência nova e o tamanho acrescentado ao `dist/`.
  - [ ] `npm run verificar` verde.

### Etapa 015 — Construir o fundo com profundidade e a superfície de vidro
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 013 · **Portão do dono:** não
- **Objetivo:** Reproduzir o traço principal da referência: fundo claro suave com manchas de cor difusas e cartões translúcidos com desfoque e borda clara, com saída para máquina lenta e para quem precisa de contraste.
- **Entrega:** `src/design/Fundo.tsx`, `src/design/Superficie.tsx` (níveis `vidro`, `solida`, `relevo`), classes `.vidro` em `tokens.css`, teste.
- **Como fazer:**
  - `Fundo`: camada fixa atrás de tudo, com gradientes radiais neutros de baixa saturação; versão escura equivalente.
  - `Superficie`: preenchimento translúcido, `backdrop-filter` com `--vidro-desfoque`, borda clara e sombra suave; raio `--raio-cartao`.
  - Alternativas: `@supports not (backdrop-filter)` e `prefers-reduced-transparency` usam superfície sólida; `prefers-contrast: more` aumenta borda e tira a translucidez.
  - Preferência "desempenho" guardada em `src/design/tema.ts` (`data-vidro='desligado'`), com botão na etapa 028.
  - Texto sempre sobre superfície, nunca direto sobre a mancha de cor.
- **Regras que não pode quebrar:** espinha 3.6; Q10; contraste mínimo de 4,5:1 no texto mesmo com vidro.
- **Checklist de conclusão:**
  - [ ] Imagens do mesmo cartão nos quatro modos: vidro claro, vidro escuro, sólido, alto contraste.
  - [ ] Teste confirma `data-vidro='desligado'` aplicando a classe sólida.
  - [ ] Medição de contraste texto × superfície nos dois temas ≥ 4,5:1 (valores na PR).
  - [ ] Gravação de desempenho do navegador rolando a página sem quadro acima de 50 ms (imagem).
  - [ ] `npm run verificar` verde.

### Etapa 016 — Adotar uma biblioteca de ícones e o logotipo oficial
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 013 · **Portão do dono:** sim — entrega o arquivo oficial do logotipo
- **Objetivo:** Ícones de um só traço, de uma só biblioteca, e a marca verdadeira no lugar da provisória (pendência 6).
- **Entrega:** dependência `lucide-react` (única; avisar na PR), `src/design/Icone.tsx`, `src/design/iconesDosPaineis.ts` (um ícone por painel e por grupo), `src/casca/Marca.tsx` atualizado, `src/assets/marca/`.
- **Como fazer:**
  - `Icone` recebe `nome`, `tamanho` (16, 20, 24) e `rotulo`; sem rótulo fica `aria-hidden`.
  - Importar ícone por nome, para o pacote levar só os usados.
  - Regra de ESLint: `lucide-react` só pode ser importado em `src/design/`.
  - Pedir ao dono o logotipo em SVG (claro e escuro). Enquanto não chega, `Marca` segue neutra, sem cor inventada.
  - Com o arquivo: a cor da marca aparece só dentro de `Marca`; nenhum token novo de cor de marca.
- **Regras que não pode quebrar:** espinha 3.6 (cor da marca só no logotipo); REGRAS §4 (dependência nova avisada).
- **Checklist de conclusão:**
  - [ ] `grep -rln "lucide-react" src` lista só arquivos de `src/design/`.
  - [ ] `iconesDosPaineis.ts` tem 13 entradas; teste confere contra `PAINEIS`.
  - [ ] Tamanho do `dist/` antes e depois na PR.
  - [ ] Imagem de `Marca` nos dois temas (oficial ou neutra, dizendo qual).
  - [ ] `docs/decisoes/0008-logotipo.md` com o pedido ao dono e o estado.

### Etapa 017 — Criar os componentes de estado: `Pilula`, `Semaforo` e `SeloOrigem`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 014, 016 · **Portão do dono:** não
- **Objetivo:** Padronizar como a tela diz "como está" e "de onde veio", com cinza para sem dado.
- **Entrega:** `src/design/Pilula.tsx`, `Semaforo.tsx`, `SeloOrigem.tsx`, `src/design/estado.ts` (tipo `EstadoDoDado` e `Tom`; absorve `src/paineis/estado.ts`), testes.
- **Como fazer:**
  - `EstadoDoDado`: `ok`, `sem-dado`, `aguardando-implantacao`, `historico-em-formacao`, `carregando`, `erro`, `sem-permissao`.
  - `Pilula`: `tom` (`neutro`, `cinza`, `ok`, `ambar`, `critico`, `destaque`), `icone` opcional, texto obrigatório.
  - `Semaforo`: `cor` (`verde`, `amarelo`, `vermelho`, `cinza`), `rotulo`, `desde`; cor nunca vem sozinha: sempre ícone e texto. Valor ausente ou desconhecido cai em cinza.
  - `SeloOrigem`: `fonte` (nome do sistema dono), `atualizadoEm`, `referenciaAbrir` opcional (abre o item no sistema dono em aba nova); sem fonte mostra "fonte ainda não ligada".
  - Dado mais velho que o limite recebido por propriedade ganha a marca "desatualizado".
- **Regras que não pode quebrar:** espinha 2.4 (cinza nunca é verde), 2.1 (botão só abre o sistema dono); seção 2 das melhorias (origem e hora; amarelo vira vermelho após 5 dias úteis é regra do banco, não do componente).
- **Checklist de conclusão:**
  - [ ] Teste: `Semaforo` com `cor` indefinida renderiza cinza e o texto "sem dado".
  - [ ] Teste: `SeloOrigem` sem `fonte` não mostra hora inventada.
  - [ ] Teste de acessibilidade: cada estado tem texto além da cor.
  - [ ] `src/paineis/estado.ts` removido por `git mv`, testes antigos migrados e verdes.
  - [ ] Imagem dos três componentes nos dois temas.

### Etapa 018 — Criar o `EstadoVazio` e o esqueleto de carregamento
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 017 · **Portão do dono:** não
- **Objetivo:** Um componente só para tudo o que não é número: sem dado, aguardando implantação, histórico em formação, sem permissão, erro e carregando.
- **Entrega:** `src/design/EstadoVazio.tsx`, `src/design/Esqueleto.tsx`, `src/design/textosDeEstado.ts`, testes.
- **Como fazer:**
  - `EstadoVazio` recebe `tipo` (cinco variantes da espinha), `titulo` e `detalhe` opcionais, `tamanho` (`cartao`, `secao`, `pagina`) e `acao` opcional.
  - Textos padrão em `textosDeEstado.ts`: "sem dado"; "aguardando implantação — o sistema de origem ainda não entrega este número" (Q51); "histórico em formação — conta a partir de <data>" (Q55); "você não tem acesso a este conteúdo"; "não foi possível carregar".
  - `erro` usa `role="alert"` e oferece "tentar de novo"; `sem-permissao` não revela o conteúdo nem a contagem.
  - `Esqueleto` com formas `linha`, `numero`, `cartao`; animação desligada com `prefers-reduced-motion`.
  - Todos os tons em cinza; nenhum estado vazio usa verde.
- **Regras que não pode quebrar:** espinha 2.3 e 2.4; Q51, Q55; `AGENTS.md` (sem número inventado).
- **Checklist de conclusão:**
  - [ ] Teste renderiza as cinco variantes e confere o texto de cada uma.
  - [ ] Teste: variante `sem-permissao` não renderiza `children`.
  - [ ] Teste: `erro` tem `role="alert"`; carregando tem `role="status"`.
  - [ ] Imagem das cinco variantes e do esqueleto, claro e escuro.
  - [ ] `grep -rn "sem dado" src --include=*.tsx` aponta só para `textosDeEstado.ts` e testes.

### Etapa 019 — Criar o `CartaoNumero`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 015, 018 · **Portão do dono:** não
- **Objetivo:** O cartão dos números de entrada: valor grande, comparação, meta ao lado, origem e hora, e estado.
- **Entrega:** `src/design/CartaoNumero.tsx` e teste.
- **Como fazer:**
  - Propriedades: `codigo` (`Pnn.E.yy` ou `Pnn.Fx.Iyy`), `rotulo`, `valor` (`number | null`), `formato`, `comparacao` (`{ valor, rotulo, sentido }`), `mediana` opcional, `meta` (`{ alvo, atingido }` ou `'sua-meta'`), `origem`, `estado`, `aoAbrir`.
  - `valor` nulo ou `estado` diferente de `ok` renderiza `EstadoVazio` tamanho `cartao`; nunca zero, nunca traço verde.
  - Comparação mostra seta e texto ("+14% contra o mês anterior"); o tom vem do `sentido` do indicador, não do sinal.
  - Meta em branco mostra "[SUA META]" em cinza; com meta, mostra o percentual atingido ao lado (KPI e OKR lado a lado).
  - Rodapé sempre com `SeloOrigem`; o cartão inteiro é um botão que chama `aoAbrir` (abre a `Gaveta`).
  - Tamanhos `destaque` (duas colunas) e `padrao`.
- **Regras que não pode quebrar:** seção 2 das melhorias (origem e hora; KPI e OKR lado a lado; metas em branco por 3 meses); espinha 2.10 (ticket e margem com a mediana ao lado).
- **Checklist de conclusão:**
  - [ ] Teste: `valor={null}` mostra "sem dado" e não mostra comparação nem meta.
  - [ ] Teste: `meta='sua-meta'` mostra "[SUA META]".
  - [ ] Teste: `sentido='menor-melhor'` com alta usa tom crítico.
  - [ ] Teste de teclado: Enter e Espaço chamam `aoAbrir`.
  - [ ] Imagem dos sete estados nos dois temas.

### Etapa 020 — Preparar o tema dos gráficos e a `Tendencia`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 013, 018 · **Portão do dono:** não
- **Objetivo:** Gráficos limpos como os da referência, com tema único; a biblioteca Recharts só entra quando houver dado real para desenhar.
- **Entrega:** `src/design/graficos/tema.ts`, `src/design/Tendencia.tsx`, `docs/decisoes/0009-graficos.md`, testes.
- **Como fazer:**
  - `tema.ts` devolve, a partir dos tokens, cor de série (neutros, com a última barra em preto), grade, eixo, fonte e estilo da dica; lê o tema ativo.
  - `Tendencia` é SVG próprio, sem dependência: `pontos` (`{ data, valor | null }[]`), `sentido`, `rotulo`; buraco na série aparece como falha na linha, nunca interpolado.
  - Menos pontos que o mínimo recebido por propriedade mostra `EstadoVazio` "histórico em formação".
  - Todo gráfico tem texto alternativo com primeiro valor, último valor e período.
  - Registrar em `0009`: `recharts` é instalada na primeira etapa da F6 que desenhar série real, usando `tema.ts`; nenhum gráfico é desenhado com dado de exemplo.
- **Regras que não pode quebrar:** `AGENTS.md` (Recharts só com dado real); espinha 2.3 e 2.4; Q55.
- **Checklist de conclusão:**
  - [ ] `grep -n "recharts" package.json` devolve vazio.
  - [ ] Teste: série com `null` no meio gera dois traços separados.
  - [ ] Teste: série curta mostra "histórico em formação".
  - [ ] Teste: `tema.ts` devolve valores diferentes no claro e no escuro.
  - [ ] Imagem da `Tendencia` nos dois temas, no catálogo.

### Etapa 021 — Criar a `FaixaPrevisao`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 019 · **Portão do dono:** não
- **Objetivo:** O cartão padrão de previsão aprovado na Q36: número mais provável, faixa, fato × estimado, acerto histórico, data e selo de maturidade.
- **Entrega:** `src/design/FaixaPrevisao.tsx` e teste.
- **Como fazer:**
  - Propriedades espelham `previsao.leitura`: `maisProvavel`, `faixa` (`{ minimo, maximo, texto }`), `fato`, `estimado`, `selo` (`'baseada-em-fatos' | 'estimativa-simples' | 'modelo-testado'`), `acerto` (`number | null`), `previstaEm`, `origem`, `estado`.
  - Desenhar a faixa como barra horizontal com o ponto do mais provável; parte "fato" em preto e parte "estimado" tracejada.
  - Palavra "previsão" sempre visível no cartão.
  - `acerto` nulo mostra "acerto ainda não medido"; sem histórico suficiente o cartão inteiro vira `EstadoVazio` "histórico em formação".
  - Ligação "posso confiar?" chama `aoAbrirConfianca` (a página nasce na F8).
- **Regras que não pode quebrar:** Q36, Q64, Q66 (uma previsão só, lida do Fator X); seção 2 das melhorias (previsão honesta, em faixa); nenhum número calculado no componente.
- **Checklist de conclusão:**
  - [ ] Teste: os três selos renderizam o texto certo ("Baseada em fatos", "Estimativa simples", "Modelo testado").
  - [ ] Teste: sem `faixa`, o componente não mostra o número isolado e cai em `EstadoVazio`.
  - [ ] Teste: `acerto={null}` mostra "acerto ainda não medido".
  - [ ] Teste: texto "previsão" presente em todo estado `ok`.
  - [ ] Imagem nos dois temas, no catálogo.

### Etapa 022 — Criar a `TabelaIndicadores` e a `ListaAtencao`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 017, 020 · **Portão do dono:** não
- **Objetivo:** As duas listas da casa: os indicadores de uma família (o "resto por clique") e o bloco "Precisa da sua atenção".
- **Entrega:** `src/design/TabelaIndicadores.tsx`, `src/design/ListaAtencao.tsx`, testes.
- **Como fazer:**
  - `TabelaIndicadores`: linhas com `codigo`, `nome`, `definicao`, `valor`, `mediana`, `comparacao`, `meta`, `tendencia`, `origem`, `estado`; colunas ordenáveis; linha clicável chama `aoAbrir(codigo)`; cabeçalho fixo.
  - Linha sem dado mostra `Pilula` cinza e vai para o fim na ordenação por valor.
  - `ListaAtencao`: itens `{ id, causa, titulo, detalhe, area, gravidade, desde, referenciaAbrir }`; corta em 7 e mostra "mais N em Alertas"; um item por `causa`.
  - Sem botão "marcar como lido" que faça o item sumir; ação única "abrir no sistema dono".
  - Lista vazia mostra "nada pede a sua atenção agora" em cinza neutro, com a hora da última avaliação; sem a hora, mostra "sem dado".
- **Regras que não pode quebrar:** seção 2 das melhorias (máximo 7, um por causa, não some por "lido"); Q57 (botão abre o sistema dono); espinha 2.5 (sem copiar tudo, sem exportar a tabela).
- **Checklist de conclusão:**
  - [ ] Teste: 10 itens de entrada renderizam 7 e o texto "mais 3".
  - [ ] Teste: dois itens com a mesma `causa` viram um.
  - [ ] Teste: ordenar por valor deixa as linhas sem dado no fim.
  - [ ] Teste: navegação por teclado nas linhas e nos cabeçalhos.
  - [ ] `grep -rniE "exportar|baixar|imprimir|copiar tudo" src/design` devolve vazio.

### Etapa 023 — Criar a `Gaveta` de detalhe
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 015, 018 · **Portão do dono:** não
- **Objetivo:** O detalhe por clique: painel lateral que abre sobre a tela sem tirar o dono do lugar.
- **Entrega:** `src/design/Gaveta.tsx`, `src/design/useGaveta.ts` (estado no endereço: `?detalhe=<codigo>`), testes.
- **Como fazer:**
  - Propriedades: `aberta`, `titulo`, `subtitulo`, `aoFechar`, `largura` (`media`, `larga`), `children`, `rodape`.
  - Abre pela direita, sobre fundo escurecido; superfície de vidro; conteúdo rola por dentro.
  - `role="dialog"`, `aria-modal`, foco preso dentro, Esc fecha, foco volta ao elemento que abriu.
  - `useGaveta` lê e escreve o parâmetro `detalhe`, para o botão voltar do navegador fechar a gaveta e o endereço poder ser reaberto.
  - Estados internos pelo `EstadoVazio` (carregando, erro, sem permissão, sem dado).
  - Animação de entrada desligada com `prefers-reduced-motion`.
- **Regras que não pode quebrar:** seção 2 das melhorias (cinco números na entrada, resto por clique); Q14 (sem permissão não revela conteúdo); acessibilidade por teclado.
- **Checklist de conclusão:**
  - [ ] Teste: Esc fecha e devolve o foco ao botão de origem.
  - [ ] Teste: Tab não sai da gaveta enquanto aberta.
  - [ ] Teste: abrir muda o endereço para `?detalhe=P07.F1.I01` e voltar fecha.
  - [ ] Teste: `sem-permissao` não renderiza `children`.
  - [ ] Imagem da gaveta aberta nos dois temas.

### Etapa 024 — Criar `BarraEtapas`, `Cascata` e `MapaCalor`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 020 · **Portão do dono:** não
- **Objetivo:** Três desenhos próprios dos painéis: jornada do pedido por etapa, cascata de margem e mapa de calor.
- **Entrega:** `src/design/BarraEtapas.tsx`, `Cascata.tsx`, `MapaCalor.tsx`, testes.
- **Como fazer:**
  - `BarraEtapas`: `etapas` (`{ nome, quantidade, valor, diasParados, gargalo, estado }[]`) na ordem recebida; marca o gargalo com `Pilula`; etapa sem dado fica cinza com "aguardando implantação". A ordem vem do dado (crédito antes da formalização; nota antes do despacho).
  - `Cascata`: `passos` (`{ rotulo, valor, tipo: 'inicio' | 'reducao' | 'acrescimo' | 'total' }[]`), do preço de lista à margem de contribuição; `estadoDaMargem` (`prevista`, `provisoria`, `fechada`) em `Pilula`.
  - `MapaCalor`: `linhas`, `colunas`, `celulas` (`valor | null`), escala de um só matiz neutro; célula nula hachurada em cinza; valor por extenso na dica e para leitor de tela.
  - Tudo em SVG ou CSS próprio, usando `graficos/tema.ts`; nenhum dos três soma nem calcula percentual.
- **Regras que não pode quebrar:** espinha 2.10 (sem percentual composto); melhorias 3.1, 3.3 e 7.2 (ordem da jornada); espinha 2.4.
- **Checklist de conclusão:**
  - [ ] Teste: `BarraEtapas` mantém a ordem recebida e marca um só gargalo.
  - [ ] Teste: `Cascata` com passo nulo mostra "sem dado" no passo e não desenha total.
  - [ ] Teste: `MapaCalor` com célula nula não usa a cor do valor zero.
  - [ ] Teste: os três mostram o estado da margem ou do dado em texto.
  - [ ] Imagem dos três nos dois temas.

### Etapa 025 — Criar a `LinhaDoDia` e a `LinhaDoPedido`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 020, 023 · **Portão do dono:** não
- **Objetivo:** As duas leituras do cruzamento aprovado na Q42: trilhas da pessoa por horário e tempo trabalhado × espera por etapa do pedido.
- **Entrega:** `src/design/LinhaDoDia.tsx`, `src/design/LinhaDoPedido.tsx`, testes.
- **Como fazer:**
  - `LinhaDoDia`: `trilhas` (`{ nome, fonte, trechos: { inicio, fim, estado }[] }[]`) com os quatro estados de `cruzamento.trecho_dia`: `ativo`, `parado`, `fora_previsto`, `sem_dado`; eixo de horas da escala recebida; primeiro número "% do dia explicado" recebido pronto por propriedade.
  - Cada estado tem padrão de preenchimento próprio, além do tom; `sem_dado` é cinza hachurado e nunca conta como parado.
  - Escala ausente mostra a marca "escala não cadastrada" (Q60).
  - Trilha desligada por chave jurídica aparece como "indisponível", sem trecho.
  - `LinhaDoPedido`: `etapas` (`{ nome, trabalhado, espera, voltas, estado }[]`) de `cruzamento.linha_pedido`, em barras empilhadas por etapa; tempos em duração, sem média.
  - Clique em trecho ou etapa chama `aoAbrir` (gaveta com as fontes).
- **Regras que não pode quebrar:** Q42, Q43, Q59, Q60; espinha 2.12 (blocos de pessoa atrás de chave) e 2.10; melhorias 8.4 (indício, não veredito: o componente não rotula conduta).
- **Checklist de conclusão:**
  - [ ] Teste: os quatro estados renderizam rótulo e padrão distintos.
  - [ ] Teste: trilha com `indisponivel` não desenha trechos.
  - [ ] Teste: sem escala aparece "escala não cadastrada".
  - [ ] Teste: `LinhaDoPedido` com etapa nula mostra "aguardando implantação".
  - [ ] Imagem dos dois nos dois temas.

### Etapa 026 — Criar a `ComparacaoLadoALado`
- **Fase:** F1 · **Onda:** A · **Tipo:** design
- **Depende de:** 022 · **Portão do dono:** não
- **Objetivo:** A comparação entre pessoas pedida na Q41: valor da pessoa, posição no grupo, média e melhor do grupo, e duas a quatro pessoas lado a lado.
- **Entrega:** `src/design/ComparacaoLadoALado.tsx` e teste.
- **Como fazer:**
  - Propriedades: `indicador` (`codigo`, `nome`, `sentido`), `grupo` (`{ nome, tamanho, amostra }`), `pessoas` (2 a 4, com `valor`, `posicao | null`, `faixa | null`), `media`, `melhor`, `origem`, `estado`.
  - Quando `posicao` vem nula, mostrar a `faixa` ou a comparação da pessoa com ela mesma; o componente não calcula posição.
  - Mostrar junto o tamanho do grupo e da amostra; grupo com menos de 5 pessoas ou amostra menor que 20 exibe "grupo pequeno: sem posição".
  - Sem cor de vencedor ou perdedor: destaque só em preto e peso da fonte.
  - Marca fixa "visão individual: não exibir em tela coletiva".
- **Regras que não pode quebrar:** Q41; melhorias 8.4 (posição só em grupo de 5 ou mais e amostra mínima de 20; faixa quando a diferença é ruído; nunca em tela coletiva); espinha 2.10.
- **Checklist de conclusão:**
  - [ ] Teste: grupo de 4 pessoas não mostra posição e mostra o aviso.
  - [ ] Teste: amostra 19 não mostra posição.
  - [ ] Teste: cinco pessoas na entrada geram erro de propriedade (máximo 4).
  - [ ] Teste: pessoa com `valor` nulo aparece como "sem dado" e fica fora da ordenação.
  - [ ] Imagem nos dois temas.

### Etapa 027 — Trocar a barra lateral pelo trilho compacto
- **Fase:** F1 · **Onda:** A · **Tipo:** tela
- **Depende de:** 015, 016 · **Portão do dono:** não
- **Objetivo:** Navegação igual à da referência: trilho estreito com ícone e rótulo, agrupando os 13 painéis.
- **Entrega:** `src/casca/TrilhoLateral.tsx`, `src/casca/gruposDeNavegacao.ts`, teste; `Casca.tsx` passa a usá-lo.
- **Como fazer:**
  - Grupos: Visão geral; Vendas e dinheiro (Comercial, Rentabilidade, Financeiro); Operação (Compras, Estoque, Gravação, Logística); Pessoas e monitoramento (Comunicação, Pessoas, Sentinela, Visão); Sistemas.
  - Trilho de vidro, largura fixa estreita, ícone com rótulo curto embaixo; item ativo em preto; rótulo completo na dica.
  - No pé: Administração (só `ehMaster`) e o usuário.
  - Só aparecem os painéis de `podeVerPainel`; grupo sem painel liberado some.
  - Cada item pode receber um ponto de `Semaforo` por propriedade; sem dado, ponto cinza.
  - `nav` com `aria-label`, `aria-current="page"` e navegação por setas.
- **Regras que não pode quebrar:** Q5 (quatro painéis de operação), Q14 e Q53 (só o liberado aparece), Q50; espinha 3.6.
- **Checklist de conclusão:**
  - [ ] Teste: os 13 painéis aparecem nos cinco grupos, na ordem de `PAINEIS`.
  - [ ] Teste: usuário sem Rentabilidade não vê o item nem recebe o endereço na marcação.
  - [ ] Teste: seta para baixo move o foco ao próximo item.
  - [ ] Estados: carregando permissões mostra `Esqueleto`; erro mostra aviso e nenhum item.
  - [ ] Imagem do trilho, claro e escuro, ao lado do recorte de `ref-mo/live.png`.

### Etapa 028 — Montar o topo: empresa, período, nível, tema e saída
- **Fase:** F1 · **Onda:** A · **Tipo:** tela
- **Depende de:** 017, 027 · **Portão do dono:** não
- **Objetivo:** Um topo só para todos os painéis, com o recorte guardado no endereço.
- **Entrega:** `src/casca/Topo.tsx`, `src/design/SeletorEmpresa.tsx`, `SeletorPeriodo.tsx`, `MigalhasNivel.tsx`, `src/dados/useRecorte.ts`, testes; `src/casca/filtros.ts` absorvido.
- **Como fazer:**
  - `useRecorte()` lê e escreve `empresa`, `periodo`, `nivel`, `setor` e `pessoa` nos parâmetros do endereço.
  - `SeletorEmpresa`: "Todas as empresas" mais a lista recebida por propriedade; enquanto `nucleo.empresa_emissora` não existir (F2), só o consolidado, com a nota "empresas emissoras: aguardando implantação".
  - `SeletorPeriodo`: abre em "este mês" contra o mês anterior e a meta; opções atuais de `PERIODOS`; o padrão virá de `config.parametro` (F9).
  - `MigalhasNivel`: empresa → departamento → pessoa; cada nível é clicável para subir; descer acontece clicando no item da tela.
  - Topo também traz a saudação, a hora da última atualização, o botão de tema, a chave de desempenho (etapa 015) e Sair.
  - Nenhum botão de exportar.
- **Regras que não pode quebrar:** Q54 (seletor de empresa vale para todo número financeiro, fiscal e de vendas), Q29/Q30, Q7/Q31, Q10; espinha 2.5; pendência 3 (nenhum nome de empresa inventado).
- **Checklist de conclusão:**
  - [ ] Teste: trocar o período muda o endereço e sobrevive a recarregar.
  - [ ] Teste: sem lista de empresas, só "Todas as empresas" e a nota.
  - [ ] Teste: `MigalhasNivel` com pessoa mostra três níveis e clicar em "empresa" limpa os outros dois.
  - [ ] Teste: botão de tema mantém `aria-pressed` e grava a escolha.
  - [ ] Imagem do topo, claro e escuro.

### Etapa 029 — Fechar a acessibilidade do sistema de design
- **Fase:** F1 · **Onda:** A · **Tipo:** teste
- **Depende de:** 017, 018, 019, 020, 021, 022, 023, 024, 025, 026, 027, 028 · **Portão do dono:** não
- **Objetivo:** Garantir foco visível, contraste, uso por teclado e respeito a movimento reduzido em tudo o que a F1 criou.
- **Entrega:** `src/design/acessibilidade.test.tsx`, dependência de teste `vitest-axe` (avisar na PR), `docs/design/ACESSIBILIDADE.md`, `scripts/conferir-contraste.ts`.
- **Como fazer:**
  - Rodar a verificação automática em cada componente, em cada estado, nos dois temas.
  - `conferir-contraste.ts` calcula, a partir de `tokens.css`, o contraste de cada par texto × fundo usado: 4,5:1 para texto, 3:1 para ícone e borda de controle; entra em `verificar.ts`.
  - Foco: anel de 2px em `--destaque` com afastamento, visível sobre vidro nos dois temas.
  - Roteiro manual só com teclado: entrar, trocar de painel, abrir gaveta, fechar, trocar tema, sair.
  - `prefers-reduced-motion`: nenhuma animação além de troca de opacidade.
  - Área clicável mínima de 40px.
- **Regras que não pode quebrar:** Q2 (computador), Q10; cor nunca é o único sinal de estado.
- **Checklist de conclusão:**
  - [ ] `npm run test -- acessibilidade` com zero violação (saída colada).
  - [ ] `npx tsx scripts/conferir-contraste.ts` lista os pares e imprime `0 abaixo do mínimo`.
  - [ ] Roteiro de teclado cumprido, com o passo a passo marcado em `ACESSIBILIDADE.md`.
  - [ ] Imagem do anel de foco sobre vidro, claro e escuro.
  - [ ] Gravação com movimento reduzido ligado, sem deslizamento (imagem ou descrição com o passo).

### Etapa 030 — Publicar o catálogo interno de componentes
- **Fase:** F1 · **Onda:** A · **Tipo:** tela
- **Depende de:** 029 · **Portão do dono:** não
- **Objetivo:** Uma página interna onde o desenvolvedor vê cada componente em cada estado, sem nenhum dado de negócio.
- **Entrega:** rota `/dev/componentes` (`src/design/catalogo/Catalogo.tsx`), `src/design/catalogo/demonstracoes.ts`, função `ehDev` em `src/auth/permissoes.ts`, teste.
- **Como fazer:**
  - Uma seção por componente da seção 3.5 da espinha, com todos os estados, e botão de tema.
  - `demonstracoes.ts` traz só valores neutros e rotulados ("Indicador de demonstração", "Sistema A"); nada que pareça cliente, pedido, pessoa ou valor real; faixa fixa no alto: "demonstração de componentes — não são números da empresa".
  - Regra de ESLint: `demonstracoes.ts` só pode ser importado dentro de `src/design/catalogo/`.
  - Acesso: até a F2, a rota existe só em `import.meta.env.DEV`; depois passa a exigir `acesso.eh_dev()`; item no trilho só para o perfil dev.
  - Carregar a rota sob demanda, fora do pacote principal.
  - Estados da página: carregando, erro e sem permissão pelo `EstadoVazio`.
- **Regras que não pode quebrar:** espinha 2.4 (sem mock em tela de negócio); Q50; `AGENTS.md` (sem dado de negócio fixo no código).
- **Checklist de conclusão:**
  - [ ] `npm run dev` abre `/dev/componentes` com os 19 componentes da espinha (imagem, claro e escuro).
  - [ ] `npm run preview` devolve "Página não encontrada" em `/dev/componentes`.
  - [ ] `grep -rn "demonstracoes" src | grep -v src/design/catalogo` devolve vazio.
  - [ ] `conferir-pacote.ts` confirma que o texto das demonstrações não está no pacote principal.
  - [ ] Teste: usuário sem perfil dev recebe `EstadoVazio` "sem permissão".

### Etapa 031 — Refazer a `Casca` e a `PaginaPainel` com os componentes novos
- **Fase:** F1 · **Onda:** A · **Tipo:** tela
- **Depende de:** 010, 019, 022, 023, 027, 028 · **Portão do dono:** não
- **Objetivo:** Aplicar o molde único de painel às 13 páginas, sem nenhum número: tudo o que não tem dado aparece em cinza.
- **Entrega:** `src/casca/Casca.tsx` e `src/paineis/PaginaPainel.tsx` reescritos; `src/paineis/MoldeDePainel.tsx`; testes atualizados.
- **Como fazer:**
  - `Casca`: `Fundo` + `TrilhoLateral` + `Topo` + área de conteúdo em vidro.
  - `MoldeDePainel`, na ordem: título, pergunta do painel e `Pilula` de estado; `ListaAtencao` (só na Visão geral); números de entrada em `CartaoNumero`; famílias em forma de pergunta, fechadas, cada uma abrindo `TabelaIndicadores`; alertas previstos por grupo.
  - Entrada: no máximo cinco cartões em destaque; se a ficha trouxer mais, os demais ficam atrás de "ver todos" (divergência registrada em `docs/decisoes/0010-cinco-numeros.md` para o dono).
  - Clique em cartão ou linha abre a `Gaveta` com definição, origem e hora; clique em item desce de nível pelas `MigalhasNivel`.
  - Meta ao lado de cada número, hoje "[SUA META]".
  - Estados da página: carregando, erro, sem permissão, aguardando implantação, histórico em formação.
- **Regras que não pode quebrar:** seção 2 das melhorias (molde único; descer por clique; origem e hora; cinza; KPI e OKR lado a lado); Q1, Q7/Q31; espinha 2.4.
- **Checklist de conclusão:**
  - [ ] Teste percorre os 13 endereços e confere título, cartões e nenhuma classe de tom `ok`.
  - [ ] Teste: nenhum dígito renderizado dentro de `CartaoNumero` nas 13 páginas.
  - [ ] Teste: painel não liberado mostra `EstadoVazio` "sem permissão".
  - [ ] `grep -rn "className=\"cartao" src/paineis src/casca` devolve vazio (só componentes de `src/design/`).
  - [ ] Imagens dos painéis 01, 07 e 13, claro e escuro.

### Etapa 032 — Conferir a tela por imagem contra a referência e o protótipo
- **Fase:** F1 · **Onda:** A · **Tipo:** validação
- **Depende de:** 030, 031 · **Portão do dono:** sim — aprova o visual antes de os painéis receberem dado
- **Objetivo:** Provar, lado a lado, que a casca fala a linguagem do MO CRM d-01 e do protótipo aprovado, no claro e no escuro.
- **Entrega:** `docs/design/conferencia-visual/` (imagens e `CONFERENCIA.md`), `scripts/capturar-telas.ts`, `docs/decisoes/0011-aprovacao-visual.md`.
- **Como fazer:**
  - `capturar-telas.ts` abre a tela local em 1440 × 900 e grava: entrada, Visão geral, Gravação, Sistemas, gaveta aberta e catálogo; cada uma no claro e no escuro.
  - Montar pares com `ref-mo/live.png` e com a imagem do `Main.dc.html`.
  - Conferir traço a traço em `CONFERENCIA.md`: fundo com profundidade, vidro e borda clara, raio dos cartões, trilho com ícone e rótulo, número grande, pílulas, destaque em preto, espaçamento, gráfico limpo, tema escuro equivalente; cada linha com "igual", "diferente por decisão" ou "corrigir".
  - Abrir uma PR de ajuste por item "corrigir"; não deixar pendência no código.
  - Levar as imagens ao dono em uma mensagem e registrar a resposta.
- **Regras que não pode quebrar:** espinha 3.6 (linguagem, não cópia; nenhum arquivo do kit no repositório); espinha 2.4 (imagens sem número fictício); Q10.
- **Checklist de conclusão:**
  - [ ] 12 imagens ou mais em `docs/design/conferencia-visual/`, com o par da referência.
  - [ ] `CONFERENCIA.md` sem nenhuma linha "corrigir" em aberto.
  - [ ] `git ls-files | grep -iE "kit\.css|live\.html"` devolve vazio.
  - [ ] `0011` com a resposta do dono e a data, ou "aguardando o dono".
  - [ ] `npm run verificar` verde na `main` após o merge; linhas 013 a 032 do `PROGRESSO.md` como `feita`.

## Fase F2 — Banco: fundação, núcleo, acesso, RLS e configuração (etapas 033 a 062)

A fase entrega o banco que sustenta tudo o que vem depois: um Postgres descartável para testar, os nove esquemas da espinha com só `api` exposto, as referências do `nucleo` (lidas do DP e do Finance), o modelo de `acesso` com duas etapas exigidas dentro da RLS, a `config` com histórico de toda alteração e a tela lendo as permissões do banco.
Três lotes de migration vão à produção, cada um com portão do dono: F2-1 (fundação e núcleo, etapa 043), F2-2 (acesso, master e desenvolvedor, etapa 049) e F2-3 (configuração, etapa 062).
Critério de saída: `npm run db:aplicar && npm run db:testar` verde do zero; suíte de RLS com os sete personagens verde; nenhum esquema além de `api` alcançável pela API (teste local e conferência em produção); dono entra como master com duas etapas; `src/auth/permissoes.ts` sem a pendência; os três lotes registrados em `docs/plano/PROGRESSO.md`.
Tabelas de `nucleo` ficam vazias até o DP e o Finance entregarem: a tela mostra "aguardando implantação".

### Etapa 033 — Montar o Postgres descartável e o executor de testes
- **Fase:** F2 · **Onda:** A · **Tipo:** teste
- **Depende de:** F0 (ambiente com Docker) · **Portão do dono:** não
- **Objetivo:** Ter um banco local que nasce vazio, aplica todas as migrations do zero e roda os testes. Toda etapa de banco usa este banco, nunca a produção.
- **Entrega:** `supabase/tests/harness/docker-compose.yml` (serviço `db`, imagem `supabase/postgres` fixada, porta 54329); `scripts/db/subir.sh`, `aplicar.sh`, `testar.sh`, `derrubar.sh`; `supabase/tests/_apoio/sessao.sql` (esquema `teste`: `teste.criar_usuario(text)`, `teste.entrar_como(uuid, text)`, `teste.sair()`); scripts npm `db:subir`, `db:aplicar`, `db:testar`, `db:derrubar`.
- **Como fazer:**
  - Ler a versão do Postgres da produção por consulta somente leitura (`select version()`) e fixar a mesma versão maior na imagem.
  - `aplicar.sh` aplica `supabase/migrations/*.sql` em ordem de nome, com `psql -v ON_ERROR_STOP=1`.
  - `teste.entrar_como` faz `set local role authenticated` e grava `request.jwt.claims` com `sub` e `aal`. Se a imagem não trouxer `auth.jwt()`, o equivalente é criado só no harness, nunca em migration.
  - `testar.sh` roda `supabase/tests/**/*.sql` com pgTAP e falha se houver `not ok`.
  - Trava: os quatro scripts recusam host diferente de `localhost`. Senha local gerada na hora, fora do repositório.
- **Regras que não pode quebrar:** seção 2 itens 6 e 7 da espinha; AGENTS.md (sem `db push`, `db reset`, `link`).
- **Checklist de conclusão:**
  - [ ] `npm run db:subir && npm run db:aplicar` termina com código 0 em banco vazio (saída colada na PR).
  - [ ] `npm run db:testar` imprime `ok` num teste de exemplo; um teste quebrado de propósito faz o comando sair com código diferente de 0 (as duas saídas na PR).
  - [ ] Após `teste.entrar_como(<id>, 'aal1')`, `select auth.jwt()->>'aal'` devolve `aal1`.
  - [ ] `DB_HOST=db.kpekxndkmnrpectktpbz.supabase.co npm run db:aplicar` é recusado com a mensagem da trava.
  - [ ] `npm run db:derrubar` remove contêiner e volume (`docker ps -a` sem o serviço).
  - [ ] `npm run typecheck && npm run lint && npm run test` verdes.

### Etapa 034 — Fixar o padrão de migration, verificação, reversão e aplicação em produção
- **Fase:** F2 · **Onda:** A · **Tipo:** governança
- **Depende de:** 033 · **Portão do dono:** não
- **Objetivo:** Deixar escrito e conferido por script como nasce, como se verifica, como se desfaz e como vai à produção cada migration.
- **Entrega:** `supabase/migrations/_modelo.md`; irmão `<versão>_<nome>.verify.sql` por migration; `supabase/rollback/<versão>_<nome>.down.sql`; `supabase/migrations/REGISTRO.json` (nome, md5, lote, etapa); `scripts/db/conferir-migrations.mjs`; `docs/banco/CONVENCOES.md`; `docs/plano/APLICACAO-EM-PRODUCAO.md`.
- **Como fazer:**
  - Copiar o padrão do DP V3 (`Departamento_Pessoal_V3/supabase/migrations/*.verify.sql`): o irmão só lê e cada linha devolve `ok` ou `FALHOU: motivo`.
  - `conferir-migrations.mjs` reprova nome fora de `AAAAMMDDHHMMSS_nome.sql`, migration sem irmão ou sem reversão, md5 diferente do registro e arquivo já aplicado que mudou.
  - `aplicar.sh --ida-volta`: aplica, reverte, reaplica.
  - Procedimento: quem aplica (o agente executor, pelo MCP oficial do Supabase, `apply_migration`, no ref `kpekxndkmnrpectktpbz`; nunca `db push`); antes (projeto que respondeu, migrations aplicadas × registro, md5, harness verde, cópia externa pela rotina da casa); depois (irmãos `.verify.sql`, `get_advisors`, linha no `PROGRESSO.md`); como desfaz (`.down.sql`, porque o plano gratuito não tem cópia do provedor).
  - Convenções: `SECURITY DEFINER` sempre com `SET search_path = ''` e checagem de autorização; `pg_cron` agenda em UTC.
- **Regras que não pode quebrar:** seção 2 itens 6, 8 e 11 da espinha; REGRAS-DOS-AGENTES §6 e §7 (DDL em produção chama o dono).
- **Checklist de conclusão:**
  - [ ] `node scripts/db/conferir-migrations.mjs` imprime "0 problemas"; com uma migration falsa sem irmão, reprova (as duas saídas na PR).
  - [ ] `scripts/db/aplicar.sh --ida-volta` termina com código 0.
  - [ ] `APLICACAO-EM-PRODUCAO.md` tem as quatro seções: quem aplica, antes, depois, como desfaz.
  - [ ] `docs/plano/PROGRESSO.md` tem a tabela "Lotes de migration" (lote, etapas, data, quem liberou, quem aplicou, evidência); se o arquivo não existir, é criado aqui.
  - [ ] Nenhuma chamada à produção nesta etapa (PR só com arquivos).

### Etapa 035 — Criar extensões, esquemas, GRANTs de base e a exigência de duas etapas
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 034 · **Portão do dono:** não
- **Objetivo:** Criar a fundação do banco: as três extensões, os nove esquemas da espinha, os privilégios mínimos e a função que toda policy vai chamar.
- **Entrega:** migration `<versão>_fundacao.sql` com `pg_cron`, `pg_net`, `supabase_vault`; esquemas `nucleo`, `acesso`, `config`, `ingestao`, `medida`, `alerta`, `previsao`, `cruzamento`, `api`; função `acesso.exige_aal2()`; `supabase/tests/guardas/catalogo.sql`.
- **Como fazer:**
  - `revoke all on schema public from anon, authenticated`; nenhum objeto nasce em `public`.
  - `anon` não recebe nada. `authenticated` recebe só `USAGE` nos nove esquemas (as views `security_invoker` precisam). `service_role` recebe `USAGE`.
  - `alter default privileges` em cada esquema: `revoke execute on functions from public`.
  - `acesso.exige_aal2()`: `stable`, `SET search_path = ''`, devolve `(select auth.jwt()->>'aal') = 'aal2'`.
  - Guardas de catálogo, rodadas em toda etapa de banco: toda tabela dos nove esquemas tem RLS ligada e uma policy restritiva que chama `acesso.exige_aal2()`; toda função tem `search_path` vazio; `anon` sem privilégio; `public` sem tabela.
- **Regras que não pode quebrar:** seção 2 itens 6, 7 e 11 e seção 3.1 da espinha; Q14; pendência 2 do AGENTS.md.
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes; guardas imprimem `ok`.
  - [ ] `select count(*) from pg_namespace where nspname in ('nucleo','acesso','config','ingestao','medida','alerta','previsao','cruzamento','api')` devolve 9.
  - [ ] `select count(*) from pg_extension where extname in ('pg_cron','pg_net','supabase_vault')` devolve 3.
  - [ ] `select has_schema_privilege('anon', 'nucleo', 'USAGE')` devolve `false`, e o mesmo para os outros oito.
  - [ ] Criar uma tabela de teste sem RLS faz a guarda falhar (saída na PR).
  - [ ] `aplicar.sh --ida-volta` verde.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 036 — Expor só o esquema `api` e gerar os tipos da tela
- **Fase:** F2 · **Onda:** A · **Tipo:** rls
- **Depende de:** 035 · **Portão do dono:** não
- **Objetivo:** Garantir que a API só enxerga `api` e que a tela usa tipos gerados do banco, conferidos a cada PR.
- **Entrega:** `supabase/config.toml` com `[api] schemas = ["api"]`; serviço `rest` (PostgREST fixado) no `docker-compose.yml` do harness; `supabase/tests/api/so_api.sh`; `src/lib/supabase.ts` com `db: { schema: 'api' }`; `src/dados/banco.tipos.ts`; scripts npm `db:tipos` e `db:tipos:conferir`.
- **Como fazer:**
  - PostgREST local com `PGRST_DB_SCHEMAS=api`. `so_api.sh` chama com `Accept-Profile` de cada um dos oito esquemas internos e de `public` e exige 406 (`PGRST106`).
  - `db:tipos`: `supabase gen types typescript --db-url <banco local> --schema api`. Conferir as opções na documentação atual do CLI antes de fixar. O CLI entra como dependência de desenvolvimento: avisar na PR.
  - `db:tipos:conferir` gera de novo e compara; diferença reprova.
  - Anotar em `APLICACAO-EM-PRODUCAO.md` o ajuste de produção "Esquemas expostos = `api`" (saem `public` e `graphql_public`), feito no lote F2-1.
  - Regra para as próximas etapas: mexeu em `api`, regenera os tipos na mesma PR.
- **Regras que não pode quebrar:** seção 3.1 da espinha (única superfície exposta); AGENTS.md (sem `link`, sem `db push`); seção 2 item 7.
- **Checklist de conclusão:**
  - [ ] `supabase/tests/api/so_api.sh` imprime nove linhas `406 PGRST106`.
  - [ ] A mesma chamada com `Accept-Profile: api` nunca devolve 406.
  - [ ] `npm run db:tipos:conferir` imprime "tipos em dia"; após editar `banco.tipos.ts` à mão, reprova (as duas saídas na PR).
  - [ ] `npm run typecheck` verde com o cliente tipado.
  - [ ] Nenhuma alteração em produção nesta etapa; o ajuste de esquemas expostos fica para o portão (etapa 043).

### Etapa 037 — Criar `nucleo.unidade`, `empresa_emissora`, `setor` e `cargo`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 035 · **Portão do dono:** não
- **Objetivo:** Criar as referências de estrutura que todos os recortes usam, sem digitar aqui o que pertence ao DP e ao Finance.
- **Entrega:** migration `<versão>_nucleo_estrutura.sql` com `nucleo.unidade`, `nucleo.empresa_emissora`, `nucleo.setor` (`unidade_id`, `setor_pai_id`, `coordenador_chave_dp`), `nucleo.cargo` (`setor_id`). Colunas comuns: `id`, `chave_origem` (única), `nome_exibicao`, `ativo`, `sistema_origem`, `atualizado_na_origem_em`, `recebido_em`.
- **Como fazer:**
  - `unidade` nasce com Rio Verde e São Paulo; as outras três nascem vazias.
  - Escrita só para `service_role` (ingestão, F3 e F5); `authenticated` recebe só `SELECT`.
  - RLS ligada e policy restritiva de duas etapas. Nenhuma policy permissiva ainda: ninguém lê até a etapa 045.
  - Não copiar a lista de departamentos do Bitrix. O relatório B serve só para conferir a entrega do DP (devem aparecer Manuseio e Embalagem, Logística, Tecnologia e os dois times de Arte).
  - Mural: "Promo 360 pede ao DP V3: setores, cargos e coordenador de cada setor, com chave estável. Pede ao Finance: as três empresas emissoras (chave e nome de exibição). Para quê: recortes e seletor de empresa. Sem carga do passado."
- **Regras que não pode quebrar:** seção 2 itens 2, 3, 4 e 6 da espinha; Q54; Q63; Q55.
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes, guardas incluídas.
  - [ ] `select count(*) from nucleo.unidade` devolve 2; nas outras três, 0.
  - [ ] Linha inserida como `service_role` em `nucleo.setor`; sessão `aal2` simulada lê 0 linhas.
  - [ ] `insert` em `nucleo.setor` como `authenticated` falha com `42501`.
  - [ ] Texto do pedido no mural colado na PR; enquanto não chega, o seletor oferece só "Todas as empresas" e os recortes mostram "aguardando implantação".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 038 — Criar `nucleo.pessoa_ref` com a chave única do colaborador
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 037 · **Portão do dono:** não
- **Objetivo:** Ter uma linha por colaborador, identificada pela chave do DP, sem copiar dado pessoal.
- **Entrega:** migration `<versão>_nucleo_pessoa.sql` com `nucleo.pessoa_ref`: `id`, `chave_dp` (única; é o `dp_colaborador_id`), `nome_exibicao`, `setor_id`, `cargo_id`, `unidade_id`, `chefe_pessoa_id`, `situacao` (ativo, afastado, desligado), `sistema_origem`, `atualizado_na_origem_em`, `recebido_em`.
- **Como fazer:**
  - Nenhuma coluna de CPF, e-mail, telefone, endereço, salário ou saúde. Um teste de catálogo reprova coluna com esses nomes em `nucleo`.
  - `chave_dp` é a única ponte entre sistemas. O de-para de outros identificadores (usuário do Singu, nome do agente de ligação) fica para a F5.
  - Desligado não é apagado: muda `situacao`.
  - Escrita só para `service_role`; leitura fechada até a etapa 045.
  - Mural: "Promo 360 pede ao DP V3: colaboradores com `dp_colaborador_id`, nome de exibição, setor, cargo, unidade, chefe e situação, e os eventos `colaborador.*`. Para quê: nível pessoa dos painéis. O DP está com dados de demonstração: só ligar quando o DP avisar que o cadastro é real."
- **Regras que não pode quebrar:** seção 2 itens 2 e 3 da espinha; Q7; Q52; lacuna 7.4 (sem chave comum de pessoa).
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes.
  - [ ] Segunda linha com a mesma `chave_dp` falha com `23505`.
  - [ ] Teste de catálogo: `select count(*) from information_schema.columns where table_schema = 'nucleo' and column_name ~ '(cpf|email|telefone|salario|endereco)'` devolve 0.
  - [ ] `delete` em `nucleo.pessoa_ref` como `authenticated` falha com `42501`.
  - [ ] Pedido registrado no mural (texto na PR); enquanto não chega, o nível pessoa mostra "aguardando implantação".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 039 — Criar `nucleo.posto_ref` e `nucleo.cobertura_ref`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 038 · **Portão do dono:** não
- **Objetivo:** Guardar a referência de qual posto é de quem e de quem cobre quem, lida do DP (Q61).
- **Entrega:** migration `<versão>_nucleo_posto.sql` com `nucleo.posto_ref` (`chave_origem`, `nome_exibicao`, `setor_id`, `unidade_id`, `tipo`: fixo_pc, fixo_bancada, circulante, externo; `critico`; `titular_pessoa_id`; `vigente_de`, `vigente_ate`) e `nucleo.cobertura_ref` (`posto_id`, `pessoa_coberta_id`, `pessoa_que_cobre_id`, `ordem`, `vigente_de`, `vigente_ate`).
- **Como fazer:**
  - Os quatro tipos de posto vêm do complemento 27b, seção 3.
  - `titular_pessoa_id` aceita nulo: em manuseio, triagem e expedição a bancada roda, e o dono do dia vem da tarefa ou da ordem (F5).
  - Efetivo mínimo por setor não mora aqui: é decisão do dono e fica em `config.regra_posto` (etapa 054).
  - Escrita só para `service_role`; RLS e policy restritiva; leitura fechada até a etapa 045.
  - Mural: "Promo 360 pede ao DP V3: posto atribuído a cada colaborador junto da lotação, tipo do posto, marca de posto crítico e quem cobre quem na ausência. Para quê: alertas de posto descoberto (complemento 27b)."
- **Regras que não pode quebrar:** Q61; Q49; seção 2 itens 2 e 6 da espinha; 27b (setor antes de pessoa).
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes.
  - [ ] `insert` com `tipo = 'outro'` falha com `23514`.
  - [ ] Posto sem titular é aceito; cobertura com `pessoa_que_cobre_id` inexistente falha com `23503`.
  - [ ] Sessão `aal2` simulada lê 0 linhas nas duas tabelas.
  - [ ] Pedido registrado no mural (texto na PR); enquanto não chega, os alertas de posto ficam "aguardando implantação".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 040 — Criar `nucleo.escala_ref` e a regra "escala não cadastrada"
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 038 · **Portão do dono:** não
- **Objetivo:** Ler do DP o turno por setor, cargo e pessoa, com vigência, e responder qual escala vale para uma pessoa num dia (Q60).
- **Entrega:** migration `<versão>_nucleo_escala.sql` com `nucleo.escala_ref` (`alvo_tipo`: setor, cargo, pessoa; `alvo_id`; `dias_semana`; `hora_inicio`; `hora_fim`; `intervalo_inicio`; `intervalo_fim`; `vigente_de`; `vigente_ate`), `nucleo.expediente_padrao()` e `nucleo.escala_vigente(p_pessoa uuid, p_dia date)`.
- **Como fazer:**
  - Precedência: pessoa, depois cargo, depois setor. Em vigências sobrepostas vale a de `vigente_de` mais recente.
  - Sem escala vigente, `escala_vigente` devolve 08h–18h de segunda a sexta com `origem = 'padrao'` e `escala_nao_cadastrada = true`. A tela marca o número com esse rótulo.
  - Não carregar os turnos 05h30–14h e 14h–22h30: o manual os marca como não confirmados.
  - O painel não tem cadastro próprio de horário. Escrita só para `service_role`.
  - Mural: "Promo 360 pede ao DP V3: escalas por setor, cargo e pessoa, com vigência e intervalo. Para quê: pontualidade, lista de presença e tempo de resposta dentro da escala."
- **Regras que não pode quebrar:** Q60; Q37 a Q39 (o painel não cria regra de jornada); seção 2 item 2 da espinha.
- **Checklist de conclusão:**
  - [ ] Pessoa sem escala: `select hora_inicio, hora_fim, escala_nao_cadastrada from nucleo.escala_vigente(<id>, current_date)` devolve `08:00`, `18:00`, `true`.
  - [ ] Com escala só do setor, `origem = 'setor'`; com escala da pessoa, `origem = 'pessoa'`.
  - [ ] Escala com `vigente_ate` no passado volta a devolver `origem = 'padrao'`.
  - [ ] `nucleo.escala_vigente` tem `search_path` vazio (guarda verde).
  - [ ] Pedido registrado no mural (texto na PR).
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 041 — Criar `nucleo.feriado_ref`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 037 · **Portão do dono:** não
- **Objetivo:** Espelhar os feriados do DP, que é a fonte única do calendário do ecossistema.
- **Entrega:** migration `<versão>_nucleo_feriado.sql` com `nucleo.feriado_ref` (`data`, `nome`, `ambito`: nacional, estadual, municipal; `unidade_id`, nulo quando vale para todas; `removido_em`; `sistema_origem`; `recebido_em`) e `nucleo.feriados_carregados()`.
- **Como fazer:**
  - Única por (`data`, `unidade_id`). Feriado municipal de Rio Verde não vale para São Paulo.
  - Remoção marca `removido_em`; a linha não é apagada (mesmo comportamento do espelho `tarefa_feriados` do kit de tarefas).
  - A entrada é pelos eventos `calendario.feriado.criado`, `alterado` e `removido` do DP (F3 e F5). Nada de lista de feriados digitada na migration.
  - `nucleo.feriados_carregados()` devolve `false` com a tabela vazia. Nesse caso a tela marca prazos em horas úteis com "feriados não carregados".
  - Mural: "Promo 360 pede ao DP V3: incluir o Promo 360 como destino de `calendario.feriado.*`, com o âmbito e a unidade de cada feriado. Para quê: régua de horas úteis."
- **Regras que não pode quebrar:** régua única do manual (seção 7.1: feriados do DP); seção 2 itens 2 e 4 da espinha; Q55.
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes.
  - [ ] Dois feriados na mesma data e unidade falham com `23505`; mesma data em unidades diferentes é aceita.
  - [ ] `select nucleo.feriados_carregados()` devolve `false` com a tabela vazia e `true` após uma linha de teste.
  - [ ] `select count(*) from nucleo.feriado_ref` devolve 0 logo após a migration.
  - [ ] Pedido registrado no mural (texto na PR).
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 042 — Criar as funções de dias úteis e de horas úteis
- **Fase:** F2 · **Onda:** A · **Tipo:** regra
- **Depende de:** 040, 041 · **Portão do dono:** não
- **Objetivo:** Dar a todo prazo e a todo tempo do painel a mesma conta do manual: 08h–18h, segunda a sexta, feriados do DP, fuso de São Paulo.
- **Entrega:** migration `<versão>_nucleo_calendario.sql` com `nucleo.eh_dia_util(date, uuid)`, `nucleo.dias_uteis_entre(date, date, uuid)`, `nucleo.somar_dias_uteis(date, int, uuid)`, `nucleo.horas_uteis_entre(timestamptz, timestamptz, uuid)`, `nucleo.prazo_em_horas_uteis(timestamptz, numeric, uuid)` e `nucleo.horas_de_escala_entre(uuid, timestamptz, timestamptz)`. O `uuid` das cinco primeiras é a unidade.
- **Como fazer:**
  - As cinco primeiras usam `nucleo.expediente_padrao()` e `nucleo.feriado_ref`. Devem dar o mesmo resultado do kit de tarefas (`Promo_Tarefas_Integra-o_Sistemas`, `sql/promo_tarefas_modelo.sql` e `docs/dias-uteis.md`): reaproveitar os casos de teste de lá.
  - `horas_de_escala_entre` usa `nucleo.escala_vigente` da pessoa e desconta o intervalo: serve ao tempo de resposta, que só conta dentro da escala.
  - Todas `stable`, com `SET search_path = ''`, convertendo para `America/Sao_Paulo` antes de cortar o dia.
  - `EXECUTE` para `authenticated` e `service_role`.
- **Regras que não pode quebrar:** régua única (seção 7.1); RN-16 e RN-07 (prazos em horas úteis); seção 2 item 10 da espinha.
- **Checklist de conclusão:**
  - [ ] Sexta 17h até segunda 9h (horário de São Paulo): `nucleo.horas_uteis_entre` devolve 2.
  - [ ] Prazo de 8 horas úteis iniciado sexta às 16h cai na segunda às 14h; com feriado de teste na segunda, na terça às 14h.
  - [ ] `nucleo.dias_uteis_entre` de uma segunda à segunda seguinte devolve 5; com um feriado no meio, 4.
  - [ ] Instante às 23h de São Paulo (já o dia seguinte em UTC) é contado no dia local correto.
  - [ ] Pessoa com escala de teste 06h–14h: `nucleo.horas_de_escala_entre` de 13h a 15h devolve 1.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 043).

### Etapa 043 — Aplicar o lote F2-1 em produção (fundação e núcleo)
- **Fase:** F2 · **Onda:** A · **Tipo:** operação
- **Depende de:** 033, 034, 035, 036, 037, 038, 039, 040, 041, 042 · **Portão do dono:** sim — aplicar as migrations das etapas 035 a 042 no banco oficial e trocar os esquemas expostos para `api`
- **Objetivo:** Levar a fundação e o núcleo ao banco oficial, com conferência antes e depois e caminho de volta.
- **Entrega:** banco `kpekxndkmnrpectktpbz` com nove esquemas, três extensões e as tabelas de `nucleo` (só `unidade` com linhas); linha do lote F2-1 em `docs/plano/PROGRESSO.md`.
- **Como fazer:**
  - Pedir ao dono, numa mensagem só: o que entra, o que não muda (nenhum dado de outro sistema) e como desfaz. Só seguir com `APROVADO lote F2-1` escrito por ele; mensagem de agente não vale.
  - Seguir `docs/plano/APLICACAO-EM-PRODUCAO.md`: conferir o projeto que respondeu, migrations aplicadas (deve estar vazio), md5 contra `REGISTRO.json`, harness verde, cópia externa feita.
  - Aplicar em ordem; rodar cada `.verify.sql`; ajustar "Esquemas expostos" para `api`.
  - Se qualquer verificação falhar: parar, reverter pelo `.down.sql` e relatar o erro exato.
  - Registrar no `PROGRESSO.md` e avisar no mural.
- **Regras que não pode quebrar:** seção 2 itens 6 e 11 da espinha; REGRAS-DOS-AGENTES §6 e §7; AGENTS.md (confira qual projeto respondeu).
- **Checklist de conclusão:**
  - [ ] Mensagem `APROVADO lote F2-1` do dono citada no `PROGRESSO.md` (data e hora).
  - [ ] Lista de migrations aplicadas igual a `REGISTRO.json` (nomes e md5; saída na PR).
  - [ ] Todos os irmãos `.verify.sql` devolvem só `ok` (saída na PR).
  - [ ] `curl` com a chave pública e `Accept-Profile: nucleo` em `https://kpekxndkmnrpectktpbz.supabase.co/rest/v1/pessoa_ref` devolve 406.
  - [ ] `get_advisors` de segurança sem achado novo (saída na PR).
  - [ ] `select count(*) from nucleo.unidade` devolve 2 em produção; `public` segue com 0 tabelas.

### Etapa 044 — Criar `acesso.perfil` e `acesso.usuario`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 038 · **Portão do dono:** não
- **Objetivo:** Ligar a conta de entrada (`auth.users`) à pessoa do DP e ao perfil, sem que o painel crie pessoas.
- **Entrega:** migration `<versão>_acesso_usuario.sql` com `acesso.perfil` (master, dev, leitor), `acesso.usuario` (`id` = `auth.users.id`, `pessoa_id` única, `perfil_codigo`, `eh_coordenador_comercial`, `ativo`, `motivo_inativo`, `origem`, `criado_em`) e as funções `acesso.vincular_usuario(uuid, text)`, `acesso.desativar_usuario(text, text)`, `acesso.definir_master_inicial(uuid)`, `acesso.definir_dev(uuid)`.
- **Como fazer:**
  - As quatro funções só executam para `service_role`. Nenhum `INSERT` para `authenticated`: usuário não nasce pela tela (Q52).
  - `vincular_usuario` recebe a `chave_dp`, exige pessoa existente e cria sempre como leitor.
  - Leitor exige `pessoa_id` preenchido. Master e dev aceitam nulo enquanto o DP não entrega cadastro real.
  - Índice único parcial: um só master. `definir_master_inicial` falha se já houver master.
  - `desativar_usuario` marca `ativo = false`: revogação no mesmo dia (seção 7.2).
  - Policy restritiva de duas etapas e permissiva "a própria linha".
  - Mural: "Promo 360 pede ao DP V3: incluir o Promo 360 na Central de Acessos (DD-99) e enviar `acesso.provisionar`, `acesso.alterado` e `acesso.revogar` com `dp_colaborador_id`. Para quê: ligar a conta à pessoa e revogar no mesmo dia."
- **Regras que não pode quebrar:** Q8; Q14; Q50; Q52; DD-99; seção 2 item 6 da espinha.
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` verdes, guardas incluídas.
  - [ ] `insert` em `acesso.usuario` como `authenticated` falha com `42501`.
  - [ ] Segunda chamada de `acesso.definir_master_inicial` falha com a mensagem "já existe master".
  - [ ] `acesso.vincular_usuario` com `chave_dp` inexistente falha; leitor sem `pessoa_id` falha com `23514`.
  - [ ] Sessão `aal2` de um leitor lê só a própria linha (1 linha).
  - [ ] Pedido registrado no mural; enquanto não chega, só master e dev entram.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 049).

### Etapa 045 — Criar as funções de perfil e exigir duas etapas dentro da RLS
- **Fase:** F2 · **Onda:** A · **Tipo:** rls
- **Depende de:** 044 · **Portão do dono:** não
- **Objetivo:** Fazer a segunda etapa valer no banco, não só na tela, e abrir a leitura do núcleo apenas a usuário ativo.
- **Entrega:** migration `<versão>_acesso_funcoes.sql` com `acesso.usuario_ativo()`, `acesso.eh_master()`, `acesso.eh_dev()`; policies `leitura_usuario_ativo` nas tabelas de `nucleo`; policy de leitura total de `acesso.usuario` para master e dev; seção "Padrão de policy" em `docs/banco/CONVENCOES.md`.
- **Como fazer:**
  - As três funções: `SECURITY DEFINER`, `stable`, `SET search_path = ''`, sem parâmetro. Respondem só por `auth.uid()`, exigem `acesso.exige_aal2()` e `ativo = true`. `EXECUTE` só para `authenticated`.
  - Duas camadas: policy restritiva `duas_etapas` em toda tabela e o mesmo teste dentro das funções.
  - Padrão para toda tabela futura: uma policy restritiva `duas_etapas` e uma permissiva por regra de negócio.
  - Em `nucleo` a leitura é de referência (nome de exibição, setor, cargo, unidade): liberada a todo usuário ativo.
  - Irmão `.verify.sql` confere `EXECUTE` por papel, como no DP (`has_function_privilege`).
- **Regras que não pode quebrar:** Q14; Q50; pendência 2 do AGENTS.md; seção 2 item 6 e seção 3.1 da espinha.
- **Checklist de conclusão:**
  - [ ] Master em sessão `aal1`: `select acesso.eh_master()` devolve `false`; em `aal2`, `true`.
  - [ ] Usuário com `ativo = false` em `aal2`: `acesso.usuario_ativo()` devolve `false` e `select count(*) from nucleo.setor` devolve 0.
  - [ ] Leitor ativo em `aal2` lê `nucleo.setor`; em `aal1` lê 0 linhas.
  - [ ] `select has_function_privilege('anon', 'acesso.eh_master()', 'EXECUTE')` devolve `false`.
  - [ ] Guardas de catálogo verdes; `aplicar.sh --ida-volta` verde.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 049).

### Etapa 046 — Criar `acesso.permissao_painel` e `acesso.pode_ver_painel(int)`
- **Fase:** F2 · **Onda:** A · **Tipo:** rls
- **Depende de:** 045 · **Portão do dono:** não
- **Objetivo:** Guardar quais painéis o dono liberou a cada usuário e responder, no banco, se a sessão pode ver o painel N.
- **Entrega:** migration `<versão>_acesso_painel.sql` com `acesso.permissao_painel` (`usuario_id`, `painel` de 1 a 13, `liberado_por`, `liberado_em`), gatilho de validação e `acesso.pode_ver_painel(p_painel int)`.
- **Como fazer:**
  - Master vê os 13. Leitor vê só o painel com linha (Q14).
  - Dev vê o painel 13 (Sistemas); outro painel só com linha liberada pelo master (DD-96: TI não vê dado de negócio). Marcar "a confirmar com o dono".
  - Painel 3 (Rentabilidade): só o master e quem tem `eh_coordenador_comercial = true` (Q53, DD-150). O gatilho recusa a linha para qualquer outro, e a função confere a marca de novo na leitura.
  - `pode_ver_painel`: `SECURITY DEFINER`, `SET search_path = ''`, exige `acesso.usuario_ativo()`.
  - Sem escrita para `authenticated`: liberar e revogar é pelas RPCs `api.admin_*` (etapa 055). Cada um lê as próprias linhas; master e dev leem todas.
- **Regras que não pode quebrar:** Q8; Q14; Q53; DD-150; DD-96; Q12 (Sentinela e Visão são painéis próprios, 11 e 12).
- **Checklist de conclusão:**
  - [ ] Leitor com linha para o painel 7: `acesso.pode_ver_painel(7)` devolve `true` e `acesso.pode_ver_painel(2)` devolve `false`.
  - [ ] `insert` de linha do painel 3 para leitor sem a marca falha com a mensagem do gatilho.
  - [ ] Coordenador Comercial com linha do painel 3: `true`; ao desmarcar `eh_coordenador_comercial`, `false` sem apagar a linha.
  - [ ] Dev: `acesso.pode_ver_painel(13)` é `true`; `acesso.pode_ver_painel(3)` é `false`.
  - [ ] `painel = 14` falha com `23514`; `insert` como `authenticated` falha com `42501`.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 049).

### Etapa 047 — Criar `acesso.permissao_dado_sensivel` e `api.minhas_permissoes()`
- **Fase:** F2 · **Onda:** A · **Tipo:** rls
- **Depende de:** 046 · **Portão do dono:** não
- **Objetivo:** Separar "ver o painel" de "ver o dado sensível" e entregar à tela, numa chamada, tudo o que a sessão pode.
- **Entrega:** migration `<versão>_acesso_dado_sensivel.sql` com `acesso.permissao_dado_sensivel` (`usuario_id`, `tipo`: salario, advertencia, motivo_medico, margem; `liberado_por`; `liberado_em`), `acesso.pode_ver_dado_sensivel(p_tipo text)` e `api.minhas_permissoes()` (`perfil`, `paineis`, `dados_sensiveis`, `pode_administrar`, `ativo`).
- **Como fazer:**
  - Salário, advertências e motivo médico: só o master por padrão (Q37 a Q39). Outro usuário só com liberação expressa do master.
  - Margem: só o master e o Coordenador Comercial (Q53). O gatilho recusa `margem` para qualquer outro.
  - Dev não recebe nenhum dos quatro tipos (DD-96).
  - Tipo desconhecido devolve `false`.
  - Consequência registrada para a F6: a margem do mês na Visão geral fica oculta a quem não tem `margem` (divergência da ficha 01).
  - `api.minhas_permissoes()` é `security invoker` e exige duas etapas. Regenerar `src/dados/banco.tipos.ts`.
- **Regras que não pode quebrar:** Q37; Q38; Q39; Q53; Q50; seção 2 item 2 da espinha.
- **Checklist de conclusão:**
  - [ ] Leitor sem liberação: `acesso.pode_ver_dado_sensivel('salario')` devolve `false`; master devolve `true` para os quatro tipos.
  - [ ] `insert` de `margem` para leitor sem a marca de Coordenador Comercial falha; para o Coordenador Comercial é aceito.
  - [ ] `insert` de qualquer tipo para usuário dev falha.
  - [ ] `select * from api.minhas_permissoes()` como master devolve 13 painéis e `pode_administrar = true`; como leitor do painel 7, `{7}` e `false`.
  - [ ] Em sessão `aal1`, `api.minhas_permissoes()` não devolve linha.
  - [ ] `npm run db:tipos:conferir` imprime "tipos em dia".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 049).

### Etapa 048 — Criar `acesso.registro_acesso` e o pedido de troca do autenticador
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 047 · **Portão do dono:** não
- **Objetivo:** Registrar quem entrou e o que abriu (Q14) e dar um caminho a quem perdeu o autenticador.
- **Entrega:** migration `<versão>_acesso_registro.sql` com `acesso.registro_acesso` (`usuario_id`, `quando`, `tipo`: entrada, saida, painel_aberto, ficha_aberta, administracao_aberta, negado; `painel`; `alvo_pessoa_id`; `nivel_aal`), `api.registrar_acesso(p_tipo text, p_painel int, p_alvo uuid)`, `acesso.pedido_recuperacao` (`usuario_id`, `pedido_em`, `estado`: aberto, atendido, recusado; `atendido_por`; `atendido_em`) e `api.pedir_troca_autenticador()`.
- **Como fazer:**
  - `registro_acesso` é só acréscimo: sem `UPDATE` nem `DELETE` para qualquer papel da API; um gatilho recusa alteração.
  - `api.registrar_acesso` grava sempre `auth.uid()`; não aceita usuário por parâmetro. Em `aal1` só aceita o tipo `negado`.
  - O usuário comum não lê o registro. Master e dev leem.
  - `api.pedir_troca_autenticador()` é a única chamada que funciona em `aal1`: a pessoa entrou com a senha e não tem a segunda etapa. Aceita um pedido aberto por usuário e não devolve dado algum.
  - A troca em si é feita pelo dono ou pelo desenvolvedor (etapas 055 e 058).
  - Regenerar os tipos.
- **Regras que não pode quebrar:** Q14; Q50; manual (auditoria só de inclusão); pendência 5 do AGENTS.md; seção 2 item 5 da espinha.
- **Checklist de conclusão:**
  - [ ] `select api.registrar_acesso('painel_aberto', 7, null)` como leitor grava 1 linha com o `usuario_id` da sessão.
  - [ ] `update` e `delete` em `acesso.registro_acesso` falham para `authenticated` e para `service_role`.
  - [ ] Leitor lê 0 linhas de `acesso.registro_acesso`; master lê todas.
  - [ ] Em `aal1`, `api.pedir_troca_autenticador()` grava 1 pedido; a segunda chamada não cria outro.
  - [ ] Em `aal1`, `api.registrar_acesso` com tipo diferente de `negado` falha com `42501`.
  - [ ] `npm run db:tipos:conferir` imprime "tipos em dia".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 049).

### Etapa 049 — Aplicar o lote F2-2 e criar o master e o desenvolvedor
- **Fase:** F2 · **Onda:** A · **Tipo:** operação
- **Depende de:** 043, 044, 045, 046, 047, 048 · **Portão do dono:** sim — aplicar as migrations das etapas 044 a 048, criar a conta do dono como master e a do desenvolvedor como dev
- **Objetivo:** Levar o modelo de acesso à produção e deixar o dono entrando com duas etapas como único master.
- **Entrega:** produção com o esquema `acesso` completo; uma linha master e uma linha dev em `acesso.usuario`; cadastro público desligado na autenticação; linha do lote F2-2 em `docs/plano/PROGRESSO.md`.
- **Como fazer:**
  - Só seguir com `APROVADO lote F2-2` escrito pelo dono, que também nomeia quem é o desenvolvedor.
  - Aplicar pelo procedimento da etapa 034 e rodar os `.verify.sql`.
  - Na autenticação do projeto: desligar o cadastro público e manter o autenticador (TOTP) ligado.
  - Convidar a conta do dono e a do desenvolvedor. O que é físico deles, pedido de uma vez: definir a senha e cadastrar o autenticador em `/entrar`.
  - Rodar `acesso.definir_master_inicial(<id>)` e `acesso.definir_dev(<id>)`. O id vem de `auth.users`; e-mail não entra em arquivo nem em commit.
  - Registrar no `PROGRESSO.md` e no mural.
- **Regras que não pode quebrar:** Q8; Q14; Q50; Q52; seção 2 itens 6 e 7 da espinha; REGRAS-DOS-AGENTES §6 e §8.
- **Checklist de conclusão:**
  - [ ] Mensagem `APROVADO lote F2-2` do dono citada no `PROGRESSO.md`.
  - [ ] `.verify.sql` das cinco migrations devolvem só `ok` (saída na PR).
  - [ ] `select perfil_codigo, count(*) from acesso.usuario group by 1` devolve master 1 e dev 1.
  - [ ] O dono entra com as duas etapas e `api.minhas_permissoes()` devolve perfil master com 13 painéis (imagem da tela, sem dado sensível).
  - [ ] Leitura das configurações públicas da autenticação (`/auth/v1/settings`) mostra `disable_signup` igual a `true` (saída do `curl`; nenhuma tentativa de cadastro é feita).
  - [ ] `acesso.registro_acesso` tem a linha `entrada` do dono.

### Etapa 050 — Ler as permissões do banco e esconder menus e rotas
- **Fase:** F2 · **Onda:** A · **Tipo:** tela
- **Depende de:** 047, 048, F1 (casca e `EstadoVazio`) · **Portão do dono:** não
- **Objetivo:** Trocar a pendência de `src/auth/permissoes.ts` pela leitura real: cada usuário vê no menu e nas rotas só o que o dono liberou.
- **Entrega:** `src/dados/usePermissoes.ts` (chama `api.minhas_permissoes`); `src/auth/permissoes.ts` com `podeVerPainel(permissoes, n)`, `podeAdministrar(permissoes)`, `podeVerDadoSensivel(permissoes, tipo)`; `src/auth/RotaProtegida.tsx` com `painel` e `exigeAdministracao`; menu em `src/casca/`; testes em `src/auth/permissoes.test.tsx`.
- **Como fazer:**
  - O menu lista só os painéis liberados. "Administração" aparece só para master e dev.
  - Rota de painel não liberado mostra `EstadoVazio` "sem permissão", sem nome de indicador, e chama `api.registrar_acesso('negado', n, null)`.
  - Abrir um painel registra `painel_aberto`.
  - Carregando: esqueleto. Erro: `EstadoVazio` de erro com "tentar de novo". Falha na leitura mantém tudo fechado.
  - A consulta é descartada ao sair ou trocar de usuário.
  - A tela só esconde; quem decide é a RLS.
  - Apagar a pendência 1 do AGENTS.md.
- **Regras que não pode quebrar:** Q14; Q50; Q53; seção 2 itens 4 e 5 da espinha; AGENTS.md (cores só pelos tokens).
- **Checklist de conclusão:**
  - [ ] Teste: permissões `{7, 13}` geram menu com 2 painéis e sem "Administração".
  - [ ] Teste: `/painel/rentabilidade` sem permissão mostra "sem permissão" e chama `registrar_acesso` com `negado`.
  - [ ] Teste: erro na consulta não abre nenhum painel.
  - [ ] Teste: master vê 13 painéis e "Administração"; dev vê Sistemas e "Administração".
  - [ ] Imagens do menu de um leitor e do estado "sem permissão", em tema claro e escuro, na PR.
  - [ ] `npm run typecheck && npm run lint && npm run test && npm run build` verdes (saída na PR).
  - [ ] `grep -n "PENDÊNCIA" src/auth/permissoes.ts` não devolve linha.

### Etapa 051 — Criar `config.parametro` e `config.historico_alteracao` com gatilho
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 047 · **Portão do dono:** não
- **Objetivo:** Ter onde guardar cada valor ajustável e registrar toda alteração com quem, quando e valor anterior (Q50).
- **Entrega:** migration `<versão>_config_parametro.sql` com `config.parametro` (`chave`, `valor` jsonb, `unidade`, `descricao`, `fonte`, `estado`: vigente, proposta_inicial, a_confirmar; `visivel_na_tela`), `config.historico_alteracao` (`tabela`, `registro`, `operacao`, `valor_anterior`, `valor_novo`, `autor_id`, `autor_perfil`, `quando`, `motivo`), função de gatilho `config.registrar_alteracao()` e view `api.parametros`.
- **Como fazer:**
  - Ligar o gatilho em `config.parametro`, `acesso.usuario`, `acesso.permissao_painel` e `acesso.permissao_dado_sensivel`. Toda tabela nova de `config` liga o mesmo gatilho; a guarda de catálogo passa a conferir.
  - O motivo vem de `current_setting('p360.motivo', true)`, preenchido pelas RPCs de administração.
  - `historico_alteracao` é só acréscimo; master e dev leem.
  - `fonte` é obrigatória: Qnn, DD-nn, RN-nn ou "proposta inicial".
  - Sem escrita direta para `authenticated`: só pelas RPCs `api.admin_*`.
  - `api.parametros` (`security_invoker`) mostra a todo usuário ativo só as linhas com `visivel_na_tela = true`; alimenta `useParametros()`.
- **Regras que não pode quebrar:** Q29; Q30; Q50; Q59 (toda mudança de regra registrada); seção 2 itens 4 e 6 da espinha.
- **Checklist de conclusão:**
  - [ ] `update` de um parâmetro de teste grava 1 linha no histórico com `valor_anterior`, `valor_novo`, `autor_id` e `motivo`.
  - [ ] `update` e `delete` em `config.historico_alteracao` falham para `authenticated` e `service_role`.
  - [ ] `insert` em `config.parametro` sem `fonte` falha com `23502`.
  - [ ] Leitor lê em `api.parametros` só as linhas visíveis e 0 linhas do histórico.
  - [ ] Guarda de catálogo reprova tabela de `config` sem o gatilho (saída na PR).
  - [ ] `npm run db:tipos:conferir` imprime "tipos em dia".
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 052 — Criar `config.meta`, `config.limite_alerta` e `config.destinatario_aviso`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 051 · **Portão do dono:** não
- **Objetivo:** Guardar metas e OKRs do trimestre, limites de cada alerta e quem recebe cada aviso por qual canal.
- **Entrega:** migration `<versão>_config_metas_limites.sql` com `config.meta` (`indicador_codigo` no formato `Pnn.Fx.Iyy`, `tipo`: kpi, okr; `periodo`; `recorte`; `valor`; `origem`: painel, champions), `config.limite_alerta` (`regra_codigo` no formato `A-Pnn-Gx-nn`, `nome_limite`, `valor`, `unidade`, `fonte`, `estado`) e `config.destinatario_aviso` (`regra_codigo` ou `grupo`; `pessoa_id` ou `papel`: dono, coordenador_do_setor, coordenador_rh, ti; `canal`: whatsapp, email; `modo`: imediato, resumo_8h; `ativo`).
- **Como fazer:**
  - `valor` nulo em `config.meta` significa [SUA META]: a tela nunca mostra zero no lugar.
  - Meta com `origem = 'champions'` não é editável aqui (metas comerciais vêm do Champions): um gatilho recusa a alteração do `valor`.
  - `CHECK`: `modo = 'imediato'` exige `canal = 'whatsapp'` (Q15).
  - Destinatário pode ser pessoa sem conta no painel (Q63). Telefone e e-mail não são guardados: o contato é do DP e do Zapp.
  - `regra_codigo` e `indicador_codigo` validam só o formato agora; a F4 cria `alerta.regra` e `medida.indicador` e acrescenta as chaves estrangeiras.
  - Ligar o gatilho de histórico nas três tabelas.
- **Regras que não pode quebrar:** Q9; Q15; Q29; Q30; Q63; Q68; seção 2 itens 2 e 4 da espinha; regra "metas em branco por 3 meses".
- **Checklist de conclusão:**
  - [ ] `insert` em `config.meta` com `indicador_codigo = 'abc'` falha com `23514`; com `P07.F2.I03` e `valor` nulo é aceito.
  - [ ] `insert` de destinatário com `modo = 'imediato'` e `canal = 'email'` falha com `23514`.
  - [ ] `update` do `valor` de uma meta com `origem = 'champions'` falha com a mensagem do gatilho.
  - [ ] Alteração em cada uma das três tabelas gera linha em `config.historico_alteracao`.
  - [ ] Leitor em `aal2` lê 0 linhas de `config.destinatario_aviso`.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 053 — Criar `config.chave` com os cinco blocos jurídicos desligados
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 051 · **Portão do dono:** não
- **Objetivo:** Fazer os blocos de colaboradores nascerem desligados e só ligarem com parecer e termo de ciência registrados.
- **Entrega:** migration `<versão>_config_chave.sql` com `config.chave` (`codigo`, `ligada`, `parecer_referencia`, `parecer_data`, `parecer_autor`, `termo_ciencia_referencia`, `termo_ciencia_data`, `ligada_por`, `ligada_em`), cinco linhas com `ligada = false` (`pessoa_onde_esteve`, `reconhecimento_facial`, `tempo_fora_por_pessoa`, `sentinela_tela_e_teclas`, `resumo_ia_ligacoes`) e `config.chave_ligada(p_codigo text)`.
- **Como fazer:**
  - `CHECK`: `ligada = true` exige parecer e termo de ciência preenchidos (RN-36).
  - `parecer_referencia` diz onde o documento está guardado; nenhum arquivo é anexado aqui.
  - `config.chave_ligada` devolve `false` para código desconhecido: na dúvida, fechado.
  - Ligar é só do master (etapa 055). Gatilho de histórico ligado.
  - Registrar em `docs/banco/CONVENCOES.md`: toda view de `api` que mostre um desses blocos chama `config.chave_ligada` (F7 e F10).
- **Regras que não pode quebrar:** seção 2 item 12 da espinha; RN-36; seção 4 de MELHORIAS (pontos legais); Q49; Q59.
- **Checklist de conclusão:**
  - [ ] `select count(*) from config.chave where ligada` devolve 0; `select count(*) from config.chave` devolve 5.
  - [ ] `update config.chave set ligada = true` sem parecer falha com `23514`.
  - [ ] `select config.chave_ligada('nao_existe')` devolve `false`.
  - [ ] Ligar e desligar uma chave de teste gera duas linhas no histórico, com autor.
  - [ ] `update` como `authenticated` falha com `42501`.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 054 — Criar `config.regra_posto` e `config.excecao_pessoa`
- **Fase:** F2 · **Onda:** A · **Tipo:** banco
- **Depende de:** 039, 053 · **Portão do dono:** não
- **Objetivo:** Guardar, por cargo e por setor, a regra do tempo fora que o dono vai gerenciar na administração, com exceção por pessoa (Q59).
- **Entrega:** migration `<versão>_config_regra_posto.sql` com `config.regra_posto` (`cargo_id`, `setor_id`, `sinais_em_posto`: computador, ordem_em_andamento, coletor, camera_setor; `tolerancia_saida_curta_min`; `pausas_previstas`; `zonas_validas`; `alerta_apos_min`; `quem_ve`; `efetivo_minimo`; `detalhe_onde_esteve`; `vigente_de`; `vigente_ate`), `config.excecao_pessoa` (`pessoa_id`, os mesmos campos opcionais, `motivo`, vigência) e `config.regra_posto_vigente(p_pessoa uuid, p_dia date)`.
- **Como fazer:**
  - Precedência: exceção da pessoa, depois cargo com setor, depois cargo, depois setor.
  - As tabelas nascem vazias. Sem regra, o indicador de tempo fora mostra "regra não cadastrada", em cinza.
  - `detalhe_onde_esteve = true` só é aceito com `config.chave_ligada('pessoa_onde_esteve')`.
  - `zonas_validas` recusa banheiro e vestiário (Q43).
  - `alerta_apos_min` e `efetivo_minimo` nulos significam sem alerta e [SUA META]. Não existe campo de advertência automática.
  - Tolerância nula usa o parâmetro geral de saída curta (etapa 056).
  - Gatilho de histórico nas duas tabelas.
- **Regras que não pode quebrar:** Q43; Q49; Q59; Q61; seção 2 item 12 da espinha; 27b (nenhum alerta individual é crítico).
- **Checklist de conclusão:**
  - [ ] `select count(*) from config.regra_posto` devolve 0 após a migration.
  - [ ] `insert` com `detalhe_onde_esteve = true` e a chave desligada falha com a mensagem do gatilho.
  - [ ] `insert` com `zonas_validas = '{banheiro}'` falha com `23514`.
  - [ ] Pessoa com regra de setor e exceção própria: `config.regra_posto_vigente` devolve a exceção; sem a exceção, a do setor.
  - [ ] Pessoa sem regra: a função não devolve linha.
  - [ ] Alteração de regra gera linha no histórico com valor anterior.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 055 — Criar as RPCs `api.admin_*`
- **Fase:** F2 · **Onda:** A · **Tipo:** rls
- **Depende de:** 048, 052, 053, 054 · **Portão do dono:** não
- **Objetivo:** Dar à área de administração a única porta de escrita, restrita ao dono e ao desenvolvedor.
- **Entrega:** migration `<versão>_api_admin.sql` com `api.admin_definir_parametro`, `api.admin_definir_meta`, `api.admin_definir_limite`, `api.admin_definir_destinatario`, `api.admin_definir_regra_posto`, `api.admin_definir_excecao_pessoa`, `api.admin_ligar_chave`, `api.admin_desligar_chave`, `api.admin_liberar_painel`, `api.admin_revogar_painel`, `api.admin_liberar_dado_sensivel`, `api.admin_revogar_dado_sensivel`, `api.admin_marcar_coordenador_comercial`, `api.admin_registrar_troca_autenticador` e as leituras `api.admin_usuarios`, `api.admin_historico`, `api.admin_registro_acesso`, `api.admin_pedidos_recuperacao`.
- **Como fazer:**
  - Todas `SECURITY DEFINER` com `SET search_path = ''`. Primeira instrução: se não for `acesso.eh_master()` nem `acesso.eh_dev()`, erro `42501`.
  - Escrita exige `p_motivo` e grava `p360.motivo` para o histórico.
  - Só o master: liberar e revogar painel e dado sensível, marcar Coordenador Comercial, ligar chave. Dev: parâmetros, limites, destinatários, regras de posto, desligar chave, registrar troca de autenticador. Divisão "a confirmar com o dono".
  - Nenhuma cria ou remove pessoa (Q52).
  - Leituras paginadas, no máximo 100 linhas por chamada.
  - Regenerar os tipos. As telas são da F9.
- **Regras que não pode quebrar:** Q50; Q52; Q53; Q59; seção 2 itens 5 e 6 da espinha; padrão do DP (função com prova de autorização no corpo).
- **Checklist de conclusão:**
  - [ ] Leitor em `aal2` chamando cada uma das 18 RPCs recebe `42501` (teste em laço, saída na PR).
  - [ ] Dev chama `api.admin_definir_parametro` com sucesso e recebe `42501` em `api.admin_liberar_painel` e em `api.admin_ligar_chave`.
  - [ ] Master em `aal1` recebe `42501` em todas.
  - [ ] `api.admin_liberar_painel(<leitor>, 3, 'teste')` é recusado; após `api.admin_marcar_coordenador_comercial`, é aceito.
  - [ ] Escrita sem motivo falha; com motivo, o histórico mostra o texto.
  - [ ] `api.admin_historico` nunca devolve mais de 100 linhas.
  - [ ] `npm run db:tipos:conferir` verde; migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 056 — Carregar os valores iniciais decididos pelo dono
- **Fase:** F2 · **Onda:** A · **Tipo:** regra
- **Depende de:** 052 · **Portão do dono:** não
- **Objetivo:** Fazer a administração abrir com os valores que o dono já decidiu, cada um com a sua fonte.
- **Entrega:** migration `<versão>_carga_decisoes_do_dono.sql` em `config.parametro` e `config.destinatario_aviso`.
- **Como fazer:**
  - Q29/Q30: `periodo.padrao` = este mês; `periodo.comparacao` = mês anterior e meta; `logistica.entrega_em_risco_dias` = 2; `financeiro.conta_vencida_dias` = 7; `comunicacao.cliente_sem_resposta_min` = 15; `sistemas.fora_do_ar_min` = 5.
  - Q43: `posto.saida_curta_ignorada_min` = 5. Q15: `resumo.hora` = 08:00, `America/Sao_Paulo`. Q67: `alerta.silencio_semanas_min` = 2 e `alerta.silencio_semanas_max` = 4. Q68: `sistemas.erro_integracao_min` = 30.
  - Regras comuns: `atencao.maximo_itens` = 7; `presenca.lista_min_apos_inicio` = 30; `pessoas.reincidencia_atrasos_mes` = 3.
  - Q41 e Q42: `comparacao.grupo_minimo` = 5; `comparacao.amostra_minima` = 20; `cruzamento.descarte_revisao_pct` = 30.
  - Proposta inicial, ajustável: `sessao.inatividade_min`.
  - Destinatários do grupo `posto_critico_descoberto` (Q63): papéis dono, coordenador_do_setor e coordenador_rh. Grupo `erro_integracao`: papel ti.
  - `insert ... on conflict do nothing`: reaplicar nunca sobrescreve o que o dono ajustou.
- **Regras que não pode quebrar:** Q15; Q29; Q30; Q41; Q42; Q43; Q63; Q67; Q68; seção 2 item 4 da espinha (valor só com fonte).
- **Checklist de conclusão:**
  - [ ] `select valor from config.parametro where chave = 'sistemas.fora_do_ar_min'` devolve 5; `logistica.entrega_em_risco_dias` devolve 2.
  - [ ] `select count(*) from config.parametro where fonte is null or fonte = ''` devolve 0.
  - [ ] `select count(*) from config.destinatario_aviso where grupo = 'posto_critico_descoberto'` devolve 3.
  - [ ] Alterar um valor e reaplicar a migration mantém o valor alterado (saída na PR).
  - [ ] Tabela "chave, valor, fonte" gerada da consulta e colada na PR para o dono conferir.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 057 — Carregar a régua do manual (DD-159 e seções 7.1 e 7.2)
- **Fase:** F2 · **Onda:** A · **Tipo:** regra
- **Depende de:** 056 · **Portão do dono:** não
- **Objetivo:** Gravar os prazos e limites que o manual já fixa, no lugar dos limites antigos dos painéis.
- **Entrega:** migration `<versão>_carga_regua_do_manual.sql` em `config.parametro`, com `fonte` em cada linha.
- **Como fazer:**
  - DD-159: `prazo.aceite_min` = 15; `prazo.recebimento_h` = 4; `prazo.triagem_h` = 8; `prazo.laser_h` = 24; `prazo.manuseio_h` = 8; `prazo.expedicao_h` = 24; `estoque.sem_pedido_dias` = 30.
  - RN-16 e RN-07: `prazo.cotacao_h_util` = 8; `prazo.mockup_h_util` = 8; `prazo.credito_h_util` = 2. DEC-06: orçamento em 4, 24 e 48 horas por prioridade.
  - RN-13: `gravacao.perda_max_pct` = 2. RN-09: `financeiro.inadimplencia_dias` = 15. DD-41: `cliente.protecao_dias` = 180.
  - DD-150 e DD-56: `margem.piso_multiplo_custo` = 2 (aviso, não bloqueio); `margem.alcada_vendedor_pct` = 10; `margem.markup_padrao` = 2,15. DD-112: `frete.rateio` = peso.
  - DD-136: tolerância de recebimento ±3%, ±R$ 0,50 no unitário, ±R$ 50 no total, atraso até 2 dias. DD-21: `comissao.firme_dias` = 15.
  - Tarefas: `tarefa.atrasada_direcao_dias` = 2; `tarefa.risco_iminente_dias` = 3.
  - `estado = 'a_confirmar'`, sem valor vigente: primeira resposta ao cliente (15 e 30 min contra 1 hora útil da RN-16). Tolerância de atraso no ponto não é carregada: vem do DP.
- **Regras que não pode quebrar:** seções 7.1 e 7.2 de MELHORIAS (vale a regra do dono); DD-159; Q37 a Q39; seção 2 item 4 da espinha.
- **Checklist de conclusão:**
  - [ ] `select valor from config.parametro where chave = 'gravacao.perda_max_pct'` devolve 2 (não 3); `prazo.credito_h_util` devolve 2 (não 4); `financeiro.inadimplencia_dias` devolve 15 (não 30).
  - [ ] As sete linhas da DD-159 existem com `fonte = 'DD-159'`.
  - [ ] `select count(*) from config.parametro where estado = 'a_confirmar'` devolve ao menos 1, e a lista vai na PR como pergunta ao dono.
  - [ ] Nenhuma chave de tolerância de ponto em `config.parametro` (consulta com `like 'ponto.%'` devolve 0).
  - [ ] Reaplicar não sobrescreve valor alterado.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 058 — Tratar autenticador perdido, sessão expirada e acesso revogado
- **Fase:** F2 · **Onda:** A · **Tipo:** tela
- **Depende de:** 048, 050, 055, 056 · **Portão do dono:** não
- **Objetivo:** Dar saída clara a quem perdeu o autenticador, a quem teve a sessão encerrada e a quem teve o acesso revogado.
- **Entrega:** `src/paginas/PerdiAutenticador.tsx` (rota `/entrar/perdi-o-autenticador`); ajustes em `src/paginas/Entrar.tsx`, `src/auth/ProvedorDeAcesso.tsx` e `src/dados/cliente.ts`; `src/auth/inatividade.ts`; `docs/plano/TROCA-DE-AUTENTICADOR.md`; testes.
- **Como fazer:**
  - Na etapa "confirmar código", o link "Perdi o autenticador" explica o caminho e chama `api.pedir_troca_autenticador()`. Mostra "pedido registrado; procure o dono ou o desenvolvedor".
  - O roteiro descreve a troca: identidade confirmada fora do sistema; fator removido no console de autenticação pelo dono ou pelo desenvolvedor; `api.admin_registrar_troca_autenticador`; a pessoa entra com a senha e cadastra o novo fator.
  - Resposta 401 de `api` chama `conferirDeNovo()`. `/entrar` mostra "Sua sessão terminou. Entre de novo." e volta à rota de origem.
  - Sem uso por `sessao.inatividade_min`, a tela sai sozinha.
  - `ativo = false` em `api.minhas_permissoes()`: mensagem "Seu acesso foi encerrado. Procure o Departamento Pessoal." e saída.
  - Estados: carregando, erro com nova tentativa, sem conexão. Apagar a pendência 5 do AGENTS.md.
- **Regras que não pode quebrar:** Q14; Q52 (o painel não cria nem recria usuário); seção 7.2 (revogação no mesmo dia); seção 2 item 7 da espinha.
- **Checklist de conclusão:**
  - [ ] Teste: clicar em "Perdi o autenticador" chama `pedir_troca_autenticador` uma vez e mostra a confirmação.
  - [ ] Teste: resposta 401 leva a `/entrar` com a mensagem de sessão terminada e o estado `de` preservado.
  - [ ] Teste: `ativo = false` mostra a mensagem de acesso encerrado e chama `sair()`.
  - [ ] Teste: passado o tempo de inatividade (relógio falso), `sair()` é chamado.
  - [ ] Imagens das três telas em tema claro e escuro na PR.
  - [ ] `npm run typecheck && npm run lint && npm run test && npm run build` verdes.

### Etapa 059 — Fixar as regras de cor do semáforo e do envelhecimento
- **Fase:** F2 · **Onda:** A · **Tipo:** regra
- **Depende de:** 042, 056 · **Portão do dono:** não
- **Objetivo:** Deixar a cor calculada por uma função única, em que "sem dado" nunca é verde e amarelo parado vira vermelho.
- **Entrega:** migration `<versão>_config_semaforo.sql` com o tipo `config.cor` (verde, amarelo, vermelho, cinza), `config.calcular_cor(p_tem_dado boolean, p_valor numeric, p_meta numeric, p_sentido text, p_tolerancia_pct numeric, p_critico_aberto boolean, p_alerta_em_tratamento boolean)`, `config.amarelo_venceu(p_amarelo_desde timestamptz, p_agora timestamptz)` e os parâmetros `semaforo.amarelo_vira_vermelho_dias_uteis` = 5, `semaforo.amarelo_tolerancia_pct` = 10, `semaforo.permanencia_minima_dia_min` = 30 e `semaforo.permanencia_minima_mes_dias` = 1.
- **Como fazer:**
  - Regra do bloco 5 de `docs/paineis/01-visao-geral.md`. Sem dado: cinza. Alerta crítico aberto: vermelho. Além da tolerância: vermelho. Fora da meta dentro da tolerância, ou alerta em tratamento: amarelo. Dentro da meta e sem crítico: verde.
  - Meta nula ([SUA META]) sem alerta crítico devolve cinza. Marcar "a confirmar com o dono".
  - `config.amarelo_venceu` usa `nucleo.dias_uteis_entre` e o parâmetro de 5 dias úteis.
  - Tolerância de 10% e permanências são "proposta inicial, ajustável na administração".
  - A tabela `medida.estado_semaforo` e a rotina `semaforo-envelhecer` são da F4 e chamam estas funções.
- **Regras que não pode quebrar:** seção 2 itens 4 e 10 da espinha; regra comum "cor cinza no semáforo"; Q1.
- **Checklist de conclusão:**
  - [ ] `select config.calcular_cor(false, null, 10, 'maior_melhor', 10, false, false)` devolve `cinza`.
  - [ ] Teste de varredura: nenhuma combinação com `p_tem_dado = false` devolve `verde` (saída na PR).
  - [ ] Com crítico aberto e valor dentro da meta, devolve `vermelho`.
  - [ ] `config.amarelo_venceu` com início numa segunda e agora na segunda seguinte devolve `true`; na sexta da mesma semana, `false`.
  - [ ] Os quatro parâmetros existem com `fonte` preenchida.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 060 — Declarar a política de retenção e de tamanho do banco
- **Fase:** F2 · **Onda:** A · **Tipo:** regra
- **Depende de:** 051 · **Portão do dono:** não
- **Objetivo:** Fazer os 500 MB do plano gratuito virarem regra escrita antes de entrar o primeiro dado.
- **Entrega:** migration `<versão>_config_retencao.sql` com `config.politica_retencao` (`objeto`, `manter_dias`, `compactar_apos_dias`, `granularidade_compactada`, `fonte`, `estado`), `config.uso_do_banco()` (bytes no total e por esquema) e os parâmetros `banco.teto_mb` = 500, `banco.aviso_amarelo_pct` e `banco.aviso_vermelho_pct`; `docs/banco/ORCAMENTO-DE-ESPACO.md`.
- **Como fazer:**
  - Uma linha por objeto que cresce: `medida.serie_diaria`, `ingestao.execucao_coleta`, `ingestao.evento_recebido`, `ingestao.rejeitado`, `alerta.entrega`, `acesso.registro_acesso`, `config.historico_alteracao`.
  - `acesso.registro_acesso` e `config.historico_alteracao`: 5 anos (manual: auditoria só de inclusão, guardada 5 anos). Os demais prazos e os dois percentuais de aviso são "proposta inicial, ajustável na administração".
  - O orçamento de espaço estima linhas por dia e bytes por linha de cada objeto e mostra se cabe em 500 MB. Se não couber, avisar o dono antes da F3.
  - Nada é apagado aqui. As rotinas `retencao-series`, `limpeza-ingestao` e `monitor-tamanho` leem esta tabela nas fases delas.
  - Registrar no documento: sem cópia do provedor, a cópia externa é pela rotina da casa; o plano gratuito pausa projeto sem uso.
- **Regras que não pode quebrar:** Q69; seção 2 item 11 da espinha; seção 2 item 5 (cópia de segurança não é exportação pela tela); Q55.
- **Checklist de conclusão:**
  - [ ] `select count(*) from config.politica_retencao` devolve 7, todas com `fonte`.
  - [ ] `select manter_dias from config.politica_retencao where objeto = 'acesso.registro_acesso'` devolve 1825.
  - [ ] `select * from config.uso_do_banco()` devolve o total e uma linha por esquema; leitor recebe `42501`.
  - [ ] `ORCAMENTO-DE-ESPACO.md` traz a conta por objeto e a frase final "cabe" ou "não cabe" em 500 MB.
  - [ ] Alteração de uma linha gera histórico.
  - [ ] Migration aplicada em produção só após o portão do dono (etapa 062).

### Etapa 061 — Fechar a suíte de RLS com os sete personagens
- **Fase:** F2 · **Onda:** A · **Tipo:** teste
- **Depende de:** 036, 055, 057, 059, 060 · **Portão do dono:** não
- **Objetivo:** Provar, de ponta a ponta, quem lê e quem escreve o quê, e travar regressão nas fases seguintes.
- **Entrega:** `supabase/tests/rls/personagens.sql`; `supabase/tests/rls/matriz.sql`; `docs/banco/MATRIZ-DE-ACESSO.md`.
- **Como fazer:**
  - Personagens: sem sessão; sessão sem segunda etapa; leitor sem permissão do painel; leitor com permissão; Coordenador Comercial; master; dev. Mais um usuário inativo.
  - A matriz lista cada tabela, função e RPC de `nucleo`, `acesso`, `config` e `api` contra cada personagem, com o resultado esperado. O teste lê a matriz e executa.
  - Casos obrigatórios: sem sessão não tem privilégio algum; `aal1` lê 0 linhas e só `api.pedir_troca_autenticador()` responde; leitor não vê o painel 3 nem com linha forçada; Coordenador Comercial vê o painel 3 e `margem`, não vê `salario`; dev administra parâmetros, não libera painel nem liga chave.
  - Rodar `so_api.sh` junto: nenhum esquema além de `api` responde.
  - Guarda: objeto dos quatro esquemas sem linha na matriz reprova. As próximas fases acrescentam as suas linhas.
  - Teste de mutação: remover uma policy faz a suíte falhar.
- **Regras que não pode quebrar:** Q14; Q50; Q53; Q37 a Q39; seção 2 item 6 e seção 3.1 da espinha.
- **Checklist de conclusão:**
  - [ ] `npm run db:aplicar && npm run db:testar` do zero: 0 falhas, com a contagem de casos por personagem na saída (colada na PR).
  - [ ] Os sete personagens aparecem nomeados na saída.
  - [ ] `so_api.sh` imprime nove linhas `406 PGRST106`.
  - [ ] Remover a policy `duas_etapas` de `acesso.permissao_painel` faz a suíte falhar (saída na PR); restaurada, volta a verde.
  - [ ] Tabela criada sem linha na matriz reprova (saída na PR).
  - [ ] `MATRIZ-DE-ACESSO.md` gerado do mesmo arquivo do teste, sem divergência (`diff` vazio).

### Etapa 062 — Aplicar o lote F2-3 e encerrar a fase
- **Fase:** F2 · **Onda:** A · **Tipo:** operação
- **Depende de:** 049, 050, 051, 052, 053, 054, 055, 056, 057, 058, 059, 060, 061 · **Portão do dono:** sim — aplicar as migrations das etapas 051 a 057, 059 e 060 e conferir a tabela de valores iniciais
- **Objetivo:** Levar a configuração à produção e fechar a fase com o banco conferido e as pendências do AGENTS.md atualizadas.
- **Entrega:** produção com `config` completa, cinco chaves desligadas e valores iniciais carregados; linha do lote F2-3 em `docs/plano/PROGRESSO.md`; AGENTS.md sem as pendências 1, 2 e 5.
- **Como fazer:**
  - Mandar ao dono a tabela "chave, valor, fonte" das etapas 056 e 057 e as perguntas "a confirmar" (primeira resposta ao cliente; cor com meta em branco; o que o dev vê; divisão master e dev). Só seguir com `APROVADO lote F2-3`.
  - Aplicar pelo procedimento da etapa 034; rodar os `.verify.sql`.
  - Conferir em produção, só leitura: consulta de catálogo, `curl` de esquema não exposto, `get_advisors`.
  - O dono abre a tela, entra com duas etapas e vê o menu com os 13 painéis e "Administração".
  - Registrar no `PROGRESSO.md` e no mural, com os pedidos ao DP e ao Finance ainda sem resposta.
- **Regras que não pode quebrar:** seção 2 itens 6, 11 e 12 da espinha; Q50; REGRAS-DOS-AGENTES §6 e §7.
- **Checklist de conclusão:**
  - [ ] Mensagem `APROVADO lote F2-3` do dono citada no `PROGRESSO.md`.
  - [ ] Migrations aplicadas iguais a `REGISTRO.json` (nomes e md5); todos os `.verify.sql` devolvem `ok`.
  - [ ] Em produção: `select count(*) from config.chave where ligada` devolve 0; `select count(*) from pg_tables where schemaname = 'public'` devolve 0.
  - [ ] Em produção: consulta de catálogo devolve 0 tabelas sem RLS e 0 funções sem `search_path` vazio nos nove esquemas.
  - [ ] `curl` com `Accept-Profile: config` devolve 406; `get_advisors` de segurança sem achado novo.
  - [ ] Imagem do menu do dono (13 painéis e "Administração") na PR de fechamento.
  - [ ] AGENTS.md atualizado e os critérios de saída da fase marcados no `PROGRESSO.md`.

## Fase F3 — Ingestão e contrato de indicadores (etapas 063 a 084)

Entrega a entrada de dados do Promo 360: o contrato que cada sistema dono cumpre na porta `indicadores-360`, a coleta por `pg_cron` + `pg_net` a cada minuto, o recebimento de aviso crítico assinado (kit de eventos), a saúde de cada fonte (sinal de vida separado de movimento), o mapa de chaves e a medição da idade do dado.
Nenhuma etapa lê banco de outro sistema "por fora" nem grava em outro sistema (Q4, R13 do kit).
Critério de saída: com o simulador local, uma fonte de teste é coletada, validada, rejeitada onde deve e aparece em `ingestao.saude_fonte` com idade do dado abaixo de 60 s; em produção todas as fontes nascem "aguardando implantação", sem dado inventado.

### Etapa 063 — Escrever o contrato de indicadores
- **Fase:** F3 · **Onda:** B · **Tipo:** governança
- **Depende de:** F0 (gerador do catálogo de indicadores) · **Portão do dono:** sim — aprova o texto antes de ele virar pedido aos sistemas donos (F5)
- **Objetivo:** Fixar o que cada sistema dono entrega na porta `indicadores-360`.
- **Entrega:** `docs/contratos/indicadores-360/LEIAME.md`.
- **Como fazer:**
  - Descrever o formato da seção 3.4 da espinha: `contrato_versao`, `gerado_em`, `sinal_de_vida` e a lista `{codigo, recorte{empresa,setor,pessoa,cliente,ramo,produto}, periodo, valor, unidade, n_amostra, referencia_abrir}`.
  - Escrever a regra de versões (`MAIOR.MENOR`; campo opcional novo sobe a menor; quebra sobe a maior) e o prazo de convivência entre versões (proposta inicial, ajustável).
  - Listar o que é proibido enviar: CPF, salário, motivo de saúde, texto de mensagem, chave PIX, imagem, nome de pessoa; colaborador só pela chave única do DP.
  - Escrever "como o dono testa": chamada, resposta esperada e onde ver o resultado (painel Sistemas).
  - Exemplos só com códigos reais do catálogo e `<valor>` no lugar do número.
- **Regras que não pode quebrar:** Q4, Q6, Q51, Q55; espinha 2.2, 2.4 e 2.5.
- **Checklist de conclusão:**
  - [ ] Arquivo com as cinco seções (formato, versões, exemplos, proibido, teste): link da PR
  - [ ] Todo `codigo` dos exemplos existe no catálogo gerado: saída do script de conferência com 0 desconhecidos
  - [ ] Nenhum número de negócio no arquivo: revisão anotada na PR
  - [ ] Aprovação do dono registrada em comentário na PR

### Etapa 064 — Criar o esquema de validação do contrato
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 063, F2 (fundação) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Transformar o contrato em regra executável, igual na tela de teste e no banco.
- **Entrega:** `supabase/contratos/indicadores-360.v1.schema.json`; função `ingestao.validar_carga(carga jsonb, versao text)`; teste `supabase/tests/064_validar_carga.sql`.
- **Como fazer:**
  - Escrever o esquema JSON da versão 1: campos obrigatórios, tipos, `periodo{tipo,inicio,fim}` com fuso explícito, `valor` numérico ou nulo, `referencia_abrir` só `https`.
  - Criar `ingestao.validar_carga` em SQL puro (sem extensão nova): devolve uma linha por item com `aceito` e `motivo` da lista fechada (`esquema_invalido`, `codigo_desconhecido`, `unidade_divergente`, `dado_proibido`, `relogio_no_futuro`).
  - `dado_proibido`: recusar chaves fora do contrato (ex.: `cpf`, `salario`, `texto`).
  - `SECURITY DEFINER` com `SET search_path = ''`; execução só para a rotina de ingestão.
- **Regras que não pode quebrar:** espinha 2.2, 2.4 e 2.6; contrato da etapa 063.
- **Checklist de conclusão:**
  - [ ] Teste em Postgres descartável: carga válida aceita; cada motivo da lista reproduzido (saída do teste)
  - [ ] Carga com campo `cpf` recusada como `dado_proibido` (saída do teste)
  - [ ] `authenticated` sem `EXECUTE` na função: consulta a `information_schema.routine_privileges`
  - [ ] Esquema JSON e função recusam e aceitam os mesmos casos da etapa 081
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 065 — Criar `ingestao.fonte` e `ingestao.contrato`
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 064, F2 (fundação, acesso) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ter um registro por sistema dono e a versão do contrato que cada um cumpre.
- **Entrega:** migration `supabase/migrations/<data>_ingestao_fonte_contrato.sql` com `ingestao.fonte` e `ingestao.contrato`; teste `supabase/tests/065_fonte.sql`.
- **Como fazer:**
  - `ingestao.fonte`: `codigo` (ex.: `fast`, `champions`, `dp`, `zapp`), `nome`, `url_porta`, `nome_segredo_vault`, `estagio` (`aguardando_implantacao`, `em_implantacao`, `em_uso`), `critica`, `ativa`, `intervalo_s`, `deslocamento_s`, `tempo_limite_ms`, `ligada_em` (marco da Q55).
  - `ingestao.contrato`: `fonte`, `versao`, `esquema`, `codigos_esperados`, `vigente_desde`, `vigente_ate`.
  - Carga inicial: as fontes da seção 2.2 da espinha, todas `ativa = false`, `estagio = 'aguardando_implantacao'`, sem URL.
  - GRANT + RLS + policy na mesma migration: leitura só para `acesso.eh_master()` ou `acesso.eh_dev()`, com `acesso.exige_aal2()`.
- **Regras que não pode quebrar:** Q6, Q51, Q55; espinha 2.3, 2.6 e 2.7 (a tabela guarda o nome do segredo, nunca o valor).
- **Checklist de conclusão:**
  - [ ] Teste em Postgres descartável: leitor comum lê 0 linhas; master com `aal2` lê todas (saída)
  - [ ] `select count(*) from ingestao.fonte where ativa` = 0 após a carga inicial
  - [ ] Nenhuma coluna guarda chave ou senha: `\d ingestao.fonte` colado na PR
  - [ ] RLS ligada nas duas tabelas: consulta a `pg_tables.rowsecurity`
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 066 — Guardar a chave de leitura de cada fonte no Vault
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 065, F2 (fundação: Vault habilitado) · **Portão do dono:** sim — aplicar a migration e gravar cada chave em produção
- **Objetivo:** A chave de leitura de cada porta fica só no Vault e só a rotina de coleta a lê.
- **Entrega:** função `ingestao.chave_da_fonte(fonte text)`; procedimento `docs/operacao/chaves-das-fontes.md`; teste `supabase/tests/066_vault.sql`.
- **Como fazer:**
  - Convenção de nome: `promo360_leitura_<fonte>` em `ingestao.fonte.nome_segredo_vault`.
  - `ingestao.chave_da_fonte`: `SECURITY DEFINER`, `SET search_path = ''`, lê o segredo decifrado do Vault; `EXECUTE` revogado de `public`, `anon` e `authenticated`.
  - Procedimento: quem grava a chave (dono ou desenvolvedor, no console), rotação com duas chaves válidas ao mesmo tempo, o que fazer em caso de exposição.
  - Conferir na documentação da versão instalada o nome da view do Vault antes de escrever a função.
- **Regras que não pode quebrar:** espinha 2.7; REGRAS §8 (segredo nunca em código, commit, log ou resposta).
- **Checklist de conclusão:**
  - [ ] Teste em Postgres descartável com segredo de teste: a função devolve o valor só para o papel da rotina (saída)
  - [ ] `authenticated` chamando a função recebe erro de permissão (saída do teste)
  - [ ] Busca por padrão de chave no repositório sem resultado: saída do `git grep` colada na PR
  - [ ] Procedimento de rotação revisado pelo desenvolvedor (comentário na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 067 — Criar `ingestao.execucao_coleta`, `ingestao.rejeitado` e a fila de itens aceitos
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 065 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Registrar cada coleta, cada item recusado com motivo e cada item aceito à espera do motor de medidas.
- **Entrega:** migration com `ingestao.execucao_coleta`, `ingestao.rejeitado`, `ingestao.item_aceito`; teste `supabase/tests/067_registros.sql`.
- **Como fazer:**
  - `execucao_coleta`: `fonte`, `disparada_em`, `pedido_net_id`, `respondida_em`, `status_http`, `duracao_ms`, `resultado` (`pendente`, `ok`, `erro_http`, `tempo_esgotado`, `contrato_invalido`, `sem_resposta`), `contrato_versao`, `gerado_em`, `itens_aceitos`, `itens_rejeitados`, `erro`.
  - `rejeitado`: `fonte`, `execucao_id` ou `evento_id`, `codigo`, `motivo` (lista fechada da etapa 064 mais `chave_nao_casa` e `mais_velho_que_aplicado`), `recebido_em`; guarda só código e chaves, nunca a carga inteira.
  - `item_aceito`: `fonte`, `codigo`, `recorte`, `periodo`, `valor`, `unidade`, `n_amostra`, `referencia_abrir`, `gerado_em`, `recebido_em`, `aplicado_em`.
  - Índices por `fonte, disparada_em` e por `aplicado_em is null`; GRANT + RLS + policy (leitura master e dev, `aal2`).
- **Regras que não pode quebrar:** espinha 2.2, 2.6 e 2.11 (tabelas enxutas por causa dos 500 MB).
- **Checklist de conclusão:**
  - [ ] Teste em Postgres descartável: motivo fora da lista é recusado pela restrição (saída)
  - [ ] RLS ligada nas três tabelas: consulta a `pg_tables.rowsecurity`
  - [ ] `rejeitado` não tem coluna de carga livre: `\d ingestao.rejeitado` na PR
  - [ ] Plano de consulta da fila pendente usa o índice parcial (`EXPLAIN` colado)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 068 — Implementar o disparo de `ingestao.coletar(fonte)` com `pg_net`
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 066, 067, F2 (fundação: `pg_net` habilitado) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Chamar a porta `indicadores-360` de uma fonte direto do Postgres, sem gastar chamada de edge function.
- **Entrega:** função `ingestao.coletar(fonte text)`; teste `supabase/tests/068_coletar.sql`.
- **Como fazer:**
  - Sair sem fazer nada se a fonte estiver `ativa = false` ou sem `url_porta`.
  - Não disparar se houver coleta `pendente` da mesma fonte mais nova que o `tempo_limite_ms` (evita empilhar).
  - Chamar a requisição `GET` do `pg_net` com cabeçalho de autorização vindo de `ingestao.chave_da_fonte`, `tempo_limite_ms` da fonte (proposta inicial: 10 s) e o parâmetro `desde` com o último `gerado_em` aceito.
  - Gravar a linha em `ingestao.execucao_coleta` com `pedido_net_id` e `resultado = 'pendente'`.
  - Conferir assinatura e parâmetros do `pg_net` na documentação da versão instalada.
- **Regras que não pode quebrar:** Q3, Q4 (só `GET`); espinha 2.7 e 2.11; a chave nunca entra em `execucao_coleta.erro` nem em log.
- **Checklist de conclusão:**
  - [ ] Teste com o simulador (etapa 080): uma chamada gera uma linha `pendente` com `pedido_net_id` (saída)
  - [ ] Fonte inativa: 0 linhas e 0 requisições (saída do teste)
  - [ ] Segunda chamada com coleta pendente não dispara (saída do teste)
  - [ ] `select * from ingestao.execucao_coleta` não contém a chave: busca pelo valor de teste = 0
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 069 — Recolher a resposta assíncrona do `pg_net` e tratar erro
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 068 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Fechar cada coleta pendente com o que o `pg_net` devolveu: resposta, erro ou tempo esgotado.
- **Entrega:** função `ingestao.recolher_respostas()`; teste `supabase/tests/069_recolher.sql`.
- **Como fazer:**
  - Ler a tabela de respostas do `pg_net` pelo `pedido_net_id` de cada coleta `pendente`.
  - Classificar: 200 com JSON → segue para a validação (etapa 070); 4xx e 5xx → `erro_http`; estouro → `tempo_esgotado`; sem linha depois de 2 × `tempo_limite_ms` → `sem_resposta`.
  - Gravar `respondida_em`, `status_http`, `duracao_ms` e `erro` curto (sem corpo da resposta).
  - 401 ou 403 marca a fonte para o alerta "Credencial" do painel Sistemas; não tenta outra chave sozinho.
  - Chamar esta função no início de cada `coleta-<fonte>` (etapa 071).
- **Regras que não pode quebrar:** espinha 2.4 (erro não vira zero nem verde) e 2.11; REGRAS §3 (erro de ferramenta nunca vira "ok").
- **Checklist de conclusão:**
  - [ ] Teste com o simulador: os quatro desfechos reproduzidos (200, 500, estouro, silêncio), com o `resultado` certo em cada linha
  - [ ] Nenhuma coleta fica `pendente` além de 2 × `tempo_limite_ms`: consulta com 0 linhas
  - [ ] Resposta com erro não cria linha em `ingestao.item_aceito` (saída do teste)
  - [ ] Coluna `erro` com no máximo 200 caracteres e sem corpo: amostra na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 070 — Validar a carga contra o contrato e separar aceitos de rejeitados
- **Fase:** F3 · **Onda:** B · **Tipo:** regra
- **Depende de:** 064, 067, 069 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Só entra no motor o item que cumpre o contrato; o resto fica em `ingestao.rejeitado` com motivo.
- **Entrega:** função `ingestao.processar_carga(execucao_id bigint)`; teste `supabase/tests/070_processar_carga.sql`.
- **Como fazer:**
  - Escolher a versão em `ingestao.contrato` pelo `contrato_versao` recebido; versão desconhecida fecha a coleta como `contrato_invalido` e nada é aceito.
  - Passar a carga por `ingestao.validar_carga`; item aceito vai para `ingestao.item_aceito`, item recusado para `ingestao.rejeitado`.
  - Conferir `codigo` contra `medida.indicador` e `unidade` contra o catálogo; divergência rejeita o item, não a carga.
  - Atualizar `itens_aceitos`, `itens_rejeitados` e `gerado_em` da coleta; gravar o `sinal_de_vida` para a etapa 077.
  - Carga vazia com `sinal_de_vida` é válida: fonte viva sem movimento.
- **Regras que não pode quebrar:** espinha 2.2 e 2.4; "nunca chuta": valor fora do contrato não é corrigido nem arredondado.
- **Checklist de conclusão:**
  - [ ] Teste em Postgres descartável: carga mista gera aceitos e rejeitados nas contagens esperadas (saída)
  - [ ] Versão desconhecida: 0 aceitos e coleta `contrato_invalido` (saída)
  - [ ] Carga vazia com sinal de vida: coleta `ok`, 0 itens, sinal gravado (saída)
  - [ ] Soma `itens_aceitos + itens_rejeitados` = itens da carga em todos os casos da etapa 081
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 071 — Agendar as rotinas `coleta-<fonte>` de 1 minuto, escalonadas
- **Fase:** F3 · **Onda:** B · **Tipo:** cron
- **Depende de:** 068, 069, 070, F2 (fundação: `pg_cron` habilitado) · **Portão do dono:** sim — aplicar a migration com as rotinas em produção
- **Objetivo:** Coletar cada fonte ativa a cada minuto, sem todas dispararem no mesmo segundo.
- **Entrega:** função `ingestao.agendar_coletas()`; rotinas `coleta-<fonte>` no `pg_cron`; teste `supabase/tests/071_agenda.sql`.
- **Como fazer:**
  - `ingestao.agendar_coletas()` cria ou remove uma rotina `coleta-<fonte>` por fonte, conforme `ativa`; é idempotente.
  - Cada rotina roda a cada minuto: `ingestao.recolher_respostas()`, `ingestao.processar_carga` das coletas fechadas e `ingestao.coletar('<fonte>')`.
  - Escalonar por `ingestao.fonte.deslocamento_s` (proposta inicial: degraus de 5 s, de 0 a 25 s), distribuído na carga da fonte.
  - Conferir na documentação do `pg_cron` instalado se há agenda em segundos; se houver, usar no lugar da espera.
  - Fonte desativada some da agenda no mesmo minuto.
- **Regras que não pode quebrar:** Q3; espinha 2.11 e 3.2 (nomes fixos das rotinas); nenhuma rotina para fonte inativa.
- **Checklist de conclusão:**
  - [ ] `select jobname from cron.job where jobname like 'coleta-%'` = lista das fontes ativas (saída)
  - [ ] Duas fontes de teste nunca têm `disparada_em` no mesmo segundo em 10 minutos (consulta e resultado)
  - [ ] Sessões abertas pelas rotinas abaixo de 10 durante o teste: consulta a `pg_stat_activity`
  - [ ] Rodar `ingestao.agendar_coletas()` duas vezes não duplica rotina (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 072 — Garantir idempotência e ordem na aplicação dos itens
- **Fase:** F3 · **Onda:** B · **Tipo:** regra
- **Depende de:** 070 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Item repetido não conta duas vezes e item mais velho não sobrescreve o mais novo.
- **Entrega:** função `ingestao.deve_aplicar(fonte, codigo, recorte, periodo, gerado_em)`; tabela `ingestao.ultimo_aplicado`; teste `supabase/tests/072_ordem.sql`.
- **Como fazer:**
  - Chave de idempotência: `fonte + codigo + recorte + periodo`. `ingestao.ultimo_aplicado` guarda o `gerado_em` mais novo já aplicado por chave.
  - Item com `gerado_em` igual: ignorado em silêncio (repetição). Item mais velho: vai para `ingestao.rejeitado` com `mais_velho_que_aplicado`.
  - Chamar a função dentro de `ingestao.processar_carga` e de `ingestao.registrar_evento` (etapa 074).
  - Documentar no contrato (etapa 063): o kit não garante ordem e repete entregas de 1 a 32 minutos; por isso o desempate é sempre `gerado_em`.
- **Regras que não pode quebrar:** R19 do kit (consumidor descarta evento mais velho); espinha 2.4; MELHORIAS 7.3 ("até 1 minuto" sem garantia de ordem).
- **Checklist de conclusão:**
  - [ ] Teste: mesma carga enviada 3 vezes gera 1 aplicação (saída)
  - [ ] Teste: cargas fora de ordem (t2 depois t1) mantêm o valor de t2 e rejeitam t1 com o motivo certo
  - [ ] `ingestao.ultimo_aplicado` com chave única: tentativa de duplicar falha (saída)
  - [ ] Tamanho da tabela estimado para 1 ano registrado na PR (linhas × bytes)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 073 — Tratar relógio, fuso e dado atrasado
- **Fase:** F3 · **Onda:** B · **Tipo:** regra
- **Depende de:** 070, 072 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Todo instante é guardado com fuso, lido em `America/Sao_Paulo`, e dado que chega tarde cai no dia certo.
- **Entrega:** funções `ingestao.dia_sp(timestamptz)` e `ingestao.desvio_relogio(fonte)`; coluna `chegou_atrasado` em `ingestao.item_aceito`; teste `supabase/tests/073_relogio.sql`.
- **Como fazer:**
  - Colunas de hora sempre `timestamptz`; o dia de negócio é sempre `ingestao.dia_sp`, nunca o dia UTC.
  - Recusar instante sem fuso (`esquema_invalido`) e `gerado_em` mais de 2 minutos no futuro (`relogio_no_futuro`; proposta inicial).
  - `ingestao.desvio_relogio`: mediana de `recebido_em − gerado_em` das últimas coletas; alimenta a etapa 084.
  - Item cujo `periodo` já fechou entra com `chegou_atrasado = true`; o motor (etapa 088) reabre só aquele dia da série.
  - Registrar no contrato que o dono envia `periodo` com início e fim explícitos.
- **Regras que não pode quebrar:** R1 do kit (fuso `America/Sao_Paulo`); espinha 2.4 e 2.10 (mediana, não média).
- **Checklist de conclusão:**
  - [ ] Teste: evento às 23:30 de São Paulo cai no dia certo, e não no dia seguinte UTC (saída)
  - [ ] Teste: instante sem fuso e instante no futuro rejeitados com o motivo certo
  - [ ] Teste: item atrasado marca `chegou_atrasado` e altera só o dia dele
  - [ ] `select count(*)` de colunas `timestamp without time zone` em `ingestao` = 0 (consulta ao catálogo)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 074 — Criar `ingestao.evento_recebido` e `ingestao.registrar_evento`
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 067, 072 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Guardar cada aviso crítico empurrado pelos donos uma única vez, por identificador do evento.
- **Entrega:** migration com `ingestao.evento_recebido` e `ingestao.registrar_evento(evento_id uuid, fonte text, tipo text, versao text, ocorrido_em timestamptz, correlacao_id text, corpo jsonb)`; teste `supabase/tests/074_evento.sql`.
- **Como fazer:**
  - `evento_recebido`: `evento_id` como chave primária (é a deduplicação), `fonte`, `tipo`, `versao`, `ocorrido_em`, `correlacao_id`, `recebido_em`, `processado_em`, `resultado`.
  - `registrar_evento` insere com "não faz nada se já existe" e devolve `novo` ou `repetido`; só o papel de serviço da edge executa.
  - Guardar do corpo só os campos da lista de tipos aceitos por fonte (coluna `tipos_aceitos` em `ingestao.fonte`); tipo fora da lista vai para `ingestao.rejeitado`.
  - Nunca guardar `contato.*` nem `fornecedor.chave_pix.*`.
  - GRANT + RLS + policy: leitura master e dev com `aal2`.
- **Regras que não pode quebrar:** espinha 2.2 e 2.6; relatório A (lista explícita de tipos, sem curinga `*`).
- **Checklist de conclusão:**
  - [ ] Teste: mesmo `evento_id` enviado 5 vezes gera 1 linha e 4 respostas `repetido`
  - [ ] Teste: tipo fora da lista não grava corpo e gera rejeitado (saída)
  - [ ] `authenticated` sem `EXECUTE` em `registrar_evento` (consulta de privilégios)
  - [ ] RLS ligada: consulta a `pg_tables.rowsecurity`
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 075 — Construir a edge function `receber-aviso`
- **Fase:** F3 · **Onda:** B · **Tipo:** edge
- **Depende de:** 074 · **Portão do dono:** sim — publicar a edge e gravar os segredos
- **Objetivo:** Receber o aviso crítico assinado do kit de eventos, validar e responder rápido.
- **Entrega:** `supabase/functions/receber-aviso/index.ts`; bloco `[functions.receber-aviso]` com `verify_jwt = false` em `supabase/config.toml`; testes em `supabase/functions/receber-aviso/index.test.ts`.
- **Como fazer:**
  - Trazer `assinatura.ts` e `envelope.ts` do kit por `vendor-sync` (cópia travada por `.promo-tarefas.lock`); não editar à mão.
  - Validar HMAC-SHA256 em hexadecimal sobre `${x-timestamp}.${corpo cru}`, cabeçalho `x-webhook-signature: sha256=<hex>`, janela de 5 minutos.
  - Ler o envelope (`evento_id`, `tipo`, `versao`, `ocorrido_em`, `correlacao_id`) e chamar `ingestao.registrar_evento`; nada mais dentro da edge.
  - Responder 200 para `novo` e `repetido`; 401 para assinatura inválida; 422 para envelope inválido. O processamento pesado fica no SQL.
  - Segredo `PROMO_EVENTOS_WEBHOOK_SECRETS` com uma chave nomeada por produtor.
- **Regras que não pode quebrar:** R18 do kit; espinha 2.7 e 2.11; `check-promo-tarefas` (cópia do kit sem edição).
- **Checklist de conclusão:**
  - [ ] Teste local: assinatura válida → 200; inválida → 401; fora da janela → 401 (saída do teste)
  - [ ] Teste local: mesmo evento duas vezes → 200 nas duas e 1 linha no banco
  - [ ] Tempo de resposta local abaixo de 500 ms em 20 chamadas (saída com a mediana e o pior caso)
  - [ ] Nenhum segredo no código: `git grep PROMO_EVENTOS` mostra só o nome da variável
  - [ ] Publicação em produção só após o portão do dono (registro na PR)

### Etapa 076 — Definir segredos por produtor, modo de assinatura e o cadastro como destino
- **Fase:** F3 · **Onda:** B · **Tipo:** integração
- **Depende de:** 075 · **Portão do dono:** sim — escolhe entre aceitar o modo `transicao` ou esperar os produtores migrarem
- **Objetivo:** Deixar pronto o que cada produtor precisa para cadastrar o Promo 360 como destino.
- **Entrega:** `docs/integracao/destino-de-eventos.md`; coluna `modo_assinatura` em `ingestao.fonte`.
- **Como fazer:**
  - Documentar, por produtor: URL da `receber-aviso`, lista de tipos (sem `*`), nome do segredo começando em `PROMO_EVENTOS_`, `nome_chave`, e os passos `eventos_destino_salvar` e `eventos_destino_ativar` do kit.
  - Risco: Champions, Gifts, Design e Estoki assinam sem carimbo de hora; `estrito` recusa, `transicao` aceita sem proteção contra reenvio. Padrão `estrito`; `transicao` só por fonte e com data de fim.
  - Texto do pedido para o mural (enviado na F5): "cadastrar o Promo 360 como destino dos tipos <lista>, com segredo próprio; sem carga do passado (Q55)".
  - Enquanto o produtor não cadastra, a fonte fica "aguardando implantação".
- **Regras que não pode quebrar:** Q55; espinha 2.9 (pedido só pelo mural); REGRAS §11 (contrato registrado antes de codar).
- **Checklist de conclusão:**
  - [ ] Documento com uma linha por produtor (12 donos de evento do relatório A): link da PR
  - [ ] Decisão do dono sobre `transicao` registrada em `docs/MELHORIAS-E-DECISOES.md`
  - [ ] Teste: fonte em `estrito` recusa corpo assinado sem carimbo (saída)
  - [ ] Nenhum pedido no mural nesta etapa (sai na F5): anotação na PR

### Etapa 077 — Criar `ingestao.saude_fonte`: sinal de vida separado de movimento
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 070, 074 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Saber, por fonte, se ela está viva e se há movimento, sem confundir as duas coisas.
- **Entrega:** migration com `ingestao.saude_fonte` e `ingestao.atualizar_saude(fonte text)`; teste `supabase/tests/077_saude.sql`.
- **Como fazer:**
  - Colunas: `fonte`, `ultimo_sinal_de_vida`, `ultimo_movimento`, `ultima_coleta_ok`, `falhas_seguidas`, `idade_dado_s`, `estado`, `atualizado_em`.
  - Estados: `aguardando_implantacao` (fonte inativa), `viva_com_movimento`, `viva_sem_movimento`, `muda` (sem sinal de vida há 15 minutos, regra da ficha 13), `com_erro`.
  - `viva_sem_movimento` nunca gera alerta nem vermelho: sistema em implantação sem movimento não é sistema quebrado.
  - `muda` e `com_erro` só existem para fonte `em_uso` ou `em_implantacao`; fonte inativa fica cinza.
  - GRANT + RLS + policy: leitura para quem `acesso.pode_ver_painel(13)`, com `aal2`.
- **Regras que não pode quebrar:** MELHORIAS 3.13 e seção 2 (cinza nunca é verde); Q51; espinha 2.3 e 2.4.
- **Checklist de conclusão:**
  - [ ] Teste: fonte com sinal de vida e carga vazia fica `viva_sem_movimento` (saída)
  - [ ] Teste: fonte sem sinal há 16 minutos fica `muda`; fonte inativa fica `aguardando_implantacao`
  - [ ] Teste: usuário sem o painel 13 lê 0 linhas
  - [ ] Nenhum estado mapeia "sem dado" para verde: tabela de estados × cor colada na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 078 — Agendar a rotina `saude-fontes`
- **Fase:** F3 · **Onda:** B · **Tipo:** cron
- **Depende de:** 077, 071 · **Portão do dono:** sim — aplicar a migration com a rotina em produção
- **Objetivo:** Recalcular a saúde de todas as fontes a cada 5 minutos e gravar os números do painel Sistemas.
- **Entrega:** rotina `saude-fontes` no `pg_cron`; função `ingestao.rodar_saude()`; teste `supabase/tests/078_saude_rotina.sql`.
- **Como fazer:**
  - `ingestao.rodar_saude()` chama `ingestao.atualizar_saude` para cada fonte.
  - Gravar como item aceito da fonte interna `promo360` os indicadores do painel 13 que nascem aqui (sistemas mudos, ligações paradas, idade do dado mais antigo), com os códigos `P13.Fx.Iyy` do catálogo.
  - Conferir também a saúde das próprias rotinas: `coleta-<fonte>` sem execução nos últimos 3 minutos entra como "rotina automática com falha" (2 falhas seguidas, ficha 13).
  - A rotina não envia aviso: só grava; quem avisa é o motor de alertas (F4).
- **Regras que não pode quebrar:** Q28, Q68 (o painel só lê e mostra); espinha 2.4 e 3.2.
- **Checklist de conclusão:**
  - [ ] `select jobname, schedule from cron.job where jobname = 'saude-fontes'` mostra 5 minutos
  - [ ] Teste: parar a coleta de uma fonte de teste muda o estado em até 2 rodadas (saída)
  - [ ] Códigos gravados existem em `medida.indicador`: junção com 0 órfãos
  - [ ] `cron.job_run_details` sem falha em 3 rodadas seguidas no Postgres descartável
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 079 — Criar o mapa de chaves entre os sistemas
- **Fase:** F3 · **Onda:** B · **Tipo:** banco
- **Depende de:** 070, F2 (núcleo: `nucleo.pessoa_ref`, `nucleo.empresa_emissora`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Cruzar pessoa, pedido, cliente e empresa só por chave do dono, nunca por nome.
- **Entrega:** migration com `ingestao.mapa_chave` e `ingestao.resolver_chave(tipo text, fonte text, valor text)`; teste `supabase/tests/079_chaves.sql`.
- **Como fazer:**
  - Chaves mestras: pessoa = `dp_colaborador_id` (DP); pedido = `champions_pedido_id`; cliente = `singu_empresa_id`; empresa emissora = chave do Finance em `nucleo.empresa_emissora`.
  - `ingestao.mapa_chave`: `tipo`, `fonte`, `chave_na_fonte`, `chave_mestra`, `origem` (quem informou), `valido_desde`.
  - `resolver_chave` devolve a chave mestra ou nulo. Nulo manda o item para `ingestao.rejeitado` com `chave_nao_casa`; nunca casa por nome, CNPJ digitado ou semelhança.
  - Casos conhecidos sem chave: `agente` do Hello (nome) e `responsavel_id` do Singu (usuário do Singu). Pedido para o mural (F5): enviar `dp_colaborador_id`.
  - Enquanto não chega: o número sai no nível empresa e o nível pessoa mostra "aguardando implantação".
- **Regras que não pode quebrar:** R12 do kit; MELHORIAS 7.4 (sem chave comum); espinha 2.2.
- **Checklist de conclusão:**
  - [ ] Teste: chave conhecida resolve; chave desconhecida gera rejeitado `chave_nao_casa` (saída)
  - [ ] Teste: nome igual ao de um colaborador não resolve nada (saída)
  - [ ] Tabela sem coluna de nome, CPF ou e-mail: `\d ingestao.mapa_chave` na PR
  - [ ] RLS ligada, leitura master e dev com `aal2` (saída do teste)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 080 — Construir o simulador local de fonte
- **Fase:** F3 · **Onda:** B · **Tipo:** teste
- **Depende de:** 063, 064 · **Portão do dono:** não
- **Objetivo:** Testar coleta e recebimento de aviso sem depender de sistema dono, só no ambiente descartável.
- **Entrega:** `ferramentas/simulador-fonte/servidor.mjs`; `ferramentas/simulador-fonte/LEIAME.md`; comando `npm run simulador`.
- **Como fazer:**
  - Servidor Node sem dependência nova: responde a porta `indicadores-360` com cargas dos casos da etapa 081 e envia avisos assinados à `receber-aviso` local.
  - Modos: resposta boa, 500, lenta além do limite, silêncio, carga fora de ordem, repetida, versão desconhecida.
  - Trava de produção: o simulador recusa subir se a URL do Supabase não for `localhost` ou `127.0.0.1`; a migration de teste que cadastra a fonte `simulador` vive só em `supabase/tests/`.
  - Os valores do simulador são marcados `origem = 'simulador'` e nunca entram em `supabase/migrations/`.
- **Regras que não pode quebrar:** espinha 2.4 (sem mock nem dado inventado em produção) e 2.6 (teste só em Postgres descartável).
- **Checklist de conclusão:**
  - [ ] `npm run simulador` com URL de produção encerra com erro claro (saída colada)
  - [ ] Os sete modos respondem como descrito (saída de uma chamada por modo)
  - [ ] `git grep -n "simulador" supabase/migrations` sem resultado
  - [ ] `npm run lint` e `npm run typecheck` verdes (saída)
  - [ ] LEIAME explica como subir e parar em 5 linhas (link da PR)

### Etapa 081 — Montar o conjunto de casos de contrato
- **Fase:** F3 · **Onda:** B · **Tipo:** teste
- **Depende de:** 064, 080 · **Portão do dono:** não
- **Objetivo:** Ter uma bateria fixa de cargas boas e ruins que prova o contrato de ponta a ponta.
- **Entrega:** `supabase/tests/contrato/casos/*.json` (um arquivo por caso, com `esperado`); roteiro `supabase/tests/081_contrato.sql`; teste Vitest `src/dados/contrato.test.ts`.
- **Como fazer:**
  - Casos mínimos: válido completo; válido vazio com sinal de vida; sem `gerado_em`; `codigo` desconhecido; unidade divergente; campo proibido; instante sem fuso; relógio no futuro; versão desconhecida; fora de ordem; repetido; chave de pessoa que não casa; `referencia_abrir` sem `https`.
  - Cada caso declara o resultado esperado: aceitos, rejeitados e motivo.
  - O roteiro SQL roda todos os casos por `ingestao.processar_carga`; o teste Vitest valida os mesmos arquivos contra o esquema JSON.
  - Caso novo entra junto com toda mudança de contrato.
- **Regras que não pode quebrar:** espinha 2.4; os casos usam códigos reais do catálogo e valores sem sentido de negócio (marcados como teste).
- **Checklist de conclusão:**
  - [ ] 13 casos ou mais, todos com `esperado` (listagem da pasta)
  - [ ] Roteiro SQL: todos os casos batem com o esperado (saída com o total)
  - [ ] `npm run test` verde, com o número de casos igual ao do roteiro SQL
  - [ ] Esquema JSON e função SQL discordam em 0 casos (saída da comparação)

### Etapa 082 — Contar chamadas de edge function e uso do `pg_net` contra o teto
- **Fase:** F3 · **Onda:** B · **Tipo:** operação
- **Depende de:** 071, 075 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Saber todo dia quanto do teto do plano gratuito já foi usado, antes de estourar.
- **Entrega:** migration com `ingestao.uso_diario` e `ingestao.registrar_uso()`; teste `supabase/tests/082_uso.sql`.
- **Como fazer:**
  - `ingestao.uso_diario`: `dia`, `chamadas_edge` por função (`receber-aviso`, `enviar-aviso`, `resumo-diario`, `saude`), `requisicoes_pg_net`, `projecao_mes`.
  - Contar `receber-aviso` por `ingestao.evento_recebido` mais rejeitados; as demais pelas linhas que cada uma grava; `pg_net` por `ingestao.execucao_coleta`.
  - Projeção do mês = uso acumulado ÷ dias corridos × dias do mês; gravar como indicador do painel 13 (fonte `promo360`).
  - Limite de alerta inicial em `config.limite_alerta`: 80% do teto (mesmo número da regra "Banco perto do limite do plano" da ficha 13; proposta inicial, ajustável).
  - Chamar `ingestao.registrar_uso()` dentro da rotina `monitor-tamanho`.
- **Regras que não pode quebrar:** Q69; espinha 2.11 (cerca de 500 mil chamadas de edge por mês).
- **Checklist de conclusão:**
  - [ ] Teste: 100 eventos de teste geram `chamadas_edge` = 100 para `receber-aviso` (saída)
  - [ ] Projeção calculada confere com a conta manual colada na PR
  - [ ] Limite lido de `config.limite_alerta`, sem número fixo na função (trecho na PR)
  - [ ] RLS ligada, leitura para quem vê o painel 13
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 083 — Agendar a rotina `limpeza-ingestao`
- **Fase:** F3 · **Onda:** B · **Tipo:** cron
- **Depende de:** 067, 074, 082 · **Portão do dono:** sim — aprova os prazos de retenção e a aplicação em produção
- **Objetivo:** Manter as tabelas de entrada pequenas, dentro dos 500 MB, sem apagar o que ainda serve.
- **Entrega:** rotina `limpeza-ingestao` (diária); função `ingestao.limpar()`; parâmetros em `config.parametro`; teste `supabase/tests/083_limpeza.sql`.
- **Como fazer:**
  - Prazos em `config.parametro` (propostas iniciais, ajustáveis): `ingestao.item_aceito` já aplicado, 2 dias; `ingestao.execucao_coleta`, 30 dias (compactada por dia e fonte antes de sair); `ingestao.rejeitado`, 90 dias; corpo de `ingestao.evento_recebido`, 30 dias (o `evento_id` fica, para a idempotência).
  - Limpar também as respostas antigas do `pg_net`.
  - Nunca remover item não aplicado nem linha que sustenta ocorrência de alerta aberta.
  - Gravar o resultado (linhas removidas por tabela) em `ingestao.uso_diario`.
- **Regras que não pode quebrar:** Q69; espinha 2.11; o Promo 360 só limpa as próprias tabelas de passagem, nunca dado de outro sistema.
- **Checklist de conclusão:**
  - [ ] Teste: linhas além do prazo saem; linha não aplicada fica (saída)
  - [ ] Teste: `evento_id` antigo continua barrando repetição depois da limpeza
  - [ ] Prazos lidos de `config.parametro` (consulta e resultado)
  - [ ] Estimativa de tamanho por tabela para 12 meses colada na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 084 — Medir "até 1 minuto" de ponta a ponta: idade do dado por fonte
- **Fase:** F3 · **Onda:** B · **Tipo:** validação
- **Depende de:** 073, 077, 078, 081 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Medir a Q3: tempo entre o fato no sistema dono e o número disponível para a tela.
- **Entrega:** view `api.saude_fontes`; hook `useSaudeFontes()` em `src/dados/useSaudeFontes.ts`; relatório `docs/validacao/idade-do-dado.md`.
- **Como fazer:**
  - Idade do dado = agora − `gerado_em` do último item aplicado, por fonte; guardar mediana e pior caso do dia.
  - `api.saude_fontes` (`security_invoker = true`): fonte, estado, sinal de vida, último movimento, idade, desvio de relógio, última coleta.
  - `useSaudeFontes()` consulta a cada 60 s e alimenta o `SeloOrigem`; estados: carregando, erro, sem permissão, "sem dado" e "aguardando implantação".
  - Medir com o simulador por 30 minutos. Um minuto é meta: o painel mostra a hora de cada dado.
- **Regras que não pode quebrar:** Q3; MELHORIAS 7.3; espinha 2.4, 2.10 e 3.1 (só `api` exposto).
- **Checklist de conclusão:**
  - [ ] Relatório com mediana e pior caso da idade do dado no simulador; mediana abaixo de 60 s
  - [ ] `api.saude_fontes` devolve 0 linhas para usuário sem o painel 13 (saída do teste)
  - [ ] Teste Vitest do hook cobre os cinco estados (saída do `npm run test`)
  - [ ] Imagens do `SeloOrigem` nos temas claro e escuro
  - [ ] Migration aplicada em produção só após o portão do dono

## Fase F4 — Motor de medidas, alertas e avisos (etapas 085 a 108)

Entrega o miolo do Promo 360: o catálogo de indicadores e de regras de alerta gerado das fichas, o cálculo dos números (mediana, pior caso, horas úteis, comparação e meta), o semáforo, o avaliador de alertas com segundo sinal, supressão e fase de silêncio, a lista "Precisa da sua atenção", a fila de avisos entregue pelo Zapp, o resumo das 8h, a lista de presença e o vigia.
Critério de saída: no Postgres descartável, os casos de regra passam (inclusive "sem dado não dispara e não fica verde"), as views `api.*` respondem com RLS e `aal2`, e nenhum aviso sai de alerta em fase de silêncio, salvo os de segurança física.

### Etapa 085 — Carregar o catálogo `medida.indicador` a partir das fichas
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** F0 (gerador do catálogo), F2 (fundação) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ter no banco um registro por indicador das 13 fichas, com código estável.
- **Entrega:** migration com `medida.indicador`; arquivo gerado `supabase/carga/medida_indicador.sql`; teste `supabase/tests/085_catalogo.sql`.
- **Como fazer:**
  - Colunas: `codigo` (`Pnn.Fx.Iyy`), `painel`, `familia`, `nome`, `unidade`, `sentido` (maior é melhor, menor é melhor, neutro), `fonte`, `na_entrada`, `tipo_agregacao` (soma, contagem, mediana, pior caso, último valor), `ativo`.
  - A semente é gerada pelo gerador de F0 a partir de `docs/paineis/fichas/NN.json` (campos `entrada` e `familias`); ninguém edita à mão.
  - Código já publicado nunca muda nem é reaproveitado: indicador retirado vira `ativo = false`.
  - Carga idempotente por `codigo`; GRANT + RLS + policy: leitura para usuário autenticado com `aal2`, limitada aos painéis que `acesso.pode_ver_painel` libera.
- **Regras que não pode quebrar:** AGENTS (as fichas são a especificação); espinha 2.4 e 2.10 (nenhum indicador de percentual composto).
- **Checklist de conclusão:**
  - [ ] Contagem por painel no banco = contagem do gerador (as fichas somam 642 linhas em `familias` e 77 em `entrada`): tabela comparativa na PR
  - [ ] Rodar a semente duas vezes não cria duplicata (saída)
  - [ ] Teste: usuário sem o painel 3 não lê nenhum `P03.*` (saída)
  - [ ] `select count(*) from medida.indicador where codigo !~ '^P[0-9]{2}\.F[0-9]+\.I[0-9]{2}$'` = 0
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 086 — Criar `medida.recorte`: empresa, três níveis e recortes de negócio
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 085, 079, F2 (núcleo) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Dar a todo número a mesma forma de recorte: empresa emissora, nível e dimensão de negócio.
- **Entrega:** migration com `medida.recorte` e `medida.obter_recorte(...)`; teste `supabase/tests/086_recorte.sql`.
- **Como fazer:**
  - Colunas: `empresa` (chave de `nucleo.empresa_emissora` ou "todas"), `unidade`, `setor`, `pessoa` (`nucleo.pessoa_ref`), `cliente`, `ramo`, `produto`, `nivel` (`empresa`, `departamento`, `pessoa`), com unicidade sobre o conjunto.
  - "Todas" é consolidado calculado, não soma cega: indicador não somável (mediana, percentual) é recalculado no consolidado.
  - `medida.obter_recorte` cria ou devolve o recorte; recusa pessoa, setor ou empresa que não exista no núcleo.
  - Policy: nível `pessoa` só para quem tem `acesso.permissao_dado_sensivel`; recorte de margem só para Rentabilidade (Q53).
- **Regras que não pode quebrar:** Q7/Q31, Q54, Q53; espinha 2.2 (pessoa só pela chave única).
- **Checklist de conclusão:**
  - [ ] Teste: mesmo recorte pedido duas vezes devolve o mesmo identificador
  - [ ] Teste: pessoa inexistente em `nucleo.pessoa_ref` é recusada (saída)
  - [ ] Teste: leitor sem dado sensível não lê recorte de nível `pessoa`
  - [ ] Seletor "todas" e cada empresa geram recortes distintos (consulta e resultado)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 087 — Criar `medida.valor_atual` e `medida.gravar_lote`
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 085, 086, 072 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Guardar o valor vigente de cada indicador por recorte e período, sempre com origem e hora.
- **Entrega:** migration com `medida.valor_atual` e `medida.gravar_lote(itens jsonb)`; teste `supabase/tests/087_valor.sql`.
- **Como fazer:**
  - Colunas: `indicador`, `recorte`, `periodo_tipo`, `periodo_inicio`, `periodo_fim`, `valor`, `n_amostra`, `fonte`, `gerado_em`, `atualizado_em`, `estado` (`com_dado`, `sem_dado`, `aguardando_implantacao`, `historico_em_formacao`), `referencia_abrir`.
  - `fonte`, `gerado_em` e `estado` são obrigatórios: não existe valor sem origem e hora.
  - `medida.gravar_lote` consome `ingestao.item_aceito` pendente, resolve o recorte, grava ou atualiza e marca `aplicado_em`; valor nulo grava `sem_dado`, nunca zero.
  - Indicador de fonte inativa nasce `aguardando_implantacao`, criado na carga do catálogo.
  - GRANT + RLS + policy por painel e por dado sensível, com `aal2`.
- **Regras que não pode quebrar:** MELHORIAS seção 2 (origem e hora do dado); espinha 2.3 e 2.4.
- **Checklist de conclusão:**
  - [ ] Teste: lote de 3 itens grava 3 valores com fonte e hora (saída)
  - [ ] Teste: item com valor nulo fica `sem_dado`; `select count(*) where valor = 0 and estado = 'sem_dado'` = 0
  - [ ] Inserção sem `fonte` ou sem `gerado_em` falha (saída)
  - [ ] Teste: usuário sem o painel não lê o valor
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 088 — Criar `medida.serie_diaria`
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 087, 073 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Guardar um ponto por dia de cada indicador, para tendência e comparação, sem carga do passado.
- **Entrega:** migration com `medida.serie_diaria` e `medida.fechar_dia(dia date)`; teste `supabase/tests/088_serie.sql`.
- **Como fazer:**
  - Colunas: `indicador`, `recorte`, `dia` (dia de São Paulo), `valor`, `n_amostra`, `fonte`, `fechado_em`, `reaberto_em`.
  - `medida.fechar_dia` copia o valor do dia de `medida.valor_atual`; dia sem dado não ganha linha (buraco é buraco, não zero).
  - Item com `chegou_atrasado` reabre só o dia dele e grava `reaberto_em`.
  - O primeiro dia de cada série é `ingestao.fonte.ligada_em`; nada antes disso é criado.
  - Série guardada no menor grão útil: nível pessoa só para indicadores que a ficha pede por pessoa (limite dos 500 MB).
- **Regras que não pode quebrar:** Q55 (sem carga do passado); espinha 2.3, 2.4 e 2.11.
- **Checklist de conclusão:**
  - [ ] Teste: 3 dias de dado e 1 dia sem dado geram 3 linhas (saída)
  - [ ] Teste: item atrasado altera só o dia dele e marca `reaberto_em`
  - [ ] Nenhuma linha com `dia` anterior a `ligada_em` da fonte (consulta com 0 linhas)
  - [ ] Estimativa de linhas por mês e de tamanho em 12 meses na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 089 — Criar as funções de mediana e pior caso
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** 087 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Todo tempo sai em mediana e pior caso; ticket e margem, com a mediana ao lado.
- **Entrega:** funções `medida.mediana(numeric[])`, `medida.pior_caso(numeric[], sentido text)`, `medida.pior_quarto(numeric[])`; coluna `amostra_minima` em `medida.indicador`; teste `supabase/tests/089_mediana.sql`.
- **Como fazer:**
  - Usar os agregados de percentil do próprio Postgres; sem extensão nova.
  - `pior_caso` respeita o `sentido` do indicador (o pior tempo é o maior; a pior margem é a menor).
  - Abaixo de `amostra_minima` o valor sai `historico_em_formacao`, com o `n_amostra` à vista.
  - Mediana entregue pronta pelo dono não é recalculada: guarda-se o valor e o `n_amostra`.
  - Proibir no catálogo `tipo_agregacao = 'media'` para indicador de unidade tempo (restrição no banco).
- **Regras que não pode quebrar:** espinha 2.10; MELHORIAS seção 2 (mediana e pior caso) e 3.2 (relógio do orçamento em mediana e pior quarto).
- **Checklist de conclusão:**
  - [ ] Teste: conjunto com um caso extremo devolve mediana estável e pior caso igual ao extremo (saída)
  - [ ] Teste: amostra abaixo do mínimo devolve `historico_em_formacao`
  - [ ] Tentativa de cadastrar indicador de tempo com média falha (saída)
  - [ ] `amostra_minima` é parâmetro, sem número fixo na função (trecho na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 090 — Criar as funções de horas e dias úteis
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** F2 (núcleo: `nucleo.feriado_ref`, `nucleo.escala_ref`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Usar a régua única do ecossistema em todo prazo.
- **Entrega:** funções `nucleo.eh_dia_util(date, unidade)`, `nucleo.horas_uteis_entre(inicio, fim, setor)`, `nucleo.somar_dias_uteis(date, n, unidade)`; teste `supabase/tests/090_horas_uteis.sql`.
- **Como fazer:**
  - Régua padrão: 08h–18h, segunda a sexta, fuso `America/Sao_Paulo`, feriados de `nucleo.feriado_ref` (nacional, estadual e municipal por unidade).
  - Setor com escala em `nucleo.escala_ref` usa a escala; setor sem escala usa 08h–18h e o resultado sai marcado "escala não cadastrada".
  - Espelho de feriados vazio: devolve a marca `calendario_incompleto` e o indicador fica `sem_dado`; nunca conta horas corridas em silêncio.
  - Reproduzir os casos de `docs/dias-uteis.md` do kit.
  - Pedido para o mural (F5): DP faz a carga inicial de feriados e cadastra as escalas.
- **Regras que não pode quebrar:** R1, R2 e R3 do kit; Q60; DD-89; o painel não cadastra feriado nem horário.
- **Checklist de conclusão:**
  - [ ] Teste: os casos do kit dão o mesmo resultado (tabela de casos e saída)
  - [ ] Teste: feriado municipal vale só para a unidade dele
  - [ ] Teste: calendário vazio devolve a marca e não um número
  - [ ] Teste: setor sem escala devolve o resultado com "escala não cadastrada"
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 091 — Comparar com o período anterior e com a meta; marcar "histórico em formação"
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** 088, 090, F2 (config: `config.meta`, `config.parametro`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Dar a cada número a comparação e a meta, e dizer quando ainda não há histórico.
- **Entrega:** funções `medida.comparar_periodo(indicador, recorte, periodo)` e `medida.contra_meta(indicador, recorte, periodo)`; teste `supabase/tests/091_comparacao.sql`.
- **Como fazer:**
  - Período padrão lido de `config.parametro`: "este mês" contra o mês anterior e a meta (Q29).
  - Comparação só existe se o período anterior estiver inteiro depois de `ligada_em`; senão devolve `historico_em_formacao` com a data em que a comparação passa a existir.
  - Meta em branco (`[SUA META]`) devolve "sem meta", nunca percentual; metas comerciais vêm do Champions pela ingestão.
  - Mês em curso compara com o mesmo número de dias úteis do mês anterior (`nucleo.eh_dia_util`).
  - A variação respeita o `sentido`: devolve melhor, pior ou igual.
- **Regras que não pode quebrar:** Q29/Q30, Q55; MELHORIAS seção 2 (metas em branco por 3 meses); espinha 2.3.
- **Checklist de conclusão:**
  - [ ] Teste: fonte ligada há 10 dias devolve `historico_em_formacao` para "mês anterior" (saída)
  - [ ] Teste: meta em branco devolve "sem meta" e nenhum percentual
  - [ ] Teste: indicador "menor é melhor" que caiu devolve "melhor"
  - [ ] Período padrão lido de `config.parametro` (consulta e resultado)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 092 — Implementar `medida.recalcular` e a rotina `recalculo-medidas`
- **Fase:** F4 · **Onda:** B · **Tipo:** cron
- **Depende de:** 087, 088, 089, 091 · **Portão do dono:** sim — aplicar a migration com a rotina em produção
- **Objetivo:** Aplicar a cada minuto o que chegou e manter prontos os números derivados.
- **Entrega:** função `medida.recalcular(desde timestamptz default null)`; rotina `recalculo-medidas` (1 minuto); teste `supabase/tests/092_recalculo.sql`.
- **Como fazer:**
  - Ordem dentro da rotina: `medida.gravar_lote` dos itens pendentes; consolidado "todas as empresas"; subida de nível (pessoa → departamento → empresa) só para indicador somável; `medida.fechar_dia` na virada do dia de São Paulo.
  - Recalcular só o que mudou desde a última rodada (marca d'água em `config.parametro`).
  - Trava para não rodar duas vezes ao mesmo tempo; rodada que passa de 50 s registra aviso para o painel 13.
  - Valor que deixou de receber dado não é apagado: envelhece, e a idade aparece na tela (etapa 084).
- **Regras que não pode quebrar:** Q3; espinha 2.10 (não somar mediana nem percentual) e 3.2.
- **Checklist de conclusão:**
  - [ ] `select jobname, schedule from cron.job where jobname = 'recalculo-medidas'` mostra 1 minuto
  - [ ] Teste: item aceito aparece em `medida.valor_atual` em uma rodada (saída com os horários)
  - [ ] Teste: duas chamadas simultâneas não duplicam aplicação (saída)
  - [ ] Teste: consolidado de indicador em mediana é recalculado, não somado
  - [ ] Duração da rodada com 5 mil itens registrada na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 093 — Criar `medida.estado_semaforo` e a rotina `semaforo-envelhecer`
- **Fase:** F4 · **Onda:** B · **Tipo:** cron
- **Depende de:** 087, 090, F2 (config: `config.limite_alerta`) · **Portão do dono:** sim — aplicar a migration com a rotina em produção
- **Objetivo:** Dar cor calculada a cada área, com cinza para "sem dado" e envelhecimento do amarelo.
- **Entrega:** migration com `medida.estado_semaforo` e `medida.calcular_semaforo()`; rotina `semaforo-envelhecer` (diária); teste `supabase/tests/093_semaforo.sql`.
- **Como fazer:**
  - Colunas: `painel`, `empresa`, `cor` (`verde`, `amarelo`, `vermelho`, `cinza`), `numero_chave` (código do indicador), `motivo`, `desde`, `atualizado_em`, `fonte`.
  - Regra de cor por painel lida de `config.limite_alerta`; o número-chave de cada área é o da ficha 01.
  - Sem dado, fonte inativa ou calendário incompleto → `cinza`. Nenhum caminho leva de "sem dado" a `verde`.
  - `semaforo-envelhecer`: amarelo há mais de 5 dias úteis (`nucleo.somar_dias_uteis`) vira vermelho, com o motivo "amarelo há mais de 5 dias úteis".
  - GRANT + RLS + policy por painel, com `aal2`.
- **Regras que não pode quebrar:** MELHORIAS seção 2 (cor cinza no semáforo); espinha 2.3 e 2.4.
- **Checklist de conclusão:**
  - [ ] Teste: área sem dado fica `cinza` em todos os casos de entrada (saída)
  - [ ] Teste: amarelo com 6 dias úteis vira vermelho; com 5, não
  - [ ] Teste: feriado no meio não conta como dia útil no envelhecimento
  - [ ] Toda linha tem `fonte` e `atualizado_em` (consulta com 0 nulos)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 094 — Carregar `alerta.regra` a partir das fichas, com tipo de regra
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 085, F0 (gerador do catálogo) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ter no banco as 274 regras de alerta das fichas, com tipo, limite ajustável e forma de aviso.
- **Entrega:** migration com `alerta.regra`; arquivo gerado `supabase/carga/alerta_regra.sql`; teste `supabase/tests/094_regras.sql`.
- **Como fazer:**
  - Colunas: `codigo` (`A-Pnn-Gg-nn`), `painel`, `grupo`, `nome`, `texto_regra`, `tipo` (`limite_simples`, `segundo_sinal`, `horario`, `zona`, `repeticao`), `indicador`, `segundo_sinal_texto`, `quando_avisar`, `condicao_na_hora`, `nivel` (`setor`, `posto`, `pessoa`), `chave_juridica`, `seguranca_fisica`, `ativa`.
  - Origem: `alertas` das fichas 01 a 10 e 13 (165) e `grupos_de_alerta` das fichas 11 e 12 (109).
  - `quando_avisar` normalizado em `na_hora`, `resumo_8h`, `so_painel`, `lista_presenca`; a condição que muda o canal vai para `condicao_na_hora`.
  - O limite fica em `config.limite_alerta`, com o valor da ficha e a marca "proposta inicial" quando ela assim diz.
  - Regra de nível `pessoa` nasce atrás da chave de `config.chave`, desligada.
- **Regras que não pode quebrar:** Q27, Q29/Q30; espinha 2.12; MELHORIAS seção 6 (limites são propostas).
- **Checklist de conclusão:**
  - [ ] `select count(*) from alerta.regra` = 274 (165 + 109): saída
  - [ ] Nenhuma regra sem `tipo` ou `quando_avisar` (0 linhas)
  - [ ] Toda regra com número tem linha em `config.limite_alerta` (junção com 0 órfãos)
  - [ ] As 7 regras do grupo "Individual" da ficha 12 têm `chave_juridica` preenchida
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 095 — Criar `alerta.ocorrencia`, o avaliador e a rotina `avaliar-alertas`
- **Fase:** F4 · **Onda:** B · **Tipo:** cron
- **Depende de:** 094, 092, 090 · **Portão do dono:** sim — aplicar a migration com a rotina em produção
- **Objetivo:** Avaliar as regras a cada minuto e abrir, atualizar ou encerrar ocorrências.
- **Entrega:** migration com `alerta.ocorrencia` e `alerta.avaliar()`; rotina `avaliar-alertas` (1 minuto); teste `supabase/tests/095_avaliador.sql`.
- **Como fazer:**
  - Colunas: `regra`, `recorte`, `aberta_em`, `atualizada_em`, `encerrada_em`, `valor_observado`, `limite_usado`, `gravidade`, `estado` (`silencio`, `ativo`, `lido`, `desfecho`), `causa` (chave de agrupamento), `referencia_abrir`, `fonte`.
  - `limite_simples`: valor contra `config.limite_alerta`. `horario`: só vale dentro ou fora da escala do setor. `zona`: recorte por zona vindo da fonte. `repeticao`: N vezes em M dias (ex.: 3 dias de 10).
  - Confirmação por tempo quando a ficha pede (ex.: 30 minutos no alerta de prazo da ficha 01).
  - Mesma regra e recorte atualiza a ocorrência aberta; não abre outra.
  - Indicador `sem_dado` ou fonte `muda` não dispara nem encerra.
- **Regras que não pode quebrar:** espinha 2.1 e 2.4; complemento 27b seção 2.1.
- **Checklist de conclusão:**
  - [ ] `select jobname, schedule from cron.job where jobname = 'avaliar-alertas'` mostra 1 minuto
  - [ ] Teste: um caso por tipo de regra abre a ocorrência esperada (saída)
  - [ ] Teste: indicador `sem_dado` abre 0 ocorrências
  - [ ] Teste: mesma condição por 10 rodadas mantém 1 ocorrência aberta
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 096 — Avaliar o segundo sinal de outro sistema e definir a gravidade
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** 095, 079 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Só tratar como crítico o alerta confirmado por outro sistema.
- **Entrega:** função `alerta.buscar_segundo_sinal(ocorrencia_id)`; colunas `segundo_sinal_em`, `segundo_sinal_fonte`, `segundo_sinal_codigo` em `alerta.ocorrencia`; tabela `alerta.regra_segundo_sinal`; teste `supabase/tests/096_segundo_sinal.sql`.
- **Como fazer:**
  - `alerta.regra_segundo_sinal` liga cada regra `segundo_sinal` aos indicadores de outra fonte que a confirmam (ex.: ordem em andamento no Fast + zona da máquina vazia no Visão), em janela de 24 horas (complemento 27a, seção 5).
  - O sinal vem de fonte diferente da que abriu a ocorrência.
  - Achou: sobe um nível. Não achou: fica no painel ou no resumo das 8h.
  - Gravidade em três níveis: `critico` (WhatsApp na hora), `resumo`, `painel`.
  - Fonte do segundo sinal inativa: não chega a crítico; a tela mostra "segundo sinal aguardando implantação".
- **Regras que não pode quebrar:** MELHORIAS 8.1; Q27; complemento 27b ("crítico exige duas confirmações").
- **Checklist de conclusão:**
  - [ ] Teste: ocorrência com segundo sinal de outra fonte sobe para `critico` (saída)
  - [ ] Teste: dois sinais da mesma fonte não sobem
  - [ ] Teste: sinal fora da janela de 24 horas não conta
  - [ ] As 109 regras das fichas 11 e 12 têm segundo sinal mapeado ou "não precisa" (consulta)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 097 — Aplicar a supressão por contexto
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** 095, 090, F2 (config: `config.regra_posto`, `config.excecao_pessoa`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Não abrir alerta de ausência quando o contexto explica.
- **Entrega:** função `alerta.contexto_suprime(regra, recorte, instante)`; coluna `suprimida_por` em `alerta.ocorrencia`; teste `supabase/tests/097_supressao.sql`.
- **Como fazer:**
  - Saída de até 5 minutos é ignorada (Q43); a tolerância por cargo e setor vem de `config.regra_posto`.
  - Suprimir por: fora da escala, férias, afastamento, folga, feriado, banco de horas, almoço, pausas previstas, reunião ou treinamento agendado, rota externa, hora extra autorizada, outra zona válida para a função.
  - Do DP lê-se só a situação ("afastado"), nunca o motivo.
  - Nada nos 15 primeiros e 15 últimos minutos da escala (proposta inicial).
  - Suprimida grava `suprimida_por`, para medir a regra; não lista nem avisa.
  - Pedido para o mural (F5): DP entrega escala, afastamentos (sem motivo) e pausas; até lá, "aguardando implantação".
- **Regras que não pode quebrar:** Q43, Q59, Q60; complemento 27b seção 2.1; sem advertência automática.
- **Checklist de conclusão:**
  - [ ] Teste: saída de 4 minutos não cria ocorrência; de 6 segue para avaliação
  - [ ] Teste: férias, almoço e reunião agendada não geram ocorrência
  - [ ] Teste: tolerância lida de `config.regra_posto`, com exceção por pessoa aplicada
  - [ ] Nenhuma coluna guarda motivo de afastamento (`\d alerta.ocorrencia` na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 098 — Criar `alerta.fase_silencio`
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 094, 095 · **Portão do dono:** sim — aplicar a migration em produção; a saída de cada regra do silêncio é decisão dele
- **Objetivo:** Nas primeiras 2 a 4 semanas, o alerta aparece só no painel.
- **Entrega:** migration com `alerta.fase_silencio` e `alerta.em_silencio(regra)`; teste `supabase/tests/098_silencio.sql`.
- **Como fazer:**
  - Colunas: `regra`, `inicio` (dia em que a fonte da regra foi ligada), `fim_minimo` (2 semanas), `fim_maximo` (4 semanas), `estado` (`silencio`, `liberada`, `mantida_no_painel`), `decidido_por`, `decidido_em`.
  - Toda regra nasce em `silencio`; a ocorrência dela não entra na fila de avisos.
  - Exceção: regra com `seguranca_fisica = true` nasce `liberada`. Hoje são duas na ficha 12: "Máquina de gravação em uso sem operador" e "Acionamento de pânico".
  - Passado `fim_maximo` sem decisão, segue em silêncio e vira item de "Precisa da sua atenção"; nunca se libera sozinha.
  - A liberação vem da administração (F9) e fica em `config.historico_alteracao`.
- **Regras que não pode quebrar:** Q67 (opção B); Q50; espinha 2.12.
- **Checklist de conclusão:**
  - [ ] Teste: ocorrência de regra em silêncio não cria linha em `alerta.entrega` (saída)
  - [ ] `select count(*) from alerta.regra where seguranca_fisica` = 2, com os dois nomes (saída)
  - [ ] Teste: regra vencida sem decisão segue em silêncio e gera item de atenção
  - [ ] Teste: liberação por usuário que não é master falha
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 099 — Criar `alerta.atencao` ("Precisa da sua atenção")
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 095, 096, 098 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Montar a lista curta do que é real, urgente e pede ação do dono.
- **Entrega:** migration com `alerta.atencao` e `alerta.montar_atencao()`; teste `supabase/tests/099_atencao.sql`.
- **Como fazer:**
  - Colunas: `causa`, `titulo`, `painel`, `ocorrencias` (lista), `desde`, `gravidade`, `referencia_abrir`, `posicao`, `visto_em`, `resolvido_em`.
  - Entra só ocorrência `ativo` com dado real; ocorrência em silêncio, suprimida ou `sem_dado` não entra.
  - Um item por causa: ocorrências com a mesma `causa` viram um item com a contagem.
  - No máximo 7 itens visíveis; o excedente fica contado ("mais N"). Ordem por gravidade e idade (proposta inicial).
  - "Visto" grava `visto_em` e não tira o item: só sai quando a condição cessa no sistema dono.
  - Herdados da seção 7.5: entregas paradas, contas da semana e "entregue sem faturamento".
  - `alerta.montar_atencao()` roda ao fim de `avaliar-alertas`.
- **Regras que não pode quebrar:** Q1, Q57; MELHORIAS seção 2 e 3.1.
- **Checklist de conclusão:**
  - [ ] Teste: 12 ocorrências de 9 causas geram 7 itens visíveis e "mais 2" (saída)
  - [ ] Teste: marcar como visto mantém o item na lista
  - [ ] Teste: 5 ocorrências da mesma causa geram 1 item
  - [ ] Teste: ocorrência em silêncio não entra
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 100 — Resolver os destinatários e criar a fila `alerta.entrega`
- **Fase:** F4 · **Onda:** B · **Tipo:** banco
- **Depende de:** 096, 098, F2 (config: `config.destinatario_aviso`; núcleo: `nucleo.cobertura_ref`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Definir quem recebe cada aviso e enfileirar a entrega.
- **Entrega:** migration com `alerta.entrega`, `alerta.destinatarios(ocorrencia_id)` e `alerta.enfileirar(ocorrencia_id)`; teste `supabase/tests/100_fila.sql`.
- **Como fazer:**
  - `alerta.entrega`: `ocorrencia`, `destinatario` (`nucleo.pessoa_ref`), `canal` (`whatsapp`, `email`), `estado` (`pendente`, `enviando`, `entregue`, `falhou`, `sem_destinatario`, `aguardando_porta`), `tentativas`, `proxima_tentativa_em`, `entregue_em`, `erro`.
  - Destinatários de `config.destinatario_aviso`; coordenadores vêm do DP, pelo núcleo.
  - Posto crítico descoberto: dono, coordenador do setor e coordenador de RH (Q63). Risco de furto: só o dono. Regra de nível `pessoa`: só o master. Ligação parada há mais de 30 minutos: TI (Q68).
  - Furto cruzado não vai ao gestor da zona (complemento 27a, seção 5). Nunca para grupo.
  - Sem destinatário: grava `sem_destinatario`, lido pelo vigia (etapa 104).
  - Só enfileira `critico` fora de silêncio; o restante vai ao resumo das 8h.
- **Regras que não pode quebrar:** Q9, Q15, Q63, Q67, Q68; coordenador não ganha acesso ao painel.
- **Checklist de conclusão:**
  - [ ] Teste: posto crítico descoberto gera 3 destinatários; furto gera 1 (saída)
  - [ ] Teste: alerta sem destinatário grava `sem_destinatario`, não some
  - [ ] Teste: ocorrência não crítica não entra na fila
  - [ ] Nenhum telefone ou e-mail guardado na tabela (`\d alerta.entrega` na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 101 — Construir a edge `enviar-aviso` e a rotina `enviar-avisos`
- **Fase:** F4 · **Onda:** B · **Tipo:** edge
- **Depende de:** 100, 082 · **Portão do dono:** sim — publicar a edge, gravar o segredo e aplicar a rotina
- **Objetivo:** O Promo 360 gera o aviso; o Zapp entrega por WhatsApp e e-mail.
- **Entrega:** `supabase/functions/enviar-aviso/index.ts` com teste; `alerta.despachar_fila()`; rotina `enviar-avisos` (1 minuto); `alerta.modelo_aviso`.
- **Como fazer:**
  - A rotina só chama a edge havendo entrega `pendente` vencida, em lote.
  - A edge manda à porta do Zapp a chave do DP do destinatário, o canal e o modelo; o Zapp resolve número e e-mail.
  - Texto curto: alerta, setor, hora e `referencia_abrir`. Regra por pessoa vai sem nome.
  - Novas tentativas em 1, 2, 4, 8, 16 e 32 minutos; depois `falhou`.
  - Pedido para o mural (F5): Zapp abre a porta de envio de alertas, assinada, com confirmação de entrega. Até lá, a entrega fica `aguardando_porta` e o painel Sistemas mostra "porta de envio aguardando implantação".
- **Regras que não pode quebrar:** Q9, Q15; MELHORIAS 7.3; espinha 2.1, 2.2, 2.7 e 2.11.
- **Checklist de conclusão:**
  - [ ] Teste com Zapp simulado: `pendente` vira `entregue` (saída)
  - [ ] Teste: falha repetida segue os 6 intervalos até `falhou`
  - [ ] Teste: fila vazia gera 0 chamadas à edge
  - [ ] Modelo de regra por pessoa sem nome (colado na PR)
  - [ ] Edge e migration em produção só após o portão do dono

### Etapa 102 — Montar o resumo das 8h: rotina `resumo-8h` e edge `resumo-diario`
- **Fase:** F4 · **Onda:** B · **Tipo:** edge
- **Depende de:** 099, 100, 101, 090 · **Portão do dono:** sim — aprova o texto do resumo e a publicação
- **Objetivo:** Enviar o resumo diário em dia útil às 08:00, por WhatsApp e e-mail.
- **Entrega:** rotina `resumo-8h`; `supabase/functions/resumo-diario/index.ts` com teste; tabela `alerta.resumo_enviado`; função `alerta.dados_do_resumo(dia)`.
- **Como fazer:**
  - Agenda: dias úteis, 08:00 de `America/Sao_Paulo`; conferir como o `pg_cron` instalado trata fuso.
  - `alerta.dados_do_resumo` reúne: os 7 números herdados (faturamento, ticket médio com a mediana, inadimplência, notas, mensagens, contatos ativos, execuções de automação); entregas paradas; "entregue sem faturamento"; contas da semana (segundas); ocorrências `resumo_8h` fora de silêncio; a lista de atenção.
  - Número sem fonte sai "sem dado"; nunca zero nem o valor da véspera.
  - A edge monta o texto e enfileira em `alerta.entrega` (envio da etapa 101).
  - `alerta.resumo_enviado` guarda dia, hora e resultado; feriado registra "não enviado: feriado".
- **Regras que não pode quebrar:** Q15; MELHORIAS 7.5; espinha 2.4 e 2.10.
- **Checklist de conclusão:**
  - [ ] `select schedule from cron.job where jobname = 'resumo-8h'`: dias úteis, 08:00 de São Paulo
  - [ ] Teste: dia sem nenhuma fonte gera resumo só com "sem dado", sem número (texto colado)
  - [ ] Teste: segunda-feira inclui "contas da semana"; terça não
  - [ ] Teste: feriado grava "não enviado: feriado"
  - [ ] Texto aprovado pelo dono (comentário na PR); publicação só após o portão

### Etapa 103 — Agendar a rotina `lista-presenca`
- **Fase:** F4 · **Onda:** B · **Tipo:** cron
- **Depende de:** 100, 101, 090, F2 (núcleo: `nucleo.escala_ref`) · **Portão do dono:** sim — aplicar a rotina em produção
- **Objetivo:** Enviar a lista de presença 30 minutos depois do início de cada escala.
- **Entrega:** rotina `lista-presenca`; função `alerta.montar_lista_presenca(escala, dia)`; tabela `alerta.lista_presenca_enviada`; teste `supabase/tests/103_lista_presenca.sql`.
- **Como fazer:**
  - Roda a cada 5 minutos e procura escalas de `nucleo.escala_ref` iniciadas há 30 minutos; envia uma vez por escala e dia.
  - Conteúdo vindo do DP pela ingestão: presentes, atrasados, ausentes e afastados (só o tipo de afastamento; motivo médico nunca).
  - Setor sem escala cadastrada usa 08h–18h e a lista sai marcada "escala não cadastrada".
  - Destinatário lido de `config.destinatario_aviso`; padrão: o dono.
  - Pedido para o mural (F5): DP abre a porta de saída de ponto, faltas e afastamentos. Até lá, nenhuma lista sai e o painel Pessoas mostra "aguardando implantação".
- **Regras que não pode quebrar:** Q37/Q38/Q39, Q60; MELHORIAS 3.10 e seção 4 (motivo do atestado).
- **Checklist de conclusão:**
  - [ ] Teste: escala das 08:00 gera lista às 08:30, uma só vez (saída com os horários)
  - [ ] Teste: duas escalas no mesmo dia geram duas listas
  - [ ] Teste: sem dado do DP nenhuma lista é enviada e o motivo fica registrado
  - [ ] Texto da lista sem motivo de afastamento (modelo colado na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 104 — Agendar a rotina `vigia-avisos`
- **Fase:** F4 · **Onda:** B · **Tipo:** cron
- **Depende de:** 100, 101, 102 · **Portão do dono:** sim — aplicar a rotina em produção
- **Objetivo:** Medir o alerta que não chegou a ninguém e o último envio do resumo.
- **Entrega:** rotina `vigia-avisos` (15 minutos); função `alerta.vigiar()`; teste `supabase/tests/104_vigia.sql`.
- **Como fazer:**
  - "Alerta que não chegou a ninguém": ocorrência crítica fora de silêncio sem nenhuma entrega `entregue` depois do prazo de `config.limite_alerta` (proposta inicial, ajustável), ou com `sem_destinatario` ou `falhou`.
  - "Último envio do resumo diário": data e hora de `alerta.resumo_enviado` com sucesso; em dia útil depois das 08:15 sem envio, vira ocorrência.
  - Gravar os dois como indicadores do painel 13 (fonte `promo360`), nos códigos `P13.Fx.Iyy` do gerador.
  - O aviso do vigia sai por canal diferente do que falhou e entra em "Precisa da sua atenção".
  - `aguardando_porta` é contado à parte.
- **Regras que não pode quebrar:** Q28; MELHORIAS 7.5 (lição do legado: alerta sem dono); espinha 2.4.
- **Checklist de conclusão:**
  - [ ] `select jobname, schedule from cron.job where jobname = 'vigia-avisos'` mostra 15 minutos
  - [ ] Teste: crítico com todas as entregas `falhou` aparece no indicador e na atenção
  - [ ] Teste: resumo não enviado até 08:15 em dia útil abre ocorrência; em feriado, não
  - [ ] Teste: `aguardando_porta` não conta como "não chegou a ninguém"
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 105 — Ler o desfecho do sistema dono e medir cada regra
- **Fase:** F4 · **Onda:** B · **Tipo:** regra
- **Depende de:** 095, 098, 074 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ler o desfecho apurado no sistema dono e medir o que pode sair do silêncio.
- **Entrega:** colunas `olhado_em`, `desfecho`, `desfecho_em`, `prova_preservada` em `alerta.ocorrencia`; view `alerta.qualidade_regra`; teste `supabase/tests/105_desfecho.sql`.
- **Como fazer:**
  - Desfecho lido da fonte: `confirmado`, `erro_de_processo`, `descartado`, `inconclusivo`. Ninguém o digita aqui.
  - `alerta.qualidade_regra`, por regra e período: disparos, taxa de alarme falso (descartados ÷ com desfecho), suprimidos, tempo até olhar e até concluir (mediana e pior caso), sem desfecho.
  - A view é a medição da Q67: o que disparou contra o que aconteceu; quem libera é o dono (etapa 098).
  - Amostra pequena: "histórico em formação".
  - Pedido para o mural (F5): Sentinela, Visão e Estoki entregam estado, responsável, desfecho e "prova preservada" de cada alerta. Até lá: "desfecho aguardando implantação".
- **Regras que não pode quebrar:** Q4, Q18, Q67; complemento 27a seção 5; espinha 2.10.
- **Checklist de conclusão:**
  - [ ] Teste: 10 ocorrências com 3 descartadas dão taxa de 30% (saída)
  - [ ] Tempos em mediana e pior caso, sem média (definição da view na PR)
  - [ ] Nenhuma função grava `desfecho` por ação de usuário (`git grep` na PR)
  - [ ] Teste: amostra pequena devolve "histórico em formação"
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 106 — Publicar as views e RPCs de `api` e o canal em tempo real do crítico
- **Fase:** F4 · **Onda:** B · **Tipo:** rls
- **Depende de:** 087, 091, 093, 095, 099, F2 (acesso) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Dar à tela a superfície única de leitura do motor.
- **Entrega:** migration com `api.indicadores(n int, recorte jsonb, periodo jsonb)`, `api.entrada(n int)`, `api.alertas(n int)`, `api.atencao()`, `api.semaforo()`; publicação em tempo real de `alerta.ocorrencia`; teste `supabase/tests/106_api.sql`.
- **Como fazer:**
  - Views com `security_invoker = true`; RPCs com `SET search_path = ''` e checagem de `acesso.pode_ver_painel(n)` e `acesso.exige_aal2()`.
  - Cada linha traz valor, unidade, `n_amostra`, comparação, meta, estado, fonte, `gerado_em` e `referencia_abrir`.
  - `api.alertas` omite a suprimida e marca a que está "em silêncio".
  - Tempo real só para ocorrência `critico`, com carga mínima (identificador e painel). Conferir na documentação do Supabase como a RLS vale no canal.
  - Registrar cada leitura de dado sensível em `acesso.registro_acesso`.
- **Regras que não pode quebrar:** Q8, Q14, Q53; espinha 3.1 e 3.5.
- **Checklist de conclusão:**
  - [ ] Teste: usuário sem `aal2` recebe 0 linhas nas cinco (saída)
  - [ ] Teste: usuário sem o painel 3 não lê `api.indicadores(3, …)`
  - [ ] `supabase/config.toml` expõe só `api` (trecho na PR)
  - [ ] Teste: ocorrência não crítica não é publicada no canal
  - [ ] Toda linha tem fonte e hora (0 nulos)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 107 — Criar os hooks de medidas, alertas, atenção e semáforo
- **Fase:** F4 · **Onda:** B · **Tipo:** tela
- **Depende de:** 106, F1 (design: `EstadoVazio`, `SeloOrigem`) · **Portão do dono:** não
- **Objetivo:** Ligar a tela à `api` pelos hooks de nome fixo.
- **Entrega:** `src/dados/useIndicadores.ts`, `useEntrada.ts`, `useAlertas.ts`, `useAtencao.ts`, `useSemaforo.ts`, `src/dados/canalCritico.ts`, com testes Vitest ao lado.
- **Como fazer:**
  - Cada hook chama uma RPC ou view de `api`, com nova consulta a cada 60 s; `useRecorte()` fornece empresa, período e nível.
  - Tipos gerados do banco; nada de valor padrão numérico: ausência vira estado, não zero.
  - Estados devolvidos por todos: carregando, erro, sem permissão, "sem dado", "aguardando implantação" e "histórico em formação"; cada item traz fonte e hora para o `SeloOrigem`.
  - `canalCritico.ts` assina o canal crítico e só invalida `useAlertas` e `useAtencao`; se cair, a consulta de 60 s segue.
  - Página interna em `src/paginas/` mostra os estados, só para o desenvolvedor.
- **Regras que não pode quebrar:** Q3, Q10; AGENTS (sem mock, sem número fixo); espinha 2.4, 2.5 e 3.5.
- **Checklist de conclusão:**
  - [ ] `npm run test`: cada hook com teste dos seis estados (saída)
  - [ ] `git grep -nE "useState\((0|[1-9])" src/dados` sem número de negócio (saída)
  - [ ] Imagens dos seis estados em tema claro e escuro
  - [ ] `npm run typecheck`, `npm run lint` e `npm run build` verdes (saída)
  - [ ] Teste: queda do canal não interrompe a atualização de 60 s

### Etapa 108 — Testar o motor inteiro em Postgres descartável
- **Fase:** F4 · **Onda:** B · **Tipo:** teste
- **Depende de:** 081, 092, 093, 095, 096, 097, 098, 099, 100, 104, 105, 106 · **Portão do dono:** não
- **Objetivo:** Provar com casos de regra que o motor cumpre as decisões.
- **Entrega:** `supabase/tests/motor/casos/*.sql`; roteiro `supabase/tests/108_motor.sql`; relatório `docs/validacao/motor-de-alertas.md`.
- **Como fazer:**
  - Aplicar migrations e sementes no Postgres descartável e alimentar pelo simulador.
  - Casos obrigatórios: sem dado não dispara e não fica verde; fonte muda não encerra ocorrência; um caso por tipo de regra; segundo sinal da mesma fonte não sobe; saída de 5 minutos não conta; silêncio não envia; segurança física envia no primeiro dia; atenção com 7 e um por causa; amarelo vira vermelho após 5 dias úteis; sem destinatário aparece no vigia; RLS e `aal2` na `api`.
  - Cada caso cita a decisão que prova.
  - Toda PR de banco passa a rodar o roteiro.
- **Regras que não pode quebrar:** espinha 2.4 e 2.6 (teste nunca em produção); Q43, Q63, Q67.
- **Checklist de conclusão:**
  - [ ] Saída do roteiro com todos os casos aprovados e o total
  - [ ] Caso "sem dado": 0 ocorrências e semáforo `cinza` (saída)
  - [ ] Caso de silêncio: 0 linhas em `alerta.entrega`, salvo as duas regras de segurança física
  - [ ] Relatório com a tabela caso × decisão × resultado (link da PR)
  - [ ] Roteiro sem o ref de produção (`git grep` sem resultado)

## Fase F5 — Integração com cada sistema dono (etapas 109 a 140)

A fase liga o Promo 360 a cada sistema dono, sem alterar nenhum deles (espinha 2.1 e 2.9). Para cada dono há dois movimentos: **pedido e contrato** (texto exato no mural, contrato `indicadores-360` daquela fonte, `ACEITO` do chat dono e a PR dele) e **ligação e prova** (linha em `ingestao.fonte`, chave no Vault, rotina `coleta-<fonte>`, mapa de códigos de indicador e de alerta, e prova de ponta a ponta: consulta no dono × valor no painel).
Enquanto o dono não entrega, o painel mostra "aguardando implantação"; depois de ligado e até formar série, "histórico em formação" (Q51, Q55). Dado de demonstração nunca entra: cada dono informa a data a partir da qual o dado é real.
Ordem real: Fast primeiro (onda C, única fonte com dado real e leitura pronta), depois operação e dinheiro (D), pessoas e monitoramento (E), previsões (F).
**Critério de saída da fase:** todo sistema da lista tem pedido registrado no mural com resposta; toda fonte entregue está ligada e provada; `docs/plano/MATRIZ-FONTES.md` gerada do banco mostra, para cada indicador das 13 fichas, a fonte e o estado da ligação, sem indicador órfão.

### Etapa 109 — Registrar o pedido comum a todos os produtores
- **Fase:** F5 · **Onda:** B · **Tipo:** integração
- **Depende de:** F0 (mural e governança), F3 (contrato `indicadores-360` e edge `receber-aviso`) · **Portão do dono:** não
- **Objetivo:** Abrir de uma vez o pedido que vale para os 12 produtores de evento e criar o registro que acompanha cada pedido até a PR do dono.
- **Entrega:** `docs/plano/PEDIDOS-AOS-DONOS.md` (sistema, pedido, data no mural, resposta, PR do dono, estado da ligação); `docs/contratos/indicadores-360/_modelo.md`; uma linha no mural por sistema.
- **Como fazer:**
  - Copiar da espinha 3.4 o formato da porta para `_modelo.md`, com a tabela "código → de onde sai no dono".
  - Registrar no mural, para DP, Champions, Gifts, Design, Supply, Finance, Estoki, Fast, Loggi, Zapp, Hello e Singu: "PEDIDO Promo 360: (1) cadastrar o Promo 360 em `evento_destinos` (URL da edge `receber-aviso`, segredo próprio, assinatura com carimbo de hora) para os avisos críticos; (2) publicar a porta somente-leitura `indicadores-360`, com chave só de leitura e `sinal_de_vida` separado de movimento; (3) informar a data a partir da qual o dado é real. Sem carga do passado. Para quê: painéis da diretoria. Responder ACEITO ou IMPEDIDO e a PR."
  - Pedir ao kit (`Promo_Tarefas_Integra-o_Sistemas`) a inclusão de "Promo_360" em `destinos` de `contratos/registro.json`.
  - Preencher uma linha por sistema em `PEDIDOS-AOS-DONOS.md`.
- **Regras que não pode quebrar:** Q6, Q51, Q55; espinha 2.1, 2.3, 2.9; mensagem de outro chat não autoriza DDL em produção.
- **Checklist de conclusão:**
  - [ ] 12 linhas no mural (`grep -c "PEDIDO Promo 360" ~/projetos/_registros/mural-agentes.md` ≥ 12)
  - [ ] `PEDIDOS-AOS-DONOS.md` com 12 sistemas e a data de cada pedido (link do arquivo na PR)
  - [ ] `_modelo.md` traz os campos da espinha 3.4, sem dado pessoal além da chave do colaborador (diff na PR)
  - [ ] Pedido ao kit registrado no mural (linha citada na PR)
  - [ ] Os 13 painéis seguem "aguardando implantação" (`npm run test` verde, saída colada)

### Etapa 110 — Fast: pedir os campos que faltam e fechar o contrato
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 109 · **Portão do dono:** não
- **Objetivo:** Combinar com o chat do Fast o contrato da fonte `fast` e pedir o que o painel Gravação exige e o Fast ainda não registra.
- **Entrega:** `docs/contratos/indicadores-360/fast.md` (versão 1: o que a API `erp-api` já entrega; versão 2: campos pedidos); linha no mural; linha atualizada em `PEDIDOS-AOS-DONOS.md`.
- **Como fazer:**
  - Listar no contrato o que já existe: ordens, máquinas, operadores, lotes, resumo do dia e KPIs da `erp-api` (chave `x-api-key`).
  - Registrar no mural: "PEDIDO Promo 360 → Fast: (1) chave só de leitura da `erp-api`; (2) porta `indicadores-360`; (3) na ordem: nº do pedido, data-limite de despacho, técnica em campo próprio, estados 'aguardando arte' e 'aguardando material' com data; (4) causa do erro em 5 categorias (arte, operação, produto, gravadora externa, informação do pedido) em perda e retrabalho; (5) capacidade por máquina e dia; (6) tempo padrão por técnica lido do Gifts; (7) perda aceita de 2% no lugar dos 5%; (8) início e parada de ordem com operador (`dp_colaborador_id`) e máquina. Para quê: P07, P03, P08, P10."
  - Anotar no contrato que `operator_rankings`, `/oee` e `shipments` não são lidos.
- **Regras que não pode quebrar:** RN-13 (2%); espinha 2.1, 2.9, 2.10 (sem eficiência única); DD-159 (laser 24 h, manuseio 8 h).
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 8 itens (trecho colado na PR)
  - [ ] `fast.md` com as duas versões e a origem de cada código `P07.Fx.Iyy` (diff na PR)
  - [ ] Resposta `ACEITO` ou `IMPEDIDO` do chat do Fast anotada em `PEDIDOS-AOS-DONOS.md`, com a PR dele quando houver
  - [ ] Indicadores sem origem hoje (`P07.F1.I01`, `P07.F1.I06`, `P07.F2.I04`) marcados "aguardando implantação" no contrato
  - [ ] Link da PR do Promo 360

### Etapa 111 — Fast: ligar a coleta e provar com dado real
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 110, F3 (`ingestao.coletar`), F4 (`medida.gravar_lote`, `avaliar-alertas`) · **Portão do dono:** sim — aplicar a migration em produção e gravar a chave da `erp-api` no Vault
- **Objetivo:** Fazer o primeiro número real aparecer no painel Gravação e fixar o padrão de ligação e de prova que as outras fontes repetem.
- **Entrega:** migration `supabase/migrations/<data>_fonte_fast.sql` (linha `fast` em `ingestao.fonte`, contrato v1 em `ingestao.contrato`, rotina `coleta-fast`); função `ingestao.adaptar_fast(jsonb)`; segredo `promo360_leitura_fast` no Vault; `docs/plano/provas/_modelo.md` e `docs/plano/provas/fast.md`.
- **Como fazer:**
  - `ingestao.adaptar_fast` converte resumo do dia e KPIs da `erp-api` no formato do contrato; some quando o Fast publicar `indicadores-360`.
  - Mapear: `P07.F1.I03` (fila por técnica), `P07.F1.I05` (trecho "gravando"), `P07.F2.I02` (retrabalho), `P07.F2.I03` (perda de peças), `P07.F6.I06` (produção: total do setor; por operador só depois da chave única do DP); alerta `A-P07-G0-03` (perda acima de 2%).
  - Agendar `coleta-fast` a cada 1 min por `pg_cron` + `pg_net`; contar só a partir da data de ligação.
  - Prova: no mesmo minuto, consultar no Fast (só leitura) fila por técnica e peças perdidas do dia e comparar com `medida.valor_atual`.
- **Regras que não pode quebrar:** Q3, Q55; RN-13; espinha 2.4, 2.6, 2.7, 2.11; nome de operador não é gravado além da referência.
- **Checklist de conclusão:**
  - [ ] Migration testada em Postgres descartável (comando e saída na PR)
  - [ ] Consulta a `ingestao.fonte` devolve 1 linha da fonte `fast`; `select jobname from cron.job` lista `coleta-fast`
  - [ ] `ingestao.execucao_coleta` com 5 execuções seguidas de sucesso e zero em `ingestao.rejeitado`
  - [ ] `provas/fast.md`: valor no Fast × valor no painel iguais para 2 indicadores, com hora
  - [ ] Imagem do painel 07 com número, origem "Fast" e hora; os demais indicadores em "aguardando implantação"
  - [ ] `grep -ri "x-api-key" src supabase` sem valor de chave
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 112 — DP V3: pedir a porta de saída e a chave única do colaborador
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 109 · **Portão do dono:** não
- **Objetivo:** Pedir ao Departamento Pessoal, dono dos dados de pessoas, a leitura de ponto, faltas, atestados e afastamentos e a chave que identifica o colaborador em todos os sistemas.
- **Entrega:** `docs/contratos/indicadores-360/dp.md` (bloco "presença e obrigações"); linha no mural; `PEDIDOS-AOS-DONOS.md` atualizado.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → DP V3: (1) porta `indicadores-360` com presença do dia, faltas, atrasos pela tolerância do DP, atestados e afastamentos só com o tipo (nunca o motivo de saúde), férias, horas extras e banco de horas; (2) publicar a chave única `dp_colaborador_id` com nome de exibição, setor, cargo, chefe e unidade; (3) feriados (`calendario.feriado.*`) com a lista vigente; (4) valor e data da folha e dos encargos do mês seguinte; (5) trocar os colaboradores de demonstração pelos reais e informar a data. Para quê: P10, P04, P09 e horas úteis de todos os painéis."
  - Escrever no contrato os códigos `P10.F1.I01` a `I07`, `P10.F2.I01` a `I06`, `P10.F3.I01` a `I06` e os alertas `A-P10-G0-01`, `A-P10-G0-10`, `A-P10-G0-13`.
  - Registrar que a tolerância de atraso é a do DP; o painel não cria regra própria.
- **Regras que não pode quebrar:** Q37, Q38, Q39; espinha 2.2, 2.12; motivo médico só para o master e só se o DP entregar com autorização.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens (trecho na PR)
  - [ ] `dp.md` lista cada código e o campo do DP correspondente (diff)
  - [ ] Contrato declara "sem motivo de saúde" e "sem dado pessoal além da chave" (trecho citado)
  - [ ] Resposta do chat do DP e PR dele anotadas em `PEDIDOS-AOS-DONOS.md`
  - [ ] Painel 10 segue "aguardando implantação" (imagem)

### Etapa 113 — DP V3: pedir usuários do painel, coordenadores, canal anônimo e aviso de desligamento
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 112, F2 (acesso) · **Portão do dono:** sim — confirmar que o DP é o dono do canal de aviso anônimo (Q62)
- **Objetivo:** Fazer nascer no DP tudo o que o painel só pode ler: quem usa o painel, quem recebe alerta de posto, o canal anônimo e a data prevista de desligamento.
- **Entrega:** `docs/contratos/indicadores-360/dp.md` (bloco "acesso e avisos"); linha no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → DP V3: (1) Central de Acessos: sistema `promo360`, papéis `master`, `dev`, `leitor`; enviar `acesso.provisionar` e `acesso.revogar`, com revogação no mesmo dia do desligamento; (2) informar o coordenador de cada setor e o de RH, com contato para aviso; (3) canal de aviso simples e anônimo, entregando só contagem e desfecho, nunca a identidade; (4) aviso de desligamento previsto e de aviso prévio, para a janela de 90 dias; (5) versão e data do termo de ciência por colaborador. Para quê: acesso (Q8, Q14), alerta de posto crítico (Q63), P10.F3.I07, P10.F3.I08, alerta `A-P11-G1-10`."
  - Anotar no contrato: coordenador recebe só o alerta, não ganha acesso; o painel não cria nem remove pessoa.
  - Descrever o destino: `acesso.usuario` e `config.destinatario_aviso` recebem só a referência.
- **Regras que não pode quebrar:** Q8, Q14, Q50, Q52, Q62, Q63; DD-99; RN-36; espinha 2.2.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens (trecho na PR)
  - [ ] Portão do dono registrado: resposta sobre o dono do canal anônimo (data e texto em `PEDIDOS-AOS-DONOS.md`)
  - [ ] `dp.md` descreve os eventos `acesso.*` e `colaborador.*` aceitos
  - [ ] Teste: usuário sem linha vinda do DP não entra (`npm run test`, caso nomeado na PR)
  - [ ] Resposta do chat do DP anotada, com a PR dele quando houver

### Etapa 114 — DP V3: pedir escalas, posto, cobertura e destino do trabalho fora do expediente
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 112 · **Portão do dono:** não
- **Objetivo:** Pedir os cadastros de jornada e de posto que o painel lê e nunca edita.
- **Entrega:** `docs/contratos/indicadores-360/dp.md` (bloco "jornada e posto"); linha no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → DP V3: (1) tela de escalas com turno por setor, por cargo e por pessoa, com intervalo e vigência; (2) posto atribuído a cada colaborador (mesa, bancada, máquina, computador, ramal; ou 'sem posto fixo'), com início e fim; (3) quem cobre quem na ausência; (4) dono do 'fora previsto' (reunião, treinamento, visita externa); (5) destino do trabalho fora do expediente: toda atividade fora da escala vira pedido de regularização no DP; (6) hora extra autorizada e folgas. Para quê: `nucleo.escala_ref`, `nucleo.posto_ref`, `nucleo.cobertura_ref`; P10.F6, P10.F8, P12.F12, P12.F13."
  - Escrever no contrato o comportamento sem cadastro: setor sem escala usa 08h–18h e o número sai marcado "escala não cadastrada"; posto sem dono conta em `P10.F14.I04`.
  - Registrar que os turnos 05h30–14h e 14h–22h30 do manual não estão confirmados e não entram como padrão.
- **Regras que não pode quebrar:** Q59, Q60, Q61, Q42 (destino obrigatório no DP), Q43; espinha 2.2.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 6 itens (trecho na PR)
  - [ ] `dp.md` traz os campos de escala, posto e cobertura com vigência (diff)
  - [ ] Regra "escala não cadastrada" escrita no contrato e coberta por teste de unidade (saída colada)
  - [ ] Resposta do chat do DP anotada em `PEDIDOS-AOS-DONOS.md`
  - [ ] Nenhuma tela de cadastro de horário ou de posto criada no Promo 360 (`grep -ri "cadastrar escala" src` vazio)

### Etapa 115 — DP V3: ligar a coleta, preencher as referências e provar
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 112, 113, 114, 111 (padrão de ligação), F2 (núcleo e acesso) · **Portão do dono:** sim — migration em produção e chave no Vault, só depois de o DP ter colaboradores reais
- **Objetivo:** Ligar a fonte `dp` e alimentar as referências que todos os outros painéis usam.
- **Entrega:** migration `<data>_fonte_dp.sql` (fonte `dp`, contrato, `coleta-dp`); segredo `promo360_leitura_dp`; carga de `nucleo.pessoa_ref`, `nucleo.setor`, `nucleo.cargo`, `nucleo.escala_ref`, `nucleo.posto_ref`, `nucleo.cobertura_ref`, `nucleo.feriado_ref`; `docs/plano/provas/dp.md`.
- **Como fazer:**
  - Repetir o padrão da etapa 111.
  - A coleta atualiza as tabelas `nucleo.*_ref` por função `SECURITY DEFINER` com `SET search_path = ''`; nenhuma tela escreve nelas.
  - Mapear `P10.F1.I01` (presença do dia), `P10.F1.I02` (faltas), `P10.F1.I04` (pontualidade), `P10.F3.I01` (férias a vencer); alertas `A-P10-G0-01` (lista de presença) e `A-P10-G0-10` (reincidência de atraso).
  - Ligar a rotina `lista-presenca` à escala lida.
  - Prova: contar no DP os presentes e os afastados do dia e comparar com o painel 10.
- **Regras que não pode quebrar:** Q37 a Q39, Q52, Q60, Q61; espinha 2.2, 2.6, 2.12; sem motivo de saúde em nenhuma coluna.
- **Checklist de conclusão:**
  - [ ] Migration e RLS testadas em Postgres descartável (saída na PR)
  - [ ] `select count(*) from nucleo.pessoa_ref` igual ao número de colaboradores ativos informado pelo DP
  - [ ] `select count(*) from nucleo.feriado_ref` maior que zero e igual à lista do DP
  - [ ] `provas/dp.md`: presença do dia no DP × `P10.F1.I01` iguais
  - [ ] Consulta ao esquema `nucleo` e `medida` sem coluna de diagnóstico ou motivo médico (`information_schema.columns`, saída colada)
  - [ ] Leitor sem permissão não vê salário nem advertência (teste de RLS)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 116 — Champions: pedir pedidos, orçamentos, metas, etapas e os campos obrigatórios
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109 · **Portão do dono:** não
- **Objetivo:** Combinar o contrato da fonte `champions` e pedir os campos que o painel Comercial exige.
- **Entrega:** `docs/contratos/indicadores-360/champions.md`; linha no mural; `PEDIDOS-AOS-DONOS.md` atualizado.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Champions: (1) porta `indicadores-360` com pedidos fechados, orçamentos (valor, etapa, vendedor, datas), meta do mês e comissão (data da formalização e data em que fica firme); (2) motivo de perda obrigatório, inclusive no 'Rejeitar', e desfecho ganho, perdido ou sem decisão; (3) campo 'data do evento do cliente', obrigatório no pedido; (4) status por etapa da jornada, com histórico de mudança de etapa; (5) desconto concedido e frete cobrado do cliente por pedido; (6) marcar a data de estreia e separar o dado de teste. Para quê: P02, P01.F2, P01.F4, P03, P04.F8."
  - Escrever no contrato: `P02.F1.I04`, `P02.F1.I07`, `P02.F2.I06`, `P02.F3.I01`, `P02.F3.I03`, `P01.F4.I01` a `I10`, `P04.F8.I02`, `P04.F8.I03`; alertas `A-P02-G0-06` e `A-P02-G0-14`.
  - Registrar: até existir a data do evento, mede-se só contra a data prometida; a ordem da jornada tem crédito antes da formalização e nota antes do despacho.
- **Regras que não pode quebrar:** Q20, Q58; DD-150 (alçada de 10%), DD-21 (comissão firme em 15 dias); espinha 2.10 (ticket com a mediana).
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 6 itens (trecho na PR)
  - [ ] `champions.md` com cada código e a origem (diff)
  - [ ] Contrato cita a regra "sem data do evento = mede contra a data prometida"
  - [ ] Resposta do chat do Champions e PR dele anotadas
  - [ ] Painel 02 segue "aguardando implantação" (imagem)

### Etapa 117 — Champions: combinar empresa emissora, previsão única e o fim do módulo Diretoria
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 116 · **Portão do dono:** sim — decidir se adota o campo "empresa prevista" no orçamento (alternativa oferecida na Q65)
- **Objetivo:** Fechar com o Champions três combinados que evitam número duplicado: a empresa emissora, a previsão e o painel da diretoria.
- **Entrega:** `docs/contratos/indicadores-360/champions.md` (seção "combinados"); linha no mural; decisão do dono em `PEDIDOS-AOS-DONOS.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Champions: (1) a empresa emissora nasce na formalização; publicar o pedido formalizado com a empresa e o orçamento sem empresa; opção, se o dono aprovar: campo 'empresa prevista' no orçamento; (2) as telas de previsão passam a ler a previsão única guardada no Fator X; registrar o palpite do vendedor nos orçamentos grandes (sim, talvez, não); (3) NÃO construir o módulo Diretoria nem o painel de saúde: o painel da diretoria é o Promo 360 (PR #124 do manual); (4) o botão 'delegar' do Promo 360 abre o quadro de tarefas do Champions. Para quê: Q54, Q65, Q66, Q11, Q57."
  - Levar ao dono a escolha da "empresa prevista" com a consequência: sem ela, a previsão sobre orçamentos abertos sai só no total e a divisão por empresa é estimada pelo histórico do cliente, marcada "estimativa".
  - Anotar no contrato o que sai por empresa (realizado e formalizado) e o que sai só no total.
- **Regras que não pode quebrar:** Q11, Q54, Q57, Q65, Q66; espinha 2.1.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 4 itens (trecho na PR)
  - [ ] Decisão do dono sobre "empresa prevista" registrada com data
  - [ ] Contrato separa "por empresa" de "só no total" para `P02.F3.I06`
  - [ ] Resposta do chat do Champions sobre o módulo Diretoria anotada
  - [ ] Link da PR do Promo 360

### Etapa 118 — Champions: ligar a coleta e provar
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 116, 117, 111 · **Portão do dono:** sim — migration em produção e chave no Vault, só depois da data de estreia do Champions
- **Objetivo:** Ligar a fonte `champions` e provar os números do Comercial e da jornada do pedido.
- **Entrega:** migration `<data>_fonte_champions.sql` (fonte, contrato, `coleta-champions`); segredos `promo360_leitura_champions` e `promo360_hmac_champions`; `docs/plano/provas/champions.md`.
- **Como fazer:**
  - Repetir o padrão da etapa 111; aceitar avisos críticos do Champions pela edge `receber-aviso` com a assinatura com carimbo.
  - Mapear `P02.F3.I01` (realizado contra a meta), `P02.F1.I04` (conversão), `P02.F3.I03` (ticket médio e típico), `P02.F1.I07` (motivos de perda), `P01.F4.I02` e `P01.F4.I04` (quantidade e dias na etapa); alertas `A-P02-G0-06` e `A-P02-G0-14`.
  - Gravar o recorte empresa só para pedido formalizado.
  - Descartar registro anterior à data de estreia e registrar o descarte em `ingestao.rejeitado`.
  - Prova: somar no Champions os pedidos fechados do mês e comparar com `P02.F3.I01`; contar pedidos por etapa e comparar com `P01.F4.I02`.
- **Regras que não pode quebrar:** Q55, Q54, Q65; espinha 2.3, 2.4, 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `cron.job` lista `coleta-champions`; `ingestao.execucao_coleta` com sucesso
  - [ ] Nenhum valor com data anterior à estreia em `medida.serie_diaria` (consulta e resultado)
  - [ ] `provas/champions.md`: dois números iguais nas duas pontas, com hora
  - [ ] Imagem do painel 02 com origem "Champions" e hora; série curta marcada "histórico em formação"
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 119 — Finance: pedir títulos, caixa, impostos, despesas e as três empresas
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109 · **Portão do dono:** não
- **Objetivo:** Combinar o contrato da fonte `finance` e pedir o que o painel Financeiro e o seletor de empresa exigem.
- **Entrega:** `docs/contratos/indicadores-360/finance.md`; linha no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Finance: (1) cadastrar as três empresas emissoras reais e publicar a lista (id e nome de exibição); (2) conta a receber nascendo do pedido formalizado, com vencimento, cliente, empresa e data de pagamento; (3) títulos a pagar com vencimento, tipo, fornecedor e empresa; (4) saldo por conta com a data da última conciliação; (5) impostos pagos, guias emitidas e valores apurados por tributo e empresa; (6) despesas por categoria e centro de custo; (7) margem por pedido com receita líquida, impostos e custos lançados; (8) marcar o dado de teste. Para quê: P04, P03, P01.F3 e o seletor de empresa (Q54)."
  - Escrever no contrato: `P04.F1.I01`, `P04.F2.I01` a `I03`, `P04.F4.I01`, `P04.F5.I05`, `P04.F6.I01`, `P04.F6.I03`, `P04.F7.I02`, `P03.F1.I01`; alertas `A-P04-G0-01` e `A-P04-G0-15`.
  - Registrar os limites que vêm de regra: inadimplência 15 dias (RN-09), crédito 2 h úteis (RN-07).
- **Regras que não pode quebrar:** Q53 (margem restrita), Q54; espinha 2.2; imposto só mostra o que o Finance registrar.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 8 itens (trecho na PR)
  - [ ] `finance.md` com cada código, a origem e o recorte por empresa (diff)
  - [ ] Contrato registra que os três nomes oficiais vêm do Finance e não ficam fixos no código (`grep -ri "Brasil Marcas" src` vazio)
  - [ ] Resposta do chat do Finance e PR dele anotadas
  - [ ] Painel 04 segue "aguardando implantação" (imagem)

### Etapa 120 — Finance: pedir o bloco Controles, o caixa mínimo e a leitura da previsão única
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 119 · **Portão do dono:** não
- **Objetivo:** Pedir ao Finance os quatro controles antifraude e alinhar previsão e impostos para não haver dois números.
- **Entrega:** `docs/contratos/indicadores-360/finance.md` (seções "Controles" e "previsão"); linha no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Finance: (1) publicar, com link para abrir o item: pedido formalizado sem pagamento, comissão sobre pedido cancelado, desconto acima da alçada e venda abaixo de 2× o custo; (2) guardar o caixa mínimo como parâmetro do dono; (3) ficha tributária de cada empresa, com validade por parâmetro, depois da resposta do contador; (4) as telas de previsão de caixa e de impostos passam a ler a previsão única guardada no Fator X; (5) receber a comissão apurada pelo Champions. Para quê: P04.F8 (Q56), P04.F1, P04.F6, Q66."
  - Escrever no contrato: `P04.F8.I01` a `I04`, `P04.F1.I05`, `P04.F6.I04`; alertas `A-P04-G0-02` e `A-P04-G0-05`.
  - Registrar: sem a ficha tributária, a previsão de impostos fica "aguardando contador"; venda abaixo de 2× o custo gera aviso, não bloqueio.
- **Regras que não pode quebrar:** Q56, Q66, Q36; DD-150; espinha 2.1 (o painel não bloqueia nada).
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens (trecho na PR)
  - [ ] Contrato define os quatro controles com a mesma redação da ficha 04 (diff)
  - [ ] Estado "aguardando contador" previsto para `P04.F6.I04` e coberto por teste (saída colada)
  - [ ] Resposta do chat do Finance anotada em `PEDIDOS-AOS-DONOS.md`
  - [ ] Link da PR do Promo 360

### Etapa 121 — Finance: ligar a coleta, carregar as empresas e provar
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 119, 120, 111, F2 (`nucleo.empresa_emissora`) · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Ligar a fonte `finance`, dar fonte real ao seletor de empresa e provar caixa e contas.
- **Entrega:** migration `<data>_fonte_finance.sql` (fonte, contrato, `coleta-finance`); segredo `promo360_leitura_finance`; carga de `nucleo.empresa_emissora`; `SeletorEmpresa` lendo do banco; `docs/plano/provas/finance.md`.
- **Como fazer:**
  - Repetir o padrão da etapa 111.
  - A coleta preenche `nucleo.empresa_emissora`; `src/casca/filtros.ts` deixa de oferecer só "Todas as empresas".
  - Mapear `P04.F1.I01` (caixa disponível), `P04.F2.I01` (a receber total e vencido), `P04.F4.I01` (a pagar em 7 e 30 dias), `P04.F6.I01` (impostos pagos), `P04.F7.I02` (última conciliação), `P04.F8.I01` a `I04`; alertas `A-P04-G0-01` e `A-P04-G0-15`.
  - Todo valor leva o recorte empresa; "todas" é soma feita no banco, sem contar venda à ordem duas vezes.
  - Prova: saldo por conta e total a receber vencido no Finance × painel, por empresa e no consolidado.
- **Regras que não pode quebrar:** Q53, Q54, Q56; espinha 2.4, 2.6; RLS de Rentabilidade só para o dono e o Coordenador Comercial.
- **Checklist de conclusão:**
  - [ ] Migration e RLS testadas em Postgres descartável (saída na PR)
  - [ ] `select count(*) from nucleo.empresa_emissora` = 3, com nomes vindos do Finance
  - [ ] `provas/finance.md`: caixa e a receber iguais nas duas pontas, por empresa e no total
  - [ ] Teste: usuário leitor sem permissão recebe zero linha de margem (`P03.*`)
  - [ ] Imagem do seletor com "todas" e as três empresas, nos dois temas
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 122 — Supply: pedir, ligar e provar compras, cotações, fornecedor e prazos
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109, 111 · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `supply`, pedir a correção do pagamento marcado sozinho e ligar o painel Compras.
- **Entrega:** `docs/contratos/indicadores-360/supply.md`; linha no mural; migration `<data>_fonte_supply.sql` (`coleta-supply`); segredo `promo360_leitura_supply`; `docs/plano/provas/supply.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Supply: (1) porta `indicadores-360` com compra emitida (valor, fornecedor, data prometida, data de necessidade, condição de pagamento), cotações com preço cotado, aprovações com quem pediu e quem aprovou, fila aguardando compra com idade; (2) parar de marcar pagamento como pago sozinho; (3) gravar o id do pedido do Champions e as chaves `singu_*`; (4) compra de gravadora externa com data combinada de retorno. Para quê: P05, P04.F4.I04, P07.F5."
  - Mapear `P05.F2.I01`, `P05.F2.I02`, `P05.F2.I03`, `P05.F2.I04`, `P05.F1.I01`, `P05.F3.I02`, `P05.F4.I03`; alertas `A-P05-G0-01` a `A-P05-G0-04`.
  - Tolerâncias de recebimento vêm da DD-136 (±3%, ±R$ 0,50, ±R$ 50).
  - Ligar pelo padrão da etapa 111 só depois do `ACEITO`; até lá, painel 05 em "aguardando implantação".
  - Prova: fila aguardando compra e compras aguardando aprovação no Supply × painel.
- **Regras que não pode quebrar:** Q22; DD-136; espinha 2.1, 2.3 (nada da VPS), 2.6.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 4 itens e resposta do chat do Supply anotada
  - [ ] `supply.md` com cada código e a origem (diff)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/supply.md`: `P05.F2.I02` e `P05.F2.I03` iguais nas duas pontas
  - [ ] Contrato anota que, até o item 2 ser entregue, `P04.F4.I04` fica "aguardando implantação" (trecho citado)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 123 — Estoki: pedir, ligar e provar recebimento, triagem, tempo parado e inventário
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109, 111, 115 (escala do setor) · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `estoki`, pedir os registros que hoje não existem e ligar o painel Estoque.
- **Entrega:** `docs/contratos/indicadores-360/estoki.md`; linha no mural; migration `<data>_fonte_estoki.sql` (`coleta-estoki`); segredos `promo360_leitura_estoki` e `promo360_hmac_estoki`; `docs/plano/provas/estoki.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Estoki: (1) porta `indicadores-360` com recebimento, conferência, triagem com quantidades aprovadas e reprovadas e motivo, quarentena, romaneio e contagens de inventário; (2) tempo parado por setor e por etapa; (3) registrar amostra (com retorno), sobra, saída para gravação e retorno, e reconferência de surpresa; (4) id do pedido do Champions e da compra do Supply em lote e romaneio; (5) separar seed de dado real; (6) atualização contínua no lugar da rotina diária das 07h20. Para quê: P06, P05.F3.I03, P12.F7."
  - Mapear `P06.F1.I01`, `P06.F1.I02`, `P06.F2.I01`, `P06.F3.I02`, `P06.F4.I01`, `P06.F6.I02`, `P06.F3.I07`, `P12.F7.I05`, `P12.F7.I06`; alertas `A-P06-G0-01`, `A-P06-G0-07`, `A-P12-G2-03`.
  - Prazos da regra: recebimento 4 h, triagem 8 h, estoque sem pedido 30 dias (DD-159), em horas úteis da escala do setor.
  - Ligar pelo padrão da etapa 111 depois do `ACEITO`.
  - Prova: recebimentos aguardando conferência no Estoki × `P06.F1.I02`.
- **Regras que não pode quebrar:** DD-159; Q60; espinha 2.4, 2.6; o painel mede tempo parado, não giro.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 6 itens e resposta do chat do Estoki anotada
  - [ ] `estoki.md` com cada código e a origem (diff)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/estoki.md`: um número igual nas duas pontas, com hora
  - [ ] Indicadores de amostra e sobra em "aguardando implantação" até o item 3 chegar (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 124 — Loggi e Lalamove: pedir expedição, transporte, corrida urbana e data-limite de despacho
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109 · **Portão do dono:** não
- **Objetivo:** Combinar os contratos das fontes `loggi` e `lalamove` e fixar o sentido de frete interno e externo.
- **Entrega:** `docs/contratos/indicadores-360/loggi.md` e `lalamove.md`; duas linhas no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Loggi: (1) porta `indicadores-360` com coleta, despacho, rastreio, previsão da transportadora, data real, tentativa de entrega, comprovante com ou sem ressalva e ocorrências (avaria, extravio); (2) guardar a primeira data prometida, as renegociações e a data-limite de despacho de cada pedido; (3) frete cotado e fatura da transportadora por pedido; (4) incluir o Promo 360 como destino de `frete_final.apurado`, `pedido.despachado`, `pedido.entregue`; (5) retirar números inventados e a data de entrega fabricada. Para quê: P08, P03.F4."
  - Registrar no mural: "PEDIDO Promo 360 → Lalamove: publicar cada corrida com pedido ou motivo, solicitante, tempos, distância, custo e cancelamento; marcar seed. Para quê: P08.F6 e frete interno."
  - Escrever nos contratos: frete interno = corrida Lalamove em São Paulo; frete externo = transportadora; não há veículo próprio.
  - Listar `P08.F1.I01`, `P08.F1.I04`, `P08.F2.I01`, `P08.F2.I03`, `P08.F4.I03`, `P08.F6.I01` a `I06`, `P03.F4.I02`, `P03.F4.I03`; alertas `A-P08-G0-01`, `A-P08-G0-05`, `A-P08-G0-06`.
- **Regras que não pode quebrar:** Q46; DD-112 (rateio por peso); DD-159 (expedição 24 h); data renegociada não conta como "no prazo".
- **Checklist de conclusão:**
  - [ ] Duas linhas no mural (trechos na PR)
  - [ ] `loggi.md` e `lalamove.md` com cada código e a origem (diff)
  - [ ] Nenhum indicador de veículo próprio no contrato nem na ficha 08 (`grep -i "veículo próprio"` vazio)
  - [ ] Respostas dos dois chats anotadas em `PEDIDOS-AOS-DONOS.md`
  - [ ] Painel 08 segue "aguardando implantação" (imagem)

### Etapa 125 — Loggi e Lalamove: ligar as coletas, receber o frete final e provar
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 124, 111, 118 (data prometida) · **Portão do dono:** sim — migration em produção e chaves no Vault
- **Objetivo:** Ligar as duas fontes e fazer o frete de cada pedido aparecer com custo.
- **Entrega:** migration `<data>_fonte_loggi_lalamove.sql` (fontes `loggi` e `lalamove`, contratos, `coleta-loggi`, `coleta-lalamove`); segredos `promo360_leitura_loggi`, `promo360_hmac_loggi`, `promo360_leitura_lalamove`; `docs/plano/provas/loggi.md` e `lalamove.md`.
- **Como fazer:**
  - Repetir o padrão da etapa 111 para cada fonte.
  - Tratar o evento `frete_final.apurado` (estimado, real, cobrado, assumido = real − cobrado, piso zero) em `ingestao.registrar_evento`, alimentando `P03.F4.I05` (recuperação de frete) e `P08.F4.I04` (absorvido × repassado).
  - Mapear `P08.F2.I03` (aguardando coleta), `P08.F2.I01` (entregas em risco, contra a data-limite de despacho), `P08.F6.I02` (custo por corrida), `P03.F4.I03` (frete interno por pedido); alertas `A-P08-G0-05` e `A-P08-G0-06`.
  - Corrida sem pedido nem motivo entra em `ingestao.rejeitado` e conta em `P08.F6.I03` como "sem motivo".
  - Prova: volumes aguardando coleta no Loggi × painel; soma das corridas do dia no Lalamove × painel.
- **Regras que não pode quebrar:** Q46, Q55; DD-112; espinha 2.4, 2.6; evento repetido não soma duas vezes (idempotência por id).
- **Checklist de conclusão:**
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] Teste: o mesmo `frete_final.apurado` enviado duas vezes gera um valor só (saída colada)
  - [ ] `cron.job` lista `coleta-loggi` e `coleta-lalamove`
  - [ ] `provas/loggi.md` e `provas/lalamove.md`: um número igual nas duas pontas cada
  - [ ] Sem data-limite de despacho entregue, `P08.F2.I01` fica "aguardando implantação" (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 126 — Promo Design: pedir, ligar e provar fila de arte, marcos de horário e rodadas
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109, 111 · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `design` e medir o tempo de arte, que hoje não tem registro.
- **Entrega:** `docs/contratos/indicadores-360/design.md`; linha no mural; migration `<data>_fonte_design.sql` (`coleta-design`); segredo `promo360_leitura_design`; `docs/plano/provas/design.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Promo Design: (1) porta `indicadores-360` com a fila de arte (ordens aguardando, com idade); (2) marcos de horário do layout: pedido, início, envio ao cliente, aprovação, devolução com motivo; (3) versão e rodada de cada layout por orçamento e por ordem; (4) nº do pedido na ordem de serviço; (5) arte devolvida pela produção, com motivo. Para quê: P07.F4, P02.F2.I02, P02.F6.I03."
  - Mapear `P07.F4.I01`, `P07.F4.I02`, `P07.F4.I03`, `P07.F4.I05`, `P02.F2.I02`, `P02.F6.I03`, `P02.F6.I04`; alertas `A-P07-G0-06` e `A-P02-G0-15`.
  - Registrar no contrato: revisões de layout são do Design, não do Gifts; tempos em mediana e pior caso.
  - Ligar pelo padrão da etapa 111 depois do `ACEITO`.
  - Prova: ordens paradas aguardando arte no Design × `P07.F4.I03`.
- **Regras que não pode quebrar:** espinha 2.1, 2.6, 2.10; Q55.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens e resposta do chat do Design anotada
  - [ ] `design.md` com cada código e a origem (diff)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/design.md`: `P07.F4.I03` igual nas duas pontas
  - [ ] Tempo de arte exibido em mediana e pior caso, nunca média (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 127 — Gifts: pedir, ligar e provar orçamentos, valor orçado, tempo padrão e catálogo
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109, 111 · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `gifts`, dono dos produtos e das gravações, e ligar o recorte por produto.
- **Entrega:** `docs/contratos/indicadores-360/gifts.md`; linha no mural; migration `<data>_fonte_gifts.sql` (`coleta-gifts`); segredo `promo360_leitura_gifts`; `docs/plano/provas/gifts.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Gifts: (1) porta `indicadores-360` com orçamento em aberto (valor, validade, data de envio, último contato) e pedido de orçamento recebido (hora e canal); (2) preço de tabela, desconto, margem prevista e valor orçado de gravação por item; (3) tempo padrão por técnica (ficha técnica oficial), para o Fast e para o painel; (4) referência de produto e categoria (id e nome de exibição). Para quê: P02.F1, P01.F3.I03, P03.F2.I01, P07.F1.I06, P07.F6.I01 e o recorte produto."
  - Mapear `P02.F1.I01`, `P02.F1.I02`, `P01.F3.I03`, `P03.F2.I01`, `P07.F6.I01`; `P07.F1.I06` e `P07.F3.I02` só ligam com o tempo padrão entregue.
  - Preencher o recorte produto em `medida.recorte` só com referência; nenhuma cópia de preço, foto ou ficha.
  - Prova: orçamentos abertos em valor no Gifts × `P01.F3.I03`.
- **Regras que não pode quebrar:** espinha 2.2 (produto é do Gifts), 2.4, 2.6; Q7 (recorte produto).
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 4 itens e resposta do chat do Gifts anotada
  - [ ] `gifts.md` com cada código e a origem (diff)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/gifts.md`: `P01.F3.I03` igual nas duas pontas
  - [ ] `medida.recorte` de produto guarda só id e nome (`\d medida.recorte`, saída colada)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 128 — Singu: pedir, ligar e provar clientes, ramo e carteira
- **Fase:** F5 · **Onda:** D · **Tipo:** integração
- **Depende de:** 109, 111, 115 (chave do colaborador) · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `singu`, dono de clientes, fornecedores e transportadoras, e ligar os recortes cliente e ramo.
- **Entrega:** `docs/contratos/indicadores-360/singu.md`; linha no mural; migration `<data>_fonte_singu.sql` (`coleta-singu`); segredo `promo360_leitura_singu`; `docs/plano/provas/singu.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Singu: (1) porta `indicadores-360` com referência de cliente, fornecedor e transportadora (id e nome de exibição), ramo de atividade e grupo econômico; (2) classificação da carteira: ativo (comprou nos últimos 180 dias), ex-cliente e prospect, com a data da última compra; (3) responsável de cada empresa pela chave `dp_colaborador_id`; (4) data do último contato por cliente e por orçamento; (5) reclamações de cliente por tipo (produto, gravação). Para quê: recortes cliente e ramo de todos os painéis, P02.F4, P02.F5.I03, P09.F3."
  - Mapear `P02.F4.I01`, `P02.F4.I02`, `P02.F4.I06`, `P02.F5.I03`, `P09.F3.I01`, `P09.F3.I06`; alerta `A-P02-G0-05`.
  - A palavra "inativo" não aparece em tela, contrato nem código.
  - Ligar pelo padrão da etapa 111 depois do `ACEITO`.
  - Prova: clientes ativos no Singu × `P02.F4.I01`.
- **Regras que não pode quebrar:** DD-41 (180 dias; ativo, ex-cliente, prospect); espinha 2.2, 2.6; Q7.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens e resposta do chat do Singu anotada
  - [ ] `singu.md` com cada código e a origem (diff)
  - [ ] `grep -ri "inativo" src docs/contratos` sem ocorrência
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/singu.md`: `P02.F4.I01` igual nas duas pontas
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 129 — Zapp: pedir e ligar a porta de envio de alertas
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 109, F4 (edge `enviar-aviso`, `alerta.entrega`, `fase_silencio`) · **Portão do dono:** sim — gravar a chave de envio como secret da edge e liberar o primeiro envio real
- **Objetivo:** Combinar com o Zapp a porta por onde saem o WhatsApp e o e-mail do painel, com confirmação de entrega.
- **Entrega:** `docs/contratos/envio-zapp.md`; linha no mural; secret `ZAPP_ENVIO_CHAVE` na edge `enviar-aviso`; `docs/plano/provas/zapp-envio.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Zapp: porta de envio para sistemas internos, com chave por sistema. Entrada: id do aviso (idempotência), destinatário pela chave `dp_colaborador_id`, canal (WhatsApp ou e-mail), texto, gravidade. Saída: aceito, entregue, lido ou falhou, com hora e motivo. Para quê: alertas críticos na hora e resumo das 8h; medir 'alerta que não chegou a ninguém'."
  - A edge `enviar-aviso` chama só essa porta; cada retorno vira linha em `alerta.entrega`.
  - Enquanto a porta não existir: o aviso fica só no painel, `alerta.entrega` registra "sem canal" e `P13.F2.I08` mostra a contagem.
  - Mapear `P13.F2.I08` (alerta que não chegou a ninguém) e `P13.F2.I09` (último envio do resumo diário).
  - Prova: um aviso de teste ao dono, com o id conferido no Zapp e em `alerta.entrega`.
- **Regras que não pode quebrar:** Q9, Q15, Q67 (fase de silêncio); DD-42 (o sistema gera, o Zapp entrega); espinha 2.7; sem conexão própria de WhatsApp.
- **Checklist de conclusão:**
  - [ ] Linha no mural e resposta do chat do Zapp anotadas
  - [ ] `envio-zapp.md` com entrada, saída e códigos de erro (diff)
  - [ ] Teste: sem porta, o aviso gera `alerta.entrega` "sem canal" e não se perde (saída colada)
  - [ ] `provas/zapp-envio.md`: id do aviso igual no Zapp e no painel, com hora de entrega
  - [ ] `grep -ri "ZAPP_ENVIO_CHAVE" src` vazio (a chave não vai para o pacote da tela)
  - [ ] Primeiro envio real feito só após o portão do dono

### Etapa 130 — Zapp: pedir, ligar e provar tempo de resposta, quem respondeu e ativas × passivas
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 129, 111, 115 (escala e chave) · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `zapp` e ligar a velocidade de atendimento do painel Comunicação.
- **Entrega:** `docs/contratos/indicadores-360/zapp.md`; linha no mural; migration `<data>_fonte_zapp.sql` (`coleta-zapp`); segredos `promo360_leitura_zapp` e `promo360_hmac_zapp`; `docs/plano/provas/zapp.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Zapp: (1) porta `indicadores-360` com 1ª resposta e tempo de resposta por conversa, com hora e `dp_colaborador_id`, sem o texto; (2) gravar quem respondeu cada mensagem, inclusive as respondidas pelo celular e espelhadas; (3) conversas ativas × passivas e simultâneas por colaborador; (4) clientes aguardando agora; (5) pausar a contagem fora do horário comercial cadastrado; (6) saúde das instâncias e minutos sem mensagem. Para quê: P09.F1, P09.F2, P10.F6, P13."
  - Mapear `P09.F1.I01`, `P09.F1.I02`, `P09.F1.I03`, `P09.F1.I04`, `P09.F2.I03`, `P09.F2.I05`, `P09.F2.I07`; alertas `A-P09-G0-01`, `A-P09-G0-09`, `A-P09-G0-10`.
  - Limites vêm do Zapp: amarelo 15 min, vermelho 30 min, em horário comercial; o tempo só conta dentro da escala do DP.
  - Prova: clientes aguardando agora no Zapp × `P09.F1.I01`.
- **Regras que não pode quebrar:** DD-93; Q3; espinha 2.2, 2.10 (mediana e percentual dentro do alvo); só canal da empresa; volume sem meta.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 6 itens e resposta do chat do Zapp anotada
  - [ ] `zapp.md` declara "sem texto de mensagem" (trecho citado)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/zapp.md`: `P09.F1.I01` igual nas duas pontas
  - [ ] Nenhuma coluna de texto de conversa em `ingestao` ou `medida` (consulta a `information_schema.columns`)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 131 — Hello: pedir, ligar e provar as ligações por colaborador
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 109, 111, 115 · **Portão do dono:** sim — migration em produção e chave no Vault, só depois de as linhas saírem do Bitrix
- **Objetivo:** Combinar o contrato da fonte `hello` e ligar as ligações feitas e recebidas por colaborador.
- **Entrega:** `docs/contratos/indicadores-360/hello.md`; linha no mural; migration `<data>_fonte_hello.sql` (`coleta-hello`); segredo `promo360_leitura_hello`; `docs/plano/provas/hello.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Hello: (1) porta `indicadores-360` com ligações feitas (para quem, pela referência do Singu, e duração) e recebidas (de quem), perdidas e tempo de retorno; (2) identificar o atendente pela chave `dp_colaborador_id`, no lugar do nome; (3) ligar o ramal ao posto do DP; (4) ligação em curso, para a linha do dia; (5) retirar número fixo e botões de dado fictício. Para quê: P09.F1.I05, P09.F2, P10.F6."
  - Mapear `P09.F1.I05`, `P09.F2.I01`, `P09.F2.I02`, `P09.F2.I06`; alerta `A-P09-G0-02`.
  - Resumo e gravação de ligação por IA ficam atrás da chave `resumo_ia_ligacoes` de `config.chave`, desligada.
  - Enquanto a telefonia estiver no Bitrix, o bloco mostra "aguardando implantação"; nada é lido do Bitrix.
  - Prova: ligações recebidas do dia no Hello × `P09.F2.I02`.
- **Regras que não pode quebrar:** Q6, Q51; espinha 2.3, 2.12; volume de ligações sem meta e fora da entrada.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens e resposta do chat do Hello anotada
  - [ ] `hello.md` com cada código e a origem (diff)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/hello.md` preenchido, ou registro datado de "telefonia ainda no Bitrix" com a imagem do estado "aguardando implantação"
  - [ ] Consulta a `config.chave` mostra `resumo_ia_ligacoes` desligada (resultado colado)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 132 — Fuxico: pedir, ligar e provar os e-mails por colaborador
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 109, 111, 128 (Singu) · **Portão do dono:** sim — migration em produção e chave no Vault
- **Objetivo:** Combinar o contrato da fonte `fuxico`; o painel não liga caixa de e-mail nenhuma, só consome o que a integração entregar.
- **Entrega:** `docs/contratos/indicadores-360/fuxico.md`; linha no mural; migration `<data>_fonte_fuxico.sql` (`coleta-fuxico`); segredo `promo360_leitura_fuxico`; `docs/plano/provas/fuxico.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Fuxico: (1) construir a leitura do Gmail corporativo e o registro de cada e-mail no Singu; (2) porta `indicadores-360` com e-mails enviados e recebidos por colaborador (`dp_colaborador_id`), tempo de resposta, e-mails de cliente sem resposta há mais de 24 horas úteis e clique no link da proposta; (3) só caixas `@promobrindes.com.br`; sem corpo nem anexo. Para quê: P09.F1.I06, P09.F1.I07, P09.F2.I04, P09.F5.I06."
  - Mapear os quatro códigos e o alerta `A-P09-G0-05`.
  - Trocar "e-mail aberto" por "clique no link da proposta" em contrato e tela.
  - Até a leitura do Gmail existir, o bloco de e-mail mostra "aguardando implantação"; o que o Fuxico já rastreia (enviado) não é ligado sozinho, para não mostrar meia conta.
  - Prova: e-mails recebidos do dia no Fuxico × `P09.F2.I04`.
- **Regras que não pode quebrar:** Q34a, Q34b; DD-74; seção 4 de `MELHORIAS-E-DECISOES.md` (leitura de e-mail corporativo: advogado); espinha 2.2.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 3 itens e resposta do chat do Fuxico anotada
  - [ ] `fuxico.md` declara "sem corpo e sem anexo" e "só domínio da empresa" (trecho citado)
  - [ ] Nenhuma dependência ou credencial de Gmail no Promo 360 (`grep -ri "gmail" package.json supabase` vazio)
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `provas/fuxico.md` preenchido, ou registro datado de "leitura do Gmail a construir" com a imagem do estado
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 133 — Fator X: pedir e ligar o livro de previsões
- **Fase:** F5 · **Onda:** F · **Tipo:** integração
- **Depende de:** 109, 111, 118, 121, F2/F8 (esquema `previsao`) · **Portão do dono:** sim — aprovar o custo de construção do livro no Fator X antes de pedir (Q64)
- **Objetivo:** Combinar onde cada previsão fica guardada e ligar a leitura; o painel lê e nunca recalcula.
- **Entrega:** `docs/contratos/livro-de-previsoes.md`; linha no mural; migration `<data>_fonte_fatorx.sql` (fonte `fatorx`, `coleta-fatorx`); segredo `promo360_leitura_fatorx`; `docs/plano/provas/fatorx-previsoes.md`.
- **Como fazer:**
  - Levar ao dono o custo de construção informado pelo chat do Fator X; só então registrar o pedido.
  - Registrar no mural: "PEDIDO Promo 360 → Fator X: guardar a previsão de cada dia, sem sobrescrever: data, horizonte, número mais provável, faixa, fato × estimado, método, selo de maturidade e dados de entrada; calcular acerto, viés, cobertura da faixa e ganho sobre a conta simples quando o realizado chegar; ligar-se a Champions e Finance; a conta é por regra ou estatística, a IA só explica. Para quê: P02.F3.I06, P02.F3.I07, P04.F1.I04, P04.F1.I06, P04.F4.I03, P04.F6.I04, P01.F2.I03."
  - `coleta-fatorx` grava em `previsao.leitura`; `acerto-previsoes` preenche `previsao.acerto`.
  - Mapear os alertas `A-P02-G0-16` (previsão precisa de revisão) e `A-P04-G0-17` (previsão de caixa errando muito).
  - Sem livro: `FaixaPrevisao` mostra "aguardando implantação"; com menos de 3 meses, "histórico em formação".
  - Prova: previsão de fechamento do dia no Fator X × `P01.F2.I03`.
- **Regras que não pode quebrar:** Q36, Q64, Q66; espinha 2.4; uma previsão só para a empresa toda.
- **Checklist de conclusão:**
  - [ ] Aprovação do custo pelo dono registrada com data em `PEDIDOS-AOS-DONOS.md`
  - [ ] Linha no mural e resposta do chat do Fator X anotadas
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `grep -rn "previsao" supabase/migrations` não mostra função que calcula previsão no Promo 360
  - [ ] `provas/fatorx-previsoes.md`: número, faixa e selo iguais nas duas pontas
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 134 — Fator X: pedir e ligar os resumos por IA e o custo de IA
- **Fase:** F5 · **Onda:** F · **Tipo:** integração
- **Depende de:** 133, 130, 131, 132 · **Portão do dono:** sim — aprovar o custo mensal dos resumos (Q35) e registrar o parecer do advogado antes de ligar resumo de ligação
- **Objetivo:** Combinar com o Fator X os resumos diários por colaborador e sob demanda, e a origem única do custo de IA.
- **Entrega:** `docs/contratos/resumos-ia.md`; linha no mural; contrato v2 da fonte `fatorx` em `ingestao.contrato`; `docs/plano/provas/fatorx-resumos.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Fator X: (1) ligar-se ao Zapp, ao Hello e ao e-mail (Fuxico → Singu); (2) resumo diário por colaborador e resumo sob demanda por cliente ou conversa, no molde aprovado, guardando os dados de origem; todo número do texto tem de existir nos dados recebidos; (3) extrair promessas e pendências abertas; (4) texto do resumo das 8h a partir dos números enviados pelo Promo 360; (5) custo de IA por sistema e por tipo de tarefa; (6) informar o custo por resumo antes de ligar. Para quê: P09.F4.I01 a I03, P10.F4.I02, P13.F6.I03."
  - O painel guarda só a referência do resumo e abre o texto no sistema dono.
  - Resumo de ligação só aparece com a chave `resumo_ia_ligacoes` ligada em `config.chave`.
  - A edge `resumo-diario` usa o texto do Fator X; se ele falhar, envia só os números.
  - Prova: custo de IA do mês no Fator X × `P13.F6.I03`.
- **Regras que não pode quebrar:** Q35; espinha 2.2 (IA é do Fator X), 2.12; resumo só de conversa com cliente e fornecedor.
- **Checklist de conclusão:**
  - [ ] Aprovação do custo pelo dono registrada com data
  - [ ] Linha no mural com os 6 itens e resposta do chat do Fator X anotada
  - [ ] Teste: com `resumo_ia_ligacoes` desligada, `api.ficha_colaborador` não devolve resumo de ligação (saída colada)
  - [ ] Teste: falha do Fator X não impede o resumo das 8h (saída colada)
  - [ ] Nenhuma chamada a provedor de IA no Promo 360 (`grep -ri "anthropic\|openai" src supabase` vazio)
  - [ ] `provas/fatorx-resumos.md`: `P13.F6.I03` igual nas duas pontas

### Etapa 135 — Sentinela: pedir a trava do termo, as regras, os eventos e a cobertura de agentes
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 109, 113 (termo de ciência no DP), F10 (portões jurídicos) · **Portão do dono:** não
- **Objetivo:** Combinar o contrato da fonte `sentinela` de modo que o painel funcione sem depender de tela e de teclas.
- **Entrega:** `docs/contratos/indicadores-360/sentinela.md`; linha no mural.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Sentinela: (1) trava do termo de ciência no coletor: nada liga antes de todos assinarem; (2) religar a coleta e trocar os números fictícios; (3) cadastrar as regras de saída de arquivo, com limite fixo e comparação com a média da pessoa e da função; (4) publicar eventos de cópia, envio, exportação e acesso, com gravidade e classificação (procedente, falso, inconclusivo), sem depender de captura de tela nem de teclas; (5) cobertura: agentes ativos, parados, versão e sinal de vida por computador; (6) publicar só ativo ou parado e programa por categoria; (7) ligar cada computador ao colaborador e ao posto do DP e parar de manter ponto próprio; (8) usar o aviso de desligamento do DP na janela de 90 dias. Para quê: P11, P10.F6, P10.F7."
  - Listar no contrato `P11.F1.I01` a `I06`, `P11.F2.I01`, `P11.F2.I03`, `P11.F3.I05`, `P11.F6.I01`, `P11.F6.I02`; alertas `A-P11-G3-02`, `A-P11-G3-03`, `A-P11-G1-01`, `A-P11-G1-10`.
  - Declarar: print e gravação abrem no Sentinela; o painel guarda só a lista.
- **Regras que não pode quebrar:** RN-36; Q13, Q18, Q27; espinha 2.2, 2.12 (`sentinela_tela_e_teclas` desligada); sem "produtividade %".
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 8 itens (trecho na PR)
  - [ ] `sentinela.md` sem nenhum campo de imagem, texto digitado ou conteúdo de arquivo (diff)
  - [ ] Contrato lista os códigos por pessoa que dependem da trava do termo
  - [ ] Resposta do chat do Sentinela e PR dele anotadas
  - [ ] Painel 11 segue "aguardando implantação" (imagem)

### Etapa 136 — Visão: pedir a trava do termo, a guarda de vídeo, as zonas e o estado de posto e doca
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 109, 113, 114 (posto e escala), F10 · **Portão do dono:** sim — fixar os dias de guarda do vídeo (DD-82)
- **Objetivo:** Combinar o contrato da fonte `visao`, por setor antes de pessoa, e levar ao dono a decisão da guarda de vídeo.
- **Entrega:** `docs/contratos/indicadores-360/visao.md`; linha no mural; decisão dos dias de guarda em `PEDIDOS-AOS-DONOS.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → Visão: (1) trava do termo de ciência antes de qualquer dado por pessoa; (2) guardar vídeo de verdade, pelos dias fixados pelo dono, e ligar o trecho a cada alerta; (3) zonas por setor, com posto dentro da zona e marca de 'crítico'; nenhuma zona em banheiro ou vestiário; (4) contagem contínua de pessoas por zona, sem rosto, com estado 'sem dado'; (5) estado do posto (ocupado, vazio, sem dado) com a regra dos 5 minutos, descontando almoço, pausas e outra zona prevista para a função; (6) estado de porta, portão e doca (aberto ou fechado) e veículo na doca; (7) câmeras no ar e gravando, com sinal de vida; (8) classificação obrigatória de cada alerta; trocar os números fictícios; ler pessoas, posto e escala do DP. Para quê: P12, P10.F6."
  - Listar `P12.F1.I01` a `I04`, `P12.F5.I01`, `P12.F5.I05`, `P12.F12.I01`, `P12.F3.I06`; alertas `A-P12-G3-01`, `A-P12-G3-04`, `A-P12-G8-02`, `A-P12-G8-03`.
  - Declarar: com 6 câmeras mede-se por setor; "fora de cobertura" não sai por pessoa; vídeo abre no Visão.
- **Regras que não pode quebrar:** RN-36; Q18, Q27, Q43, Q49, Q59; DD-82; espinha 2.12 (`reconhecimento_facial`, `pessoa_onde_esteve`, `tempo_fora_por_pessoa` desligadas).
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 8 itens (trecho na PR)
  - [ ] Dias de guarda decididos pelo dono, com data; sem decisão, `P12.F1.I04` fica "sem dado" e nada é apagado
  - [ ] `visao.md` sem campo de rosto, imagem ou identidade na contagem por zona (diff)
  - [ ] Resposta do chat do Visão e PR dele anotadas
  - [ ] Painel 12 segue "aguardando implantação" (imagem)

### Etapa 137 — Sentinela e Visão: ligar as coletas atrás das chaves jurídicas e provar
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 135, 136, 111, 115, 129, F10 (parecer e termo registrados) · **Portão do dono:** sim — migration em produção, chaves no Vault e registro do termo de ciência assinado por todos
- **Objetivo:** Ligar as fontes `sentinela` e `visao` começando pelos números de cobertura e de setor, sem nenhum dado por pessoa.
- **Entrega:** migration `<data>_fonte_sentinela_visao.sql` (duas fontes, contratos, `coleta-sentinela`, `coleta-visao`); segredos `promo360_leitura_sentinela`, `promo360_hmac_sentinela`, `promo360_leitura_visao`, `promo360_hmac_visao`; `docs/plano/provas/sentinela.md` e `visao.md`.
- **Como fazer:**
  - Repetir o padrão da etapa 111 para cada fonte.
  - Ligar primeiro `P11.F1.I01` (agentes ativos), `P11.F1.I02` (agentes parados), `P12.F1.I01` (câmeras no ar), `P12.F1.I03` (gravação funcionando), `P12.F5.I01` (pessoas por zona), `P12.F12.I01` (postos críticos descobertos).
  - Alertas críticos por `receber-aviso`: `A-P12-G3-01`, `A-P12-G3-04` (máquina em uso sem operador, vai ao WhatsApp desde o primeiro dia) e `A-P11-G3-02`; os demais nascem na fase de silêncio.
  - Indicador por pessoa só grava quando a chave correspondente de `config.chave` estiver ligada; desligada, a coleta descarta e registra em `ingestao.rejeitado`.
  - Prova: agentes ativos no Sentinela e câmeras no ar no Visão × painéis 11 e 12.
- **Regras que não pode quebrar:** RN-36; Q18, Q43, Q67; espinha 2.2, 2.6, 2.12; alerta só vai ao WhatsApp com segundo sinal, salvo segurança física.
- **Checklist de conclusão:**
  - [ ] Migration e RLS testadas em Postgres descartável (saída na PR)
  - [ ] Teste: com as cinco chaves desligadas, nenhuma linha por pessoa de Sentinela ou Visão entra em `medida.valor_atual` (saída colada)
  - [ ] `provas/sentinela.md` e `provas/visao.md`: cobertura igual nas duas pontas
  - [ ] Painéis 11 e 12 abrem por "X de Y" e mostram cinza sem dado, nunca verde (imagens)
  - [ ] Nenhuma imagem, vídeo ou print guardado (`select count(*) from storage.objects` = 0)
  - [ ] Registro do termo e do parecer anexado em `config.chave` antes de ligar qualquer chave
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 138 — Kit de tarefas: pedir a publicação de criação e mudança e ligar as tarefas delegadas
- **Fase:** F5 · **Onda:** E · **Tipo:** integração
- **Depende de:** 109, 115, F3 (`ingestao.registrar_evento`) · **Portão do dono:** sim — migration em produção
- **Objetivo:** Fazer as tarefas do quadro de cada sistema chegarem ao painel com quem delegou, sem base própria de tarefas.
- **Entrega:** `docs/contratos/tarefas.md`; linha no mural; migration `<data>_eventos_tarefas.sql` (tratamento dos tipos `tarefa.*`); `docs/plano/provas/tarefas.md`.
- **Como fazer:**
  - Registrar no mural: "PEDIDO Promo 360 → kit de tarefas (`Promo_Tarefas_Integra-o_Sistemas`) e cada sistema que hospeda quadro: (1) publicar de fato `tarefa.criada` e `tarefa.atualizada` com quem delegou (`criado_por_id`), responsável, time, criada em, iniciada em, prazo, quadro e coluna, tempo gasto e pedido ligado; (2) dizer quem reabriu em `tarefa.reaberta`; (3) hora do fato e hora do registro; (4) incluir 'Promo_360' em `destinos` dos contratos `tarefa.*`; (5) visão de diretoria na leitura de tarefas. Sem carga do passado. Para quê: P10.F5, P01.F1.I03."
  - Mapear `P10.F5.I01` a `I06` e `P01.F1.I03`; alerta `A-P10-G0-17`.
  - Régua: tarefa atrasada chega à direção com 2 dias úteis de atraso; risco iminente com 3. Tarefa criada para si não conta.
  - O botão "delegar" abre o quadro do sistema dono pelo `referencia_abrir`.
  - Prova: abertas por pessoa em um sistema dono × `P10.F5.I03`.
- **Regras que não pode quebrar:** Q4, Q40, Q57; seção 7.2 de `MELHORIAS-E-DECISOES.md` (+2 dias, risco iminente +3); espinha 2.1.
- **Checklist de conclusão:**
  - [ ] Linha no mural com os 5 itens e resposta do chat do kit anotada
  - [ ] Migration testada em Postgres descartável, com evento repetido e fora de ordem (saída colada)
  - [ ] Teste da régua: atraso de 2 dias úteis entra em `alerta.atencao`; de 1 dia não entra
  - [ ] `provas/tarefas.md`: `P10.F5.I03` igual nas duas pontas
  - [ ] Botão "delegar" só abre o link do sistema dono, sem gravar nada (teste de componente, saída colada)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 139 — Pedir a cada sistema a tela da própria fila de integração e ligá-la ao painel Sistemas
- **Fase:** F5 · **Onda:** C · **Tipo:** integração
- **Depende de:** 109, 129, F3 (`ingestao.saude_fonte`) · **Portão do dono:** sim — migration em produção
- **Objetivo:** Cumprir a Q68: cada sistema reprocessa a própria fila na própria tela; o painel Sistemas só mostra a saúde e abre essa tela.
- **Entrega:** linha no mural por sistema; migration `<data>_fonte_url_fila.sql` (coluna `ingestao.fonte.url_fila`); `api.saude_fontes()` devolvendo o link; `docs/plano/provas/filas.md`.
- **Como fazer:**
  - Registrar no mural, para os 12 produtores e para o kit: "PEDIDO Promo 360: (1) tela simples da fila de integração do seu sistema, com enviadas, confirmadas, rejeitadas, idade do item mais antigo e o botão 'reenviar'; (2) publicar na porta `indicadores-360` a saúde da fila (os mesmos quatro números) e o endereço da tela. O Promo 360 só lê e abre a sua tela; não reprocessa nada. Para quê: P13.F2."
  - Guardar o endereço em `ingestao.fonte.url_fila`; `useSaudeFontes()` entrega o link ao painel 13.
  - Mapear `P13.F2.I01` (ligações paradas), `P13.F2.I02` (enviadas contra entregues), `P13.F2.I03` (idade do dado mais antigo), `P13.F2.I04` (rejeitadas), `P13.F2.I06`; alertas `A-P13-G0-02` e `A-P13-G0-08`.
  - Erro há mais de 30 minutos sai pelo Zapp para a TI.
  - Sem tela no dono: o item mostra "aguardando implantação" e o botão fica oculto.
- **Regras que não pode quebrar:** Q4, Q28, Q68; espinha 2.1, 2.6; nenhum botão "reenviar" no Promo 360.
- **Checklist de conclusão:**
  - [ ] Linhas no mural (contagem com `grep`) e respostas anotadas em `PEDIDOS-AOS-DONOS.md`
  - [ ] Migration testada em Postgres descartável (saída na PR)
  - [ ] `grep -ri "reenviar\|reprocessar" src` só em texto de ajuda, sem ação
  - [ ] Imagem do painel 13: fonte com link abre a tela do dono; fonte sem link mostra "aguardando implantação"
  - [ ] `provas/filas.md`: idade do item mais antigo em um sistema × `P13.F2.I03`
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 140 — Gerar do banco a matriz indicador × fonte × estado da ligação
- **Fase:** F5 · **Onda:** F · **Tipo:** validação
- **Depende de:** 109 a 139, F4 (`medida.indicador`, `alerta.regra`) · **Portão do dono:** sim — migration da view em produção
- **Objetivo:** Fechar a fase com um retrato único, gerado do banco, do que está ligado, do que aguarda o dono e do que não tem dono.
- **Entrega:** view `api.admin_matriz_fontes` (indicador ou alerta, painel, fonte, versão do contrato, estado: ligado e provado, ligado, aguardando dono, sem dono; última coleta); `scripts/gerar-matriz-fontes.mjs`; `docs/plano/MATRIZ-FONTES.md`.
- **Como fazer:**
  - Criar a view com `security_invoker = true`, restrita a master e dev, cruzando `medida.indicador`, `alerta.regra`, `ingestao.fonte`, `ingestao.contrato` e `ingestao.execucao_coleta`.
  - O script lê a view (só leitura) e escreve o arquivo; nada é digitado à mão.
  - "Provado" exige arquivo em `docs/plano/provas/` com data; o script confere a existência.
  - Listar em seção própria os itens sem dono: chave comum de pedido, agenda de reuniões, chamados de TI, estágio de cada sistema.
  - Conferir contra as 13 fichas: todo `Pnn.Fx.Iyy` aparece uma vez.
  - Atualizar `PEDIDOS-AOS-DONOS.md` com o estado final de cada pedido.
- **Regras que não pode quebrar:** Q50 (só dono e dev), Q55; espinha 2.4, 2.5 (o arquivo fica no repositório privado; nenhuma exportação pela tela), 2.6.
- **Checklist de conclusão:**
  - [ ] View e RLS testadas em Postgres descartável; leitor comum recebe zero linha (saída colada)
  - [ ] `node scripts/gerar-matriz-fontes.mjs` roda duas vezes e gera o mesmo arquivo (saída colada)
  - [ ] Número de linhas da matriz igual ao total de indicadores e alertas das fichas (teste automático)
  - [ ] Nenhum indicador com fonte vazia; os sem dono aparecem na seção própria
  - [ ] Toda fonte "ligada e provada" tem `docs/plano/provas/<fonte>.md` (conferido pelo script)
  - [ ] Migration aplicada em produção só após o portão do dono
  - [ ] Link da PR com a matriz

## Fase F6 — Painéis 01 a 08 (etapas 141 a 180)

Entrega os oito primeiros painéis (Visão geral, Comercial, Rentabilidade, Financeiro, Compras, Estoque, Gravação, Logística), cada um em cinco etapas: dados, tela de entrada, detalhe por clique, alertas e objetivos, aceite com dado real. A especificação é a ficha `docs/paineis/fichas/NN.json`; nada entra na tela que não esteja nela.
Ordem real: onda C liga Gravação (171–175, único painel com dado real hoje, pelo Fast) e Visão geral (141–145); onda D liga os demais.
Critério de saída da fase: os oito painéis abrem pela rota própria, com todos os estados; cada número de entrada com dado tem prova "sistema dono × painel"; o que não tem dono entregando está registrado como "aguardando implantação" com o pedido no mural; margem e custo ocultos para quem não é dono nem Coordenador Comercial (Q53), provado no banco; roteiro de aceite assinado pelo dono em cada painel.
Previsões (bloco Q36) são construídas na F8; aqui a tela só reserva o lugar com `FaixaPrevisao` lendo `api.previsoes(n)`.

### Etapa 141 — Mapear e publicar os dados da Visão geral
- **Fase:** F6 · **Onda:** C · **Tipo:** banco
- **Depende de:** F2 (acesso), F3 (ingestão), F4 (motor de medidas) · **Portão do dono:** sim — aplicar a migration em produção e dar o "de acordo" na lista das 14 etapas da jornada
- **Objetivo:** Ligar os 58 indicadores da ficha 01 (7 famílias: 9, 7, 5, 10, 13, 5 e 9) a fonte e regra de cálculo, e publicar as views do painel.
- **Entrega:** `supabase/migrations/<data>_p01_dados.sql`; `docs/paineis/mapa/p01.md` (código `P01.Fx.Iyy` → fonte → regra); views `api.p01_mes`, `api.p01_jornada`; teste `supabase/tests/p01_dados.sql`.
- **Como fazer:**
  - Escrever o mapa: cada indicador com sistema dono, código do contrato e regra em `medida.recalcular`. Entrada: "Faturamento do mês contra a meta", "Caixa disponível e dias de despesa cobertos", "Margem do mês", "Orçamentos abertos em valor", "Pedidos com entrega em risco", "Semana mais apertada do caixa".
  - "Já garantido" = faturado + pedidos em carteira com entrega e nota previstas até o fim do mês; nunca regra de três por dias úteis. A faixa vem da F8.
  - `api.p01_jornada`: 14 etapas na ordem corrigida (crédito antes da formalização; nota antes da expedição), com quantidade, valor, dias, fora do tempo e gargalo.
  - Semáforo `P01.F5.*`: cinza quando a área não tem dado.
  - Margem devolvida nula a quem não tem o dado sensível `margem_custo` (Q53).
- **Regras que não pode quebrar:** Q1, Q3, Q53, Q54, Q55, Q58; seção 7.2 (ordem da jornada); espinha 2.2, 2.4, 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] `docs/paineis/mapa/p01.md` lista os 58 códigos; script de contagem contra a ficha devolve 58/58 (saída na PR)
  - [ ] Teste em Postgres descartável: `api.p01_jornada` devolve 14 linhas na ordem corrigida (saída colada)
  - [ ] Teste de RLS: usuário sem `margem_custo` recebe margem nula; sem aal2 recebe zero linhas (saída colada)
  - [ ] Área sem dado devolve estado `sem_dado`, nunca verde (consulta e resultado na PR)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 142 — Construir a tela de entrada da Visão geral
- **Fase:** F6 · **Onda:** C · **Tipo:** tela
- **Depende de:** 141, F1 (design), F4 (`api.atencao`, `api.semaforo`) · **Portão do dono:** não
- **Objetivo:** Mostrar, ao abrir, o que precisa do dono agora e os seis números do mês (Q1).
- **Entrega:** `src/paineis/01-visao-geral/Entrada.tsx`, `BarraMes.tsx`, `SemaforoAreas.tsx`, `JornadaPedido.tsx`; testes `*.test.tsx`.
- **Como fazer:**
  - Topo: `ListaAtencao` com `useAtencao()`, até 7 itens, cada linha com o que houve, valor em jogo, prazo, responsável, idade e botão para o sistema dono.
  - Seis `CartaoNumero` com `useEntrada(1)`; o primeiro usa `BarraMes` (faturado, já garantido, faixa, meta e marca de "onde deveria estar hoje"); a faixa vem de `FaixaPrevisao` (F8) e fica "histórico em formação" até lá.
  - `SemaforoAreas`: 13 áreas com `Semaforo` e o número-chave de cada uma; clique abre o painel da área.
  - `JornadaPedido`: `BarraEtapas` com as 14 etapas de `api.p01_jornada` e um único destaque de gargalo.
  - Cartão de margem mostra "sem permissão" para quem não tem `margem_custo`.
- **Regras que não pode quebrar:** Q1, Q4, Q10, Q53, Q54, Q57; seção 2 (origem e hora em cada número; cinza nunca verde); espinha 2.4 e 2.5.
- **Checklist de conclusão:**
  - [ ] Imagens da tela em tema claro e escuro anexadas à PR
  - [ ] Testes cobrem os estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`, saída colada)
  - [ ] Cada cartão exibe `SeloOrigem` com fonte e hora (teste que falha sem o selo)
  - [ ] `ListaAtencao` é o primeiro bloco do DOM da rota e nunca mostra mais de 7 itens (teste)
  - [ ] `npm run typecheck`, `lint` e `build` verdes (saída colada)

### Etapa 143 — Abrir o detalhe por clique da Visão geral
- **Fase:** F6 · **Onda:** C · **Tipo:** tela
- **Depende de:** 142 · **Portão do dono:** não
- **Objetivo:** Dar acesso, por clique, às 7 famílias da ficha 01 e ao item no sistema dono.
- **Entrega:** `src/paineis/01-visao-geral/Detalhe.tsx`, `GavetaItem.tsx`, `EmAcompanhamento.tsx`, `PreviaResumo8h.tsx`; testes.
- **Como fazer:**
  - Uma seção por família, com a pergunta de negócio como título e `TabelaIndicadores` (`useIndicadores(1, recorte, periodo)`).
  - `MigalhasNivel` empresa → departamento → colaborador; `useRecorte()` com cliente, ramo, produto e `SeletorEmpresa` (previsão sobre orçamento por empresa sai marcada "estimativa", Q65).
  - `Gaveta` em cada item de atenção, etapa da jornada e área do semáforo, com `referencia_abrir`; o botão "Delegar" abre o quadro de tarefas do sistema dono (Q57), sem gravar.
  - "Em acompanhamento": itens delegados com dono e data.
  - Família "Como o ano está indo": `Tendencia` com "histórico em formação" (Q55).
  - `PreviaResumo8h`: os nove blocos da família 7, só leitura.
  - No nível pessoa, abre a ficha do colaborador (F7) com as regras da Q41.
- **Regras que não pode quebrar:** Q4, Q7/Q31, Q41, Q55, Q57, Q65; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] As 7 famílias aparecem com os 58 indicadores (teste conta contra a ficha)
  - [ ] Nenhum botão dispara escrita: teste confirma que a gaveta só gera links e que não há chamada de `insert`, `update` ou `rpc` de gravação
  - [ ] Série de 12 meses sem dado mostra "histórico em formação" (imagem)
  - [ ] Estados vazio, carregando, erro e sem permissão testados; tema claro e escuro (imagens)
  - [ ] Não existe botão de exportar, baixar, copiar ou imprimir (busca no código, saída colada)

### Etapa 144 — Ligar alertas e objetivos da Visão geral
- **Fase:** F6 · **Onda:** C · **Tipo:** regra
- **Depende de:** 141, F4 (motor de alertas) · **Portão do dono:** sim — aplicar a migration e, ao fim do silêncio, escolher quais alertas vão ao WhatsApp
- **Objetivo:** Ativar os 5 alertas da ficha 01 e os 4 OKRs.
- **Entrega:** `supabase/migrations/<data>_p01_alertas_metas.sql`; teste `supabase/tests/p01_alertas.sql`.
- **Como fazer:**
  - Ligar em `alerta.regra` (`A-P01-*`) os 5 alertas, todos "na hora": "Pedido que não chega no prazo" (folga < 0, confirmada por 30 min), "Caixa abaixo do mínimo" (próximas 4 semanas), "Área em vermelho sem dono" (2 h úteis), "Sistema-fonte fora do ar" (5 min, Q29; não 15) e "Item envelhecendo na lista de atenção" (2 dias úteis).
  - Gravar limites em `config.limite_alerta`, com "proposta inicial" onde a ficha diz.
  - `alerta.atencao`: um item por causa, máximo 7, não some por "lido"; tarefa delegada entra com 2 dias de atraso e vira risco com 3; herdar "entregas paradas", "contas da semana" e "entregue sem faturamento" (seção 7.5).
  - `config.destinatario_aviso`: dono; fonte fora do ar também para a TI (Q68).
  - `alerta.fase_silencio`: 2 a 4 semanas só no painel (Q67).
  - `config.meta`: 4 OKRs com valor nulo ("[SUA META]"); vencidos contados a 15 dias.
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q67, Q68; RN-09; seção 2 ("Precisa da sua atenção"); espinha 2.6.
- **Checklist de conclusão:**
  - [ ] `select count(*) from alerta.regra where codigo like 'A-P01-%'` = 5, com limite e destinatário (saída colada)
  - [ ] Teste: 9 causas simultâneas geram no máximo 7 itens, um por causa, e marcar como lido não remove (saída)
  - [ ] Teste: em silêncio a ocorrência nasce e nenhuma linha entra em `alerta.entrega` (saída)
  - [ ] OKRs sem valor aparecem "[SUA META]" na tela (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 145 — Fazer o aceite da Visão geral com dado real
- **Fase:** F6 · **Onda:** C · **Tipo:** validação
- **Depende de:** 141, 142, 143, 144, 175 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar cada número de entrada contra o sistema dono e registrar o que segue "aguardando implantação".
- **Entrega:** `docs/aceite/p01-visao-geral.md` (provas, pendências, roteiro); linhas no mural.
- **Como fazer:**
  - Para cada um dos 6 números de entrada: consulta de leitura no sistema dono × valor em `api.entrada(1)`, mesma hora e período. Onde o dono não entrega (Finance e Champions hoje), registrar "aguardando implantação" e o pedido no mural: "Finance: publicar notas, saldo por conta com data de conciliação, a receber e a pagar"; "Champions: devolver o status de cada etapa e criar a data do evento".
  - Conferir a área Gravação do semáforo e a etapa "gravação" da jornada contra o Fast.
  - Entrar como master, como leitor liberado sem `margem_custo` e como leitor não liberado.
  - Roteiro com o dono: abrir, ler a lista de atenção, clicar numa área, abrir um item no sistema dono, trocar tema e empresa.
- **Regras que não pode quebrar:** Q51, Q53, Q55; espinha 2.3, 2.4, 2.9; produção só leitura.
- **Checklist de conclusão:**
  - [ ] Tabela "sistema dono × painel" com os 6 números: valor, hora, diferença ou "aguardando implantação" com link do pedido no mural
  - [ ] Semáforo de Gravação igual ao número do Fast (consulta e imagem)
  - [ ] Três perfis testados em produção, com imagem; leitor sem `margem_custo` não vê margem; não liberado não abre a rota
  - [ ] Nenhuma área sem dado aparece verde (imagem do semáforo)
  - [ ] Roteiro executado com o dono e resultado anotado (data e decisão)

### Etapa 146 — Mapear e publicar os dados do Comercial
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Champions, Gifts, Promo Design, Singu, Zapp) · **Portão do dono:** sim — aplicar a migration; confirmar a definição de "ex-cliente" e se a conversão de 30% é em quantidade ou valor
- **Objetivo:** Ligar os 41 indicadores da ficha 02 (6 famílias: 7, 7, 7, 7, 7 e 6) e publicar as views.
- **Entrega:** `supabase/migrations/<data>_p02_dados.sql`; `docs/paineis/mapa/p02.md`; views `api.p02_funil`, `api.p02_relogio_orcamento`, `api.p02_carteira`; teste `supabase/tests/p02_dados.sql`.
- **Como fazer:**
  - Mapear os 41 códigos `P02.Fx.Iyy`. Entrada: "Realizado contra a meta do mês", "Tempo do pedido do cliente até o orçamento enviado", "Conversão de orçamentos", "Orçamentos em aberto e sem retorno", "Ticket médio", "Vendas nos próximos 30 dias e cobertura da meta" (este vem da F8).
  - Conversão = fechados ÷ (fechados + perdidos), por mês de envio, em quantidade e valor; "sem decisão" é desfecho próprio, fora da conta.
  - Relógio em quatro pedaços, em mediana e pior quarto, em horas úteis (08h–18h, feriados do DP).
  - Realizado = pedido fechado, com o faturado ao lado; ticket sempre com a mediana.
  - Carteira: ativo, ex-cliente, prospect, corte de 180 dias (DD-41); nunca "inativo".
  - Motivo de perda vem do Champions; revisões de layout, do Promo Design; metas, do Champions.
  - Indicadores que dependem da data do evento ficam `aguardando` (Q58).
  - "Vendas abaixo do piso" e "Comissão sobre a margem" só para `margem_custo` (Q53).
- **Regras que não pode quebrar:** Q20, Q53, Q54, Q58, Q65; DD-41, DD-21, DD-150; seção 7.2; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa com 41/41 códigos (script, saída colada)
  - [ ] Teste: orçamento vencido em silêncio cai em "sem decisão" e não altera a conversão (saída)
  - [ ] Teste: tempos devolvem mediana e pior quarto; nenhuma coluna de média de tempo (saída)
  - [ ] Teste de RLS: sem `margem_custo`, piso e comissão sobre margem vêm nulos (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 147 — Construir a tela de entrada do Comercial
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 146, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar os seis números do Comercial e o relógio do orçamento em quatro pedaços.
- **Entrega:** `src/paineis/02-comercial/Entrada.tsx`, `RelogioOrcamento.tsx`, `FunilOrcamentos.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(2)`. "Realizado contra a meta" traz a marca de onde deveria estar hoje e o faturado ao lado. "Ticket médio" mostra média e mediana no mesmo cartão.
  - `RelogioOrcamento`: quatro trechos (pedido do cliente → orçamento enviado; espera pela arte; decisão do cliente; aprovação → formalização), cada um com mediana e pior quarto; o trecho do cliente aparece à parte.
  - `FunilOrcamentos`: três desfechos lado a lado — fechado, perdido, sem decisão.
  - Sexto cartão: `FaixaPrevisao` de `usePrevisoes(2)`; enquanto a F8 não entrega, "histórico em formação".
  - Estado geral do painel "aguardando implantação" enquanto o Champions só tiver dado de teste.
- **Regras que não pode quebrar:** Q10, Q54, Q55; seção 3.2 (mediana, não média; sem meta copiada de mercado); espinha 2.4, 2.10.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro na PR
  - [ ] Teste: o cartão de ticket não renderiza sem a mediana
  - [ ] Teste: `RelogioOrcamento` mostra 4 trechos com mediana e pior quarto, e "sem dado" por trecho quando falta fonte
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão testados (`npm run test`)
  - [ ] Origem e hora em todos os cartões (teste)

### Etapa 148 — Abrir o detalhe por clique do Comercial
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 147, F7 (comparação entre pessoas) · **Portão do dono:** sim — liberar a quem o comparativo entre vendedores aparece
- **Objetivo:** Descer as 6 famílias até o vendedor, com recortes e comparação nas regras da Q41.
- **Entrega:** `src/paineis/02-comercial/Detalhe.tsx`, `MotivosPerda.tsx`, `CarteiraClientes.tsx`, `CalendarioDatas.tsx`; testes.
- **Como fazer:**
  - Seis seções com `TabelaIndicadores`; `MigalhasNivel` empresa → equipe → vendedor; recortes cliente, ramo, produto e empresa emissora (orçamento não tem empresa: só o total, Q65).
  - `MotivosPerda`: perdidos por motivo, em quantidade e valor, com a fatia "outros".
  - `CarteiraClientes`: ativos, novos, ex-clientes que voltaram, em risco, concentração (maior, 5 e 10 maiores) e "recompra do mesmo evento" (`aguardando` até existir a data do evento).
  - `CalendarioDatas`: só leitura; o preenchimento do primeiro ano é feito na administração (F9).
  - `ComparacaoLadoALado` com `useComparacao`: valor da pessoa, posição, média e melhor do grupo; posição só em grupo de 5 ou mais e amostra de 20 ou mais; abaixo disso, pessoa × meta × ela mesma; nunca em tela coletiva.
  - `Gaveta` de orçamento e de pedido com botão para o Champions ou o Gifts.
- **Regras que não pode quebrar:** Q7/Q31, Q41, Q53, Q57, Q65; DD-41; seção 8.4; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] 41 indicadores visíveis nas 6 famílias (teste contra a ficha)
  - [ ] Teste: grupo com 4 pessoas não mostra posição; com 5 e amostra 20, mostra
  - [ ] Usuário sem liberação de comparação não vê outras pessoas (teste de RLS em `api.comparacao`, saída)
  - [ ] A palavra "inativo" não aparece no painel (busca no código, saída)
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro

### Etapa 149 — Ligar alertas e objetivos do Comercial
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 146, F4 · **Portão do dono:** sim — aplicar a migration; decidir se "pedido de orçamento sem resposta" passa de 1 dia útil para 8 horas úteis
- **Objetivo:** Ativar os 20 alertas da ficha 02 e os 4 OKRs.
- **Entrega:** `supabase/migrations/<data>_p02_alertas_metas.sql`; teste `supabase/tests/p02_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P02-*`: 6 "na hora" — "Pedido de orçamento sem resposta", "Orçamento urgente parado", "Orçamento grande sem acompanhamento", "Venda abaixo do piso sem autorização", "Grande cliente sumindo", "Meta do mês em risco"; 13 no resumo das 8h; 1 só no painel ("Mês dependente de um negócio").
  - Limites em `config.limite_alerta` como a ficha traz, marcados "proposta inicial"; fixos por regra: "outros" acima de 15% das perdas e piso de 2× o custo (aviso, não bloqueio).
  - Alertas que dependem da data do evento ou de 3 e 12 meses de dado nascem desligados, com o motivo visível.
  - `config.destinatario_aviso`: dono; "Venda abaixo do piso" só dono e Coordenador Comercial (Q53).
  - `alerta.fase_silencio` (Q67).
  - `config.meta`: 4 OKRs; já escritas pelo dono: orçamento em 8 horas úteis e conversão acima de 30%; closer R$ 400 mil e 30 pedidos por mês; as demais "[SUA META]".
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q53, Q58, Q67; DD-150; seção 7.1 (Q40).
- **Checklist de conclusão:**
  - [ ] `alerta.regra` com 20 códigos `A-P02-%`: 6 na hora, 13 resumo, 1 painel (consulta e saída)
  - [ ] Teste: alerta dependente da data do evento não dispara e mostra "aguardando campo" (saída)
  - [ ] Teste: aviso de piso nunca tem destinatário fora de dono e Coordenador Comercial (saída)
  - [ ] Metas escritas aparecem com valor; as demais com "[SUA META]" (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 150 — Fazer o aceite do Comercial com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 146, 147, 148, 149 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar os seis números de entrada contra Champions, Gifts e Finance, e registrar pendências.
- **Entrega:** `docs/aceite/p02-comercial.md`; linhas no mural.
- **Como fazer:**
  - Para cada número de entrada, consulta de leitura no dono × `api.entrada(2)`. Escolher 5 orçamentos reais e refazer à mão o relógio dos quatro pedaços.
  - Enquanto o Champions tiver só dado de teste, o painel fica "aguardando implantação"; registrar no mural: "Champions: motivo de perda e desfecho (ganho, perdido, sem decisão) obrigatórios; campo data do evento; publicar orçamento e pedido com valor, etapa, vendedor, datas e empresa emissora"; "Gifts: orçamento aberto com valor, validade, envio e último contato"; "Promo Design: rodadas e versões de layout"; "Singu: ramo e grupo econômico"; "Zapp: momento do pedido de orçamento".
  - Conferir quem vê: master; leitor liberado sem `margem_custo`; leitor sem comparação liberada.
  - Roteiro com o dono: ler os seis números, abrir o relógio, descer até um vendedor, abrir um orçamento no sistema dono.
- **Regras que não pode quebrar:** Q51, Q53, Q55, Q41; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] Tabela dono × painel dos 6 números, com hora e diferença, ou "aguardando implantação" com link do mural
  - [ ] 5 orçamentos conferidos à mão no relógio (planilha no documento de aceite, sem dado pessoal)
  - [ ] Imagens dos três perfis; custo, piso e margem ocultos para quem não pode
  - [ ] Lista do que ficou "aguardando" (data do evento, recompra, sazonalidade) com o dono responsável
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 151 — Mapear e publicar os dados da Rentabilidade
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Finance, Supply, Fast, Loggi, Lalamove, Champions, Gifts) · **Portão do dono:** sim — aplicar a migration e dar o "de acordo" no piso (Q47) e no rateio (Q48)
- **Objetivo:** Ligar os 40 indicadores da ficha 03 (6 famílias: 7, 7, 7, 7, 6 e 6) com margem em três estados, e trancar o painel no banco.
- **Entrega:** `supabase/migrations/<data>_p03_dados.sql`; `docs/paineis/mapa/p03.md`; views `api.p03_cascata`, `api.p03_margem_item`, `api.p03_frete`; teste `supabase/tests/p03_dados.sql`.
- **Como fazer:**
  - Mapear os 40 códigos. Entrada: "Margem de contribuição do mês", "Perda de margem", "Pedidos com margem negativa", "Frete total sobre a receita e recuperação de frete", "Desconto médio concedido", "Custo de urgência e retrabalho".
  - Coluna `estado_margem`: prevista (orçamento), provisória (pedido em andamento), fechada (entregue com custos lançados). Perda de margem só sobre fechada.
  - `api.p03_cascata`: preço de tabela (custo × 2,15) → desconto → impostos → produto e frete de compra → gravação e manuseio → frete de entrega líquido → comissão e custo financeiro → retrabalho e perdas → margem.
  - `api.p03_margem_item`: a mesma conta por linha do pedido.
  - Frete: interno = corrida Lalamove em São Paulo; externo = transportadora; assumido = real − cobrado, piso zero; rateio por peso, por valor só quando cobrado como percentual (DD-112); recuperação = cobrado ÷ pago; por pedido e por produto.
  - RLS: `acesso.pode_ver_painel(3)` verdadeiro só para dono e Coordenador Comercial; trava que impede liberar a outro.
- **Regras que não pode quebrar:** Q33, Q46, Q53, Q54, Q65; DD-112, DD-150, DD-56; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 40/40 (script, saída)
  - [ ] Teste: tentar liberar o painel 3 a um leitor comum falha com erro; leitor recebe zero linhas nas três views (saída)
  - [ ] Teste: pedido sem custo lançado fica "provisória" e fora da perda de margem (saída)
  - [ ] Teste: soma do frete rateado por peso nos itens = frete do pedido; assumido nunca negativo (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 152 — Construir a tela de entrada da Rentabilidade
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 151, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar quanto sobra de cada real vendido, dizendo sempre se a margem é prevista, provisória ou fechada.
- **Entrega:** `src/paineis/03-rentabilidade/Entrada.tsx`, `SeloMargem.tsx`, `CascataMes.tsx`, `PedidosNegativos.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(3)`; todo número de margem carrega `SeloMargem` (`Pilula` com um dos três estados).
  - `CascataMes`: componente `Cascata` com os degraus de `api.p03_cascata` somados no mês, do preço de tabela à margem de contribuição.
  - Cartão de frete: frete total sobre a receita e, ao lado, recuperação de frete; abaixo de 100% a legenda diz "a empresa banca a diferença".
  - `PedidosNegativos`: lista com prejuízo e causa principal; cada linha abre a gaveta do pedido (etapa 153).
  - Rota guardada por `usePermissoes()`: quem não é dono nem Coordenador Comercial vê `EstadoVazio` "sem permissão" e o item some do trilho lateral.
  - Painel "aguardando implantação" enquanto nenhum sistema publicar margem.
- **Regras que não pode quebrar:** Q10, Q53, Q54; seção 3.3 (três estados; mediana ao lado da média); espinha 2.4, 2.5.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro
  - [ ] Teste: nenhum número de margem renderiza sem `SeloMargem`
  - [ ] Teste: leitor comum não vê a rota nem o item de navegação
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Origem e hora em cada cartão; nenhum valor fixo no código (busca, saída)

### Etapa 153 — Abrir o detalhe por clique da Rentabilidade
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 152 · **Portão do dono:** não
- **Objetivo:** Descer a margem até o item do pedido e mostrar frete por pedido e por produto.
- **Entrega:** `src/paineis/03-rentabilidade/Detalhe.tsx`, `GavetaPedido.tsx`, `FretePedidoProduto.tsx`, `CurvaLucro.tsx`; testes.
- **Como fazer:**
  - Seis seções com `TabelaIndicadores`; níveis empresa → equipe → vendedor; recortes cliente, ramo, produto, item do pedido e empresa emissora (margem por empresa só para pedido formalizado, Q65).
  - Margem por vendedor, cliente, ramo e produto com média e mediana lado a lado; por vendedor, valor, posição, média e melhor do grupo (Q41, travas de grupo 5 e amostra 20).
  - `GavetaPedido`: `Cascata` do pedido, linhas de `api.p03_margem_item` com a linha deficitária destacada, `SeloMargem` e botão para o Finance ou o Champions.
  - `FretePedidoProduto`: estimado, real, cobrado e assumido; interno (Lalamove) separado de externo (transportadora); frete urgente; cotado × pago por transportadora.
  - `CurvaLucro` e custo de servir: "histórico em formação" até 12 meses (Q55).
  - "Custo médio de processar um pedido" lê `config.parametro`; sem valor, "Pedidos pequenos" fica "sem dado".
- **Regras que não pode quebrar:** Q7/Q31, Q41, Q46, Q53, Q55, Q57; DD-112; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] 40 indicadores nas 6 famílias (teste contra a ficha)
  - [ ] Teste: pedido positivo com um item negativo destaca a linha na gaveta
  - [ ] Teste: frete interno e externo nunca somados sem rótulo; nenhum indicador de veículo próprio (busca, saída)
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem o sistema dono (teste)

### Etapa 154 — Ligar alertas e objetivos da Rentabilidade
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 151, F4 · **Portão do dono:** sim — aplicar a migration e definir o valor de "pedido grande"
- **Objetivo:** Ativar os 13 alertas da ficha 03 e os 4 OKRs, sem vazar margem em aviso.
- **Entrega:** `supabase/migrations/<data>_p03_alertas_metas.sql`; teste `supabase/tests/p03_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P03-*`: 4 "na hora" — "Pedido nascendo com prejuízo", "Margem caindo no caminho" (10 pontos, proposta inicial), "Compra mais cara que o orçado" (10%, proposta inicial), "Retrabalho em pedido grande" (sugestão: 10% maiores pedidos do trimestre, até o dono definir); 9 no resumo das 8h.
  - Limites em `config.limite_alerta`; fixo por regra: piso de 2× o custo. "Cliente grande e magro" nasce desligado até 12 meses de dado.
  - `config.destinatario_aviso`: somente dono e Coordenador Comercial; restrição no banco impede outro destinatário em regra `A-P03-%`. O bloco de margem do resumo das 8h só entra para esses dois.
  - `alerta.fase_silencio` (Q67).
  - `config.meta`: 4 OKRs, todos "[SUA META]".
- **Regras que não pode quebrar:** Q15, Q53, Q67; DD-150; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 13 códigos `A-P03-%`: 4 na hora, 9 resumo (consulta e saída)
  - [ ] Teste: inserir destinatário leitor comum em regra `A-P03-%` falha (saída)
  - [ ] Teste: resumo das 8h montado para leitor comum não contém margem nem custo (saída)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 155 — Fazer o aceite da Rentabilidade com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 151, 152, 153, 154 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar a margem de pedidos reais de ponta a ponta e a tranca de acesso.
- **Entrega:** `docs/aceite/p03-rentabilidade.md`; linhas no mural.
- **Como fazer:**
  - Escolher 5 pedidos entregues e refazer a cascata à mão com os valores do Finance, Supply, Fast e Loggi; comparar com `api.p03_cascata` e com cada número de entrada do mês.
  - Enquanto ninguém publica margem, registrar "aguardando implantação" e os pedidos no mural: "Finance: margem por pedido com receita líquida, impostos e custos lançados"; "Supply: custo real e frete de compra por pedido e item"; "Loggi: frete interno com pedido, quilometragem e custo, e frete final"; "Fast: custo de gravação e causa do erro"; "Gifts: preço de tabela e margem prevista"; "Champions: desconto, frete cobrado e comissão"; "sem dono: chave comum de pedido".
  - Entrar como dono, como Coordenador Comercial e como leitor comum com todos os outros painéis liberados.
  - Roteiro com o dono: ler a margem com o selo, abrir um pedido negativo, ver o item deficitário e o frete.
- **Regras que não pode quebrar:** Q51, Q53, Q55; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] 5 pedidos com cascata manual × painel, degrau a degrau, ou "aguardando implantação" com link do mural
  - [ ] Tabela dono × painel dos 6 números de entrada
  - [ ] Leitor comum: rota, navegação, views e avisos sem margem (imagens e consulta)
  - [ ] Lista do que ficou "aguardando" por fonte
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 156 — Mapear e publicar os dados do Financeiro
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Finance, Champions, Supply, DP) · **Portão do dono:** sim — aplicar a migration, definir o caixa mínimo e escrever a definição dos quatro controles
- **Objetivo:** Ligar os 51 indicadores da ficha 04 (sete famílias: 7, 7, 6, 7, 7, 7 e 6; mais o bloco Controles, 4) e publicar as views.
- **Entrega:** `supabase/migrations/<data>_p04_dados.sql`; `docs/paineis/mapa/p04.md`; views `api.p04_caixa_13_semanas`, `api.p04_impostos`, `api.p04_controles`; teste `supabase/tests/p04_dados.sql`.
- **Como fazer:**
  - Mapear os 51 códigos. Entrada: "Caixa disponível e dias de caixa", "Semana mais apertada das próximas 13", "A receber: total e vencido", "A pagar em 7 e em 30 dias", "Faturamento e margem do mês", "Impostos: pagos no mês e a pagar em 30 dias".
  - Caixa livre = disponível − imposto apurado − folha − comissão − compras comprometidas de 30 dias; dias de caixa = disponível ÷ saída média diária de 90 dias; selo "conciliado até".
  - Inadimplência conta vencido há mais de 15 dias (RN-09). Crédito: 2 horas úteis, antes da formalização (RN-07). Comissão: provisionada na formalização, firme em 15 dias, estorno só por cancelamento (DD-21).
  - Impostos em três estados (guia emitida, apurado, estimado), nunca somados sem rótulo; sem ficha tributária, `aguardando_contador`.
  - Todo número por `nucleo.empresa_emissora` e consolidado (Q54); transferência entre empresas em linha própria.
  - `api.p04_controles`: pedido formalizado sem pagamento, comissão sobre pedido cancelado, desconto acima da alçada (10%), venda abaixo de 2× o custo.
  - Margem e resultado nulos sem `margem_custo` (Q53).
- **Regras que não pode quebrar:** Q53, Q54, Q56, Q65; RN-07, RN-09, DD-21, DD-150; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 51/51 (script, saída)
  - [ ] Teste: título vencido há 14 dias fora, há 16 dentro da inadimplência (saída)
  - [ ] Teste: empresa sem dado devolve `aguardando_implantacao`; consolidado = soma das empresas menos transferências (saída)
  - [ ] Teste de RLS: sem `margem_custo`, margem e resultado nulos; sem aal2, zero linhas (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 157 — Construir a tela de entrada do Financeiro
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 156, F1 · **Portão do dono:** não
- **Objetivo:** Responder de relance: tenho caixa, estou recebendo, quanto sai e quanto vai ao governo.
- **Entrega:** `src/paineis/04-financeiro/Entrada.tsx`, `CaixaLivre.tsx`, `FluxoTrezeSemanas.tsx`, `ImpostosTresEstados.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(4)`; `SeletorEmpresa` no topo vale para todos; empresa sem cadastro no Finance mostra "aguardando implantação".
  - `CaixaLivre`: caixa disponível, as quatro deduções e o caixa livre, com o selo "conciliado até" de cada conta.
  - `FluxoTrezeSemanas`: saldo semana a semana de `api.p04_caixa_13_semanas`, linha do caixa mínimo, a semana mais apertada destacada e a data em que cruza o mínimo; semanas 9 a 13 rotuladas "quase só premissa". O cálculo e a faixa vêm da F8; sem ela, mostra só títulos lançados, rotulados "fato".
  - `ImpostosTresEstados`: guia emitida, apurado, estimado, em três colunas com rótulo; sem ficha, cartão cinza "aguardando contador".
  - "Faturamento e margem do mês": margem com "sem permissão" para quem não tem `margem_custo`; marcador do ponto de equilíbrio.
- **Regras que não pode quebrar:** Q10, Q53, Q54, Q36 (só leitura do que a F8 guarda); espinha 2.4, 2.5.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro
  - [ ] Teste: trocar a empresa no seletor muda os seis cartões; "todas" mostra o consolidado
  - [ ] Teste: impostos nunca aparecem como um total único sem os três rótulos
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Caixa sempre com o selo "conciliado até" e origem e hora (teste)

### Etapa 158 — Abrir o detalhe por clique do Financeiro
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 157 · **Portão do dono:** não
- **Objetivo:** Dar acesso às sete famílias e ao bloco Controles, com item aberto no Finance.
- **Entrega:** `src/paineis/04-financeiro/Detalhe.tsx`, `VencidosPorIdade.tsx`, `FilaCredito.tsx`, `ComissoesAPagar.tsx`, `BlocoControles.tsx`; testes.
- **Como fazer:**
  - Sete seções com `TabelaIndicadores`; níveis empresa → centro de custo → colaborador; recortes cliente, ramo, pedido, fornecedor, tributo e empresa emissora.
  - `VencidosPorIdade`: faixas 1–15, 16–30, 31–60, 61–90 e mais de 90 dias; inadimplência a partir de 15.
  - `FilaCredito`: pedidos aguardando decisão, com horas úteis paradas contra as 2 horas da regra.
  - `ComissoesAPagar`: por vendedor, com data de formalização e data em que fica firme.
  - `BlocoControles`: os quatro controles da Q56 em lista, cada linha com pedido, valor, quem autorizou e botão para o sistema dono; os dois que expõem custo e desconto seguem a Q53.
  - Família "Posso confiar nesses números?": conciliação pendente, notas sem boleto, lançamentos sem categoria, dia do fechamento.
  - `Gaveta` de título, guia e pedido com botão para o Finance.
- **Regras que não pode quebrar:** Q4/Q57, Q7/Q31, Q53, Q54, Q56; RN-07, RN-09, DD-21; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] 51 indicadores nos 8 blocos (teste contra a ficha)
  - [ ] Teste: `BlocoControles` lista os 4 controles; leitor sem `margem_custo` não vê "venda abaixo de 2× o custo"
  - [ ] Teste: fila de crédito mede horas úteis (pedido de sexta 17h30 conta 30 min até segunda 08h)
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem o Finance ou o sistema dono (teste)

### Etapa 159 — Ligar alertas e objetivos do Financeiro
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 156, F4 · **Portão do dono:** sim — aplicar a migration, informar o caixa mínimo e confirmar o canal dos cinco alertas "só no painel"
- **Objetivo:** Ativar os 26 alertas da ficha 04 e os 5 OKRs.
- **Entrega:** `supabase/migrations/<data>_p04_alertas_metas.sql`; teste `supabase/tests/p04_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P04-*`: 9 "na hora" — "Caixa abaixo do mínimo", "Data em que o caixa cruza o mínimo", "Dias de caixa abaixo do piso", "Imposto ou folha sem saldo", "Guia de imposto vencida", "Grande cliente em atraso", "Pedido novo para cliente em atraso", "Crédito parado", "Imposto acima do provisionado"; 12 no resumo das 8h; 5 só no painel.
  - Limites corrigidos: crédito parado a 2 horas úteis (não 4); inadimplência a 15 dias (não 30), percentual de 3% como proposta inicial; grande cliente em atraso a 7 dias (Q29). Os demais, "proposta inicial".
  - Caixa mínimo em `config.parametro`, vazio ("[SUA META]"; sugestão na tela: 1 folha mais os impostos do mês); sem valor, os dois alertas de caixa ficam "aguardando parâmetro".
  - "Perda esperada alta" e "Perto de mudar de faixa de imposto" nascem desligados (12 meses de títulos; resposta do contador).
  - `config.destinatario_aviso`: dono; `alerta.fase_silencio` (Q67).
  - `config.meta`: 5 OKRs; escrita pelo dono: crédito em 2 horas úteis; as demais "[SUA META]".
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q67; RN-07, RN-09; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 26 códigos `A-P04-%`: 9 na hora, 12 resumo, 5 painel (consulta e saída)
  - [ ] Teste: pedido parado no crédito por 2h01 úteis dispara; por 1h59 não (saída)
  - [ ] Teste: sem caixa mínimo cadastrado nenhum alerta de caixa dispara e a tela mostra "aguardando parâmetro" (saída e imagem)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 160 — Fazer o aceite do Financeiro com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 156, 157, 158, 159 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar os seis números de entrada contra o Finance, por empresa e no consolidado.
- **Entrega:** `docs/aceite/p04-financeiro.md`; linhas no mural.
- **Como fazer:**
  - Para cada número de entrada: consulta de leitura no Finance × `api.entrada(4)`, para "todas" e para cada empresa; conferir o saldo contra a data de conciliação.
  - Enquanto o Finance tiver só títulos de teste, o painel fica "aguardando implantação"; registrar no mural: "Finance: conta a receber nascendo do pedido formalizado, com vencimento, cliente, empresa e data de pagamento; títulos a pagar, recorrentes e saldo por conta com data da conciliação; três empresas e ficha tributária; guias e apurados; caixa mínimo como parâmetro"; "Supply: compra emitida com condição de pagamento e parar de marcar pago sozinho"; "Champions: comissão com data de formalização e data firme"; "DP: folha, encargos e feriados".
  - Registrar como pendência do dono: 25 perguntas ao contador (regime, limites, datas).
  - Entrar como master e como leitor liberado sem `margem_custo`.
  - Roteiro com o dono: caixa livre, semana mais apertada, vencidos por idade, bloco Controles, troca de empresa.
- **Regras que não pode quebrar:** Q51, Q53, Q54, Q55; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] Tabela dono × painel dos 6 números, por empresa e consolidado, ou "aguardando implantação" com link do mural
  - [ ] Duas empresas ainda sem cadastro aparecem "aguardando implantação" no seletor (imagem)
  - [ ] Leitor sem `margem_custo` não vê margem nem resultado (imagem e consulta)
  - [ ] Impostos estimados em "aguardando contador" enquanto não houver ficha (imagem)
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 161 — Mapear e publicar os dados de Compras
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Supply, Estoki, Champions, Finance, Gifts) · **Portão do dono:** sim — aplicar a migration e confirmar a que as 8 horas úteis de cotação se aplicam
- **Objetivo:** Ligar os 16 indicadores da ficha 05 nas quatro famílias aprovadas (Q22): custo (4), prazo (4), fornecedor (5), controle (3).
- **Entrega:** `supabase/migrations/<data>_p05_dados.sql`; `docs/paineis/mapa/p05.md`; views `api.p05_fila_compra`, `api.p05_fornecedores`; teste `supabase/tests/p05_dados.sql`.
- **Como fazer:**
  - Mapear os 16 códigos. Entrada (cinco): "Tempo do pedido fechado até a compra emitida", "Fila aguardando compra", "Entrega no prazo e completa", "Economia realizada", "Reprovação na triagem".
  - Economia = preço cotado no orçamento − preço pago; só conta o que foi pago. Enquanto o Supply marcar "pago" sozinho, o indicador fica `aguardando` com o motivo.
  - "No prazo" mede contra a data prometida pelo fornecedor na compra, com a quantidade toda.
  - Divergência pedido × recebimento × nota fora da tolerância da DD-136: quantidade ±3%, unitário ±R$ 0,50, total ±R$ 50; atraso de até 2 dias só registrado. Tolerâncias em `config.parametro`.
  - Tempo de aprovação em mediana e pior caso; cotação contra 8 horas úteis.
  - Reprovação por fornecedor sempre com a quantidade conferida ao lado.
  - Custo de compra é dado restrito: colunas de custo seguem `margem_custo` (DD-150, Q53).
- **Regras que não pode quebrar:** Q22, Q53, Q54; DD-136, DD-150; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 16/16 (script, saída)
  - [ ] Teste: recebimento com +3% de quantidade não é divergência; com +3,1% é (saída)
  - [ ] Teste: compra com economia prevista e sem pagamento não entra na economia realizada (saída)
  - [ ] Teste de RLS: sem `margem_custo`, custo nulo; sem aal2, zero linhas (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 162 — Construir a tela de entrada de Compras
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 161, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar os cinco números de Compras, com a economia sempre ao lado do prazo e da qualidade.
- **Entrega:** `src/paineis/05-compras/Entrada.tsx`, `FilaCompra.tsx`, `EconomiaPrazoQualidade.tsx`; testes.
- **Como fazer:**
  - Cinco `CartaoNumero` com `useEntrada(5)`; o primeiro ("Tempo do pedido fechado até a compra emitida", em dias úteis) é o maior da tela.
  - `FilaCompra`: pedidos fechados sem compra emitida, com quantidade, valor, dias parados e os que estão a 2 dias do prazo do cliente em destaque.
  - `EconomiaPrazoQualidade`: três números no mesmo bloco — economia realizada, entrega no prazo e completa, reprovação na triagem; a economia nunca aparece sozinha.
  - Economia em reais mostra "sem permissão" sem `margem_custo`.
  - Painel "aguardando implantação" enquanto as compras reais não acontecerem no Supply; comparação com o mês anterior "histórico em formação".
- **Regras que não pode quebrar:** Q10, Q22, Q53, Q55; seção 3.5; espinha 2.4.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro
  - [ ] Teste: a tela tem exatamente 5 cartões de entrada, na ordem da ficha
  - [ ] Teste: economia não renderiza fora do bloco com prazo e reprovação
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Origem e hora em cada cartão (teste)

### Etapa 163 — Abrir o detalhe por clique de Compras
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 162 · **Portão do dono:** não
- **Objetivo:** Descer as quatro famílias até o comprador e o fornecedor.
- **Entrega:** `src/paineis/05-compras/Detalhe.tsx`, `TabelaFornecedores.tsx`, `ControleCompras.tsx`; testes.
- **Como fazer:**
  - Quatro seções (custo, prazo, fornecedor, controle) com `TabelaIndicadores`; níveis empresa → departamento → comprador; recortes fornecedor, produto, pedido e empresa emissora.
  - `TabelaFornecedores`: no prazo e completa, prazo prometido × real, reprovação com quantidade conferida, divergências fora da tolerância, concentração nos 3 maiores.
  - `ControleCompras`: compras com cotação comparada, compras fora do fluxo e a lista "quem pediu e quem aprovou" com destaque quando é a mesma pessoa.
  - Comprador: valor, posição, média e melhor do grupo só se o grupo tiver 5 ou mais pessoas e amostra 20; senão, pessoa × prazo × ela mesma (Q41).
  - `Gaveta` de compra com botão para o Supply; de recebimento, para o Estoki.
- **Regras que não pode quebrar:** Q4/Q57, Q7/Q31, Q41, Q53; DD-136; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] 16 indicadores nas 4 famílias (teste contra a ficha)
  - [ ] Teste: compra pedida e aprovada pela mesma pessoa aparece destacada
  - [ ] Teste: grupo de compradores com menos de 5 não mostra posição
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem Supply ou Estoki (teste)

### Etapa 164 — Ligar alertas e objetivos de Compras
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 161, F4 · **Portão do dono:** sim — aplicar a migration
- **Objetivo:** Ativar os 4 alertas da ficha 05 e os 3 OKRs.
- **Entrega:** `supabase/migrations/<data>_p05_alertas_metas.sql`; teste `supabase/tests/p05_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P05-*`: 1 "na hora" — "Atraso de fornecedor que ameaça o cliente" (só quando compromete a data prometida; atraso de até 2 dias sem risco é só registrado, DD-136); 3 no resumo das 8h — "Compra aguardando aprovação" (1 dia útil, proposta inicial), "Pedido fechado sem compra emitida" (2 dias úteis, proposta inicial), "Divergência fora da tolerância" (DD-136).
  - "Pedido fechado sem compra emitida" sobe para "na hora" quando o pedido está a 2 dias do prazo do cliente (Q29): mesma regra, gravidade recalculada.
  - Limites em `config.limite_alerta`; `config.destinatario_aviso`: dono; `alerta.fase_silencio` (Q67).
  - `config.meta`: 3 OKRs, todos "[SUA META]" até 3 meses de medição.
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q67; DD-136; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 4 códigos `A-P05-%`: 1 na hora, 3 resumo (consulta e saída)
  - [ ] Teste: fornecedor atrasado 2 dias sem risco ao cliente gera só registro, sem ocorrência crítica (saída)
  - [ ] Teste: pedido sem compra a 2 dias do prazo muda para "na hora" (saída)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 165 — Fazer o aceite de Compras com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 161, 162, 163, 164 · **Portão do dono:** sim — aceite do painel e decisão de liberar ou não a outros usuários
- **Objetivo:** Provar os cinco números de entrada contra Supply, Estoki, Champions e Finance.
- **Entrega:** `docs/aceite/p05-compras.md`; linhas no mural.
- **Como fazer:**
  - Para cada número de entrada: consulta de leitura no dono × `api.entrada(5)`; refazer à mão 5 compras (do pedido fechado à chegada).
  - Enquanto as compras reais estiverem fora do Supply, o painel fica "aguardando implantação"; registrar no mural: "Supply: compras, cotações, aprovações, quem pediu e quem aprovou, data prometida pelo fornecedor; parar de marcar pagamento como pago sozinho"; "Estoki: data real de chegada e quantidades aprovadas e reprovadas na triagem"; "Champions: data do pedido fechado e data prometida"; "Finance: nota, valor pago e faturamento"; "todos: número de pedido comum".
  - Conferir master e leitor liberado sem `margem_custo`.
  - Roteiro com o dono: tempo até a compra, fila, um fornecedor, uma divergência, abrir a compra no Supply.
- **Regras que não pode quebrar:** Q51, Q53, Q55; DD-150; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] Tabela dono × painel dos 5 números, ou "aguardando implantação" com link do mural
  - [ ] 5 compras conferidas à mão
  - [ ] Economia realizada em "aguardando" enquanto o Supply marcar pago sozinho (imagem com o motivo)
  - [ ] Leitor sem `margem_custo` não vê custo (imagem e consulta)
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 166 — Mapear e publicar os dados do Estoque
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Estoki, Supply, Fast, Champions, Singu, DP) · **Portão do dono:** sim — aplicar a migration e o "de acordo" nos prazos da DD-159 (Q23)
- **Objetivo:** Ligar os 38 indicadores da ficha 06 (6 famílias: 7, 7, 7, 7, 5 e 5), medindo tempo parado por etapa, não giro.
- **Entrega:** `supabase/migrations/<data>_p06_dados.sql`; `docs/paineis/mapa/p06.md`; views `api.p06_etapas`, `api.p06_sem_pedido`; teste `supabase/tests/p06_dados.sql`.
- **Como fazer:**
  - Mapear os 38 códigos. Entrada: "Recebimentos aguardando conferência", "Tempo da chegada até liberado", "Material em quarentena", "Pedidos com material parado além do prazo da etapa", "Valor imobilizado dentro de casa", "Amostras com devolução vencida".
  - Prazos da DD-159 em `config.parametro`: aceite 15 min, recebimento 4 h, triagem 8 h, manuseio 8 h, expedição 24 h. `api.p06_etapas` compara o tempo na etapa atual com o prazo, em mediana e pior caso de cada dez.
  - Horas úteis pela `nucleo.escala_ref` do setor; sem escala, 08h–18h com o estado "escala não cadastrada" (Q60).
  - `api.p06_sem_pedido`: sobras, devoluções e amostras por faixa de idade (até 30, 31–60, 61–90, 91–180, mais de 180); limite de ação 30 dias.
  - Reprovação: unidades e lotes, os dois juntos; "defeito que passou pela triagem" ao lado. Acuracidade: itens exatos e tamanho do desvio.
  - A expedição é do Estoki. Nenhum indicador de giro nem de dias de estoque.
- **Regras que não pode quebrar:** Q23, Q54, Q60; DD-159; seção 3.6; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 38/38 (script, saída)
  - [ ] Busca por "giro" e "dias de estoque" em `medida.indicador` do painel 6 devolve zero (consulta)
  - [ ] Teste: volume parado 5 h úteis no recebimento aparece além do prazo; 3 h não (saída)
  - [ ] Teste: setor sem escala devolve o estado "escala não cadastrada" (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 167 — Construir a tela de entrada do Estoque
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 166, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar onde o material de cada pedido está parado dentro de casa.
- **Entrega:** `src/paineis/06-estoque/Entrada.tsx`, `MaterialPorEtapa.tsx`, `ValorImobilizado.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(6)`. "Recebimentos aguardando conferência" mostra a quantidade e o mais antigo em horas contra as 4 h da regra.
  - `MaterialPorEtapa`: `BarraEtapas` com conferência, quarentena, aguardando gravação, gravação externa, embalagem e expedição; em cada etapa, pedidos, valor, tempo parado e o prazo da DD-159.
  - `ValorImobilizado`: duas fatias — "de pedido em andamento" e "sem pedido" — com a segunda em destaque e a parte acima de 30 dias.
  - Número calculado sem escala cadastrada leva a `Pilula` "escala não cadastrada".
  - Painel "aguardando implantação" enquanto o Estoki não registrar tempo por etapa, quantidades da triagem e amostras; cada cartão diz o que falta.
- **Regras que não pode quebrar:** Q10, Q55, Q60; DD-159; seção 3.6 (sem giro; sem "parados há mais de 60 dias"); espinha 2.4.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro
  - [ ] Teste: cada etapa exibe o prazo da regra ao lado do tempo parado
  - [ ] Teste: valor imobilizado sempre separa "sem pedido"
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Origem e hora em cada cartão (teste)

### Etapa 168 — Abrir o detalhe por clique do Estoque
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 167 · **Portão do dono:** não
- **Objetivo:** Descer as 6 famílias por setor, fornecedor, produto e pedido.
- **Entrega:** `src/paineis/06-estoque/Detalhe.tsx`, `QualidadeEntrada.tsx`, `Acuracidade.tsx`, `Amostras.tsx`; testes.
- **Como fazer:**
  - Seis seções com `TabelaIndicadores`; níveis empresa → setor (recebimento e triagem, almoxarifado, amostras) → colaborador; recortes fornecedor, produto, pedido, cliente e empresa emissora (valores em reais).
  - `QualidadeEntrada`: reprovação em unidades e em lotes, por fornecedor e produto com a quantidade conferida, motivo, quarentena, tratativa, e "defeito que passou pela triagem" no mesmo bloco.
  - `Acuracidade`: itens com saldo exato e tamanho do desvio (falta × sobra), cobertura da contagem, ajustes manuais com quem fez.
  - `Amostras`: fora da empresa, devolução vencida, a devolver ao fornecedor, custo do mês.
  - Pessoa: comparação nas regras da Q41 (grupo 5, amostra 20; nunca em tela coletiva).
  - `Gaveta` de volume e de recebimento com botão para o Estoki; de compra, para o Supply.
- **Regras que não pode quebrar:** Q4/Q57, Q7/Q31, Q41, Q54; seção 3.6; espinha 2.1, 2.5.
- **Checklist de conclusão:**
  - [ ] 38 indicadores nas 6 famílias (teste contra a ficha)
  - [ ] Teste: reprovação nunca aparece sem "defeito que passou pela triagem" no mesmo bloco
  - [ ] Teste: acuracidade mostra as duas medidas juntas
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem Estoki ou Supply (teste)

### Etapa 169 — Ligar alertas e objetivos do Estoque
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 166, F4 · **Portão do dono:** sim — aplicar a migration e decidir entre 2 h e 24 h para "volume não localizado"
- **Objetivo:** Ativar os 12 alertas da ficha 06 e os 10 resultados-chave (4 objetivos).
- **Entrega:** `supabase/migrations/<data>_p06_alertas_metas.sql`; teste `supabase/tests/p06_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P06-*`: 4 "na hora" — "Volume recebido e não conferido" (4 horas úteis, DD-159, em pedido com data prometida em até 5 dias úteis), "Reprovação em pedido com prazo curto", "Volume de pedido não localizado" (2 h, proposta inicial; o manual dá 24 h), "Compra que não chegou"; 8 no resumo das 8h.
  - Fixos por regra: prazos da DD-159 e material sem pedido a 30 dias (não 60 nem 90). Proposta inicial: multiplicador de 2× o prazo da etapa, reprovação de 5% com mínimo de 5 entregas, ocupação 85%, embalagem 7 dias, ajuste manual acima de R$ 500.
  - Limites em `config.limite_alerta`; `config.destinatario_aviso`: dono; `alerta.fase_silencio` (Q67).
  - `config.meta`: 10 linhas "[SUA META]"; a de material sem pedido conta a partir de 30 dias.
- **Regras que não pode quebrar:** Q15, Q23, Q29/Q30, Q60, Q67; DD-159; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 12 códigos `A-P06-%`: 4 na hora, 8 resumo (consulta e saída)
  - [ ] Teste: material sem pedido há 31 dias entra no alerta; há 29 não (saída)
  - [ ] Teste: fornecedor com 4 entregas e 10% de reprovação não alerta; com 5, alerta (saída)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 170 — Fazer o aceite do Estoque com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 166, 167, 168, 169 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar os seis números de entrada contra o Estoki e registrar o que o Estoki ainda não registra.
- **Entrega:** `docs/aceite/p06-estoque.md`; linhas no mural.
- **Como fazer:**
  - Para cada número de entrada: consulta de leitura no Estoki × `api.entrada(6)`; acompanhar 5 volumes reais da chegada até liberado e comparar as horas.
  - Registrar no mural o que falta: "Estoki: tempo parado por setor e por etapa; quantidades aprovadas e reprovadas na triagem com motivo; amostra, sobra, saída para gravação e reconferência; chegada, conferência, quarentena, posições, contagens, ajustes e expedição"; "Supply: data prevista de chegada e tratativa"; "Fast: defeitos achados na gravação e consumo de embalagem"; "Singu: reclamações por defeito"; "DP: escala do setor (Q60)".
  - Cada indicador sem registro no dono fica "aguardando implantação" com o motivo.
  - Conferir master, leitor liberado e leitor não liberado.
  - Roteiro com o dono: fila de conferência, uma etapa com material parado, valor sem pedido, uma amostra vencida, abrir no Estoki.
- **Regras que não pode quebrar:** Q51, Q55, Q60; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] Tabela dono × painel dos 6 números, ou "aguardando implantação" com link do mural
  - [ ] 5 volumes acompanhados, horas do Estoki × painel
  - [ ] Lista dos indicadores "aguardando" por campo que o Estoki não registra
  - [ ] Três perfis com imagem; não liberado não abre a rota
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 171 — Mapear e publicar os dados da Gravação
- **Fase:** F6 · **Onda:** C · **Tipo:** banco
- **Depende de:** F2, F3, F4, F5 (Fast) · **Portão do dono:** sim — aplicar a migration e o "de acordo" nos prazos (Q24) e na perda de 2% (Q40)
- **Objetivo:** Ligar os 41 indicadores da ficha 07 (6 famílias: 7, 7, 7, 6, 7 e 7) com o dado real do Fast; é o primeiro painel a ter número verdadeiro.
- **Entrega:** `supabase/migrations/<data>_p07_dados.sql`; `docs/paineis/mapa/p07.md` (com a coluna "o Fast entrega hoje? sim / não"); views `api.p07_ciclo`, `api.p07_carga_capacidade`; teste `supabase/tests/p07_dados.sql`.
- **Como fazer:**
  - Mapear os 41 códigos. Entrada: "Ordens em risco de atraso", "Vai caber? Carga contra capacidade dos próximos 5 dias úteis", "Ordens paradas aguardando arte ou material", "Aprovação na primeira vez no mês", "Ordens em gravadora externa atrasadas", "Custo de retrabalho e perdas no mês".
  - O relógio começa quando a ordem tem arte aprovada e material liberado. `api.p07_ciclo`: quatro pedaços (esperando liberação, fila, gravando, manuseio), contra laser 24 h e manuseio 8 h (DD-159).
  - "Aprovado de primeira": peça consertada conta como falha. Causa do erro em cinco categorias; sem o campo no Fast, `aguardando`.
  - Perda aceita: 2% (RN-13), em `config.parametro`.
  - Saída no prazo contra a data original; reprogramar não apaga o atraso.
  - Disponibilidade, desempenho e qualidade em três indicadores separados; nenhuma medida os multiplica.
  - `api.p07_carga_capacidade` só devolve valor quando houver tempo padrão (Gifts) e capacidade (Fast).
- **Regras que não pode quebrar:** Q24, Q40, Q58, Q60; RN-13, DD-159; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 41/41 com a coluna do que o Fast já entrega (script, saída)
  - [ ] Teste: ordem sem arte aprovada não inicia o relógio de fila (saída)
  - [ ] Teste: peça retocada e aprovada no fim não conta em "aprovado de primeira" (saída)
  - [ ] Consulta ao catálogo prova que não existe indicador composto de eficiência no painel 7 (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 172 — Construir a tela de entrada da Gravação
- **Fase:** F6 · **Onda:** C · **Tipo:** tela
- **Depende de:** 171, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar o que vai atrasar e se a carga cabe na capacidade, olhando para a frente.
- **Entrega:** `src/paineis/07-gravacao/Entrada.tsx`, `VaiCaber.tsx`, `OrdensParadas.tsx`, `CicloOrdem.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(7)`; estado do painel "liga em parte": cada cartão mostra dado real ou "aguardando implantação" com o campo que falta no Fast.
  - `VaiCaber`: por técnica, barras de horas comprometidas sobre horas disponíveis nos próximos 5 dias úteis, com a linha de 100%; sem tempo padrão e capacidade, "aguardando implantação: tempo padrão (Gifts) e capacidade (Fast)". Capacidade calculada sem escala leva "escala não cadastrada".
  - `OrdensParadas`: dois números próprios — aguardando arte e aguardando material — com quantidade e dias.
  - `CicloOrdem`: os quatro pedaços em mediana e pior caso.
  - "Aprovação na primeira vez" com as peças gravadas ao lado; perda sempre com quantidade e valor.
- **Regras que não pode quebrar:** Q10, Q55, Q60; seção 3.7 (sem eficiência única); espinha 2.4, 2.10.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro, com dado real do Fast em ambiente de teste
  - [ ] Teste: `VaiCaber` sem capacidade mostra "aguardando implantação", nunca 0%
  - [ ] Teste: nenhum componente exibe percentual único de eficiência
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Origem ("Fast") e hora em cada cartão (teste)

### Etapa 173 — Abrir o detalhe por clique da Gravação
- **Fase:** F6 · **Onda:** C · **Tipo:** tela
- **Depende de:** 172, F7 (comparação) · **Portão do dono:** sim — liberar a quem a comparação entre operadores aparece
- **Objetivo:** Descer as 6 famílias por técnica, máquina e operador.
- **Entrega:** `src/paineis/07-gravacao/Detalhe.tsx`, `CausaErro.tsx`, `Maquinas.tsx`, `GravadoraExterna.tsx`; testes.
- **Como fazer:**
  - Seis seções com `TabelaIndicadores`; níveis empresa → setor de gravação e manuseio → técnica → máquina → operador; recortes cliente, ramo, produto, vendedor e pedido.
  - `CausaErro`: retrabalho e perda por arte, operação, produto, gravadora externa e informação do pedido.
  - `Maquinas`: disponibilidade, desempenho e qualidade em três colunas; paradas por motivo; manutenção.
  - `GravadoraExterna`: ordens fora de casa, no prazo e completa por gravadora, qualidade, custo interno × externo (custo segue `margem_custo`).
  - Operador: produção e qualidade sempre juntas; posição só em grupo de 5 ou mais, amostra 20, mesma técnica; nunca em tela coletiva; sem advertência automática.
  - `Gaveta` de ordem com botão para o Fast; de arte, para o Promo Design.
- **Regras que não pode quebrar:** Q4/Q57, Q7/Q31, Q41, Q53; seção 3.7, seção 8.4; espinha 2.1, 2.5, 2.10.
- **Checklist de conclusão:**
  - [ ] 41 indicadores nas 6 famílias (teste contra a ficha)
  - [ ] Teste: operadores de técnicas diferentes não entram no mesmo grupo de comparação
  - [ ] Teste: as três medidas de máquina nunca são multiplicadas na tela
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem Fast ou Promo Design (teste)

### Etapa 174 — Ligar alertas e objetivos da Gravação
- **Fase:** F6 · **Onda:** C · **Tipo:** regra
- **Depende de:** 171, F4 · **Portão do dono:** sim — aplicar a migration
- **Objetivo:** Ativar os 11 alertas da ficha 07 e os 11 resultados-chave (4 objetivos).
- **Entrega:** `supabase/migrations/<data>_p07_alertas_metas.sql`; teste `supabase/tests/p07_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P07-*`: 4 "na hora" — "Ordem que vai estourar a data" (1 dia, proposta inicial), "Máquina parada com ordens em risco" (2 h, proposta inicial), "Perda de peças que obriga a recomprar" (acima de 2% do lote ou entrega incompleta) e "Gravadora externa não devolveu" (1 dia, proposta inicial); 7 no resumo das 8h.
  - Limite corrigido: perda a 2% (RN-13), não 3%. "Carga acima da capacidade" nasce desligado até existir tempo padrão e capacidade.
  - Limites em `config.limite_alerta`; `config.destinatario_aviso`: dono; "Ordem parada aguardando arte do cliente" leva o vendedor responsável no texto.
  - `alerta.fase_silencio` (Q67). O alerta de máquina ligada sem operador pertence ao bloco de ausência do setor (F7) e não é criado aqui.
  - `config.meta`: 11 linhas "[SUA META]"; a de perda traz a nota "a regra hoje aceita até 2%".
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q40, Q67; RN-13; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 11 códigos `A-P07-%`: 4 na hora, 7 resumo (consulta e saída)
  - [ ] Teste: perda de 2,1% do lote dispara; 1,9% com entrega completa não (saída)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] `alerta.regra` do painel 7 não contém "máquina ligada sem operador" (consulta)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 175 — Fazer o aceite da Gravação com dado real do Fast
- **Fase:** F6 · **Onda:** C · **Tipo:** validação
- **Depende de:** 171, 172, 173, 174 · **Portão do dono:** sim — aceite do primeiro painel com dado real
- **Objetivo:** Provar, de ponta a ponta, que o número do Fast é o número do painel.
- **Entrega:** `docs/aceite/p07-gravacao.md`; linhas no mural.
- **Como fazer:**
  - Para cada um dos 6 números de entrada: leitura na API do Fast × `api.entrada(7)`, mesma hora. Acompanhar 10 ordens reais do início ao fim e conferir o ciclo em quatro pedaços.
  - Conferir a cadeia: `ingestao.execucao_coleta` do Fast a cada minuto → `medida.valor_atual` → tela em até 1 minuto (Q3).
  - Registrar no mural o que o Fast não entrega: "Fast: causa do erro em cinco categorias; capacidade (máquinas e horas); técnica em campo próprio; corrigir a perda aceita de 5% para 2%"; "Gifts: tempo padrão por técnica"; "Promo Design: rodadas, fila de arte e horários de envio e aprovação"; "Estoki: liberação da triagem e conferência do retorno"; "DP: escala do setor".
  - Conferir master, leitor liberado, leitor não liberado.
  - Roteiro com o dono: ordens em risco, ordens paradas, aprovado de primeira, uma máquina, abrir uma ordem no Fast.
- **Regras que não pode quebrar:** Q3, Q51, Q55; espinha 2.1, 2.3, 2.9; produção só leitura.
- **Checklist de conclusão:**
  - [ ] Tabela Fast × painel dos 6 números, com hora e diferença zero, ou "aguardando implantação" com link do mural
  - [ ] 10 ordens conferidas no ciclo, pedaço a pedaço
  - [ ] Atraso medido entre mudança no Fast e tela ≤ 1 minuto em 5 medições (horários anotados)
  - [ ] "Vai caber?" e "causa do erro" em "aguardando implantação" com o campo que falta (imagem)
  - [ ] Roteiro executado com o dono (data e decisão)

### Etapa 176 — Mapear e publicar os dados da Logística
- **Fase:** F6 · **Onda:** D · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Loggi, Lalamove, Estoki, Champions, Finance, Fast) · **Portão do dono:** sim — aplicar a migration e o "de acordo" na expedição em 24 h (Q25) e no rateio (Q48)
- **Objetivo:** Ligar os 40 indicadores da ficha 08 (6 famílias: 7, 7, 7, 7, 6 e 6) com as três réguas de prazo.
- **Entrega:** `supabase/migrations/<data>_p08_dados.sql`; `docs/paineis/mapa/p08.md`; views `api.p08_reguas_prazo`, `api.p08_transportadoras`, `api.p08_corridas`; teste `supabase/tests/p08_dados.sql`.
- **Como fazer:**
  - Mapear os 40 códigos. Entrada: "Entregas em risco", "Aguardando coleta", "Em transporte", "Entregue no prazo e completo (mês)", "Frete do mês", "Entregas sem comprovante".
  - `api.p08_reguas_prazo`: por pedido, três réguas — primeira data prometida, data do evento, prazo informado pela transportadora. A régua do evento devolve `aguardando` até o Champions ter o campo (Q58); nada a substitui em silêncio.
  - Data renegociada vira o estado "renegociado" e não conta como no prazo; a conta é por pedido, e pedido incompleto falha.
  - Envio parado: sem rastreio há mais de 48 horas. Expedição: 24 h (DD-159), com a saída vinda do Estoki.
  - Avaria em dois indicadores: de transporte e de embalagem própria.
  - Frete interno = corrida Lalamove em São Paulo (`api.p08_corridas`); externo = transportadora; rateio por peso (DD-112).
  - Nenhum índice de "pedido perfeito".
- **Regras que não pode quebrar:** Q25, Q46, Q48, Q54, Q58; DD-112, DD-159; espinha 2.6, 2.10.
- **Checklist de conclusão:**
  - [ ] Mapa 40/40 (script, saída)
  - [ ] Teste: pedido entregue na data renegociada e depois da primeira prometida não conta como no prazo (saída)
  - [ ] Teste: régua do evento devolve `aguardando` sem o campo; nenhum valor copiado da data prometida (saída)
  - [ ] Teste: volume sem rastreio há 49 h é "parado"; há 47 h não (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 177 — Construir a tela de entrada da Logística
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 176, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar o que vai chegar fora do prazo, medido nas três réguas.
- **Entrega:** `src/paineis/08-logistica/Entrada.tsx`, `ReguasPrazo.tsx`, `EmTransporte.tsx`; testes.
- **Como fazer:**
  - Seis `CartaoNumero` com `useEntrada(8)`. "Aguardando coleta" mostra o mais antigo em horas contra as 24 h da regra. "Em transporte" traz o total e os parados sem movimentação.
  - `ReguasPrazo`: três réguas lado a lado com o percentual do mês e os pedidos em risco em cada uma — primeira data prometida, data do evento, prazo da transportadora. A do evento mostra "aguardando: o Champions ainda não tem a data do evento" e não some da tela.
  - Quarto cartão "Entregue no prazo e completo"; o rótulo só muda para "antes do evento" quando o campo existir.
  - "Frete do mês": valor, percentual da receita e a fatia de frete urgente.
  - Painel "aguardando implantação" enquanto o Loggi estiver sem movimento real; o "92% no prazo" fixo da tela do Loggi não é lido.
- **Regras que não pode quebrar:** Q10, Q55, Q58; DD-159; seção 3.8; espinha 2.4.
- **Checklist de conclusão:**
  - [ ] Imagens em tema claro e escuro
  - [ ] Teste: `ReguasPrazo` sempre renderiza três réguas, a do evento em "aguardando" sem o campo
  - [ ] Teste: pedidos "renegociado" aparecem com rótulo próprio, fora do "no prazo"
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão (`npm run test`)
  - [ ] Origem e hora em cada cartão (teste)

### Etapa 178 — Abrir o detalhe por clique da Logística
- **Fase:** F6 · **Onda:** D · **Tipo:** tela
- **Depende de:** 177 · **Portão do dono:** não
- **Objetivo:** Descer as 6 famílias por transportadora, destino, pedido e corrida.
- **Entrega:** `src/paineis/08-logistica/Detalhe.tsx`, `EnviosParados.tsx`, `Transportadoras.tsx`, `Avarias.tsx`, `CorridasUrbanas.tsx`; testes.
- **Como fazer:**
  - Seis seções com `TabelaIndicadores`; níveis empresa → setor (expedição) → colaborador; recortes transportadora, destino, cliente, ramo, vendedor, pedido e empresa emissora (valores de frete).
  - `EnviosParados`: volumes sem movimentação, com horas e a cidade onde pararam.
  - `Transportadoras`: no prazo por rota com a quantidade ao lado, variação do prazo, coleta no dia, frete cotado × cobrado, resposta a ocorrência e "quem avisou primeiro".
  - `Avarias`: duas colunas separadas — de transporte e de embalagem própria; extravio e sinistro à parte. Sem contagem de prazo legal até o jurídico confirmar (seção 4).
  - `CorridasUrbanas`: tempo, custo por corrida e por quilômetro, motivo, corridas de correção.
  - Pessoa: comparação nas regras da Q41.
  - `Gaveta` de envio com botão para o Loggi; de corrida, para o Lalamove; de expedição, para o Estoki.
- **Regras que não pode quebrar:** Q4/Q57, Q7/Q31, Q41, Q46, Q54; seção 3.8, seção 4; espinha 2.1, 2.5, 2.10.
- **Checklist de conclusão:**
  - [ ] 40 indicadores nas 6 famílias (teste contra a ficha)
  - [ ] Teste: avaria de embalagem própria não entra no número da transportadora
  - [ ] Teste: transportadora com poucas entregas mostra a quantidade ao lado do percentual
  - [ ] Estados vazio, carregando, erro e sem permissão; imagens claro e escuro
  - [ ] Botões só abrem Loggi, Lalamove ou Estoki (teste)

### Etapa 179 — Ligar alertas e objetivos da Logística
- **Fase:** F6 · **Onda:** D · **Tipo:** regra
- **Depende de:** 176, F4 · **Portão do dono:** sim — aplicar a migration
- **Objetivo:** Ativar os 14 alertas da ficha 08 e os 11 resultados-chave (4 objetivos).
- **Entrega:** `supabase/migrations/<data>_p08_alertas_metas.sql`; teste `supabase/tests/p08_alertas.sql`.
- **Como fazer:**
  - Ligar `A-P08-*`: 6 "na hora" — "Previsão de entrega depois do prazo crítico", "Volume sem movimentação em pedido com prazo curto", "Tentativa de entrega sem sucesso", "Extravio ou avaria", "Volume pronto não coletado", "Corrida urbana sem entregador"; 8 no resumo das 8h.
  - Sem a data do evento, "prazo crítico" vale para pedido a 2 dias da data prometida (Q29); quando o campo existir, a regra troca para a data do evento sem nova migration (leitura de `config.parametro`).
  - Fixos por regra: "Volumes parados" a 48 horas; expedição 24 h. Proposta inicial: 24 horas úteis em prazo curto, 20 min sem entregador, comprovante em 5 dias, fatura 5% ou R$ 30, transportadora abaixo de 90% com 15 entregas.
  - "Extravio ou avaria" não conta prazo de reclamação até o jurídico confirmar.
  - `config.limite_alerta`; `config.destinatario_aviso`: dono; `alerta.fase_silencio` (Q67).
  - `config.meta`: 11 linhas "[SUA META]"; a de expedição com a nota "a regra hoje dá até 24 horas".
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q58, Q67; DD-159; seção 4; espinha 2.6.
- **Checklist de conclusão:**
  - [ ] 14 códigos `A-P08-%`: 6 na hora, 8 resumo (consulta e saída)
  - [ ] Teste: sem data do evento, pedido a 2 dias da data prometida com previsão posterior dispara; a 5 dias vai só ao resumo (saída)
  - [ ] Teste: transportadora com 14 entregas e 80% no prazo não alerta (saída)
  - [ ] Teste: em silêncio nada entra em `alerta.entrega` (saída)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 180 — Fazer o aceite da Logística com dado real
- **Fase:** F6 · **Onda:** D · **Tipo:** validação
- **Depende de:** 176, 177, 178, 179 · **Portão do dono:** sim — aceite do painel e fechamento da F6
- **Objetivo:** Provar os seis números de entrada contra Loggi, Lalamove, Estoki e Finance, e fechar a fase.
- **Entrega:** `docs/aceite/p08-logistica.md`; `docs/aceite/f6-fechamento.md` (os oito painéis: aceito, pendências, pedidos no mural); linhas no mural.
- **Como fazer:**
  - Para cada número de entrada: consulta de leitura no dono × `api.entrada(8)`; acompanhar 5 envios reais nas três réguas.
  - Enquanto o Loggi não tiver movimento real, o painel fica "aguardando implantação"; registrar no mural: "Champions: data do evento obrigatória, primeira data prometida e renegociações"; "Loggi: data-limite de despacho; coleta, rastreio, previsão, ocorrências, comprovante e cotação; frete interno com pedido, quilometragem e custo"; "Lalamove: corridas com pedido, motivo, tempos, distância e custo"; "Estoki: saída do volume"; "Fast: momento em que fica pronto"; "Finance: frete pago, faturas e indenizações"; "Zapp: aviso de envio e confirmação do cliente".
  - Conferir master, leitor liberado, leitor não liberado.
  - Roteiro com o dono: entregas em risco, um envio parado, uma transportadora, uma avaria, abrir no Loggi.
  - Fechamento da F6: conferir o critério de saída painel a painel.
- **Regras que não pode quebrar:** Q51, Q55, Q58; espinha 2.3, 2.9.
- **Checklist de conclusão:**
  - [ ] Tabela dono × painel dos 6 números, ou "aguardando implantação" com link do mural
  - [ ] 5 envios conferidos nas três réguas (a do evento registrada como "aguardando")
  - [ ] Três perfis com imagem; não liberado não abre a rota
  - [ ] `docs/aceite/f6-fechamento.md` com os oito painéis, link de cada documento de aceite e de cada pedido no mural
  - [ ] Roteiro executado com o dono e fechamento da fase anotado (data e decisão)

## Fase F7 — Painéis 09 a 13, ficha do colaborador, cruzamento e comparação (etapas 181 a 214)

Entrega os painéis Comunicação (09), Pessoas (10), Sentinela (11), Visão (12) e Sistemas (13), cada um com dados no motor, tela de entrada, detalhe por clique, alertas e aceite com dado real; mais a ficha do colaborador, a linha do dia, a linha do pedido, os indícios, a comparação entre pessoas (Q41) e a leitura do canal de aviso anônimo (Q62).
Convenções desta fase: indicador = `Pnn.Fx.Iyy` (família e posição na ficha `docs/paineis/fichas/NN.json`); alerta = `A-Pnn-Gx-yy` (grupo e posição na ficha; ficha sem `grupos_de_alerta` usa o grupo único `G0`); rota de painel = `/painel/<slug>`.
Ordem real: Sistemas (201–205) roda na onda C; os outros quatro painéis e as etapas 206–214 rodam na onda E, depois dos portões jurídicos da F10.
Critério de saída da fase: as 34 etapas com checklist fechado; nenhum número de exemplo na tela; todo bloco por pessoa atrás de chave desligada em `config.chave` até haver parecer do advogado e termo de ciência (RN-36) registrados; alertas novos em fase de silêncio (Q67), salvo segurança física; cada painel validado com pelo menos uma fonte real ou exibindo "aguardando implantação" com o pedido ao sistema dono registrado no mural.

### Etapa 181 — Registrar no motor os dados do painel Comunicação
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** F2 (acesso e RLS, 033–062), F3 (contrato de indicadores, 063–084), F4 (motor, 085–108), F5 (ligações com Zapp, Hello, Fuxico, Singu e DP, 109–140) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ligar os 38 indicadores e os 6 números de entrada da ficha 09 a `medida.valor_atual` e expor as views do painel com quem vê.
- **Entrega:** migration `supabase/migrations/<data>_p09_comunicacao.sql`; linhas em `medida.indicador` de `P09.F1.I01` a `P09.F6.I05`; views `api.painel(9)`, `api.entrada(9)`, `api.indicadores(9, recorte, periodo)`; teste `supabase/tests/p09_comunicacao.sql`.
- **Como fazer:**
  - Conferir que o catálogo gerado da ficha traz as 6 famílias (7, 7, 6, 7, 6 e 5 indicadores) com fonte por indicador: Zapp (WhatsApp), Hello (telefone), Fuxico → Singu (e-mail), Fator X (família 4).
  - Aceitar só canal da empresa: rejeitar em `ingestao.rejeitado` qualquer valor marcado como conta pessoal.
  - Tempo de resposta (`P09.F1.I02`, `I03`, `I06`) entra como mediana e "percentual dentro do alvo", calculado só dentro de `nucleo.escala_ref`; sem escala, usar 08h–18h e gravar o estado "escala não cadastrada" (Q60).
  - Policies: `acesso.pode_ver_painel(9)` e `acesso.exige_aal2()`; recorte `pessoa` só para quem tem `acesso.permissao_dado_sensivel`.
  - Registrar no mural os pedidos: Zapp (1ª resposta e tempo por conversa, com hora e chave do DP, sem texto), Hello (atendente pela chave do DP), Fuxico (leitura do Gmail, Q34), DP (escala individual com intervalo).
- **Regras que não pode quebrar:** Q4, Q6, Q34, Q51, Q55, Q60; seção 2 itens 1, 2, 6 e 10 (mediana, nunca média).
- **Checklist de conclusão:**
  - [ ] `select count(*) from medida.indicador where painel = 9` devolve 38 no Postgres descartável.
  - [ ] Teste de RLS: usuário sem `permissao_painel` 9 recebe 0 linhas de `api.indicadores(9, …)`; sessão sem aal2 recebe 0 linhas.
  - [ ] Indicador sem coleta devolve estado "aguardando implantação", nunca zero (saída da consulta colada na PR).
  - [ ] As 4 linhas de pedido constam no mural, com campo, formato e para quê.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 182 — Construir a tela de entrada do painel Comunicação
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 181, F1 (design e casca, 013–032) · **Portão do dono:** não
- **Objetivo:** Mostrar em `/painel/comunicacao` os 6 números de entrada da ficha 09, respondendo "tem cliente ou fornecedor esperando agora?".
- **Entrega:** `src/paineis/09-comunicacao/Entrada.tsx`, `src/paineis/09-comunicacao/ListaAguardando.tsx` (componente próprio: conversas sem resposta, da mais antiga à mais nova), uso de `useEntrada(9)` e `useAlertas(9)`.
- **Como fazer:**
  - Seis `CartaoNumero`, na ordem da ficha: clientes aguardando agora (com a maior espera); tempo de 1ª resposta de hoje (mediana e % dentro do alvo, contra a semana passada); ligações perdidas sem retorno; e-mails sem resposta há mais de 24 horas úteis; promessas vencidas e reclamações de hoje; clientes da carteira sem contato há mais de 60 dias (com o valor de 12 meses).
  - Cartão de e-mail e cartão de promessas nascem em "aguardando implantação" com o motivo ("depende do Fuxico, Q34" e "depende dos resumos do Fator X, F8").
  - Volume de ligações e de mensagens não aparece na entrada e não tem meta.
  - Cada cartão traz `SeloOrigem` (fonte e hora) e abre a `Gaveta` do detalhe (etapa 183).
  - Vocabulário: "ativo", "ex-cliente", "prospect"; a palavra "inativo" não aparece (DD-41).
- **Regras que não pode quebrar:** Q1, Q3, Q10, Q55; seção 2 itens 4 e 5; AGENTS.md (sem número fixo no código).
- **Checklist de conclusão:**
  - [ ] Imagens da tela nos temas claro e escuro, anexadas à PR.
  - [ ] Teste Vitest cobre os estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão.
  - [ ] `grep -rn "inativo" src/paineis/09-comunicacao` não devolve nada.
  - [ ] Nenhum botão de exportar, baixar, copiar ou imprimir na tela (revisão do diff).
  - [ ] `npm run typecheck && npm run lint && npm run test && npm run build` com a saída colada na PR.

### Etapa 183 — Construir o detalhe por clique, os níveis e os recortes do painel Comunicação
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 182, 206, F8 (resumos por IA, 215–226) · **Portão do dono:** sim — ligar `resumo_ia_ligacoes` depois do parecer do advogado
- **Objetivo:** Abrir as 6 famílias da ficha 09 nos três níveis (empresa → departamento → colaborador) e nos recortes cliente, ramo e canal.
- **Entrega:** `src/paineis/09-comunicacao/Detalhe.tsx`, `FamiliaVelocidade.tsx`, `FamiliaVolume.tsx`, `FamiliaCarteira.tsx`, `FamiliaConteudo.tsx`, `FamiliaConversao.tsx`, `FamiliaFornecedores.tsx`; `MapaCalor` para `P09.F1.I04` (1ª resposta por hora e dia da semana).
- **Como fazer:**
  - `MigalhasNivel` e `useRecorte()` controlam nível e recorte; `TabelaIndicadores` lista cada família com mediana e pior caso.
  - Família Volume (`P09.F2.I01`–`I07`): ligações feitas (para quem, duração) e recebidas (de quem), ativas × passivas, e-mails; por colaborador só para quem o dono liberou; sem lista ordenada entre pessoas (só pessoa × ela mesma).
  - `P09.F2.I07` "Mensagens fora do expediente" com o rótulo "sinal de sobrecarga", nunca como mérito; o item leva ao destino no DP.
  - Família Conteúdo (`P09.F4.I01`–`I07`): resumo diário por colaborador e sob demanda, com as pendências prometidas ao cliente; cada item mostra o trecho, marca "indício gerado por IA" e abre a conversa no Zapp ou no Hello. Resumo de ligação só com a chave `resumo_ia_ligacoes` ligada.
  - `P09.F5.I06` usa "clique no link da proposta", nunca "e-mail aberto".
  - E-mail interno só é contado, nunca lido.
- **Regras que não pode quebrar:** Q7/Q31, Q34, Q35, Q41 (regras do complemento 42), Q57; seção 4 de MELHORIAS (e-mail só `@promobrindes.com.br`; WhatsApp pessoal nunca).
- **Checklist de conclusão:**
  - [ ] Imagem dos três níveis para a família Velocidade.
  - [ ] Teste: usuário sem `permissao_dado_sensivel` não recebe o nível colaborador (0 linhas e estado "sem permissão").
  - [ ] Teste: com `resumo_ia_ligacoes` desligada, o bloco de resumo de ligações mostra "aguardando parecer jurídico".
  - [ ] Cada linha de lista tem o botão que abre o item no sistema dono, com `referencia_abrir` vinda do contrato.
  - [ ] Nenhuma coluna ordena pessoas por volume de mensagens ou de ligações (teste de componente).

### Etapa 184 — Ligar os alertas e os objetivos do painel Comunicação
- **Fase:** F7 · **Onda:** E · **Tipo:** regra
- **Depende de:** 181, F4 (alertas, fase de silêncio e avisos), F9 (administração, 227–234) · **Portão do dono:** sim — confirmar 15 e 30 minutos contra a RN-16 (1 hora útil) e tirar cada alerta do silêncio
- **Objetivo:** Ativar os 11 alertas da ficha 09 (grupo único) e os 9 OKRs com [SUA META].
- **Entrega:** migration `<data>_p09_alertas.sql` com `alerta.regra` `A-P09-G0-01` a `A-P09-G0-11`, `config.limite_alerta` e `config.meta`; bloco de alertas em `src/paineis/09-comunicacao/Alertas.tsx`.
- **Como fazer:**
  - Críticos ("na hora"), pelo nome: "Cliente aguardando 1ª resposta" (15 minutos em horário comercial, segundo marco aos 30), "Ligação perdida sem retorno" (2 horas úteis), "Reclamação em pedido em andamento", "Promessa vencida ligada a prazo".
  - Resumo das 8h: "E-mails parados", "Orçamento sem follow-up", "Carteira sem contato", "Fornecedor sem responder", "Sobrecarga de conversas", "Mensagens fora do expediente" (destino no DP), "Contatos sem cadastro".
  - Gravar em `config.limite_alerta` de `A-P09-G0-01` os dois marcos e a marca "a confirmar: RN-16"; limites sem fonte recebem "proposta inicial, ajustável na administração".
  - Todos entram em `alerta.fase_silencio` (Q67): aparecem só no painel.
  - OKRs: 9 linhas em `config.meta` com valor nulo, exibido como [SUA META].
- **Regras que não pode quebrar:** Q15, Q29/Q30, Q67; seção 2 item 6; alerta de fora do expediente nunca vira cobrança de resposta à noite.
- **Checklist de conclusão:**
  - [ ] `select count(*) from alerta.regra where codigo like 'A-P09-%'` devolve 11; 4 com `quando = 'na hora'`.
  - [ ] Teste no Postgres descartável: conversa simulada sem resposta há 16 minutos dentro da escala gera ocorrência; fora da escala, não gera.
  - [ ] Ocorrência em silêncio não cria linha em `alerta.entrega` (consulta colada).
  - [ ] A tela de limites mostra a pendência da RN-16 em `A-P09-G0-01` (imagem).
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 185 — Validar o painel Comunicação com dado real
- **Fase:** F7 · **Onda:** E · **Tipo:** validação
- **Depende de:** 182, 183, 184 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar, com dado real do Zapp, que o painel 09 mostra o que o sistema dono mostra.
- **Entrega:** `docs/aceite/p09-comunicacao.md` (roteiro, evidências, pendências) e as correções que o roteiro apontar.
- **Como fazer:**
  - Escolher um dia útil e comparar, conversa a conversa (amostra de 20), `P09.F1.I01` e `P09.F1.I02` com a tela do Zapp; diferença aceita: zero conversas, mediana com até 1 minuto.
  - Conferir que conversas fora da escala não entram no tempo de resposta.
  - Para cada fonte sem entrega (Hello, Fuxico, Fator X), confirmar "aguardando implantação" e o pedido no mural.
  - Comparar uma amostra de resumos de IA com as conversas reais por duas semanas antes de liberar a família Conteúdo.
  - Registrar a idade do dado de cada cartão (Q3).
- **Regras que não pode quebrar:** REGRAS §3 (sem evidência = "NÃO VERIFICADO"); Q51; Q55.
- **Checklist de conclusão:**
  - [ ] Tabela comparando 20 conversas (painel × Zapp) no documento, com a divergência de cada uma.
  - [ ] Idade do dado abaixo de 2 minutos nos cartões alimentados (consulta em `ingestao.saude_fonte`).
  - [ ] Lista de fontes ausentes com a linha do mural de cada pedido.
  - [ ] Imagem do painel com dado real, tema claro.
  - [ ] Registro do aceite do dono, ou a lista do que ele recusou.

### Etapa 186 — Registrar no motor os dados do painel Pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** F2 (núcleo, acesso, `config.chave`, `config.regra_posto`), F4, F5 (DP V3, kit de tarefas, Sentinela, Visão), F10 (portões jurídicos, 235–240) · **Portão do dono:** sim — aplicar a migration; chaves por pessoa permanecem desligadas
- **Objetivo:** Ligar os 88 indicadores e os 6 números de entrada da ficha 10 ao motor, seguindo as regras do DP (Q37 a Q39).
- **Entrega:** migration `<data>_p10_pessoas.sql`; `medida.indicador` de `P10.F1.I01` a `P10.F14.I10`; views `api.painel(10)`, `api.entrada(10)`, `api.indicadores(10, …)`; linhas novas em `config.chave`: `linha_do_dia_individual`, `comparacao_entre_pessoas` (desligadas); teste `supabase/tests/p10_pessoas.sql`.
- **Como fazer:**
  - Faltas, atestados, pontualidade e tolerância vêm prontos do DP; o painel não recalcula nem cria regra (tolerância de 10 minutos, "a confirmar com o DP", fica como rótulo).
  - Tempo fora (`P10.F6.I04`–`I08`) lê a regra de `config.regra_posto` por cargo e setor (sinal de "em posto", tolerância, pausas, zonas válidas; Q59) e só grava com `tempo_fora_por_pessoa` ligada.
  - "Onde esteve" por pessoa só existe com `pessoa_onde_esteve` ligada; por setor é sempre permitido.
  - Custo, salário, advertências e motivo médico: policy exige `acesso.eh_master()`. Folha e custo respeitam o seletor de empresa (Q54) e `nucleo.unidade`.
  - Recorte `pessoa` exige termo de ciência vigente da pessoa (dado do DP).
  - Mural: DP (porta de saída de ponto, escala, faltas, afastamentos sem motivo de saúde, posto, quem cobre quem, chave única), kit de tarefas (criação e mudança, com quem delegou).
- **Regras que não pode quebrar:** Q37/Q38/Q39, Q43, Q49, Q59, Q60, Q61; RN-36; seção 2 itens 2, 10 e 12; sem fator de Bradford.
- **Checklist de conclusão:**
  - [ ] `select count(*) from medida.indicador where painel = 10` devolve 88.
  - [ ] Teste de RLS: perfil leitor recebe nulo nas colunas de salário, advertência e motivo médico.
  - [ ] Teste: com `tempo_fora_por_pessoa` desligada, `medida.valor_atual` não tem linha de `P10.F6.I04` com recorte pessoa.
  - [ ] Teste: pessoa sem termo vigente não aparece em nenhum recorte por pessoa.
  - [ ] Pedidos ao DP e ao kit de tarefas registrados no mural.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 187 — Construir a tela de entrada do painel Pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 186, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar em `/painel/pessoas` os 6 números de entrada da ficha 10.
- **Entrega:** `src/paineis/10-pessoas/Entrada.tsx`, `ListaPresenca.tsx` (componente próprio: escalados × presentes com nomes de quem faltou, de quem está de atestado e de quem atrasou), `ObrigacoesVencendo.tsx`.
- **Como fazer:**
  - Seis `CartaoNumero`: presença de hoje; afastados hoje e previsão de retorno (por tipo de afastamento, sem motivo médico); obrigações vencendo em 30 dias (férias, exames, experiência, banco de horas); tarefas atrasadas (total e por setor); dia explicado e indícios para olhar (no máximo 7); folha sobre o faturamento.
  - Em empresa pequena o percentual engana: todo percentual aparece com o número absoluto e o nome ao lado.
  - Cartão "Dia explicado e indícios" mostra `P10.F14.I01` como primeiro número; indícios por pessoa só com `linha_do_dia_individual` ligada, senão "aguardando parecer jurídico e termo de ciência".
  - Setor sem escala cadastrada recebe a pílula "escala não cadastrada" (Q60).
  - `SeletorEmpresa` afeta folha e custo; filtro de unidade (Rio Verde, São Paulo) afeta presença.
- **Regras que não pode quebrar:** Q37–Q39, Q54, Q60; RN-36; seção 2 itens 4, 10 e 12.
- **Checklist de conclusão:**
  - [ ] Imagens nos temas claro e escuro.
  - [ ] Teste dos estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão.
  - [ ] Teste: com a chave desligada, nenhum nome aparece no cartão de indícios.
  - [ ] Teste: motivo médico não é renderizado para perfil leitor.
  - [ ] Saída de `npm run typecheck`, `lint`, `test` e `build` colada na PR.

### Etapa 188 — Construir o detalhe, os níveis e a produtividade por função do painel Pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 187, 206, 208, 212 · **Portão do dono:** sim — ligar `tempo_fora_por_pessoa` e `pessoa_onde_esteve` só com parecer e termo registrados
- **Objetivo:** Abrir as 14 famílias da ficha 10 por nível e mostrar a produtividade pelos setores reais.
- **Entrega:** `src/paineis/10-pessoas/Detalhe.tsx`, `ProdutividadePorFuncao.tsx`, `QuadroECusto.tsx`, `Obrigacoes.tsx`, `Movimentacao.tsx`, `TempoFora.tsx`.
- **Como fazer:**
  - `ProdutividadePorFuncao` lê `produtividade_por_funcao` da ficha: 16 linhas de setor (de Inteligência de Dados a DP, RH, Manutenção e Limpeza), cada uma com entrega, qualidade e prazo lado a lado, sem somar em nota.
  - Tempo ativo no computador e presença no posto aparecem só como contexto ao lado da entrega (`P10.F5.I07`), sem meta própria.
  - `TempoFora`: duração em faixa, sem destino; regra aplicada exibida com a origem "`config.regra_posto` do cargo e setor"; atrás de `tempo_fora_por_pessoa`.
  - Bloco "onde esteve": no nível setor, distribuição por zona; no nível pessoa, só com `pessoa_onde_esteve` ligada.
  - Obrigações trabalhistas (`P10.F3.I01`–`I06`), quadro e custo (`P10.F2.I01`–`I05`) e movimentação (`P10.F2.I06`, `I07`).
  - Descer de nível: empresa → setor → pessoa abre a ficha (etapa 207).
- **Regras que não pode quebrar:** Q7/Q31, Q40 (régua do manual, aguardando o "de acordo"), Q43, Q49, Q53, Q59; seção 2 item 10; nenhuma advertência, desconto ou prêmio nasce do painel.
- **Checklist de conclusão:**
  - [ ] Teste: a tabela de produtividade renderiza 16 setores e nenhuma coluna de nota somada.
  - [ ] Teste: com `pessoa_onde_esteve` desligada, o nível pessoa não mostra zona nem destino.
  - [ ] Imagem do bloco de tempo fora com a regra do cargo citada.
  - [ ] Custo por pessoa visível só ao master (teste de permissão).
  - [ ] Estados vazio, carregando, erro e sem permissão cobertos por teste.

### Etapa 189 — Ligar os alertas e os objetivos do painel Pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** regra
- **Depende de:** 186, 211, F4, F9 · **Portão do dono:** sim — tirar cada alerta do silêncio; alertas por pessoa só com as chaves ligadas
- **Objetivo:** Ativar os 33 alertas da ficha 10 (grupo único) e os 24 OKRs.
- **Entrega:** migration `<data>_p10_alertas.sql` com `A-P10-G0-01` a `A-P10-G0-33`; uso da rotina `lista-presenca`; `src/paineis/10-pessoas/Alertas.tsx`.
- **Como fazer:**
  - Críticos, pelo nome: "Férias perto do prazo sem data", "Experiência vencendo sem decisão", "Exame ocupacional vencido", "Acidente de trabalho", "Descanso entre jornadas", "Setor parado com pedido em risco", "Pedido parado entre etapas", "Atividade de quem não está".
  - "Lista diária de presença" (`A-P10-G0-01`) sai pela rotina `lista-presenca`, 30 minutos após o início de cada escala: é o terceiro canal.
  - "Ausência do posto por pessoa" (`A-P10-G0-11`) e "Indícios do cruzamento" (`A-P10-G0-12`): nunca críticos, nunca disciplinares, só com `tempo_fora_por_pessoa` e `linha_do_dia_individual` ligadas.
  - "Tarefa atrasada": +2 dias chega à direção; risco iminente com +3 (regra do dono).
  - "Demais cruzamentos" (`A-P10-G0-33`) fica "só no painel".
  - "Trabalho sem ponto", "Atividade fora do expediente" e "Almoço trabalhado" carregam o destino obrigatório no DP.
  - Todos em `alerta.fase_silencio`; 24 OKRs em `config.meta` com [SUA META].
- **Regras que não pode quebrar:** Q15, Q42, Q59, Q63, Q67; RN-36; seção 2 item 12.
- **Checklist de conclusão:**
  - [ ] Consulta: 33 regras `A-P10-%`, 8 com `quando = 'na hora'`.
  - [ ] Teste: com as chaves desligadas, `A-P10-G0-11` e `A-P10-G0-12` não geram ocorrência.
  - [ ] Teste da rotina `lista-presenca` com escala simulada às 08h: execução às 08h30.
  - [ ] Nenhuma ocorrência em silêncio gera `alerta.entrega`.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 190 — Validar o painel Pessoas com dado real
- **Fase:** F7 · **Onda:** E · **Tipo:** validação
- **Depende de:** 187, 188, 189 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Conferir o painel 10 contra o DP V3 com dado real, não de demonstração.
- **Entrega:** `docs/aceite/p10-pessoas.md`.
- **Como fazer:**
  - Confirmar com o chat do DP que a porta de saída entrega dado real; se ainda for demonstração, o painel fica "aguardando implantação" e a etapa registra o bloqueio.
  - Comparar a presença de um dia (escalados, presentes, faltas, atestados, atrasos) com a tela do DP, nome a nome.
  - Conferir três obrigações (férias, exame, experiência) e a folha sobre o faturamento de um mês.
  - Conferir que nenhuma tela mostra motivo médico, salário ou advertência a perfil leitor, e que nada por pessoa aparece sem termo vigente.
  - Registrar quais chaves de `config.chave` estão desligadas e o que falta para ligar cada uma.
- **Regras que não pode quebrar:** Q37–Q39; RN-36; REGRAS §3 e §7 (produção só leitura).
- **Checklist de conclusão:**
  - [ ] Tabela presença do painel × DP, com divergência zero ou explicada.
  - [ ] Imagem do painel com perfil leitor (sem dado sensível) e com o master.
  - [ ] Consulta em `config.chave` com o estado de cada chave por pessoa, colada no documento.
  - [ ] Linha do mural com o estado da porta de saída do DP.
  - [ ] Registro do aceite do dono, ou a lista do que ele recusou.

### Etapa 191 — Registrar no motor os dados do painel Sentinela
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** F2, F4, F5 (Sentinela, DP, Singu, Champions, Supply, Finance, Loggi, Estoki), F10 · **Portão do dono:** sim — aplicar a migration; `sentinela_por_pessoa` e `sentinela_tela_e_teclas` permanecem desligadas
- **Objetivo:** Ligar os 50 indicadores e os 6 números de entrada da ficha 11 ao motor, abrindo pela cobertura de agentes.
- **Entrega:** migration `<data>_p11_sentinela.sql`; `medida.indicador` de `P11.F1.I01` a `P11.F7.I11`; views `api.painel(11)`, `api.entrada(11)`, `api.indicadores(11, …)`; chave nova `sentinela_por_pessoa` em `config.chave`; teste `supabase/tests/p11_sentinela.sql`.
- **Como fazer:**
  - O contrato do Sentinela entrega só eventos e contagens: cópia, envio, exportação, acesso, dispositivo, agente. Tela e teclas não entram no Promo 360; a chave `sentinela_tela_e_teclas` existe só para bloquear.
  - `P11.F1.I01` (agentes ativos, X de Y) é pré-condição: com cobertura sem dado, os demais indicadores ficam "sem dado", nunca zero.
  - Famílias 4 (uso do computador) e 5 (risco por pessoa) com recorte pessoa só com `sentinela_por_pessoa` ligada e termo vigente.
  - Risco por pessoa (`P11.F5.I01`–`I07`) gravado em componentes separados; não existe coluna de nota única.
  - Policy: só `acesso.eh_master()`, salvo liberação expressa em `acesso.permissao_painel`.
  - Mural: Sentinela (religar a coleta, cadastrar regras de saída de arquivo, trava do termo, classificar e publicar alertas e desfechos, ligar cada computador à chave do DP).
- **Regras que não pode quebrar:** Q12, Q13, Q18, Q27; RN-36; seção 4 de MELHORIAS (tela e teclas); seção 2 itens 2, 10 e 12.
- **Checklist de conclusão:**
  - [ ] `select count(*) from medida.indicador where painel = 11` devolve 50.
  - [ ] Teste: lote com campo de tela ou de tecla digitada é rejeitado em `ingestao.rejeitado`.
  - [ ] Teste: sem cobertura (`P11.F1.I01` sem dado), `api.entrada(11)` devolve os outros cinco números como "sem dado".
  - [ ] Teste de RLS: leitor sem liberação recebe 0 linhas.
  - [ ] Pedido ao Sentinela registrado no mural.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 192 — Construir a tela de entrada do painel Sentinela
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 191, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar em `/painel/sentinela` os 6 números de entrada da ficha 11, com a cobertura em primeiro lugar.
- **Entrega:** `src/paineis/11-sentinela/Entrada.tsx`; componente `CoberturaXdeY` em `src/design/` (número "X de Y" com a lista do que falta), reutilizado no Visão e no Sistemas.
- **Como fazer:**
  - Primeiro cartão, em destaque: "Agentes ativos: X de Y". Abaixo de 95% (proposta inicial, ajustável), aviso fixo: "cobertura baixa: zero alerta não quer dizer nada".
  - Demais cartões, na ordem da ficha: violações e alertas de furto abertos, críticos e altos; alertas confirmados por dois sinais nos últimos 7 dias; saídas de arquivo para fora hoje; violações não lidas e tempo até alguém olhar o crítico (mediana e pior caso); contestações pendentes.
  - "Violações do dia" não fica na entrada: está a um clique.
  - Nenhum print ou gravação de tela: a lista abre o item no Sentinela (Q18).
  - Sem "produtividade %" e sem "segurança %".
- **Regras que não pode quebrar:** Q13, Q18; seção 2 itens 4, 5 e 10; "cobertura antes do resultado".
- **Checklist de conclusão:**
  - [ ] Imagens nos temas claro e escuro, com a cobertura no topo.
  - [ ] Teste: cobertura sem dado deixa os outros cartões em cinza "sem dado".
  - [ ] Teste dos estados aguardando implantação, histórico em formação, carregando, erro e sem permissão.
  - [ ] `grep -rniE "produtividade ?%|seguran[çc]a ?%" src/paineis/11-sentinela` sem resultado.
  - [ ] Saída de `typecheck`, `lint`, `test` e `build` colada na PR.

### Etapa 193 — Construir o detalhe e o risco em componentes abertos do painel Sentinela
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 192, 206 · **Portão do dono:** sim — ligar `sentinela_por_pessoa` só com parecer do advogado e termo (RN-36) registrados
- **Objetivo:** Abrir as 7 famílias da ficha 11 nas leituras global (contagens) e detalhada (quem, o quê, quando, onde).
- **Entrega:** `src/paineis/11-sentinela/Detalhe.tsx`, `ListaDetalhada.tsx`, `ComponentesRisco.tsx` (componente próprio), `JanelaDeSaida.tsx`, `Conformidade.tsx`.
- **Como fazer:**
  - `ComponentesRisco` mostra, por pessoa, os componentes de `P11.F5`: violações procedentes em 30 dias, saída de arquivos acima do próprio padrão (8 semanas), acessos fora do horário, dispositivos desconhecidos, situação de atenção, ajustes de perda; e quanto cada um pesou, com a data do último evento. Sem nota única, sem lista ordenada de pessoas; serve só para ordenar a fila de quem apura.
  - Nunca entram: saúde, vida financeira, pausa ou banheiro, tempo ativo, idade, sexo, tempo de casa.
  - `JanelaDeSaida` (`P11.F7.I03`): pessoas em aviso prévio ou com desligamento marcado, com a revisão dos 90 dias anteriores feita ou pendente; gatilho vem do DP.
  - `Conformidade` (`P11.F6`): termo assinado, monitorados sem termo (deve ser zero), quem consultou os registros.
  - Regras que mais erram (`P11.F3.I06`): taxa de violações derrubadas regra a regra.
  - Blocos por pessoa atrás de `sentinela_por_pessoa`; fora disso, "aguardando parecer jurídico e termo de ciência".
- **Regras que não pode quebrar:** Q13, Q18, Q27, Q41 (sem lista ordenada de risco), Q57; RN-36; seção 2 item 12.
- **Checklist de conclusão:**
  - [ ] Teste: `ComponentesRisco` não renderiza total nem ordenação entre pessoas.
  - [ ] Teste: com a chave desligada, famílias 4 e 5 não mostram nomes.
  - [ ] Imagem da janela de saída com a revisão de 90 dias.
  - [ ] Cada linha da lista detalhada abre o Sentinela; nenhum arquivo de imagem é carregado (inspeção de rede colada).
  - [ ] Estados vazio, carregando, erro e sem permissão cobertos.

### Etapa 194 — Ligar os alertas e os objetivos do painel Sentinela
- **Fase:** F7 · **Onda:** E · **Tipo:** regra
- **Depende de:** 191, F4, F9 · **Portão do dono:** sim — tirar cada alerta do silêncio; alertas por pessoa só com `sentinela_por_pessoa` ligada
- **Objetivo:** Ativar os 29 alertas da ficha 11, em 4 grupos, e os 8 OKRs.
- **Entrega:** migration `<data>_p11_alertas.sql` com `A-P11-G1-01` a `G1-18` (furto de informação), `A-P11-G2-01` (cruzado), `A-P11-G3-01` a `G3-04` (cobertura e conformidade), `A-P11-G4-01` a `G4-06` (tratamento); `src/paineis/11-sentinela/Alertas.tsx`.
- **Como fazer:**
  - As regras disparam sobre eventos (cópia, envio, exportação, acesso), nunca sobre tela ou teclas.
  - Críticos, pelo nome — G1: "Cópia em massa para pendrive ou HD externo", "Envio para nuvem pessoal", "Exportação de carteira de clientes ou tabela de preços", "Acesso de quem não devia estar trabalhando", "Conta de desligado ainda ativa", "Janela de saída: aviso prévio ou desligamento marcado", "Agente de monitoramento desligado ou removido", "Dispositivo desconhecido seguido de cópia", "Juntou e mandou", "Cadastro mexido antes de pagar"; G2: "Lançamento no estoque por quem não está presente"; G3: "Agente ativo em equipamento de pessoa sem termo assinado"; G4: "Violação crítica sem primeira análise".
  - Fraude de vendas forjadas, três alertas no resumo das 8h: "Venda que não anda" (`G1-15`), "Pedido sem rastro do cliente" (`G1-16`), "Cancelamento depois da comissão firme" (`G1-17`).
  - Segundo sinal: ocorrência que ganhar confirmação de outro sistema em 24 horas sobe um nível; nenhuma rebaixa sozinha.
  - Destinatário de furto: só o dono (Q63); nunca grupo de mensagem. Todos em silêncio (Q67).
- **Regras que não pode quebrar:** Q15, Q27, Q42, Q63, Q67; RN-36; DD-21 (comissão firme em 15 dias); seção 2 item 12.
- **Checklist de conclusão:**
  - [ ] Consulta: 29 regras `A-P11-%` (18, 1, 4 e 6 por grupo), 13 com "na hora".
  - [ ] Teste: evento de cópia de 60 arquivos em 1 hora gera `A-P11-G1-01` com `segundo_sinal` preenchido.
  - [ ] Teste: segundo sinal em 24 horas eleva a gravidade da ocorrência.
  - [ ] `config.destinatario_aviso` dos grupos G1 e G2 contém só o dono.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 195 — Validar o painel Sentinela com dado real
- **Fase:** F7 · **Onda:** E · **Tipo:** validação
- **Depende de:** 192, 193, 194 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Conferir o painel 11 contra o Sentinela depois de religada a coleta.
- **Entrega:** `docs/aceite/p11-sentinela.md`.
- **Como fazer:**
  - Confirmar com o chat do Sentinela: coleta religada, regras cadastradas, números fictícios trocados, trava do termo de pé. Sem isso, o painel segue "aguardando implantação" e a etapa registra o bloqueio.
  - Comparar "Agentes ativos: X de Y" com a lista de equipamentos do Sentinela, um a um.
  - Simular no ambiente do Sentinela uma cópia para pendrive e acompanhar: evento → ocorrência `A-P11-G1-01` em silêncio → item na lista → botão abre o Sentinela.
  - Conferir "Monitorados sem termo" (`P11.F6.I02`) igual a zero.
  - Conferir que nada de tela ou tecla chegou a `ingestao.evento_recebido`.
- **Regras que não pode quebrar:** RN-36; Q18; REGRAS §3.
- **Checklist de conclusão:**
  - [ ] Tabela equipamento a equipamento (painel × Sentinela).
  - [ ] Evidência do caminho do evento simulado (4 consultas ou imagens).
  - [ ] `select count(*) from ingestao.evento_recebido where conteudo ? 'tela' or conteudo ? 'teclas'` devolve 0.
  - [ ] Estado das chaves `sentinela_por_pessoa` e `sentinela_tela_e_teclas` colado no documento.
  - [ ] Registro do aceite do dono, ou a lista do que ele recusou.

### Etapa 196 — Registrar no motor os dados do painel Visão
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** F2 (`config.regra_posto`, `nucleo.posto_ref`, `nucleo.cobertura_ref`, `nucleo.unidade`), F4, F5 (Visão, DP, Estoki, Loggi, Fast, Sentinela, Zapp, Finance, Singu), F10 · **Portão do dono:** sim — aplicar a migration; `reconhecimento_facial`, `tempo_fora_por_pessoa` e `pessoa_onde_esteve` permanecem desligadas
- **Objetivo:** Ligar os 97 indicadores e os 6 números de entrada da ficha 12, medindo por setor.
- **Entrega:** migration `<data>_p12_visao.sql`; `medida.indicador` de `P12.F1.I01` a `P12.F16.I05`; views `api.painel(12)`, `api.entrada(12)`, `api.indicadores(12, …)`, `api.setores_cobertura()`; teste `supabase/tests/p12_visao.sql`.
- **Como fazer:**
  - O manual registra 6 câmeras (DD-82): o recorte padrão é setor (zona), por unidade. Recorte por posto nasce de sinais sem câmera (computador, ordem no Fast, coletor ou crachá).
  - `P12.F1.I01` e `I03` (câmeras no ar e gravando) são pré-condição dos demais; zona sem dado suspende o cálculo e grava "sem dado", nunca "ausência".
  - Rejeitar na ingestão qualquer zona com nome de banheiro ou vestiário e qualquer medida "minutos fora de cobertura" por pessoa.
  - Família 14 (ausência individual) só grava com `tempo_fora_por_pessoa` ligada; `P12.F6.I03`, `P12.F3.I01` e `P12.F5.I07` só com `reconhecimento_facial` ligada.
  - Efetivo mínimo e posto crítico vêm de `config.regra_posto`; escala do DP, senão 08h–18h com "escala não cadastrada".
  - Policies: master vê tudo; coordenador liberado vê só o próprio setor e nenhum dado por pessoa.
  - Mural: Visão (guardar vídeo, posto por zona com a regra dos 5 minutos, contagem por zona sem rosto, estado "sem dado", trava do termo, publicar alertas e desfechos).
- **Regras que não pode quebrar:** Q12, Q13, Q18, Q27, Q43, Q49, Q59, Q60, Q61; RN-36; seção 2 itens 2 e 12.
- **Checklist de conclusão:**
  - [ ] `select count(*) from medida.indicador where painel = 12` devolve 97.
  - [ ] Teste: lote com zona "banheiro" ou "vestiário" vai para `ingestao.rejeitado`.
  - [ ] Teste: coordenador recebe só o setor dele e 0 linhas com recorte pessoa.
  - [ ] Teste: câmera fora grava estado "sem dado" no setor, sem minuto de ausência.
  - [ ] Pedido ao Visão registrado no mural.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 197 — Construir a tela de entrada do painel Visão
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 196, 192 (`CoberturaXdeY`), F1 · **Portão do dono:** não
- **Objetivo:** Mostrar em `/painel/visao` os 6 números de entrada da ficha 12, abrindo pela cobertura de câmeras.
- **Entrega:** `src/paineis/12-visao/Entrada.tsx`; `src/paineis/12-visao/PlantaSetores.tsx` (componente próprio: os dois polos, cada setor em coberto, abaixo do mínimo, descoberto ou cinza "sem dado").
- **Como fazer:**
  - Primeiro cartão: "Câmeras no ar e gravando: X de Y", com as áreas-chave sem cobertura agora (entradas, docas, estoque, expedição).
  - Demais cartões: postos críticos descobertos agora (quais e há quantos minutos; zero em verde, nunca some); setores abaixo do efetivo mínimo agora (presentes × escalados × mínimo); alertas e incidentes abertos por gravidade (com os confirmados por dois sinais em 7 dias); perda sem explicação no mês, em reais; acionamentos de pânico hoje (sempre visível, mesmo zerado).
  - `PlantaSetores` lê `api.setores_cobertura()` e separa Rio Verde e São Paulo.
  - Setor antes de pessoa: a entrada não traz nenhum nome.
  - Foto e vídeo não aparecem: o item abre no Visão (Q18).
- **Regras que não pode quebrar:** Q13, Q18, Q49; seção 2 itens 4 e 5; "cinza nunca é verde".
- **Checklist de conclusão:**
  - [ ] Imagens nos temas claro e escuro.
  - [ ] Teste: câmera de um setor fora deixa o setor cinza na planta, não vermelho.
  - [ ] Teste: cartão de pânico aparece com valor zero.
  - [ ] Teste: nenhum nome de pessoa na resposta de `api.entrada(12)`.
  - [ ] Estados aguardando implantação, histórico em formação, carregando, erro e sem permissão cobertos por teste.

### Etapa 198 — Construir o detalhe por setor, posto e prova do painel Visão
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 197, 208 · **Portão do dono:** sim — ligar `tempo_fora_por_pessoa`, `pessoa_onde_esteve` e `reconhecimento_facial` só com parecer do advogado e termo (RN-36)
- **Objetivo:** Abrir as 16 famílias da ficha 12 nos níveis empresa → setor → posto, com o estado da prova em cada apuração.
- **Entrega:** `src/paineis/12-visao/Detalhe.tsx`, `SetorDetalhe.tsx`, `PostosCriticos.tsx`, `ApuracaoFurto.tsx` (componente próprio: responsável, dias parado, prova preservada, desfecho), `RiscoPorZonaETurno.tsx`, `AusenciaIndividual.tsx`.
- **Como fazer:**
  - `SetorDetalhe`: presentes × escalados × mínimo por faixa de horário, postos (ocupado, vazio, sem dado), minutos descobertos, fila do setor; comparação só com o próprio setor em semanas anteriores.
  - `PostosCriticos` (`P12.F12.I01`–`I06`): descoberto agora, maior período, descoberto com risco real, horário em que mais descobre.
  - `ApuracaoFurto`: desfecho em quatro valores — confirmado, erro de processo, descartado, inconclusivo; "prova preservada no prazo" (`P12.F9.I04`) ao lado. O painel só mostra o estado; vídeo e documento abrem no Visão.
  - `RiscoPorZonaETurno` (`P12.F11.I04`, `I05`): componentes lado a lado, sem nota.
  - `AusenciaIndividual` (família 14): só master, atrás de `tempo_fora_por_pessoa`; tempo em faixa (até 30, 30 a 60, acima de 60), sem destino, sem lista ordenada. Saída de até 5 minutos não aparece.
  - "Onde o setor esteve" (`P12.F5.I04`) só no nível setor; por pessoa exige `pessoa_onde_esteve`.
  - Blocos que dependem de rosto mostram "desligado: aguardando parecer do advogado" com `reconhecimento_facial` desligada.
- **Regras que não pode quebrar:** Q18, Q43, Q49, Q59; RN-36; Q57; sem zona em banheiro ou vestiário; seção 2 item 12.
- **Checklist de conclusão:**
  - [ ] Teste: `ApuracaoFurto` aceita os quatro desfechos, inclusive "inconclusivo".
  - [ ] Teste: com as três chaves desligadas, nenhum dado por pessoa é pedido ao banco (chamadas inspecionadas).
  - [ ] Teste: coordenador vê só o próprio setor.
  - [ ] Imagem do detalhe de setor com postos em três estados e cinza.
  - [ ] Estados vazio, carregando, erro e sem permissão cobertos.

### Etapa 199 — Ligar os alertas e os objetivos do painel Visão
- **Fase:** F7 · **Onda:** E · **Tipo:** regra
- **Depende de:** 196, F4, F9 · **Portão do dono:** sim — tirar cada alerta do silêncio; grupo G5 só com `tempo_fora_por_pessoa` ligada
- **Objetivo:** Ativar os 80 alertas da ficha 12, em 9 grupos, e os 12 OKRs.
- **Entrega:** migration `<data>_p12_alertas.sql`: `A-P12-G1` furto físico (14), `G2` cruzado de furto (17), `G3` posto ou setor descoberto (10), `G4` efetivo (6), `G5` individual (7), `G6` presença indevida (6), `G7` cruzado de ausência (10), `G8` câmeras, gravação e resposta (7), `G9` segurança do trabalho (3); `src/paineis/12-visao/Alertas.tsx`.
- **Como fazer:**
  - Críticos de posto (G3), com segundo sinal: "Doca ou portão aberto sem ninguém", "Veículo na doca sem conferente", "Coleta na doca e expedição vazia", "Máquina de gravação em uso sem operador", "Setor-chave não abriu", "Dois setores-chave descobertos ao mesmo tempo". Destinatários (Q63): dono, coordenador do setor e coordenador de RH, lidos do DP; coordenador recebe só o aviso.
  - Críticos de furto, só ao dono — G1: "Gente no estoque fora do horário", "Câmera de área-chave tapada, virada ou desligada", "Várias câmeras ou a gravação fora ao mesmo tempo", "Área de alto valor acessada por quem não tem permissão"; G2: "Carregamento sem romaneio", "Saiu sem nota", "Acúmulo na mesma zona e turno".
  - Demais críticos: "Pessoa em zona restrita", "Presença fora do expediente" (G6); "Cliente esperando e comercial vazio", "Pessoa de férias, afastada ou desligada com sinal de presença" (G7); "Incidente crítico sem reconhecimento" (G8); "Acionamento de pânico" (G9).
  - Críticos condicionais (viram "na hora" fora do horário ou com prazo no dia): "Doca ou portão aberto sem operação", "Veículo na doca sem coleta nem recebimento", "Motorista ou terceiro dentro do estoque" (G1); "Volumes carregados diferentes do romaneio", "Presença sem ponto" (G2); "Função de uma pessoa só, descoberta hoje" (G4); "Alerta de ausência suspenso por falta de dado" (G7).
  - Fora do silêncio desde o primeiro dia (segurança física): `A-P12-G3-04` e `A-P12-G9-01`. Os outros entram em `alerta.fase_silencio`.
  - G5 nunca é "na hora" e nunca leva nome ao WhatsApp.
  - Regras gerais em `config.limite_alerta`: carência de 5 minutos, sem repetição por 30 minutos, bordas de 15 minutos, teto de 3 críticos por dia (propostas iniciais, ajustáveis).
- **Regras que não pode quebrar:** Q15, Q27, Q43, Q63, Q67; RN-36; seção 2 item 12; "sem dado não é ausência".
- **Checklist de conclusão:**
  - [ ] Consulta: 80 regras `A-P12-%`, com 14, 17, 10, 6, 7, 6, 10, 7 e 3 por grupo.
  - [ ] Consulta: fora de `alerta.fase_silencio` só `A-P12-G3-04` e `A-P12-G9-01`.
  - [ ] Teste: zona sem dado por 15 minutos suspende G3 e gera `A-P12-G7-10`, não alerta de ausência.
  - [ ] Teste: destinatários de G3 = dono, coordenador do setor e coordenador de RH; de G1 e G2 = só o dono.
  - [ ] Teste: com `tempo_fora_por_pessoa` desligada, G5 não gera ocorrência.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 200 — Validar o painel Visão com dado real
- **Fase:** F7 · **Onda:** E · **Tipo:** validação
- **Depende de:** 197, 198, 199 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Conferir o painel 12 contra o Visão e contra uma contagem feita a olho.
- **Entrega:** `docs/aceite/p12-visao.md`.
- **Como fazer:**
  - Confirmar com o chat do Visão: números fictícios trocados, contagem por zona publicada, estado "sem dado", trava do termo. Sem isso, "aguardando implantação" e bloqueio registrado.
  - Comparar "Câmeras no ar e gravando: X de Y" com as 6 câmeras, uma a uma.
  - Conferência manual (`P12.F15.I06`): contar a olho as pessoas de duas zonas em três horários e comparar com o painel.
  - Desligar uma câmera em teste combinado com o chat do Visão e confirmar cinza na planta, sem alerta de ausência.
  - Confirmar que não existe zona de banheiro nem vestiário e que nada por pessoa aparece.
- **Regras que não pode quebrar:** Q18, Q43; RN-36; REGRAS §3.
- **Checklist de conclusão:**
  - [ ] Tabela das 6 câmeras (painel × Visão).
  - [ ] Tabela da contagem a olho × painel, com data e hora.
  - [ ] Evidência do teste da câmera desligada (imagem da planta e consulta em `alerta.ocorrencia`).
  - [ ] `select count(*) from medida.recorte where setor ilike '%banheiro%' or setor ilike '%vestiário%'` devolve 0.
  - [ ] Registro do aceite do dono, ou a lista do que ele recusou.

### Etapa 201 — Registrar no motor os dados do painel Sistemas
- **Fase:** F7 · **Onda:** C · **Tipo:** banco
- **Depende de:** F2, F3 (`ingestao.saude_fonte`, rotina `saude-fontes`), F4 (`alerta.entrega`, rotinas `vigia-avisos` e `monitor-tamanho`) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Ligar os 44 indicadores e os 6 números de entrada da ficha 13, com o que o próprio Promo 360 já mede desde o primeiro dia.
- **Entrega:** migration `<data>_p13_sistemas.sql`; `medida.indicador` de `P13.F1.I01` a `P13.F6.I07`; tabela `ingestao.chamada_edge` (contagem diária por edge function, com GRANT, RLS e policy); views `api.painel(13)`, `api.entrada(13)`, `api.indicadores(13, …)`, `api.filas_integracao()`, `api.uso_plano()`; teste `supabase/tests/p13_sistemas.sql`.
- **Como fazer:**
  - `P13.F1.I02` soma minutos fora do ar só em horário comercial (08h–18h, dias úteis, `nucleo.feriado_ref`), com cada ocorrência pelo nome.
  - `P13.F2.I06` separa "mudo" (sem sinal de vida) de "sem movimento", lendo `ingestao.saude_fonte`.
  - `P13.F2.I08` "alerta que não chegou a ninguém" e `P13.F2.I09` "último envio do resumo diário" vêm de `alerta.entrega`, gravados pela rotina `vigia-avisos`.
  - `api.filas_integracao()`: por fonte, ligações paradas, enviadas × entregues, idade do dado mais antigo e rejeitadas (`P13.F2.I01`–`I04`), com `referencia_abrir` da tela do sistema dono (Q68).
  - `api.uso_plano()`: tamanho do banco sobre 500 MB (`P13.F4.I06`, gravado por `monitor-tamanho`) e chamadas de edge do mês sobre o teto de cerca de 500 mil, somadas de `ingestao.chamada_edge` (Q69).
  - `P13.F4.I03` (último teste de restauração) e `P13.F3.I07` (aguardando sua aprovação) ficam "aguardando implantação" até terem fonte.
  - Mural: kit de eventos (abrir a conferência da fila ao painel), Zapp (confirmação de entrega), DP (desligamentos), Finance e Fator X (custo).
- **Regras que não pode quebrar:** Q3, Q28, Q68, Q69; seção 2 itens 6, 10 e 11; sistema em implantação sem movimento não é sistema quebrado.
- **Checklist de conclusão:**
  - [ ] `select count(*) from medida.indicador where painel = 13` devolve 44.
  - [ ] Teste: fonte com sinal de vida e sem movimento aparece "sem movimento", não "mudo".
  - [ ] Teste: `api.uso_plano()` devolve o tamanho do banco descartável e a contagem de `ingestao.chamada_edge`.
  - [ ] Teste de RLS de `ingestao.chamada_edge` e das views: sem `pode_ver_painel(13)`, 0 linhas.
  - [ ] Pedidos ao kit de eventos, Zapp, DP, Finance e Fator X no mural.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 202 — Construir a tela de entrada do painel Sistemas
- **Fase:** F7 · **Onda:** C · **Tipo:** tela
- **Depende de:** 201, F1 · **Portão do dono:** não
- **Objetivo:** Mostrar em `/painel/sistemas` os 6 números de entrada da ficha 13 e os dois indicadores do legado (Q28).
- **Entrega:** `src/paineis/13-sistemas/Entrada.tsx`, `AguardandoAprovacao.tsx` (componente próprio: itens que só o dono libera, com a idade de cada um), `AvisosEntregues.tsx`, `MedidorPlano.tsx`; hook `useUsoPlano()` em `src/dados/`.
- **Como fazer:**
  - Seis `CartaoNumero`: sistemas fora do ar agora (com os minutos fora do ar em horário comercial no mês; zero é o normal); ligações paradas e idade do dado mais antigo não entregue; backup (cópia mais antiga e banco há mais tempo sem teste de restauração); segurança (credenciais expostas sem troca e contas de ex-colaboradores ativas); "Aguardando sua aprovação"; custo do mês contra o orçamento.
  - Faixa fixa abaixo dos cartões, com `AvisosEntregues`: "Alerta que não chegou a ninguém" (`P13.F2.I08`) e "Último envio do resumo diário" (`P13.F2.I09`), com data e hora.
  - `MedidorPlano`: uso dos 500 MB do banco e das chamadas do plano gratuito, com percentual e hora.
  - Sem "percentual no ar": só minutos e ocorrências pelo nome.
  - Sistema "em construção" ou "em implantação" aparece com a pílula do estágio, sem vermelho de disponibilidade.
- **Regras que não pode quebrar:** Q1, Q28, Q69; seção 2 itens 4, 10 e 11; lição do legado (alerta sem dono).
- **Checklist de conclusão:**
  - [ ] Imagens nos temas claro e escuro, com a faixa dos dois indicadores do legado.
  - [ ] Teste: resumo das 8h não entregue hoje deixa `AvisosEntregues` em vermelho com a última data real.
  - [ ] Teste dos estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão.
  - [ ] `grep -rniE "% ?no ar|uptime" src/paineis/13-sistemas` sem resultado.
  - [ ] Saída de `typecheck`, `lint`, `test` e `build` colada na PR.

### Etapa 203 — Construir o detalhe e a saúde das filas do painel Sistemas
- **Fase:** F7 · **Onda:** C · **Tipo:** tela
- **Depende de:** 202 · **Portão do dono:** não
- **Objetivo:** Abrir as 6 famílias da ficha 13 e mostrar a saúde de todas as filas com o botão que abre a tela do sistema dono (Q68).
- **Entrega:** `src/paineis/13-sistemas/Detalhe.tsx`, `FilaIntegracoes.tsx` (componente próprio), `Ocorrencias.tsx`, `Backup.tsx`, `Seguranca.tsx`, `CustoEUso.tsx`; hook `useFilasIntegracao()`.
- **Como fazer:**
  - `FilaIntegracoes`: uma linha por ligação (origem, destino, parada há quanto tempo, enviadas × entregues, idade do dado mais antigo, rejeitadas por motivo) e o botão "Abrir no sistema dono", com o `referencia_abrir`. O painel não reprocessa nada: não existe botão de reenviar.
  - `Ocorrencias` (`P13.F1.I02`–`I04`): cada interrupção pelo nome, processo afetado, tempo para perceber e para voltar, em mediana e pior caso.
  - `Backup` (`P13.F4.I01`–`I07`): último backup, horas de trabalho que se perderiam, último teste de restauração, o que fica fora do backup, cópia fora do provedor (plano gratuito não tem cópia do provedor: mostrar a rotina externa da casa).
  - `Seguranca` (`P13.F5`): contas de ex-colaboradores ativas com a regra "revogar no mesmo dia".
  - `CustoEUso` (`P13.F6`) e as 2 previsões da ficha (custo do mês e data em que o banco atinge o limite) em `FaixaPrevisao`, marcadas "histórico em formação" até haver série.
  - Recorte por sistema, não por pessoa.
- **Regras que não pode quebrar:** Q4, Q57, Q68, Q69; seção 2 itens 1, 4 e 11; Q55.
- **Checklist de conclusão:**
  - [ ] Teste: `FilaIntegracoes` não tem ação de escrita; o botão é um link externo com `rel="noopener"`.
  - [ ] Imagem da fila com uma ligação parada e uma saudável.
  - [ ] Teste: previsão sem série mostra "histórico em formação".
  - [ ] Teste: backup sem fonte mostra "aguardando implantação", não data inventada.
  - [ ] Estados vazio, carregando, erro e sem permissão cobertos.

### Etapa 204 — Ligar os alertas e os objetivos do painel Sistemas
- **Fase:** F7 · **Onda:** C · **Tipo:** regra
- **Depende de:** 201, F4, F9 · **Portão do dono:** sim — tirar cada alerta do silêncio e definir quem é a TI destinatária
- **Objetivo:** Ativar os 16 alertas da ficha 13 (grupo único) e os 4 OKRs.
- **Entrega:** migration `<data>_p13_alertas.sql` com `A-P13-G0-01` a `A-P13-G0-16`; `src/paineis/13-sistemas/Alertas.tsx`.
- **Como fazer:**
  - Críticos, pelo nome: "Sistema já em uso fora do ar em horário comercial" (5 minutos, Q29/Q30), "Ligação entre sistemas parada" (30 minutos), "Credencial exposta", "Backup de banco em uso real sem sucesso" (26 horas), "Login suspeito em conta de administrador", "Gasto fora do padrão em um fornecedor", "Publicação com falha que não voltou ao normal".
  - `A-P13-G0-02` vai pelo Zapp para a TI (Q68), além do dono; destinatário em `config.destinatario_aviso`.
  - Resumo das 8h: os outros 9, entre eles "Sistema mudo para o painel" (15 minutos de sinal de vida), "Teste de restauração vencido" (90 dias), "Mudança aguardando aprovação do dono" (2 dias úteis) e "Banco perto do limite do plano" (80% dos 500 MB).
  - Sistema em construção ou em implantação só dispara alerta de segurança, backup e custo.
  - Todos em `alerta.fase_silencio` (Q67): as novas tentativas de envio vão até 32 minutos e o limite de 30 é calibrado nesse período.
  - 4 OKRs em `config.meta` com [SUA META].
- **Regras que não pode quebrar:** Q15, Q28, Q67, Q68; seção 2 itens 6 e 11.
- **Checklist de conclusão:**
  - [ ] Consulta: 16 regras `A-P13-%`, 7 com "na hora".
  - [ ] Teste: fonte marcada "em implantação" fora do ar não gera `A-P13-G0-01`.
  - [ ] Teste: banco a 81% do limite gera `A-P13-G0-15`.
  - [ ] `config.destinatario_aviso` de `A-P13-G0-02` inclui a TI.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 205 — Validar o painel Sistemas com dado real
- **Fase:** F7 · **Onda:** C · **Tipo:** validação
- **Depende de:** 202, 203, 204 · **Portão do dono:** sim — aceite do painel
- **Objetivo:** Provar em produção, só com leitura, que o painel 13 retrata o estado real.
- **Entrega:** `docs/aceite/p13-sistemas.md`.
- **Como fazer:**
  - Comparar `api.uso_plano()` com o tamanho do banco mostrado no console do Supabase (diferença de até 5%).
  - Conferir "Último envio do resumo diário" contra a mensagem de fato recebida às 8h.
  - Provocar, em ambiente descartável, uma entrega sem destinatário e confirmar "Alerta que não chegou a ninguém" em até 15 minutos (rotina `vigia-avisos`).
  - Conferir a fila de pelo menos uma ligação real (Fast) contra a tela do sistema dono e testar o botão que a abre.
  - Listar os indicadores sem dono (chamados de TI, registro de ocorrências, estágio de cada sistema) como "aguardando implantação".
- **Regras que não pode quebrar:** REGRAS §3 e §7; Q68; Q69.
- **Checklist de conclusão:**
  - [ ] Tamanho do banco: painel × console, com a hora das duas leituras.
  - [ ] Evidência do resumo das 8h (hora da mensagem × hora no painel).
  - [ ] Evidência do alerta sem destinatário (consulta em `alerta.entrega` e imagem).
  - [ ] Imagem da fila real com o link do sistema dono.
  - [ ] Registro do aceite do dono, ou a lista do que ele recusou.

### Etapa 206 — Montar os dados da ficha do colaborador
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** 181, 186, F2 (`nucleo.pessoa_ref`, `acesso.permissao_dado_sensivel`), F10 · **Portão do dono:** sim — aplicar a migration; liberar dado sensível a alguém além do master
- **Objetivo:** Entregar `api.ficha_colaborador(id)` com os 11 blocos da ficha 10, cada um com a sua regra de quem vê.
- **Entrega:** migration `<data>_ficha_colaborador.sql` com `api.ficha_colaborador(id)`, as funções `acesso.pode_ver_dado_sensivel(tipo text)` e `acesso.ve_pessoa(pessoa uuid)` (`SECURITY DEFINER`, `SET search_path = ''`), e gravação em `acesso.registro_acesso` a cada abertura; teste `supabase/tests/ficha_colaborador.sql`.
- **Como fazer:**
  - Blocos, na ordem de `ficha_colaborador`: cadastro; custo; presença; advertências e treinamentos; comunicação; entrega; tarefas; comparação; linha do dia; resumos por IA; referência para abrir no sistema dono.
  - Só master: salário e custo total, advertências, motivo médico (este só se o colaborador informou e nunca dentro de resumo de IA).
  - Margem dentro de "entrega": só o dono e o Coordenador Comercial (Q53, DD-150).
  - Bloco "linha do dia" só com `linha_do_dia_individual` ligada e termo vigente da pessoa; bloco "comparação" só com `comparacao_entre_pessoas` ligada.
  - Coordenador liberado: `acesso.ve_pessoa()` devolve verdadeiro só para o próprio time.
  - A view devolve indicador agregado, referência e hora; nenhum dado bruto do DP é copiado.
- **Regras que não pode quebrar:** Q8, Q14, Q37–Q39, Q41, Q52, Q53; RN-36; seção 2 itens 2, 6 e 12.
- **Checklist de conclusão:**
  - [ ] Teste: master recebe os 11 blocos; leitor recebe nulo em custo, advertências e motivo médico.
  - [ ] Teste: Coordenador Comercial recebe margem; outro leitor não.
  - [ ] Teste: cada chamada cria uma linha em `acesso.registro_acesso` com quem, quem foi visto e quando.
  - [ ] Teste: pessoa sem termo vigente devolve o bloco "linha do dia" como "sem termo de ciência".
  - [ ] Teste: sessão sem aal2 recebe erro de permissão.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 207 — Construir a tela da ficha do colaborador
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 206, 209, 213, F1 · **Portão do dono:** sim — ligar `linha_do_dia_individual` e `comparacao_entre_pessoas` com parecer e termo registrados
- **Objetivo:** Uma página por pessoa, em `/pessoas/:id`, com os 11 blocos.
- **Entrega:** `src/pessoas/FichaColaborador.tsx`, `src/pessoas/BlocoFicha.tsx`, `src/pessoas/AvisoPortaoJuridico.tsx` (mensagem padrão do bloco travado, com a chave e o que falta); rota em `src/App.tsx`; uso de `useFichaColaborador(id)`.
- **Como fazer:**
  - Um `BlocoFicha` por bloco, com título, `SeloOrigem`, e o botão "Abrir no sistema dono" (DP, Zapp, Hello, Champions, quadro de tarefas).
  - Bloco sem permissão mostra "sem permissão", sem dizer se há dado.
  - Bloco "comparação" usa o cartão da pessoa da etapa 213; bloco "linha do dia" usa `LinhaDoDia` (etapa 209) e mostra os indícios com a explicação anotada.
  - Resumo diário (até 5 frases, só fatos) e parágrafo mensal por IA: "aguardando implantação" até a F8; sem saúde e sem comparação com colegas.
  - Margem restrita (Q53): o campo nem é pedido ao banco para quem não pode ver.
  - A página não entra em modo de apresentação nem em tela coletiva: sem rota pública e sem link de compartilhamento.
- **Regras que não pode quebrar:** Q4, Q18, Q35, Q41, Q53, Q57; RN-36; seção 2 itens 4, 5 e 12.
- **Checklist de conclusão:**
  - [ ] Imagens da ficha como master e como leitor liberado, nos dois temas.
  - [ ] Teste: 11 blocos renderizados para o master.
  - [ ] Teste: com as chaves desligadas, os blocos de linha do dia e de comparação mostram `AvisoPortaoJuridico` com o nome da chave.
  - [ ] Teste dos estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão por bloco.
  - [ ] Revisão do diff: nenhum exportar, baixar, copiar tudo ou imprimir.

### Etapa 208 — Montar os trechos da linha do dia
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** 186, F2 (`nucleo.escala_ref`, `nucleo.posto_ref`, `config.regra_posto`), F4, F5, F10 · **Portão do dono:** sim — aplicar a migration; ligar `linha_do_dia_individual`
- **Objetivo:** Preencher `cruzamento.trecho_dia` com trilhas por tipo de função, quatro estados e o "% do dia explicado".
- **Entrega:** migration `<data>_cruzamento_trecho_dia.sql`; função `cruzamento.montar_trecho_dia(dia date)`; rotina `cruzamento-trechos` no `pg_cron` (a cada 5 minutos); view `api.linha_do_dia(id, dia)`; teste `supabase/tests/cruzamento_trecho_dia.sql`.
- **Como fazer:**
  - Trecho = pessoa × dia × bloco de 5 minutos × trilha × estado (`ativo`, `parado`, `fora_previsto`, `sem_dado`). Guardar intervalos; a tela desenha blocos.
  - Nove trilhas: jornada, entrega, tarefa, computador, posto ocupado, setor, conversa, leitura de coletor, fora previsto. Ligação (Hello), WhatsApp (Zapp) e reunião entram: as duas primeiras na trilha conversa, a reunião em "fora previsto".
  - Quais trilhas valem para cada tipo de função (computador, bancada ou máquina, circulante, externo) vêm de `config.regra_posto`; trilha que a função não tem = `sem_dado`, sem contar contra a pessoa.
  - "Parado" só quando a fonte provou estar viva (`ingestao.saude_fonte`); sem a prova, `sem_dado`.
  - Lacuna de até 2 blocos entre blocos iguais assume o vizinho; lacuna longa fica visível. Saída de até 5 minutos não vira trecho (Q43). Só entra pessoa com termo vigente.
  - "% do dia explicado" = minutos de jornada com trilha ativa, parada ou fora previsto ÷ minutos de jornada, gravado como `P10.F14.I01`.
  - Mural: DP (dono para reunião, treinamento e visita externa), Hello e Zapp (estado "em ligação" e "em atendimento" por chave do DP).
- **Regras que não pode quebrar:** Q42, Q43, Q49, Q59, Q60; RN-36; seção 2 itens 2 e 12; nunca ler ao minuto.
- **Checklist de conclusão:**
  - [ ] Teste: dia simulado com ligação no bloco em que o computador está parado gera trilha conversa `ativo`.
  - [ ] Teste: fonte sem sinal de vida gera `sem_dado`, nunca `parado`.
  - [ ] Teste: `P10.F14.I01` do dia simulado confere com a conta feita à mão no arquivo de teste.
  - [ ] Teste: com `linha_do_dia_individual` desligada, `api.linha_do_dia` devolve 0 linhas.
  - [ ] Consulta em `cron.job` mostra `cruzamento-trechos`.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 209 — Construir o componente LinhaDoDia e a tela do dia
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 208, F1 · **Portão do dono:** sim — a tela só mostra pessoas depois de ligada `linha_do_dia_individual`
- **Objetivo:** Desenhar a linha do dia em `/pessoas/:id/dia/:data`, com "% do dia explicado" como primeiro número.
- **Entrega:** `src/design/LinhaDoDia.tsx`, `src/pessoas/TelaDoDia.tsx`, `src/pessoas/LinhaDoSetor.tsx`; uso de `useLinhaDoDia(id, dia)`.
- **Como fazer:**
  - Topo: "% do dia explicado" e "cobertura por pessoa" (`P10.F14.I02`, exemplo de formato: "3 de 4" trilhas), antes de qualquer trilha.
  - Trilha de entrega no topo; abaixo, as demais trilhas da função, alinhadas pelo relógio.
  - Quatro estados com forma além da cor: ativo (cheio), parado (claro), fora previsto (listrado), sem dado (cinza com hachura). Cinza nunca é verde nem vermelho.
  - Acima da linha da pessoa, a `LinhaDoSetor`: lê-se primeiro o setor.
  - Trilhas conversa mostram "em ligação" e "em atendimento" sem conteúdo; reunião aparece como fora previsto. Trecho com mais de 2 horas entre fato e registro leva a marca "registrado depois".
  - Sem destino de ausência, sem "onde esteve" (salvo `pessoa_onde_esteve` ligada), sem minutos de "fora de cobertura".
  - Quem abre fica em `acesso.registro_acesso`.
- **Regras que não pode quebrar:** Q10, Q42, Q43, Q59; RN-36; seção 2 itens 4, 5 e 12.
- **Checklist de conclusão:**
  - [ ] Imagens nos dois temas, com os quatro estados e a legenda.
  - [ ] Teste: o primeiro número da tela é "% do dia explicado".
  - [ ] Teste de acessibilidade: cada estado tem padrão e rótulo de texto, não só cor.
  - [ ] Teste: com a chave desligada, a rota mostra `AvisoPortaoJuridico`.
  - [ ] Estados sem dado, aguardando implantação, histórico em formação, carregando, erro e sem permissão cobertos.

### Etapa 210 — Montar a linha do pedido e o componente LinhaDoPedido
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 186, F4, F5 (Champions, Promo Design, Supply, Estoki, Fast, Loggi, Finance) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Mostrar onde o pedido espera: tempo trabalhado × espera por etapa, voltas e passagem entre setores.
- **Entrega:** migration `<data>_cruzamento_linha_pedido.sql`; função `cruzamento.montar_linha_pedido()`; rotina `cruzamento-pedidos` (5 minutos); view `api.linha_do_pedido(id)`; `src/design/LinhaDoPedido.tsx`; `src/pessoas/TelaDoPedido.tsx` em `/pedido/:id/linha`; uso de `useLinhaDoPedido(id)`.
- **Como fazer:**
  - `cruzamento.linha_pedido` = pedido × etapa × tempo trabalhado × espera × número da volta × quem passou para quem; chave do pedido = `champions_pedido_id` do kit de eventos.
  - Etapas e prazos do dono (DD-159 e régua do manual): orçamento, layout (8 horas úteis), crédito (2 horas úteis), formalização, fechar ordem, comprar (8 horas úteis), coleta, recebimento (aceite 15 minutos; 4 horas), triagem (8 horas), gravação (laser 24 horas), manuseio (8 horas), expedição (24 horas), nota, entrega.
  - Guardar hora do fato e hora do registro; cada evento guarda todos os objetos a que pertence (pedido, item, ordem, compra, remessa).
  - `LinhaDoPedido`: uma faixa por pedido, um trecho por etapa em duas cores (trabalhado e espera); voltas marcadas; espera na passagem entre setores em destaque.
  - Alimenta `P10.F12.I03`–`I06` (pedido parado entre etapas, toque × espera, voltas, bastão no chão).
  - Sem evento de início, a etapa mostra só o tempo total, com "aguardando implantação: falta o evento de início". Mural: Fast, Estoki, Promo Design, Champions, Supply, Loggi e Finance (eventos de início e fim com responsável).
  - A leitura aponta processo, não pessoa: sem nome na faixa.
- **Regras que não pode quebrar:** Q42; DD-159; seção 2 itens 1, 4 e 10; Q55.
- **Checklist de conclusão:**
  - [ ] Teste: pedido simulado com ordem devolvida gera a volta 2 na etapa de gravação.
  - [ ] Teste: etapa sem evento de início mostra o tempo total e o aviso, não zero de espera.
  - [ ] Imagem da faixa com trabalhado × espera e uma volta, nos dois temas.
  - [ ] Pedidos de eventos de início no mural (sete sistemas).
  - [ ] Estados vazio, carregando, erro e sem permissão cobertos.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 211 — Gerar os indícios e medir a taxa de descarte
- **Fase:** F7 · **Onda:** E · **Tipo:** regra
- **Depende de:** 208, 210, F4, F10 · **Portão do dono:** sim — aplicar a migration; ligar `linha_do_dia_individual`
- **Objetivo:** Gravar `cruzamento.indicio` só com duas fontes, repetição e explicação inocente descartada; medir o descarte e rever a regra acima de 30%.
- **Entrega:** migration `<data>_cruzamento_indicio.sql`; função `cruzamento.avaliar_indicios()`; rotina `cruzamento-indicios` (diária); colunas `destino`, `explicacao`, `marcado_por`, `marcado_em` em `cruzamento.indicio`; `cruzamento.taxa_descarte` por regra; `api.indicios(recorte)` e `api.marcar_destino_indicio(id, destino, explicacao)`; `src/pessoas/ListaIndicios.tsx`; hook `useIndicios()`.
- **Como fazer:**
  - Ordem de avaliação: cobertura (fonte `sem_dado` no bloco = não dispara); duas fontes independentes (dois dados do mesmo sistema contam como uma); descarte da explicação inocente com o próprio dado (ligação no bloco apaga "computador parado"); repetição (3 dias na semana ou 3 semanas); setor antes de pessoa (metade do setor com o mesmo sinal sobe para o setor).
  - Todo indício traz uma frase de porquê; sem a frase, não aparece.
  - Destino obrigatório, marcado no próprio Promo 360: procedente, explicado, erro de dado. A marcação e a explicação da pessoa ficam só aqui.
  - `cruzamento.taxa_descarte` = (explicado + erro de dado) ÷ olhados, por regra (`P10.F14.I06`); "indícios sem destino" (`P10.F14.I07`).
  - Regra com descarte acima de 30% recebe o estado "em revisão" e aparece em "Precisa da sua atenção" para o dono ajustar o limite ou desligar (Q42).
  - No máximo 7 indícios abertos na entrada do painel Pessoas. Nada sai automático: sem advertência, desconto ou prêmio.
- **Regras que não pode quebrar:** Q42, Q43; RN-36; LGPD art. 20 (pedido de revisão); seção 2 itens 1 e 12.
- **Checklist de conclusão:**
  - [ ] Teste: episódio único não gera indício; três dias na semana geram um.
  - [ ] Teste: duas leituras do mesmo sistema não contam como duas fontes.
  - [ ] Teste: 4 descartes em 10 olhados marcam a regra "em revisão".
  - [ ] Teste: `api.marcar_destino_indicio` grava quem e quando e só aceita master.
  - [ ] Teste: com a chave desligada, `api.indicios` devolve só indícios de setor.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 212 — Montar os dados da comparação entre pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** banco
- **Depende de:** 186, 206, F4, F10 · **Portão do dono:** sim — aplicar a migration; ligar `comparacao_entre_pessoas` depois do parecer do advogado
- **Objetivo:** Entregar `api.comparacao(grupo, indicador)` com as regras de justiça da Q41 e do complemento 42.
- **Entrega:** migration `<data>_comparacao.sql` com `api.comparacao(grupo, indicador)` e `api.comparacao_lado_a_lado(pessoas uuid[], periodo)`; parâmetros em `config.parametro`: `comparacao_grupo_minimo` (5), `comparacao_amostra_minima` (20), `comparacao_dias_de_casa` (90); teste `supabase/tests/comparacao.sql`.
- **Como fazer:**
  - Grupo padrão: mesma função e mesmo tipo de trabalho; opção "empresa toda".
  - Posição, média e melhor do grupo só com grupo de 5 ou mais pessoas e amostra de 20 ou mais casos (propostas iniciais, ajustáveis); fora disso, devolver só pessoa × prazo da etapa e pessoa × ela mesma, com o estado "grupo pequeno" ou "amostra pequena".
  - Fora da lista ordenada, sempre: tempo ativo, presença, volume de mensagens e volume de ligações (só pessoa × ela mesma).
  - Faixa (dentro, acima, abaixo) em vez de posição quando a diferença para o vizinho é menor que a variação normal da pessoa de um mês para o outro.
  - Cada linha traz o que a pessoa teve em mãos (pedidos, porte, técnica, dias trabalhados), a coluna de erro e os 3 últimos meses; conta por dia trabalhado.
  - Nomes: só `acesso.eh_master()`. Coordenador liberado: próprio time, em faixa, sem posição.
  - Pessoa com menos de 90 dias de casa: marcada e fora da média. Faixa do grupo só com 3 meses de dado; antes, "histórico em formação".
- **Regras que não pode quebrar:** Q41, Q53, Q55; RN-36; seção 2 itens 10 e 12; nunca em tela coletiva.
- **Checklist de conclusão:**
  - [ ] Teste: grupo de 4 pessoas não devolve posição nem média.
  - [ ] Teste: indicador com 19 casos devolve "amostra pequena".
  - [ ] Teste: pedir lista ordenada de `P10.F6.I02` (tempo ativo) devolve erro de regra.
  - [ ] Teste: coordenador recebe faixa do próprio time, sem posição e sem outros setores.
  - [ ] Teste: com `comparacao_entre_pessoas` desligada, 0 linhas.
  - [ ] Migration aplicada em produção só após o portão do dono.

### Etapa 213 — Construir a tela da comparação entre pessoas
- **Fase:** F7 · **Onda:** E · **Tipo:** tela
- **Depende de:** 212, F1 · **Portão do dono:** sim — liberar a tela a alguém além do master
- **Objetivo:** Dar ao dono a lista ordenável, o lado a lado e a evolução (Q41), em `/pessoas/comparar`.
- **Entrega:** `src/design/ComparacaoLadoALado.tsx`, `src/pessoas/ListaDoGrupo.tsx`, `src/pessoas/CartaoComparacao.tsx`, `src/pessoas/FaixaGrupo.tsx`, `src/pessoas/EvolucaoMiniaturas.tsx`, `src/pessoas/TelaComparacao.tsx`; uso de `useComparacao(...)`.
- **Como fazer:**
  - `ListaDoGrupo`: uma linha por pessoa com entrega, qualidade, prazo e carga em mãos; `FaixaGrupo` (barra do quarto de baixo ao quarto de cima, com o ponto da pessoa); ordenável do maior ao menor; quem não tem amostra vai ao fim, em cinza.
  - `CartaoComparacao`: valor, a própria base (mediana de 8 semanas), faixa do grupo, média, melhor do grupo e posição quando a regra permitir; abaixo, 3 meses.
  - `ComparacaoLadoALado`: 2 a 4 pessoas, mesmas medidas e período, com "o que cada uma teve em mãos" no topo; aviso quando não são do mesmo grupo.
  - `EvolucaoMiniaturas`: uma `Tendencia` por pessoa, mesma escala, linha do grupo ao fundo; só com 6 meses, senão "histórico em formação".
  - Nenhuma lista por volume ou velocidade sem a coluna de erro ao lado.
  - Nomes lado a lado só para o master. A rota não tem modo de tela cheia nem de apresentação e o cabeçalho traz "uso individual: não projetar nem enviar a grupo".
- **Regras que não pode quebrar:** Q41, Q10; RN-36; seção 2 itens 5, 10 e 12; seção 4 de MELHORIAS (precedente sobre ranking).
- **Checklist de conclusão:**
  - [ ] Imagens da lista, do cartão e do lado a lado, nos dois temas.
  - [ ] Teste: perfil coordenador não recebe nomes de outro time nem posição.
  - [ ] Teste: selecionar 5 pessoas no lado a lado é recusado (máximo 4).
  - [ ] Teste: grupo pequeno mostra "pessoa × prazo" e "pessoa × ela mesma", sem posição.
  - [ ] Estados sem dado, histórico em formação, carregando, erro e sem permissão cobertos; revisão do diff sem exportar nem imprimir.

### Etapa 214 — Ler a contagem e o desfecho do canal de aviso anônimo
- **Fase:** F7 · **Onda:** E · **Tipo:** integração
- **Depende de:** 186, 191, 196, F3, F5 (DP V3) · **Portão do dono:** sim — confirmar que o sistema dono do canal é o DP V3 e aplicar a migration
- **Objetivo:** Mostrar quantos avisos chegaram e como terminaram, sem nenhuma identidade (Q62).
- **Entrega:** migration `<data>_canal_anonimo.sql` com `api.canal_anonimo()`; `src/pessoas/CanalAnonimo.tsx`; hook `useCanalAnonimo()`; o mesmo bloco usado nos painéis Pessoas (`P10.F3.I08`), Sentinela (`P11.F7.I10`) e Visão (`P12.F8.I06`).
- **Como fazer:**
  - Pedido no mural ao DP V3: criar o canal simples e anônimo e publicar na porta `indicadores-360` só `{periodo, recebidos, por_desfecho}`; sem texto do aviso, sem hora exata, sem setor quando a contagem do setor for menor que 5.
  - Validação na ingestão: lote com qualquer campo de pessoa, texto livre ou identificador de aviso vai para `ingestao.rejeitado`.
  - `api.canal_anonimo()` devolve contagem por mês e por desfecho; o recorte pessoa não existe para estes três indicadores.
  - `CanalAnonimo`: contagem, desfechos e a frase "o painel nunca mostra quem avisou"; sem botão de abrir o aviso.
  - Enquanto o DP não entrega: "aguardando implantação" com a linha do mural.
  - Zero aviso não é lido como verde: o cartão mostra o número, sem cor de semáforo.
- **Regras que não pode quebrar:** Q62, Q4, Q51; seção 2 itens 2, 4 e 9.
- **Checklist de conclusão:**
  - [ ] Teste: lote com campo `pessoa` ou `texto` é rejeitado.
  - [ ] Teste: `api.indicadores(10, …)` com recorte pessoa não devolve `P10.F3.I08`.
  - [ ] Imagem do bloco nos três painéis, em "aguardando implantação".
  - [ ] Linha do mural com o pedido ao DP V3 (campo, formato, para quê) e a pergunta de confirmação do sistema dono.
  - [ ] Estados sem dado, carregando, erro e sem permissão cobertos.
  - [ ] Migration aplicada em produção só após o portão do dono.

## Fase F8 — Previsões e resumos por IA (etapas 215 a 226)

Entrega o bloco de previsões aprovado na Q36: o Promo 360 lê o livro de previsões guardado no Fator X (Q64), mostra o mesmo número que o Champions e o Finance (Q66) e nunca recalcula. Entram o cartão padrão, a escada de maturidade, vendas, caixa, impostos, as previsões de operação, a página "posso confiar?", os alertas derivados e os resumos por IA (Q35).
A conta é regra ou estatística; o modelo de linguagem só explica. Sem 14º painel.
Critério de saída: toda previsão do catálogo `PRV-01` a `PRV-20` aparece com cartão padrão ou com estado honesto ("aguardando implantação", "histórico em formação", "aguardando contador"); nenhum número de previsão nasce no Promo 360; nenhum resumo aparece sem conferência dos números.

### Etapa 215 — Combinar o contrato do livro de previsões e a previsão única
- **Fase:** F8 · **Onda:** F · **Tipo:** integração
- **Depende de:** F0 (mural), F3 (contrato de indicadores), F5 (Fator X, Champions, Finance) · **Portão do dono:** sim — aprova o custo de construção do livro no Fator X (Q64)
- **Objetivo:** Fixar por escrito o que o Fator X guarda e entrega em cada previsão e registrar a regra de previsão única (Q66).
- **Entrega:** `docs/contratos/livro-de-previsoes.md` (versão 1) com o catálogo `PRV-01` a `PRV-20` (P1 a P20 do complemento 36); três linhas no mural.
- **Como fazer:**
  - Descrever a porta somente-leitura `livro-previsoes`: `codigo_previsao`, recorte, empresa, `data_previsao`, horizonte, cenário, valor mais provável, faixa, fato, estimado, selo, método, `explicacao_ref`, `gerado_em`. Nunca sobrescrever.
  - Mural, Fator X: guardar a previsão do dia, calcular acerto, viés, cobertura da faixa e ganho sobre a simples, informar custo.
  - Mural, Champions e Finance: passar a ler do livro; dizer o destino das previsões que já rodam lá sobre massa de teste.
  - Enquanto não entregam: cartões em "aguardando implantação".
- **Regras que não pode quebrar:** Q64, Q66, Q36; seção 2 itens 1, 2 e 9; pedido de bot não autoriza obra em outro sistema.
- **Checklist de conclusão:**
  - [ ] `docs/contratos/livro-de-previsoes.md` na PR, com os 20 códigos e os campos (link da PR)
  - [ ] Três linhas no mural (Fator X, Champions, Finance) com campo, formato e para quê (`tail` do mural colado)
  - [ ] Respostas `ACEITO` ou `IMPEDIDO` de cada dono registradas no documento, com data
  - [ ] Custo do livro apresentado ao dono e decisão anotada (Q64)
  - [ ] Nenhum arquivo de outro repositório alterado (`git status` do worktree)

### Etapa 216 — Criar o espelho do livro: `previsao.leitura`, `previsao.acerto` e `previsao.ler_livro()`
- **Fase:** F8 · **Onda:** F · **Tipo:** banco
- **Depende de:** 215, F2 (acesso, RLS), F3 (ingestão) · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Guardar a leitura diária do livro sem sobrescrever e servir a tela por `api.previsoes(n)`.
- **Entrega:** migration `supabase/migrations/<data>_previsao_livro.sql`: `previsao.catalogo`, `previsao.leitura`, `previsao.acerto`, função `previsao.ler_livro()`, rotina `coleta-livro-previsoes`, view `api.previsoes(n)`.
- **Como fazer:**
  - `previsao.leitura` com os campos do contrato e chave única (`codigo_previsao`, recorte, horizonte, cenário, `data_previsao`); gatilho recusa `UPDATE` e `DELETE`.
  - `previsao.ler_livro()` chama a porta por `pg_net`, com a chave no Vault, e registra em `ingestao.execucao_coleta`.
  - `coleta-livro-previsoes` no `pg_cron` a cada 5 minutos (proposta inicial, ajustável na administração).
  - GRANT, RLS e policy com `acesso.exige_aal2()` e `acesso.pode_ver_painel(n)`; `api.previsoes` com `security_invoker = true`.
- **Regras que não pode quebrar:** Q64 ("nunca recalcular"), Q14; seção 2 itens 6, 7 e 11.
- **Checklist de conclusão:**
  - [ ] Migration roda limpa em Postgres descartável (saída do `psql` colada)
  - [ ] Teste: `UPDATE previsao.leitura` devolve erro; segunda leitura do mesmo dia não duplica
  - [ ] Teste de RLS: usuário sem `aal2` e usuário sem o painel recebem 0 linhas em `api.previsoes`
  - [ ] Só `previsao.ler_livro()` tem `INSERT` em `previsao.leitura` (consulta a `information_schema.role_table_grants`)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 217 — Construir `FaixaPrevisao` e o cartão padrão de previsão
- **Fase:** F8 · **Onda:** F · **Tipo:** tela
- **Depende de:** 216, F1 (design system) · **Portão do dono:** não
- **Objetivo:** Um cartão igual para toda previsão, que mostra quanto é fato e quanto é estimativa.
- **Entrega:** `src/design/FaixaPrevisao.tsx`, `src/previsoes/CartaoPrevisao.tsx`, `src/dados/usePrevisoes.ts`, testes Vitest.
- **Como fazer:**
  - Linhas do cartão: número mais provável; faixa escrita "em 8 de cada 10 meses assim"; barra fato × estimado; meta; acerto histórico; data da previsão e o que mudou desde ontem; selo; botão "ver porquê" (abre `Gaveta` com a explicação do Fator X e os itens que sustentam o número).
  - Selo "Baseada em fatos" não tem faixa.
  - Menos de 3 medições: "acerto ainda não medido (1ª previsão em dd/mm)".
  - Gráfico do detalhe: realizado em linha cheia, previsão tracejada, meta em traço próprio.
  - Estados via `EstadoVazio`: sem dado, aguardando implantação, histórico em formação, carregando, erro, sem permissão.
- **Regras que não pode quebrar:** Q36, Q10; seção 2 itens 4 e 10; cores só por tokens.
- **Checklist de conclusão:**
  - [ ] Teste Vitest cobre os seis estados e o cartão sem faixa (saída do `npm run test`)
  - [ ] Imagens do cartão em tema claro e escuro, com dado do banco descartável
  - [ ] Nenhum número fixo no código (`grep -rn "R\$" src/previsoes src/design/FaixaPrevisao.tsx` sem ocorrência de valor)
  - [ ] Origem ("Fator X") e hora aparecem em `SeloOrigem`
  - [ ] `npm run typecheck`, `lint` e `build` sem erro (saída colada)

### Etapa 218 — Mostrar a escada de maturidade e a regra de subir de degrau
- **Fase:** F8 · **Onda:** F · **Tipo:** regra
- **Depende de:** 216, 217 · **Portão do dono:** não
- **Objetivo:** Dizer em que degrau cada previsão está e o que falta para subir, sem subir por calendário.
- **Entrega:** colunas `degrau` (dia_1, m3, m6, m12, m24), `dado_minimo`, `dono` e `dia_compromisso` em `previsao.catalogo`; view `api.previsao_degraus`; componente `src/previsoes/SeloMaturidade.tsx`.
- **Como fazer:**
  - Semear `previsao.catalogo` com a tabela da seção 2 do complemento 36 (o que cada previsão mostra em cada degrau).
  - O degrau e o selo vêm do livro; o Promo 360 só mostra.
  - Regra de guarda: `ganho_sobre_simples` acima de 1 em `previsao.acerto` marca a linha como "pior que a conta simples: volta um degrau" e abre pedido ao Fator X.
  - Cartão no dia 1: "histórico em formação: faltam N meses para ligar a estimativa".
- **Regras que não pode quebrar:** Q36, Q55; armadilha 16 do complemento 36; prazos de 3, 6, 12 e 24 meses são proposta ajustável.
- **Checklist de conclusão:**
  - [ ] `select count(*) from previsao.catalogo` devolve 20, com dono e dado mínimo preenchidos
  - [ ] Teste: linha com ganho 1,2 aparece em `api.previsao_degraus` com o aviso de volta de degrau
  - [ ] Teste: previsão com 2 meses de dado mostra "faltam N meses", nunca selo "Modelo testado"
  - [ ] Imagem do selo nos três nomes, claro e escuro
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 219 — Ligar a previsão de vendas do dia 1 e a divisão por empresa
- **Fase:** F8 · **Onda:** F · **Tipo:** tela
- **Depende de:** 217, 218, F6 (painéis 01 e 02) · **Portão do dono:** não
- **Objetivo:** Mostrar o fechamento do mês, a cobertura da meta e os grandes orçamentos só com fatos, e a divisão entre as três emissoras como estimativa.
- **Entrega:** `src/previsoes/BarraDoMes.tsx`, `src/previsoes/OrcamentosGrandes.tsx`, `src/previsoes/CoberturaMeta.tsx`, ligados em `src/paineis/01-visao-geral/` e `src/paineis/02-comercial/`.
- **Como fazer:**
  - `PRV-01`: barra com faturado, garantido, previsto em faixa e meta; a chance-padrão por etapa aparece rotulada "premissa inicial".
  - `PRV-05`: os 5 maiores orçamentos em lista (valor, etapa, idade, palpite do vendedor), fora da soma; dois cenários na barra: "sem nenhum dos grandes" e "com todos".
  - `PRV-02`: valor em aberto ÷ o que falta, contra 3,3 vezes (conversão de 30%, regra do dono).
  - `PRV-03` em 30, 60 e 90 dias.
  - Q65: com `SeletorEmpresa` em uma emissora, a parte sobre orçamentos mostra a marca "estimativa pelo histórico do cliente"; pedidos formalizados saem por empresa.
- **Regras que não pode quebrar:** Q36, Q54, Q65, Q53 (sem margem nestes cartões); meta comercial vem do Champions.
- **Checklist de conclusão:**
  - [ ] Visão geral e Comercial mostram o mesmo `PRV-01` (consulta a `api.previsoes(1)` e `api.previsoes(2)`)
  - [ ] Soma do cenário "com todos" − "sem nenhum" = soma dos 5 orçamentos da lista (teste)
  - [ ] Imagem com uma emissora escolhida mostrando a marca de estimativa
  - [ ] Cada orçamento da lista abre no sistema dono; nada é gravado
  - [ ] Sem livro: "aguardando implantação" nos três blocos (imagem)

### Etapa 220 — Ligar o caixa em 13 semanas, os cenários e a semana que cruza o mínimo
- **Fase:** F8 · **Onda:** F · **Tipo:** tela
- **Depende de:** 217, 218, F6 (painéis 01 e 04), 227 · **Portão do dono:** não
- **Objetivo:** Responder em que semana o caixa fica mais baixo e se cruza o mínimo.
- **Entrega:** `src/previsoes/Caixa13Semanas.tsx`, `src/previsoes/CenariosCaixa.tsx`, parâmetro `caixa_minimo` em `config.parametro` (valor [SUA META]).
- **Como fazer:**
  - `PRV-10`: 13 colunas semanais; cada uma mostra quanto é fato e quanto é estimativa; destaque na semana mais apertada e na data em que cruza o mínimo.
  - `PRV-08` e `PRV-09`: a receber pela data provável de pagamento de cada cliente; a pagar separado em "lançado" e "a lançar".
  - `PRV-11`: três cenários, um choque por vez (todos atrasam mais, o maior cliente não paga, vendas novas caem pela metade); resposta única: semana em que cruza o mínimo ou menor folga.
  - Sem saldo conciliado no Finance: cartão cinza com a data da última conciliação.
  - "Todas as empresas" é soma, nunca conta refeita.
- **Regras que não pode quebrar:** Q36, Q54; seção 2 itens 4 e 10; `caixa_minimo` vazio mostra "defina o caixa mínimo na administração", nunca zero.
- **Checklist de conclusão:**
  - [ ] Soma das 13 semanas confere com `previsao.leitura` (consulta e imagem lado a lado)
  - [ ] Teste: `caixa_minimo` nulo não pinta nenhuma semana de vermelho
  - [ ] Os três cenários aparecem com a semana de cruzamento ou "não cruza: folga de R$ X"
  - [ ] Semana mais apertada igual nos painéis 01 e 04
  - [ ] Estados vazio, carregando, erro e sem permissão em imagem

### Etapa 221 — Ligar impostos em três estados com ficha tributária por empresa
- **Fase:** F8 · **Onda:** F · **Tipo:** tela
- **Depende de:** 217, 236, F6 (painel 04) · **Portão do dono:** não
- **Objetivo:** Mostrar o imposto a pagar sem misturar fato com estimativa e sem fingir enquanto o contador não responde.
- **Entrega:** `src/previsoes/ImpostosTresEstados.tsx`, `src/previsoes/FichaTributaria.tsx` (só leitura), ligados em `src/paineis/04-financeiro/`.
- **Como fazer:**
  - `PRV-16`: três colunas com cor própria: guia emitida, apurado sem guia, estimado em faixa. Nunca somadas sem rótulo.
  - Uma ficha por empresa emissora, lida do Finance, com validade de cada parâmetro.
  - Ficha em branco e com guias pagas: modo de reserva, selo "Estimativa simples". Sem ficha e sem guias: cartão cinza "aguardando contador".
  - Imposto trimestral em duas linhas: provisão do mês e desembolso.
  - `PRV-17` só liga depois da resposta sobre o regime e a soma das três empresas.
  - Mural, Finance: cadastrar as três emissoras e a ficha.
- **Regras que não pode quebrar:** Q36, Q54; datas de vencimento vêm do cadastro do Finance; nenhuma alíquota fixa no código.
- **Checklist de conclusão:**
  - [ ] Teste: empresa sem ficha e sem guia mostra "aguardando contador" em cinza
  - [ ] Teste: total "todas" = soma das três empresas
  - [ ] `grep -rnE "[0-9]+(,|\.)[0-9]+ ?%" src/previsoes` sem alíquota fixa
  - [ ] Linha do mural ao Finance colada na PR
  - [ ] Imagens dos três estados em tema claro e escuro

### Etapa 222 — Ligar as demais previsões do catálogo nos painéis donos
- **Fase:** F8 · **Onda:** F · **Tipo:** tela
- **Depende de:** 217, 218, F6 (painéis 02, 04, 05, 07, 08), F7 (painéis 12 e 13) · **Portão do dono:** não
- **Objetivo:** Dar selo, registro e cartão padrão às previsões que já vivem nos painéis.
- **Entrega:** `src/previsoes/mapa.ts` (código → painel e posição) e os blocos de previsão das fichas 02, 04, 05, 07, 08, 12 e 13.
- **Como fazer:**
  - `PRV-18` risco de atraso por pedido: folga = dias até a data prometida − tempo das etapas que faltam, com o padrão da DD-159; três grupos (no prazo, em risco com folga menor que 2 dias, atrasado).
  - `PRV-19` carga × capacidade da gravação: "aguardando implantação" enquanto o Fast não tiver tempo padrão e capacidade.
  - `PRV-06` recompra: lista vazia com aviso até haver cliente com 4 pedidos.
  - `PRV-04`, `PRV-07`, `PRV-12` a `PRV-15` e `PRV-20` no mesmo molde.
  - Fichas 08, 12 e 13: entregas em risco, disco de gravação, escala de amanhã, custo de nuvem e banco perto do limite recebem a marca "projeção por regra".
- **Regras que não pode quebrar:** Q36, Q58 (mede contra a data prometida até existir a data do evento), Q46; seção 2 item 10.
- **Checklist de conclusão:**
  - [ ] Cada código `PRV-01` a `PRV-20` aparece em pelo menos um painel (teste que lê `mapa.ts`)
  - [ ] `PRV-19` mostra "aguardando implantação" sem os dois campos do Fast (imagem)
  - [ ] Teste: pedido com folga de 1 dia cai em "em risco"
  - [ ] `PRV-12` em três grupos, sem nota única (imagem)
  - [ ] Teste `fichas.test.ts` segue verde nas 13 fichas

### Etapa 223 — Construir a página "posso confiar?" e a rotina `acerto-previsoes`
- **Fase:** F8 · **Onda:** F · **Tipo:** cron
- **Depende de:** 216, 218 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Mostrar erro, viés, cobertura da faixa e ganho sobre a conta simples de cada previsão.
- **Entrega:** função `previsao.atualizar_acerto()`, rotina `acerto-previsoes` (diária), view `api.previsao_confianca`, rota `/previsoes/confianca`, `src/previsoes/PossoConfiar.tsx`.
- **Como fazer:**
  - A rotina lê do Fator X o acerto publicado e grava em `previsao.acerto`.
  - Conferência própria: compara a previsão do dia de compromisso (dia 3 para vendas, segunda-feira para caixa; proposta ajustável) com o realizado em `medida.serie_diaria` e marca divergência.
  - Tabela com uma linha por previsão: erro médio, viés, cobertura ("acertou 5 de 6"), ganho sobre a simples, estabilidade, o que falta para subir.
  - Caixa conferido em janela de 4 semanas, entradas e saídas separadas.
  - A página abre por clique em qualquer cartão; não entra na lista de painéis.
- **Regras que não pode quebrar:** Q36 (sem 14º painel), Q41 (palpite do vendedor só contra a própria história); seção 2 itens 6 e 10.
- **Checklist de conclusão:**
  - [ ] `select * from cron.job where jobname = 'acerto-previsoes'` devolve 1 linha no Postgres descartável
  - [ ] Teste: erro médio = soma dos erros sem sinal ÷ soma do realizado, em caso montado no banco de teste
  - [ ] Menos de 3 medições mostra "acerto ainda não medido"
  - [ ] A rota não aparece no trilho lateral (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 224 — Derivar alertas de previsão com entrada dupla e saída com folga
- **Fase:** F8 · **Onda:** F · **Tipo:** regra
- **Depende de:** 216, F4 (motor de alertas), 229 · **Portão do dono:** sim — aplicar a migration em produção
- **Objetivo:** Alerta de previsão não pode piscar: entra depois de duas atualizações seguidas e sai com folga.
- **Entrega:** colunas `atualizacoes_para_entrar` (padrão 2) e `folga_para_sair` em `alerta.regra`; função `alerta.avaliar_previsao()` chamada por `avaliar-alertas`.
- **Como fazer:**
  - Aplicar às regras de previsão das fichas 02 e 04 no catálogo `A-P02-*` e `A-P04-*`: "Meta do mês em risco", "Meta do mês em atenção", "Cobertura da meta insuficiente", "Previsão de 30 dias em queda", "Mês dependente de um negócio", "Data em que o caixa cruza o mínimo", "Imposto acima do provisionado", "Previsão de caixa errando muito".
  - Alerta crítico usa o limite da faixa, não o centro: "meta em risco" só quando o topo da faixa fica abaixo da meta.
  - Todos nascem em `alerta.fase_silencio`.
  - Limites sem regra do dono são proposta inicial, ajustável na administração.
- **Regras que não pode quebrar:** Q15, Q67; armadilha 9 do complemento 36; seção 2 item 6.
- **Checklist de conclusão:**
  - [ ] Teste: condição verdadeira em uma só atualização não cria `alerta.ocorrencia`
  - [ ] Teste: duas atualizações seguidas criam uma ocorrência em estado `silencio`
  - [ ] Teste: volta ao limite sem folga não encerra a ocorrência
  - [ ] As oito regras listadas têm `atualizacoes_para_entrar = 2` (consulta colada)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 225 — Mostrar os resumos por IA com conferência de números e pendências
- **Fase:** F8 · **Onda:** F · **Tipo:** integração
- **Depende de:** F5 (Fator X, Zapp), F7 (painel 09 e ficha do colaborador), 237 · **Portão do dono:** sim — aprova o custo por resumo antes de ligar (Q35)
- **Objetivo:** Exibir o resumo diário por colaborador e o resumo sob demanda por cliente ou conversa, gerados pelo Fator X, sem número inventado.
- **Entrega:** `medida.resumo_ia`, função `medida.conferir_numeros_resumo()`, RPC `api.pedir_resumo(tipo, alvo)`, view `api.resumos`, `src/dados/useResumos.ts`, `src/pessoas/ResumoDoDia.tsx`, `src/paineis/09-comunicacao/PendenciasPrometidas.tsx`.
- **Como fazer:**
  - Mural, Fator X: porta `resumos-360` com texto de até 5 frases, só fatos, `numeros_citados` e referências de origem.
  - `conferir_numeros_resumo()` extrai cada número do texto e exige que exista em `numeros_citados`; se faltar um, o resumo fica `recusado` e a tela não mostra o texto.
  - Pendências prometidas ao cliente: responsável, data e botão para a conversa no Zapp.
  - Fora do resumo: saúde, motivo de atestado, conversa pessoal, comparação com colegas.
  - Pedido sob demanda enfileira e a resposta chega pela coleta.
- **Regras que não pode quebrar:** Q35, Q4, Q18; complemento 42 seção 9.2; só canal corporativo.
- **Checklist de conclusão:**
  - [ ] Teste: texto com número ausente de `numeros_citados` fica `recusado`
  - [ ] Teste de RLS: resumo de colaborador só para quem tem `permissao_dado_sensivel`
  - [ ] Cada frase mostra o número e o botão de origem (imagem)
  - [ ] Linha do mural ao Fator X e custo por resumo informado ao dono
  - [ ] Sem porta: "aguardando implantação" (imagem)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 226 — Travar o resumo de ligações na chave jurídica e acompanhar o custo de IA
- **Fase:** F8 · **Onda:** F · **Tipo:** regra
- **Depende de:** 225, 233, F7 (painel 13) · **Portão do dono:** sim — liga `resumo_ia_ligacoes` só com parecer registrado
- **Objetivo:** Nenhum resumo de ligação aparece com a chave desligada, e o gasto de IA fica visível contra o orçamento.
- **Entrega:** filtro em `api.resumos` e em `api.pedir_resumo` pela chave `resumo_ia_ligacoes` de `config.chave`; parâmetro `orcamento_ia_mensal` em `config.parametro`; bloco "Custo de IA" em `src/paineis/13-sistemas/`.
- **Como fazer:**
  - Chave desligada: canal `ligacao` não é pedido ao Fator X nem devolvido; a tela mostra "desligado: aguarda parecer do advogado".
  - Custo: ler do Fator X o gasto por sistema e por tipo de tarefa (resumo diário, sob demanda, texto de previsão).
  - Projeção para o fim do mês no cartão padrão, ligada aos alertas da ficha 13 "Projeção de gasto acima do orçamento" e "Gasto fora do padrão em um fornecedor" (`A-P13-*`).
  - `orcamento_ia_mensal` nasce vazio; `docs/CUSTO-MENSAL.md` item 2.3 serve de referência (cerca de US$ 2 por mês no volume provável), não de meta.
- **Regras que não pode quebrar:** seção 2 item 12; Q35, Q28; ponto "gravação e resumo de ligações por IA" da seção 4 das decisões.
- **Checklist de conclusão:**
  - [ ] Teste: com a chave desligada, `api.resumos` devolve 0 linhas de canal `ligacao`, inclusive para o master
  - [ ] Teste: `api.pedir_resumo('ligacao', …)` devolve erro "chave desligada"
  - [ ] Orçamento vazio mostra "defina o orçamento", nunca verde (imagem)
  - [ ] Custo mostra origem "Fator X" e hora; sem fonte, "aguardando implantação"
  - [ ] Migration aplicada em produção só após o portão do dono

## Fase F9 — Telas da área de administração (etapas 227 a 234)

Troca o texto explicativo de `src/paginas/Administracao.tsx` por oito telas reais em `src/administracao/`, só para o dono e o desenvolvedor (Q50). Cada ajuste grava por RPC `api.admin_*` com checagem no banco e deixa linha em `config.historico_alteracao` (quem, quando, valor anterior).
O painel não cria pessoa, horário nem posto: esses dados nascem no DP (Q52, Q60, Q61).
Critério de saída: os sete itens da lista "O que será ajustado aqui" e o bloco "Tempo fora por cargo e por setor" funcionam de ponta a ponta; um usuário leitor não abre nenhuma rota `/administracao/*` nem chama nenhuma `api.admin_*`.

### Etapa 227 — Abrir a casca da administração com período padrão e parâmetros
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** F1 (casca), F2 (`config.parametro`, `config.historico_alteracao`, `acesso`) · **Portão do dono:** não
- **Objetivo:** Dar ao dono a primeira tela de ajuste: período ao abrir e tolerâncias.
- **Entrega:** rotas `/administracao/*` com menu de oito itens; `src/administracao/Parametros.tsx`; RPCs `api.admin_parametros()` e `api.admin_gravar_parametro(chave, valor, motivo)`; `src/dados/useAdmin.ts`.
- **Como fazer:**
  - Guarda de rota por `usePermissoes()`; a RPC checa `acesso.eh_master()` ou `acesso.eh_dev()` e `acesso.exige_aal2()`.
  - Semear os valores iniciais da Q29/Q30: abre em "este mês" contra o mês anterior e a meta; entrega em risco a 2 dias; conta vencida há mais de 7 dias; cliente sem resposta há mais de 15 minutos; sistema fora do ar há mais de 5 minutos.
  - Incluir `caixa_minimo`, dia de compromisso das previsões e calendário de datas.
  - Cada campo mostra o valor anterior e quem mudou.
  - `Administracao.tsx` vira o índice; o texto antigo sai só depois de as oito telas existirem.
- **Regras que não pode quebrar:** Q50, Q29/Q30; `SECURITY DEFINER` com `SET search_path = ''`; seção 2 itens 4 e 6.
- **Checklist de conclusão:**
  - [ ] Teste: leitor chamando `api.admin_gravar_parametro` recebe erro de permissão
  - [ ] Gravar um parâmetro cria 1 linha em `config.historico_alteracao` com valor anterior (consulta colada)
  - [ ] `useParametros()` devolve o novo período padrão na Visão geral (imagem)
  - [ ] Estados carregando, erro e sem permissão em imagem, claro e escuro
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 228 — Construir a tela de metas e OKRs do trimestre
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** 227, F2 (`config.meta`), F4 (catálogo `medida.indicador`) · **Portão do dono:** não
- **Objetivo:** Deixar o dono preencher a meta de cada KPI e OKR, que hoje é [SUA META].
- **Entrega:** `src/administracao/Metas.tsx`; RPCs `api.admin_metas(trimestre)` e `api.admin_gravar_meta(codigo, trimestre, valor, motivo)`.
- **Como fazer:**
  - Listar por painel os OKRs das 13 fichas e os dos complementos 27a, 27b, 36 e 42, com o código do indicador (`Pnn.Fx.Iyy`).
  - Meta vazia aparece como [SUA META] e o `CartaoNumero` mostra o valor sem percentual atingido.
  - Metas comerciais (closer R$ 400 mil e 30 pedidos por mês) aparecem só para leitura, com origem "Champions".
  - Meta nova vale a partir do trimestre escolhido; trimestre encerrado não é editável.
- **Regras que não pode quebrar:** Q29/Q30 (metas comerciais continuam no Champions), Q50; metas em branco por 3 meses; seção 2 item 10.
- **Checklist de conclusão:**
  - [ ] Todo OKR das fichas tem linha na tela (teste compara a contagem com `fichas.ts`)
  - [ ] Teste: `api.admin_gravar_meta` em meta de origem Champions devolve erro
  - [ ] Meta gravada aparece ao lado do KPI no painel (imagem antes e depois)
  - [ ] Alteração registrada em `config.historico_alteracao` (consulta)
  - [ ] Meta vazia não pinta semáforo de verde (imagem)
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 229 — Construir a tela de limites de alerta e fase de silêncio
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** 227, F4 (`alerta.regra`, `alerta.fase_silencio`, `config.limite_alerta`) · **Portão do dono:** não
- **Objetivo:** Ver, ajustar e promover cada alerta do silêncio para o WhatsApp.
- **Entrega:** `src/administracao/Alertas.tsx`; RPCs `api.admin_alertas()`, `api.admin_gravar_limite(regra, limite, motivo)` e `api.admin_promover_alerta(regra, motivo)`.
- **Como fazer:**
  - Uma linha por regra do catálogo (`A-Pnn-Gx-yy`): limite atual, origem do limite (regra do dono, com DD ou RN, ou "proposta inicial"), fase (silêncio, ativo), disparos no silêncio e quantos se confirmaram.
  - Limite que é regra do manual (seção 7.2: perda de gravação 2%, crédito 2 h úteis, inadimplência 15 dias) exibe aviso ao ser alterado.
  - "Promover" tira a regra de `alerta.fase_silencio` e exige motivo; "devolver ao silêncio" também existe.
  - Alertas de segurança física aparecem marcados "WhatsApp desde o primeiro dia".
- **Regras que não pode quebrar:** Q67, Q15, Q50; seção 2 item 4.
- **Checklist de conclusão:**
  - [ ] Contagem de linhas da tela = `select count(*) from alerta.regra` (consulta e imagem)
  - [ ] Teste: regra em silêncio não cria linha em `alerta.entrega`
  - [ ] Promover uma regra grava `config.historico_alteracao` com motivo
  - [ ] Teste: leitor não chama `api.admin_promover_alerta`
  - [ ] Estados vazio, carregando e erro em imagem, claro e escuro
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 230 — Construir a tela de destinatários e canais
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** 227, 229, F4 (`config.destinatario_aviso`, `enviar-aviso`), F5 (DP, Zapp) · **Portão do dono:** não
- **Objetivo:** Definir quem recebe cada aviso e por qual canal.
- **Entrega:** `src/administracao/Destinatarios.tsx`; RPCs `api.admin_destinatarios()` e `api.admin_gravar_destinatario(regra_ou_grupo, papel_ou_pessoa, canal, tipo, motivo)`.
- **Como fazer:**
  - Destinatário por papel (dono, coordenador do setor, coordenador de RH, TI) ou por `nucleo.pessoa_ref`; o nome do coordenador vem do DP.
  - Canal: WhatsApp e e-mail; tipo: imediato (só crítico) ou resumo das 8h.
  - Valor inicial da Q63 para posto crítico descoberto: dono, coordenador do setor e coordenador de RH. Erro de integração há mais de 30 minutos vai para a TI (Q68).
  - Coordenador recebe o aviso sem ganhar acesso ao painel.
  - Telefone e e-mail não ficam aqui: o Zapp resolve o contato pela chave da pessoa.
  - Regra sem destinatário aparece em vermelho.
- **Regras que não pode quebrar:** Q9, Q15, Q63, Q68; seção 2 item 2.
- **Checklist de conclusão:**
  - [ ] Nenhuma coluna de telefone ou e-mail em `config.destinatario_aviso` (`\d` colado)
  - [ ] Teste: regra crítica sem destinatário aparece na lista "sem dono"
  - [ ] Teste: gravar destinatário de papel "coordenador" não cria linha em `acesso.usuario`
  - [ ] Envio de teste em silêncio registra `alerta.entrega` sem mensagem real (consulta)
  - [ ] Alteração registrada em `config.historico_alteracao`
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 231 — Construir a tela de regras de tempo fora por cargo e setor
- **Fase:** F9 · **Onda:** E · **Tipo:** tela
- **Depende de:** 227, 233, F2 (`config.regra_posto`, `config.excecao_pessoa`, `nucleo.cargo`, `nucleo.setor`) · **Portão do dono:** sim — confirma a proposta de "onde esteve" nascer desligado (Q59)
- **Objetivo:** Cada cargo e cada setor com a sua regra de "em posto", e exceção por pessoa.
- **Entrega:** `src/administracao/RegrasPosto.tsx`; RPCs `api.admin_regras_posto()`, `api.admin_gravar_regra_posto(...)` e `api.admin_gravar_excecao(pessoa, campo, valor, vigencia, motivo)`.
- **Como fazer:**
  - Campos por cargo e setor: sinal que conta como "em posto" (computador, ordem em andamento, coletor, câmera do setor), tolerância de saída curta (inicial 5 minutos, Q43), pausas previstas, zonas válidas, a partir de quanto tempo vira alerta, quem vê.
  - Turno e posto aparecem só para leitura, com origem DP; setor sem escala mostra "escala não cadastrada (usando 08h–18h)".
  - Exceção por pessoa com vigência e motivo.
  - O detalhe "onde esteve" depende de `pessoa_onde_esteve` e `tempo_fora_por_pessoa`; com a chave desligada o campo fica travado.
- **Regras que não pode quebrar:** Q59, Q43, Q49, Q60, Q61; sem zona em banheiro ou vestiário; sem advertência automática; seção 2 item 12.
- **Checklist de conclusão:**
  - [ ] Teste: gravar zona "banheiro" ou "vestiário" devolve erro
  - [ ] Com a chave desligada, o campo "onde esteve" está travado (imagem)
  - [ ] Mudança de regra grava quem, quando e valor anterior (consulta)
  - [ ] Nenhum campo de horário ou posto é editável (imagem)
  - [ ] Teste: exceção vencida deixa de valer
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 232 — Construir a tela de usuários e do que cada um vê
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** 227, F2 (`acesso.usuario`, `acesso.permissao_painel`, `acesso.permissao_dado_sensivel`), F5 (DP) · **Portão do dono:** não
- **Objetivo:** O dono libera painéis e dados sensíveis para quem já existe no DP.
- **Entrega:** `src/administracao/Usuarios.tsx`; RPCs `api.admin_usuarios()`, `api.admin_liberar_painel(usuario, painel, motivo)` e `api.admin_liberar_dado_sensivel(usuario, tipo, motivo)`.
- **Como fazer:**
  - Lista só de leitura vinda de `acesso.usuario`; sem botão de criar ou excluir; texto fixo "a pessoa nasce no Departamento Pessoal (Central de Acessos, DD-99)".
  - Grade usuário × 13 painéis.
  - Painel 03 Rentabilidade: só dono e Coordenador Comercial, barrado também no banco.
  - Dados sensíveis (salário, advertências, motivo médico, linha do dia individual, comparação entre pessoas): só master por padrão.
  - Quem sai no DP perde o acesso no mesmo dia.
  - Fechar a pendência 1 do `AGENTS.md` (`src/auth/permissoes.ts`).
- **Regras que não pode quebrar:** Q8, Q14, Q50, Q52, Q53 (DD-150), Q41; Q37 a Q39.
- **Checklist de conclusão:**
  - [ ] Teste: `api.admin_liberar_painel(x, 3, …)` para quem não é Coordenador Comercial devolve erro
  - [ ] Teste de RLS: usuário com só o painel 07 recebe 0 linhas de `api.indicadores(2, …)`
  - [ ] Nenhum botão de criar, excluir ou convidar (imagem)
  - [ ] Liberação aparece em `config.historico_alteracao`
  - [ ] `permissoes.ts` sem as duas funções provisórias (diff)
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 233 — Construir a tela das chaves jurídicas com parecer e termo
- **Fase:** F9 · **Onda:** E · **Tipo:** tela
- **Depende de:** 227, 235, 237, F2 (`config.chave`) · **Portão do dono:** sim — só ele liga uma chave
- **Objetivo:** Ligar cada bloco de colaboradores só com o parecer do advogado e o termo de ciência registrados.
- **Entrega:** `src/administracao/ChavesJuridicas.tsx`; RPCs `api.admin_chaves()` e `api.admin_ligar_chave(chave, parecer_ref, parecer_data, parecer_autor, termo_versao, motivo)`, `api.admin_desligar_chave(chave, motivo)`.
- **Como fazer:**
  - Cinco chaves: `pessoa_onde_esteve`, `reconhecimento_facial`, `tempo_fora_por_pessoa`, `sentinela_tela_e_teclas`, `resumo_ia_ligacoes`. Todas nascem desligadas.
  - Cada chave mostra os itens da pauta do advogado que a liberam e a resposta de cada um.
  - A RPC recusa ligar sem parecer, sem versão do termo ou com cobertura de assinaturas abaixo de 100% (lida do DP).
  - Ligar pede a segunda etapa de novo.
  - Desligar é imediato e sem exigência.
  - O parecer fica como referência e data; o documento não é enviado ao painel.
- **Regras que não pode quebrar:** seção 2 item 12; RN-36; Q49, Q59, Q50.
- **Checklist de conclusão:**
  - [ ] `select count(*) from config.chave where ligada` = 0 logo após a migration
  - [ ] Teste: ligar sem `parecer_ref` devolve erro
  - [ ] Teste: ligar com termo abaixo de 100% devolve erro
  - [ ] Ligar e desligar gravam `config.historico_alteracao`
  - [ ] Teste: usuário dev vê as chaves e não consegue ligar (proposta, a confirmar pelo dono)
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

### Etapa 234 — Construir a tela de histórico de alterações e registro de acesso
- **Fase:** F9 · **Onda:** F · **Tipo:** tela
- **Depende de:** 227 a 233, F2 (`acesso.registro_acesso`) · **Portão do dono:** não
- **Objetivo:** Mostrar tudo o que foi mudado na administração e quem abriu o quê.
- **Entrega:** `src/administracao/Historico.tsx` com duas abas; views `api.admin_historico` e `api.admin_registro_acesso`.
- **Como fazer:**
  - Aba "Alterações": quem, quando, tela, campo, valor anterior, valor novo, motivo.
  - Aba "Acessos": quem entrou, quando, painel aberto, ficha de colaborador aberta, tentativa negada.
  - Filtros por pessoa, período e tela; paginação no banco.
  - As duas tabelas só aceitam `INSERT`.
  - Retirar de `Administracao.tsx` o texto "Ainda não há nada para ajustar".
- **Regras que não pode quebrar:** Q50, Q14; seção 2 item 5 (sem exportar, copiar tudo ou imprimir).
- **Checklist de conclusão:**
  - [ ] `UPDATE` e `DELETE` nas duas tabelas devolvem erro para todos os papéis (teste)
  - [ ] Abrir uma ficha de colaborador cria linha em `acesso.registro_acesso` (consulta)
  - [ ] Cada uma das sete telas anteriores aparece na aba "Alterações" (imagem)
  - [ ] Teste de RLS: leitor recebe 0 linhas das duas views
  - [ ] Nenhum botão de exportar, baixar ou copiar tudo (imagem e `grep`)
  - [ ] Migration das RPCs testada em Postgres descartável e aplicada em produção só após o portão do dono

## Fase F10 — Segurança, privacidade e jurídico (etapas 235 a 240)

Fecha os portões que antecedem a onda E e a publicação: uma pauta só para o advogado (26 itens dos complementos mais os pontos da seção 4 das decisões), uma para o contador (25 perguntas), o termo de ciência (RN-36) como trava por colaborador, o relatório de impacto, a política de retenção, a auditoria de segurança e a varredura de "nenhuma informação sai do sistema".
Nada aqui decide pelo advogado nem pelo contador: o plano prepara a pergunta, registra a resposta e liga a resposta à chave que ela libera.
Critério de saída: toda chave de `config.chave` tem a lista de itens que a liberam; nenhuma tabela sem RLS; nenhum caminho de saída de dado na tela.

### Etapa 235 — Montar a pauta do advogado e registrar cada resposta
- **Fase:** F10 · **Onda:** E · **Tipo:** governança
- **Depende de:** F0, F2 (`config.chave`) · **Portão do dono:** sim — envia a pauta ao advogado e traz as respostas
- **Objetivo:** Uma página única com os 26 itens, cada um ligado à chave ou ao bloco que libera.
- **Entrega:** `docs/juridico/PAUTA-ADVOGADO.md`; tabela `config.parecer_item` (item, origem, chave, resposta, data, quem respondeu).
- **Como fazer:**
  - Copiar sem reescrever o sentido: 8 itens do complemento 27a ("Vai ao advogado antes de ligar"), 10 do 27b (seção 7.3), 8 do 42 (fim da seção 9.3).
  - Acrescentar os pontos da seção 4 das decisões marcados "Advogado" e apontar duplicatas sem apagar.
  - Coluna "libera": uma das cinco chaves, ou "termo de ciência", "comparação entre pessoas", "política de guarda".
  - Marcar "NÃO VERIFICADO no texto original" onde o complemento marca.
  - Resposta: sim, não, sim com condição (texto), aguardando.
- **Regras que não pode quebrar:** seção 2 item 12; Q49, Q59; não afirmar lei que não foi lida.
- **Checklist de conclusão:**
  - [ ] 26 linhas numeradas, com origem (arquivo e seção) em cada uma
  - [ ] Cada uma das cinco chaves tem pelo menos um item (tabela de conferência no fim do documento)
  - [ ] `select count(*) from config.parecer_item` = 26 no Postgres descartável
  - [ ] Itens sem resposta aparecem "aguardando" e a chave ligada a eles segue desligada (teste)
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 236 — Montar a pauta do contador e a ficha tributária das três empresas
- **Fase:** F10 · **Onda:** D · **Tipo:** governança
- **Depende de:** F0, F5 (Finance) · **Portão do dono:** sim — envia ao contador junto da `CONSULTA-AO-CONTADOR.md`
- **Objetivo:** Obter o regime de cada emissora e os dados que destravam a previsão de impostos.
- **Entrega:** `docs/juridico/PAUTA-CONTADOR.md` com as 25 perguntas da seção 6.3 do complemento 36, uma coluna por empresa emissora; modelo da ficha tributária; linha no mural para o Finance.
- **Como fazer:**
  - Transcrever as 25 perguntas na ordem; marcar 1, 2, 5, 10, 11 e 12 como "sem elas a previsão roda só em modo de reserva".
  - Destacar a pergunta 5 (as receitas das três empresas se somam para o limite?).
  - Ficha por empresa: regime, anexos, alíquota efetiva, vencimentos, com início e fim de validade por parâmetro.
  - Mural, Finance: guardar a ficha validada, cadastrar as três emissoras, publicar guias e apurados.
  - Registrar cada resposta com data.
- **Regras que não pode quebrar:** Q54, Q36; o Promo 360 não guarda a ficha (dono = Finance); pontos de 2027 seguem "NÃO VERIFICADO no texto legal".
- **Checklist de conclusão:**
  - [ ] 25 perguntas × 3 empresas no documento (contagem por script colada)
  - [ ] As seis perguntas-chave marcadas
  - [ ] Linha do mural ao Finance colada na PR
  - [ ] Nenhuma alíquota ou data de vencimento afirmada como certa sem fonte lida
  - [ ] Estado de cada resposta (respondida, aguardando) visível no topo do documento

### Etapa 237 — Usar o termo de ciência como portão dos blocos de colaboradores
- **Fase:** F10 · **Onda:** E · **Tipo:** rls
- **Depende de:** 235, F2 (`nucleo.pessoa_ref`, `acesso`), F5 (DP) · **Portão do dono:** sim — aplicar a migration; DP confirma as assinaturas
- **Objetivo:** Sem termo assinado, o colaborador não aparece em nenhum bloco de monitoramento.
- **Entrega:** `nucleo.termo_ciencia_ref` (pessoa, versão do termo, assinado em; lido do DP); função `acesso.termo_assinado(pessoa)`; filtro nas views `api.ficha_colaborador`, `api.linha_do_dia`, `api.comparacao` e nos blocos por pessoa dos painéis 09 a 12.
- **Como fazer:**
  - Mural, DP: publicar por colaborador a versão do termo assinada e a data; Sentinela e Visão: trava do termo no dono.
  - O texto do termo precisa listar as fontes cruzadas e as finalidades (itens 1 do 27a, 4 do 27b e 1 do 42).
  - Pessoa sem termo: trilhas em cinza "termo de ciência pendente", sem dado.
  - Contagem "assinaram N de M" na tela das chaves.
  - Contagens por zona, sem identificar ninguém, não dependem do termo individual.
- **Regras que não pode quebrar:** RN-36; seção 2 itens 2 e 12; Q37 a Q39.
- **Checklist de conclusão:**
  - [ ] Teste: pessoa sem linha em `termo_ciencia_ref` devolve 0 linhas em `api.linha_do_dia`, inclusive para o master
  - [ ] Teste: versão antiga do termo conta como pendente
  - [ ] Imagem da ficha com "termo de ciência pendente" em cinza
  - [ ] Linhas do mural (DP, Sentinela, Visão) coladas na PR
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 238 — Escrever o relatório de impacto e aplicar a política de retenção
- **Fase:** F10 · **Onda:** E · **Tipo:** governança
- **Depende de:** 235, 237, F4 (`retencao-series`, `limpeza-ingestao`) · **Portão do dono:** sim — aprova os prazos de guarda depois do advogado
- **Objetivo:** Documentar que dado pessoal o painel trata, por quê e por quanto tempo, e fazer o banco cumprir.
- **Entrega:** `docs/juridico/RELATORIO-DE-IMPACTO.md`, `docs/juridico/POLITICA-DE-RETENCAO.md`; parâmetros `guarda_dias_*` em `config.parametro` lidos por `retencao-series` e `limpeza-ingestao`.
- **Como fazer:**
  - Relatório: dados tratados por tabela, finalidade, base legal (em branco até o advogado), quem acessa, medidas de proteção, teste de finalidade, necessidade e equilíbrio para o cruzamento.
  - Política: prazo por tabela (`cruzamento.trecho_dia`, `cruzamento.indicio`, `medida.resumo_ia`, `acesso.registro_acesso`, `alerta.ocorrencia`, `previsao.leitura`).
  - Prazos são proposta inicial até a resposta dos itens 6 do 27b e 5 do 42.
  - Trecho em apuração é preservado; nada de saúde em nenhuma tabela.
- **Regras que não pode quebrar:** seção 2 itens 2 e 11; Q18; base legal não é inventada.
- **Checklist de conclusão:**
  - [ ] Toda tabela com `pessoa` aparece no relatório (script compara com `information_schema.columns`)
  - [ ] Teste: linha mais antiga que `guarda_dias_*` some após `retencao-series` no Postgres descartável
  - [ ] Teste: linha marcada "em apuração" não some
  - [ ] Campos de base legal marcados "aguarda advogado" ou com o item respondido
  - [ ] Migration aplicada em produção só após o portão do dono

### Etapa 239 — Auditar a segurança do banco e da tela
- **Fase:** F10 · **Onda:** F · **Tipo:** teste
- **Depende de:** F2 a F9 concluídas · **Portão do dono:** sim — decide a pendência 4 do `AGENTS.md` (fichas no pacote público)
- **Objetivo:** Provar que a exigência de duas etapas e de permissão vale no banco, e que o pacote público não leva ficha nem dado.
- **Entrega:** `scripts/auditoria-seguranca.sql`, `scripts/auditoria-pacote.mjs`, `docs/seguranca/AUDITORIA-V1.md`.
- **Como fazer:**
  - RLS: toda tabela com `relrowsecurity`; toda policy cita `acesso.exige_aal2()`; papel `anon` sem grant.
  - Esquemas expostos: só `api` em `supabase/config.toml` e no projeto (leitura).
  - Toda função `SECURITY DEFINER` com `search_path = ''` e checagem de autorização.
  - Segredos: varredura do histórico do git; chaves só no Vault.
  - Cabeçalhos: política de conteúdo, proibição de moldura, `Referrer-Policy`, HSTS.
  - Pacote: `dist/` sem texto de ficha, sem regra de alerta e sem dado; fichas servidas pelo banco se o dono assim decidir.
- **Regras que não pode quebrar:** seção 2 itens 6 e 7; Q14; produção só leitura.
- **Checklist de conclusão:**
  - [ ] `auditoria-seguranca.sql` devolve 0 tabelas sem RLS e 0 policies sem `aal2` (saída colada)
  - [ ] 0 funções `SECURITY DEFINER` sem `search_path` (consulta a `pg_proc`)
  - [ ] Varredura de segredos sem achado (saída)
  - [ ] `auditoria-pacote.mjs` não acha texto das fichas em `dist/` (saída)
  - [ ] Sessão `aal1` recebe 0 linhas de toda view `api.*` (teste)
  - [ ] Cabeçalhos conferidos com `curl -I` no endereço de prévia

### Etapa 240 — Varrer a regra "nenhuma informação sai do sistema"
- **Fase:** F10 · **Onda:** F · **Tipo:** teste
- **Depende de:** 239 · **Portão do dono:** não
- **Objetivo:** Garantir por teste que não existe exportar, baixar, copiar tudo nem imprimir.
- **Entrega:** `src/seguranca/nada-sai.test.ts`; regra de impressão em `src/index.css`; seção "Saída de dado" em `docs/seguranca/AUDITORIA-V1.md`.
- **Como fazer:**
  - Teste que falha se o código tiver `download=`, `createObjectURL`, `window.print`, `text/csv`, `xlsx`, `clipboard.write` em lote ou botão com "Exportar", "Baixar", "Imprimir".
  - Folha de impressão que esconde o conteúdo.
  - Conferir que nenhuma `api.*` devolve lista sem paginação e sem filtro de permissão.
  - Avisos por WhatsApp e e-mail levam só o texto do alerta e o link para o painel; print, foto e vídeo abrem no Sentinela ou no Visão.
  - Listar os únicos caminhos de saída aceitos: aviso pelo Zapp e abrir o item no sistema dono.
- **Regras que não pode quebrar:** seção 2 item 5; Q18; Q4.
- **Checklist de conclusão:**
  - [ ] `npm run test -- nada-sai` verde; o teste falha ao inserir `window.print()` de propósito (saída das duas execuções)
  - [ ] Imagem da prévia de impressão em branco
  - [ ] Lista das views `api.*` com paginação e policy (tabela no documento)
  - [ ] Modelo de mensagem de `enviar-aviso` sem nome de colaborador em alerta individual (arquivo citado)
  - [ ] Nenhuma dependência de planilha ou PDF em `package.json` (`grep`)

## Fase F11 — Validação final, publicação e operação (etapas 241 a 250)

Prova que o painel funciona com dado real, cabe no plano gratuito (Q69), recupera a cópia de segurança, tem alertas calibrados (Q67) e foi aceito pelo dono painel a painel. Depois publica no endereço definitivo, vigia a si mesmo e entrega os manuais.
Painel cujo sistema dono ainda não migrou não reprova a fase: fica "aguardando implantação", com o motivo escrito no relatório final (Q51).
Critério de saída: os três pontos de "Pronto" das regras do dono para cada painel com dado (PR mergeada, publicação confirmada, comportamento verificado), manual do ecossistema atualizado por PR e pendências do `AGENTS.md` fechadas ou justificadas.

### Etapa 241 — Testar cada painel de ponta a ponta com dado real
- **Fase:** F11 · **Onda:** F · **Tipo:** validação
- **Depende de:** F6, F7, F8, F9 · **Portão do dono:** não
- **Objetivo:** Conferir que o número da tela é o número do sistema dono.
- **Entrega:** `docs/validacao/E2E-PAINEL-NN.md` (13 arquivos) e `docs/validacao/E2E-RESUMO.md`.
- **Como fazer:**
  - Para cada painel, escolher os números de entrada e um indicador por família.
  - Comparar três pontos: a tela; `api.indicadores(n, recorte, periodo)` em produção, só leitura; o item aberto no sistema dono pelo botão.
  - Descer os três níveis (empresa → departamento → pessoa) e trocar `SeletorEmpresa` e `SeletorPeriodo`.
  - Forçar um alerta real em silêncio e seguir até `alerta.ocorrencia` e `ListaAtencao`.
  - Sem fonte: registrar "aguardando implantação" e o pedido do mural que falta.
  - Roteiro pelo navegador do agente, sem dependência nova.
- **Regras que não pode quebrar:** Q3, Q6, Q51, Q55; seção 2 itens 4 e 6.
- **Checklist de conclusão:**
  - [ ] 13 arquivos com data, quem executou e tabela "tela × consulta × origem"
  - [ ] Toda divergência tem causa e PR de correção ou item no relatório final
  - [ ] Hora do dado com menos de 1 minuto nas fontes ligadas (imagem com `SeloOrigem`)
  - [ ] Nenhum painel sem dado aparece verde (imagem do semáforo)
  - [ ] `E2E-RESUMO.md` lista painéis com dado, parciais e aguardando

### Etapa 242 — Medir desempenho e os limites do plano gratuito
- **Fase:** F11 · **Onda:** F · **Tipo:** validação
- **Depende de:** 241, F4 (`monitor-tamanho`, `retencao-series`) · **Portão do dono:** sim — decide se sobe de plano quando um limite passar de 80%
- **Objetivo:** Saber quanto falta para cada teto e qual é o degrau seguinte, com preço.
- **Entrega:** `docs/operacao/LIMITES-E-DEGRAUS.md`; indicadores do próprio banco no painel 13.
- **Como fazer:**
  - Tamanho: `pg_database_size` e as 10 maiores tabelas; projeção de meses até 500 MB.
  - Chamadas de edge function no mês, por função, contra cerca de 500 mil.
  - Tempo de consulta das views `api.*` (mediana e pior caso); alvo: proposta inicial, ajustável.
  - Duração de cada rotina de 1 minuto em `cron.job_run_details`; nenhuma pode passar de 60 s.
  - Risco do plano gratuito: pausa por inatividade e ausência de cópia do provedor.
  - Degrau seguinte conforme `docs/CUSTO-MENSAL.md` item 2.1.
- **Regras que não pode quebrar:** Q69; seção 2 item 11; produção só leitura.
- **Checklist de conclusão:**
  - [ ] Tabela com tamanho atual, crescimento por mês e data estimada de 80% e 100%
  - [ ] Contagem de chamadas de edge do mês colada, por função
  - [ ] Nenhuma rotina de 1 minuto acima de 60 s (consulta colada)
  - [ ] Alerta "Banco perto do limite do plano" (`A-P13-*`) dispara em teste no Postgres descartável
  - [ ] Degrau seguinte com preço e o que ele resolve

### Etapa 243 — Testar a restauração da cópia de segurança externa
- **Fase:** F11 · **Onda:** F · **Tipo:** operação
- **Depende de:** F0 (rotina de cópia da casa), 242 · **Portão do dono:** não
- **Objetivo:** Provar que a cópia fora do provedor volta a ser um banco que funciona.
- **Entrega:** `docs/operacao/TESTE-DE-RESTAURACAO.md`; data do teste publicada no indicador "último teste de restauração" do painel 13.
- **Como fazer:**
  - Pegar a cópia mais recente feita pela rotina da casa (pasta de rede).
  - Restaurar em Postgres descartável (Docker local), nunca no projeto oficial.
  - Conferir esquemas, contagem de linhas por tabela, policies e rotinas contra a produção (só leitura).
  - Desligar o `pg_cron` da cópia antes de abrir.
  - Subir a tela local apontando para a cópia e abrir dois painéis.
  - Anotar tempo de restauração e o que fica fora da cópia (Vault, segredos de edge function).
- **Regras que não pode quebrar:** Q69, Q28; seção 2 itens 6 e 7; nada de `db reset` nem `db push`.
- **Checklist de conclusão:**
  - [ ] Saída do comando de restauração sem erro
  - [ ] Tabela de contagem produção × cópia, com diferença explicada pela hora da cópia
  - [ ] `select count(*) from cron.job where active` = 0 na cópia
  - [ ] Imagem de dois painéis abertos sobre a cópia
  - [ ] Lista do que fica fora da cópia e como refazer
  - [ ] Data do teste aparece no painel 13 (imagem)

### Etapa 244 — Medir o período de silêncio e calibrar os limites
- **Fase:** F11 · **Onda:** F · **Tipo:** validação
- **Depende de:** 229, 241 · **Portão do dono:** sim — escolhe quais alertas passam ao WhatsApp
- **Objetivo:** Depois de 2 a 4 semanas, comparar o que disparou com o que aconteceu e corrigir os números.
- **Entrega:** `docs/validacao/CALIBRAGEM-SILENCIO.md`; ajustes feitos pela tela de alertas (229), registrados em `config.historico_alteracao`.
- **Como fazer:**
  - Por regra (`A-Pnn-Gx-yy`): disparos, confirmados, descartados, sem conferência, tempo até alguém olhar.
  - Classificar: confiável (promover), limite errado (ajustar e manter em silêncio), sem dado (aguardar), ruído (desligar com motivo).
  - Critério de "confiável": proposta inicial, ajustável, definida com o dono na revisão.
  - Indícios do cruzamento: rever a regra quando mais de 30% forem descartados.
  - Conferir os alertas de segurança física que já saíam desde o primeiro dia.
  - Atenção ao alerta de ligação parada (30 minutos), que pode tocar durante as novas tentativas.
- **Regras que não pode quebrar:** Q67, Q42, Q15; seção 2 item 4.
- **Checklist de conclusão:**
  - [ ] Período medido com data de início e fim (mínimo 2 semanas)
  - [ ] Tabela com todas as regras que dispararam e a decisão de cada uma
  - [ ] Cada promoção tem linha em `config.historico_alteracao` com motivo (consulta)
  - [ ] Nenhuma regra promovida sem decisão do dono anotada
  - [ ] `ListaAtencao` com no máximo 7 itens, um por causa (imagem)

### Etapa 245 — Fazer o aceite painel a painel com o dono
- **Fase:** F11 · **Onda:** F · **Tipo:** validação
- **Depende de:** 241, 244 · **Portão do dono:** sim — aceita cada painel
- **Objetivo:** O dono olha cada painel com dado real e diz se serve para "bater o olho e agir".
- **Entrega:** `docs/validacao/ACEITE-PAINEIS.md` com 13 painéis, ficha do colaborador, linha do dia, comparação, previsões e administração.
- **Como fazer:**
  - Roteiro curto por painel: a pergunta da ficha, os números de entrada, um clique até o detalhe, um alerta.
  - Estados: aceito; aceito com ressalva (texto do dono); aguardando implantação (motivo e dono do sistema); não aceito (o que muda).
  - Cada ressalva vira tarefa com PR própria; mudança de painel passa pela ficha `docs/paineis/fichas/NN.json`.
  - Conferir com o dono as propostas ainda "a confirmar": Q59, Q60, Q62 e a 1ª resposta (15 e 30 minutos × 1 hora útil da RN-16).
  - Sem pedir ao dono que rode comando ou leia diff.
- **Regras que não pode quebrar:** Q1, Q2; regras do dono seção 2 (postura); fichas são a especificação.
- **Checklist de conclusão:**
  - [ ] 13 painéis com estado e data
  - [ ] Cada ressalva com link de tarefa ou PR
  - [ ] Decisões das propostas "a confirmar" copiadas para `docs/MELHORIAS-E-DECISOES.md` por PR
  - [ ] Nenhum painel "aceito" sem evidência da etapa 241
  - [ ] Teste `fichas.test.ts` verde depois das mudanças de ficha

### Etapa 246 — Publicar a tela no endereço definitivo
- **Fase:** F11 · **Onda:** F · **Tipo:** operação
- **Depende de:** 239, 240, 245 · **Portão do dono:** sim — escolhe a hospedagem e o endereço
- **Objetivo:** Pôr a tela no ar em endereço da empresa, com as rotas funcionando.
- **Entrega:** configuração de publicação no repositório; `docs/operacao/PUBLICACAO.md`; endereços permitidos no Supabase Auth; pendência 7 do `AGENTS.md` fechada.
- **Como fazer:**
  - Levar ao dono as opções com custo e risco (Q69 revê a Q17; `docs/CUSTO-MENSAL.md` item 2.2). Vercel gratuita não serve a uso comercial; pausas por limite de gasto já ocorreram.
  - Subdomínio de domínio que a empresa já tem.
  - Regra "toda rota abre o `index.html`".
  - Cabeçalhos da etapa 239.
  - Só `VITE_SUPABASE_URL` e a chave pública no ambiente de publicação.
  - Workflow em `.github/` só com aprovação expressa do dono.
- **Regras que não pode quebrar:** Q69, Q17; `AGENTS.md` (sem workflow sem aprovação); seção 2 item 7.
- **Checklist de conclusão:**
  - [ ] Decisão do dono (hospedagem e endereço) anotada com data
  - [ ] `curl -I https://<endereço>/painel/7` devolve 200 e os cabeçalhos
  - [ ] Entrada em duas etapas funciona no endereço definitivo (imagem)
  - [ ] Nenhum segredo no pacote publicado (saída de `auditoria-pacote.mjs`)
  - [ ] Versão publicada = commit da `main` (identificador visível no rodapé)
  - [ ] PR mergeada e publicação confirmada (link)

### Etapa 247 — Vigiar o próprio painel e o resumo das 8h
- **Fase:** F11 · **Onda:** F · **Tipo:** operação
- **Depende de:** 246, F4 (`vigia-avisos`, `resumo-8h`, edge `saude`) · **Portão do dono:** não
- **Objetivo:** O painel avisa quando ele mesmo para; nunca mais um resumo com erro sem ninguém saber.
- **Entrega:** verificação externa do endereço e da edge `saude`; indicadores "alerta que não chegou a ninguém" e "último envio do resumo diário" ligados no painel 13; `docs/operacao/MONITORAMENTO.md`.
- **Como fazer:**
  - `vigia-avisos` (15 minutos): ocorrência crítica ativa sem `alerta.entrega` confirmada; `resumo-8h` sem envio até 08:15 em dia útil.
  - Falha do vigia sai por um segundo caminho (e-mail direto pela porta do Zapp ou verificação externa), para não depender do canal que caiu.
  - Rotina parada: `cron.job_run_details` sem execução no intervalo esperado vira alerta da ficha 13 "Rotina automática com falha".
  - Monitor de erros da tela no plano gratuito, sem dado pessoal no relato.
  - O resumo das 8h herda os itens do legado: entregas paradas, contas da semana, entregue sem faturamento.
- **Regras que não pode quebrar:** Q15, Q28; lição do legado (seção 7.5); seção 2 item 11.
- **Checklist de conclusão:**
  - [ ] Teste: ocorrência crítica sem entrega confirmada aparece em "alerta que não chegou a ninguém"
  - [ ] Teste: sem envio até 08:15, o vigia cria ocorrência
  - [ ] Parar `resumo-8h` no Postgres descartável dispara "Rotina automática com falha"
  - [ ] Imagem do painel 13 com a hora do último resumo enviado
  - [ ] Relato do monitor de erros sem nome nem chave de pessoa (exemplo colado)

### Etapa 248 — Escrever o manual de operação e de incidentes
- **Fase:** F11 · **Onda:** F · **Tipo:** operação
- **Depende de:** 242, 243, 247 · **Portão do dono:** não
- **Objetivo:** Qualquer agente consegue operar e socorrer o painel sem esta conversa.
- **Entrega:** `docs/operacao/MANUAL-DE-OPERACAO.md` e `docs/operacao/INCIDENTES.md`.
- **Como fazer:**
  - Operação: mapa dos esquemas, das 13 rotinas e das 4 edge functions; como aplicar migration (PR e portão); como incluir fonte, indicador, alerta e previsão; onde ficam os segredos (só o nome, nunca o valor); rotina de cópia e de restauração.
  - Incidentes, um roteiro por caso: fonte muda; coleta parada; aviso não entregue; resumo das 8h não saiu; banco perto de 500 MB; teto de chamadas; projeto pausado; chave de leitura exposta (trocar); perda do autenticador (pendência 5 do `AGENTS.md`); chave jurídica ligada por engano (desligar na hora).
  - Cada roteiro: como perceber, diagnóstico por consulta só leitura, quem decide, como voltar.
  - Lembrar: cada sistema reprocessa a própria fila (Q68).
- **Regras que não pode quebrar:** Q68, Q4; seção 2 itens 6 e 7; nada "em emergência" direto em produção.
- **Checklist de conclusão:**
  - [ ] Dez roteiros de incidente com os quatro blocos
  - [ ] Toda rotina e toda edge function da espinha citada (script compara os nomes)
  - [ ] Nenhum segredo ou valor de chave no texto (varredura)
  - [ ] Um agente que não participou executa o roteiro "coleta parada" no Postgres descartável e registra o resultado
  - [ ] Links para `LIMITES-E-DEGRAUS.md`, `TESTE-DE-RESTAURACAO.md` e `MONITORAMENTO.md`

### Etapa 249 — Escrever o guia de uso para o dono
- **Fase:** F11 · **Onda:** F · **Tipo:** tela
- **Depende de:** 245, 246 · **Portão do dono:** não
- **Objetivo:** O dono entende cada cor, selo e estado sem perguntar a ninguém.
- **Entrega:** rota `/guia`, `src/paginas/Guia.tsx`, texto em `docs/GUIA-DO-DONO.md`.
- **Como fazer:**
  - Linguagem de negócio, frases curtas, sem termo técnico.
  - Conteúdo: como ler a primeira tela; "Precisa da sua atenção"; o semáforo e o cinza; origem e hora de cada número; descer de empresa a pessoa; seletor de empresa e de período; selos de previsão e "posso confiar?"; fase de silêncio; os estados "sem dado", "aguardando implantação" e "histórico em formação"; o que cada tela da administração ajusta; por que alguns blocos estão desligados (chaves jurídicas).
  - Imagens tiradas da tela real, sem nome de colaborador.
  - Deixar claro o que o painel não faz: não aprova, não grava, não exporta.
- **Regras que não pode quebrar:** Q1, Q4, Q57; seção 2 itens 4 e 5; regras do dono seção 9.
- **Checklist de conclusão:**
  - [ ] Rota `/guia` abre só para quem entrou com as duas etapas (teste)
  - [ ] Cada estado e cada selo existente na tela tem um parágrafo (lista de conferência)
  - [ ] Nenhum número de exemplo apresentado como dado real
  - [ ] Imagens em tema claro e escuro
  - [ ] Leitura do dono registrada em `ACEITE-PAINEIS.md`

### Etapa 250 — Encerrar a V1: manual do ecossistema, pendências e relatório final
- **Fase:** F11 · **Onda:** F · **Tipo:** governança
- **Depende de:** 241 a 249 · **Portão do dono:** sim — recebe o relatório final e decide os próximos passos
- **Objetivo:** Deixar registrado o que está pronto, o que aguarda outro sistema e por quê.
- **Entrega:** PR em `adm01-debug/Promo_Ecossistema` atualizando a ficha do Promo 360; `AGENTS.md` atualizado; `docs/RELATORIO-FINAL-V1.md`; linha final no mural.
- **Como fazer:**
  - Manual: sistema separado (Q11), só leitura, contrato `indicadores-360`, livro de previsões no Fator X (Q64, Q66), filas reprocessadas no dono (Q68).
  - `AGENTS.md`: fechar ou justificar as pendências 1 a 7; atualizar "Banco oficial" e comandos.
  - Relatório: por painel, o que tem dado, o que está "aguardando implantação" e qual pedido do mural falta (dono e data); chaves jurídicas e itens do advogado e do contador ainda abertos; previsões por degrau; custo real do mês contra `docs/CUSTO-MENSAL.md`.
  - Conferir que nenhuma branch ou worktree ficou só no disco.
  - Fechar com exatamente 3 próximos passos.
- **Regras que não pode quebrar:** regras do dono seções 3, 5, 6 e 9; Q51; seção 2 itens 8 e 9.
- **Checklist de conclusão:**
  - [ ] Link da PR no `Promo_Ecossistema`, aberta para o chat dono aprovar
  - [ ] As sete pendências do `AGENTS.md` com estado "fechada (PR nº)" ou "aberta (motivo)"
  - [ ] Relatório lista os 13 painéis e cada "aguardando implantação" com o pedido do mural
  - [ ] `git worktree list` e `git branch -r` sem trabalho solto (saída colada)
  - [ ] Linha de encerramento no mural (`tail` colado)
  - [ ] Três próximos passos no formato das regras do dono

## Anexo — nomes introduzidos pelas fases (além da espinha)

## Nomes novos que esta parte introduz

- **Documentos:** `docs/plano/PROCEDIMENTO-DO-EXECUTOR.md`, `docs/plano/PLANO.md`, `docs/plano/PROGRESSO.md`, `docs/plano/AMBIENTE.md`, `docs/plano/CONVENCOES-DE-PR.md`, `docs/plano/ESTRUTURA.md`, `docs/decisoes/` (`0000-modelo` a `0011-aprovacao-visual`), `docs/operacao/ROTEIRO-TROCA-DE-CREDENCIAIS.md`, `docs/operacao/COPIA-DE-SEGURANCA.md`, `docs/design/TOKENS.md`, `docs/design/ACESSIBILIDADE.md`, `docs/design/conferencia-visual/`.
- **Scripts e comandos:** `scripts/verificar.ts` (`npm run verificar`), `scripts/verificar-migrations.ts` (`verificar:migrations`), `scripts/conferir-progresso.ts`, `scripts/db/subir.sh` (contêiner `promo360-descartavel`, porta 54329), `scripts/guarda-main.sh`, `scripts/gerar-catalogo.ts` (`catalogo:gerar`, `catalogo:conferir`), `scripts/conferir-pacote.ts`, `scripts/conferir-contraste.ts`, `scripts/capturar-telas.ts`.
- **Catálogo:** `docs/paineis/catalogo/indicadores.json`, `alertas.json`, `entrada.json`, `codigos.json`; `supabase/carga/medida_indicador.sql`, `supabase/carga/alerta_regra.sql`; pasta `supabase/tests/`.
- **Códigos:** `Pnn.E.yy` para número de entrada; grupo `G0` no código de alerta para a lista `alertas` sem grupo (`A-Pnn-G0-yy`); estado `aposentado` em `codigos.json`.
- **Tela:** `src/dados/cliente.ts`, `src/dados/fonteDasFichas.ts`, `src/dados/useRecorte.ts`, `src/paineis/registro.ts`, `src/paineis/MoldeDePainel.tsx`, `src/casca/TrilhoLateral.tsx`, `src/casca/gruposDeNavegacao.ts`, `src/casca/Topo.tsx`, rota `/dev/componentes`, função `ehDev` em `src/auth/permissoes.ts`.
- **Design:** `src/design/tokens.css`, `tema.ts`, `formato.ts`, `estado.ts` (tipos `EstadoDoDado` e `Tom`), `textosDeEstado.ts`, `Fundo.tsx`, `Superficie.tsx`, `Icone.tsx`, `iconesDosPaineis.ts`, `Esqueleto.tsx`, `useGaveta.ts`, `graficos/tema.ts`, `catalogo/Catalogo.tsx`, `catalogo/demonstracoes.ts`; tokens `--ok-*`, `--critico-*`, `--vidro-*`, `--raio-*`, `--sombra-1..3`, `--texto-*`; atributo `data-vidro`.
- **Dependências novas (avisar na PR):** `tsx`, `@fontsource-variable/inter`, `lucide-react`, `vitest-axe`. `recharts` fica para a F6.

## Nomes novos que esta parte introduz

Seguem o padrão da espinha; nenhum renomeia objeto fixo.

- **Harness e convenções:** `supabase/tests/harness/docker-compose.yml`; `scripts/db/subir.sh`, `aplicar.sh` (modo `--ida-volta`), `testar.sh`, `derrubar.sh`, `conferir-migrations.mjs`; scripts npm `db:subir`, `db:aplicar`, `db:testar`, `db:derrubar`, `db:tipos`, `db:tipos:conferir`; esquema `teste` só no harness (`teste.criar_usuario`, `teste.entrar_como`, `teste.sair`); irmão `<versão>_<nome>.verify.sql`; `supabase/rollback/*.down.sql`; `supabase/migrations/REGISTRO.json`; `supabase/tests/guardas/catalogo.sql`; `supabase/tests/api/so_api.sh`; `supabase/tests/rls/personagens.sql` e `matriz.sql`.
- **Documentos:** `docs/banco/CONVENCOES.md`, `docs/banco/ORCAMENTO-DE-ESPACO.md`, `docs/banco/MATRIZ-DE-ACESSO.md`, `docs/plano/APLICACAO-EM-PRODUCAO.md`, `docs/plano/TROCA-DE-AUTENTICADOR.md`; lotes `F2-1`, `F2-2`, `F2-3`.
- **`nucleo`:** `nucleo.expediente_padrao()`, `nucleo.escala_vigente(uuid, date)`, `nucleo.feriados_carregados()`, `nucleo.eh_dia_util`, `nucleo.dias_uteis_entre`, `nucleo.somar_dias_uteis`, `nucleo.horas_uteis_entre`, `nucleo.prazo_em_horas_uteis`, `nucleo.horas_de_escala_entre`.
- **`acesso`:** coluna `acesso.usuario.eh_coordenador_comercial`; `acesso.usuario_ativo()`, `acesso.vincular_usuario`, `acesso.desativar_usuario`, `acesso.definir_master_inicial`, `acesso.definir_dev`, `acesso.pode_ver_dado_sensivel(text)`; tabela `acesso.pedido_recuperacao`; policies `duas_etapas` e `leitura_usuario_ativo`.
- **`config`:** `config.registrar_alteracao()` (gatilho), `config.chave_ligada(text)`, `config.regra_posto_vigente(uuid, date)`, tipo `config.cor`, `config.calcular_cor(...)`, `config.amarelo_venceu(...)`, tabela `config.politica_retencao`, `config.uso_do_banco()`; variável de sessão `p360.motivo`; chaves de `config.parametro` listadas nas etapas 056, 057, 059 e 060.
- **`api`:** `api.minhas_permissoes()`, `api.registrar_acesso(text, int, uuid)`, `api.pedir_troca_autenticador()`, view `api.parametros`, e as 18 `api.admin_*` nomeadas na etapa 055.
- **Tela:** `src/dados/usePermissoes.ts`, `src/dados/banco.tipos.ts`, `src/dados/cliente.ts`, `src/auth/inatividade.ts`, `src/paginas/PerdiAutenticador.tsx` (rota `/entrar/perdi-o-autenticador`); `podeAdministrar` e `podeVerDadoSensivel` em `src/auth/permissoes.ts`; propriedades `painel` e `exigeAdministracao` de `RotaProtegida`.

## Nomes novos que esta parte introduz

- **Funções em `ingestao`:** `validar_carga`, `chave_da_fonte`, `recolher_respostas`, `processar_carga`, `agendar_coletas`, `deve_aplicar`, `dia_sp`, `desvio_relogio`, `atualizar_saude`, `rodar_saude`, `resolver_chave`, `registrar_uso`, `limpar`.
- **Tabelas em `ingestao`:** `item_aceito` (fila entre a ingestão e o motor), `ultimo_aplicado`, `mapa_chave`, `uso_diario`. Colunas novas em `ingestao.fonte`: `deslocamento_s`, `tempo_limite_ms`, `intervalo_s`, `estagio`, `critica`, `ligada_em`, `tipos_aceitos`, `modo_assinatura`.
- **Funções em `medida`:** `obter_recorte`, `fechar_dia`, `mediana`, `pior_caso`, `pior_quarto`, `eh_dia_util`, `horas_uteis_entre`, `somar_dias_uteis`, `comparar_periodo`, `contra_meta`, `calcular_semaforo`.
- **Em `alerta`:** tabelas `regra_segundo_sinal`, `modelo_aviso`, `resumo_enviado`, `lista_presenca_enviada`; view `qualidade_regra`; funções `avaliar`, `buscar_segundo_sinal`, `contexto_suprime`, `em_silencio`, `montar_atencao`, `destinatarios`, `enfileirar`, `despachar_fila`, `dados_do_resumo`, `montar_lista_presenca`, `vigiar`.
- **Fonte interna** `promo360` em `ingestao.fonte` (números que o próprio Promo 360 mede para o painel 13) e fonte `simulador`, que só existe em `supabase/tests/`.
- **Arquivos e pastas:** `docs/contratos/indicadores-360/LEIAME.md`, `docs/integracao/destino-de-eventos.md`, `docs/operacao/chaves-das-fontes.md`, `docs/validacao/idade-do-dado.md`, `docs/validacao/motor-de-alertas.md`, `supabase/contratos/indicadores-360.v1.schema.json`, `supabase/carga/`, `supabase/tests/` (padrão `<etapa>_<assunto>.sql`), `ferramentas/simulador-fonte/`, `src/dados/canalCritico.ts`, comando `npm run simulador`.
- **Convenção de segredo no Vault:** `promo360_leitura_<fonte>`.

## Nomes novos que esta parte introduz

- `docs/plano/PEDIDOS-AOS-DONOS.md` — acompanhamento de cada pedido (data no mural, resposta, PR do dono, estado).
- `docs/contratos/indicadores-360/_modelo.md` e `docs/contratos/indicadores-360/<fonte>.md` — contrato combinado por fonte (`fast`, `dp`, `champions`, `finance`, `supply`, `estoki`, `loggi`, `lalamove`, `design`, `gifts`, `singu`, `zapp`, `hello`, `fuxico`, `sentinela`, `visao`).
- `docs/contratos/envio-zapp.md`, `docs/contratos/livro-de-previsoes.md`, `docs/contratos/resumos-ia.md`, `docs/contratos/tarefas.md`.
- `docs/plano/provas/_modelo.md` e `docs/plano/provas/<fonte>.md` — roteiro e evidência da prova de ponta a ponta.
- `docs/plano/MATRIZ-FONTES.md`, `scripts/gerar-matriz-fontes.mjs`, view `api.admin_matriz_fontes`.
- Função `ingestao.adaptar_fast(jsonb)` — ponte provisória sobre a `erp-api` do Fast.
- Coluna `ingestao.fonte.url_fila` — endereço da tela de fila do sistema dono (Q68).
- Segredos no Vault: `promo360_leitura_<fonte>` (chave de leitura) e `promo360_hmac_<fonte>` (assinatura dos avisos); secret de edge `ZAPP_ENVIO_CHAVE`.
- Códigos de fonte em `ingestao.fonte`: os 16 acima mais `fatorx`.
- Códigos de alerta dos painéis sem grupo escritos como `A-Pnn-NN` (ex.: `A-P07-G0-03`), pela ordem da lista `alertas` da ficha.

## Nomes novos que esta parte introduz

- **Views:** `api.p01_mes`, `api.p01_jornada`, `api.p02_funil`, `api.p02_relogio_orcamento`, `api.p02_carteira`, `api.p03_cascata`, `api.p03_margem_item`, `api.p03_frete`, `api.p04_caixa_13_semanas`, `api.p04_impostos`, `api.p04_controles`, `api.p05_fila_compra`, `api.p05_fornecedores`, `api.p06_etapas`, `api.p06_sem_pedido`, `api.p07_ciclo`, `api.p07_carga_capacidade`, `api.p08_reguas_prazo`, `api.p08_transportadoras`, `api.p08_corridas`.
- **Chave de dado sensível:** `margem_custo` em `acesso.permissao_dado_sensivel` (usar o nome que a F2 tiver criado para margem e custo, se for outro).
- **Componentes de painel:** `BarraMes`, `SemaforoAreas`, `JornadaPedido`, `PreviaResumo8h`, `RelogioOrcamento`, `FunilOrcamentos`, `MotivosPerda`, `CarteiraClientes`, `CalendarioDatas`, `SeloMargem`, `CascataMes`, `PedidosNegativos`, `GavetaPedido`, `FretePedidoProduto`, `CurvaLucro`, `CaixaLivre`, `FluxoTrezeSemanas`, `ImpostosTresEstados`, `VencidosPorIdade`, `FilaCredito`, `ComissoesAPagar`, `BlocoControles`, `FilaCompra`, `EconomiaPrazoQualidade`, `TabelaFornecedores`, `ControleCompras`, `MaterialPorEtapa`, `ValorImobilizado`, `QualidadeEntrada`, `Acuracidade`, `Amostras`, `VaiCaber`, `OrdensParadas`, `CicloOrdem`, `CausaErro`, `Maquinas`, `GravadoraExterna`, `ReguasPrazo`, `EmTransporte`, `EnviosParados`, `Transportadoras`, `Avarias`, `CorridasUrbanas`.
- **Pastas e arquivos:** `src/paineis/01-visao-geral/` a `src/paineis/08-logistica/`; `docs/paineis/mapa/pNN.md`; `docs/aceite/pNN-<nome>.md` e `docs/aceite/f6-fechamento.md`; `supabase/tests/pNN_dados.sql` e `pNN_alertas.sql`; migrations `<data>_pNN_dados.sql` e `<data>_pNN_alertas_metas.sql`.
- **Estados de valor usados nas views:** `aguardando` (campo ainda não existe no dono), `aguardando_contador`, `aguardando_implantacao`, `sem_dado`, "escala não cadastrada", "renegociado"; coluna `estado_margem` (prevista, provisória, fechada).
- **Prefixos de alerta:** `A-P01-*` a `A-P08-*` (o grupo `Gx` de cada código é o que o catálogo da F4 gerar a partir da ficha).

## Nomes novos que esta parte introduz

- **Chaves em `config.chave`:** `linha_do_dia_individual`, `comparacao_entre_pessoas`, `sentinela_por_pessoa`.
- **Funções:** `acesso.pode_ver_dado_sensivel(tipo text)`, `acesso.ve_pessoa(pessoa uuid)`, `cruzamento.montar_trecho_dia(dia date)`, `cruzamento.montar_linha_pedido()`, `cruzamento.avaliar_indicios()`.
- **Rotinas `pg_cron`:** `cruzamento-trechos` (5 min), `cruzamento-pedidos` (5 min), `cruzamento-indicios` (diária).
- **Tabela:** `ingestao.chamada_edge` (contagem diária de chamadas por edge function, para o teto do plano gratuito). Colunas novas em `cruzamento.indicio`: `destino`, `explicacao`, `marcado_por`, `marcado_em`.
- **Views e RPCs em `api`:** `api.setores_cobertura()`, `api.filas_integracao()`, `api.uso_plano()`, `api.indicios(recorte)`, `api.marcar_destino_indicio(id, destino, explicacao)`, `api.comparacao_lado_a_lado(pessoas, periodo)`, `api.canal_anonimo()`.
- **Parâmetros em `config.parametro`:** `comparacao_grupo_minimo`, `comparacao_amostra_minima`, `comparacao_dias_de_casa`.
- **Hooks:** `useUsoPlano()`, `useFilasIntegracao()`, `useIndicios()`, `useCanalAnonimo()`.
- **Componentes:** `CoberturaXdeY` (em `src/design/`), `ListaAguardando`, `ListaPresenca`, `ObrigacoesVencendo`, `ProdutividadePorFuncao`, `TempoFora`, `ComponentesRisco`, `JanelaDeSaida`, `PlantaSetores`, `PostosCriticos`, `ApuracaoFurto`, `RiscoPorZonaETurno`, `AusenciaIndividual`, `AguardandoAprovacao`, `AvisosEntregues`, `MedidorPlano`, `FilaIntegracoes`, `FichaColaborador`, `BlocoFicha`, `AvisoPortaoJuridico`, `TelaDoDia`, `LinhaDoSetor`, `TelaDoPedido`, `ListaIndicios`, `ListaDoGrupo`, `CartaoComparacao`, `FaixaGrupo`, `EvolucaoMiniaturas`, `TelaComparacao`, `CanalAnonimo`.
- **Rotas:** `/pessoas/:id`, `/pessoas/:id/dia/:data`, `/pessoas/comparar`, `/pedido/:id/linha`.
- **Convenção de código de alerta:** grupo único `G0` para as fichas 09, 10 e 13, que não têm `grupos_de_alerta` (`A-P09-G0-01`).
- **Pastas de documentos e testes:** `docs/aceite/pNN-<painel>.md`, `supabase/tests/<assunto>.sql`.

## Nomes novos que esta parte introduz

| Nome | O que é | Etapa |
|---|---|---|
| `PRV-01` a `PRV-20` | Códigos das previsões (P1 a P20 do complemento 36; o prefixo evita confusão com o `Pnn` de painel) | 215 |
| `docs/contratos/livro-de-previsoes.md` | Contrato da porta `livro-previsoes` do Fator X | 215 |
| `previsao.catalogo` | Catálogo das 20 previsões: painel, dono, degrau, dado mínimo, dia de compromisso | 216, 218 |
| `previsao.ler_livro()`, rotina `coleta-livro-previsoes` | Leitura do livro por `pg_net` | 216 |
| `previsao.atualizar_acerto()`, `api.previsao_confianca`, `api.previsao_degraus` | Acerto e degraus para a página "posso confiar?" | 218, 223 |
| `CartaoPrevisao`, `SeloMaturidade`, `BarraDoMes`, `OrcamentosGrandes`, `CoberturaMeta`, `Caixa13Semanas`, `CenariosCaixa`, `ImpostosTresEstados`, `FichaTributaria`, `PossoConfiar`, `src/previsoes/mapa.ts` | Componentes de `src/previsoes/` | 217 a 223 |
| `alerta.regra.atualizacoes_para_entrar`, `alerta.regra.folga_para_sair`, `alerta.avaliar_previsao()` | Entrada dupla e saída com folga | 224 |
| `medida.resumo_ia`, `medida.conferir_numeros_resumo()`, `api.pedir_resumo()`, `api.resumos`, `useResumos`, porta `resumos-360` | Resumos por IA | 225 |
| Parâmetros `caixa_minimo`, `orcamento_ia_mensal`, `guarda_dias_*` em `config.parametro` | Ajustes da administração | 220, 226, 238 |
| RPCs `api.admin_parametros`, `api.admin_gravar_parametro`, `api.admin_metas`, `api.admin_gravar_meta`, `api.admin_alertas`, `api.admin_gravar_limite`, `api.admin_promover_alerta`, `api.admin_destinatarios`, `api.admin_gravar_destinatario`, `api.admin_regras_posto`, `api.admin_gravar_regra_posto`, `api.admin_gravar_excecao`, `api.admin_usuarios`, `api.admin_liberar_painel`, `api.admin_liberar_dado_sensivel`, `api.admin_chaves`, `api.admin_ligar_chave`, `api.admin_desligar_chave`, `api.admin_historico`, `api.admin_registro_acesso` | Família `api.admin_*` da espinha, detalhada | 227 a 234 |
| `src/administracao/{Parametros,Metas,Alertas,Destinatarios,RegrasPosto,Usuarios,ChavesJuridicas,Historico}.tsx`, `src/dados/useAdmin.ts` | Telas da administração | 227 a 234 |
| `config.parecer_item` | Itens da pauta do advogado e respostas, ligados às chaves | 235 |
| `nucleo.termo_ciencia_ref`, `acesso.termo_assinado(pessoa)` | Termo de ciência lido do DP | 237 |
| `docs/juridico/`, `docs/seguranca/`, `docs/validacao/`, `docs/operacao/`, `docs/GUIA-DO-DONO.md`, `docs/RELATORIO-FINAL-V1.md` | Documentos de F10 e F11 | 235 a 250 |
| `scripts/auditoria-seguranca.sql`, `scripts/auditoria-pacote.mjs`, `src/seguranca/nada-sai.test.ts` | Auditorias | 239, 240 |
| Rotas `/previsoes/confianca`, `/guia` | Página "posso confiar?" e guia do dono | 223, 249 |
