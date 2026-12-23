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

