# Fase 0 — O que importa neste sistema

Parte da auditoria de design do Promo 360 (briefing em `docs/auditoria-design/BRIEFING.md`). Tudo aqui foi lido no código e nos documentos do repositório, sem tela renderizada: o que depende de ver a tela está marcado **NÃO VERIFICADO VISUALMENTE**. Caminhos relativos à raiz do repositório.

Convenção de tamanho: as classes do Tailwind sem token próprio valem o padrão da biblioteca (`text-sm` 14 px, `text-base` 16, `text-xl` 20, `text-2xl` 24, `text-3xl` 30, `text-4xl` 36); o projeto só **acrescenta** tamanhos, não troca os padrões (`tailwind.config.ts:64`).

---

## 1. Para que serve e quem usa

**Para que serve.** Painel de gestão da diretoria: "bater o olho e agir: a primeira tela mostra o que está fora do normal e os poucos números do mês" (Q1, `docs/MELHORIAS-E-DECISOES.md:19`). Só mostra, não grava em outro sistema (Q4, `docs/MELHORIAS-E-DECISOES.md:22`). São 13 painéis (`src/paineis/fichas.ts:48-62`) em cinco grupos de navegação (`src/casca/gruposDeNavegacao.ts:11-17`), todos desenhados por **um único molde** (`src/paineis/registro.ts:9-11`, `src/paineis/MoldeDePainel.tsx:176`).

**Estado de hoje.** Nenhum número de negócio existe na tela: cada lugar mostra a silhueta do gráfico que vai ter (`src/paineis/MoldeDePainel.tsx:5`); 11 das 13 fichas estão em "aguardando implantação" e 2 em "liga em parte" (campo `estado` de `docs/paineis/fichas/01.json` a `docs/paineis/fichas/13.json`). Os valores só aparecem no modo de exemplo (`src/paineis/MoldeDePainel.tsx:6`).

### Perfis reais do código

O código tem **três perfis** (`src/auth/permissoes.ts:7`; mesma lista no banco, `supabase/migrations/20261223191000_acesso_usuario.sql:8`). "Coordenador" **não é perfil**: é um leitor com a marca `eh_coordenador_comercial` (`supabase/migrations/20261223191000_acesso_usuario.sql:24`) e o dado sensível `margem` (`supabase/tests/_apoio/personagens.sql:7`).

| Perfil | Quem é | O que a tela libera | Evidência |
|---|---|---|---|
| `master` | O dono (Q8, `docs/MELHORIAS-E-DECISOES.md:26`) | Todos os painéis que estiverem na sua lista, Administração, chave do modo de exemplo | `src/auth/permissoes.ts:49-52`, `src/casca/TrilhoLateral.tsx:145`, `src/casca/Casca.tsx:90`, `src/exemplo/ChaveDeExemplo.tsx:8` |
| `dev` | O desenvolvedor (Q50, `docs/MELHORIAS-E-DECISOES.md:50`) | O que o master tem em administração **mais** o catálogo de componentes, só em desenvolvimento | `src/auth/permissoes.ts:60-63`, `src/App.tsx:23-26`, `src/casca/Casca.tsx:95` |
| `leitor` | Colaborador que o dono liberou (Q14, `docs/MELHORIAS-E-DECISOES.md:32`); nasce no Departamento Pessoal (Q52, `docs/MELHORIAS-E-DECISOES.md:49`) | Só os painéis da sua lista; grupo sem painel liberado some do menu | `src/auth/permissoes.ts:43-47`, `src/casca/gruposDeNavegacao.ts:25-30` |
| leitor com marca de Coordenador Comercial | Variante do leitor | Painéis 2 e 3 e o dado `margem` (cenário dos testes) | `supabase/tests/_apoio/personagens.sql:7`, `src/auth/permissoes.ts:54-57` |

Regras que valem para todos os perfis e pesam no desenho:

- Entrada sempre em duas etapas; sem autenticador cadastrado, a pessoa é levada ao cadastro (`src/auth/acesso.ts:27-33`).
- A tela sai sozinha após 30 minutos sem uso, valor padrão (`src/auth/inatividade.ts:3`, `src/auth/ProvedorDeAcesso.tsx:126-133`). Consequência: a tela de entrada é vista várias vezes ao dia por quem deixa a aba aberta.
- A tela só esconde; quem decide é o banco (`src/auth/RotaProtegida.tsx:15-20`).
- A chave do modo de exemplo aparece para quem **pode administrar** (`src/auth/permissoes.ts:66-68`, `src/casca/Casca.tsx:90`), não para o perfil `master` literalmente; o comentário do componente diz "só o perfil master" (`src/exemplo/ChaveDeExemplo.tsx:5`).

---

## 2. Tarefas mais frequentes de cada perfil

**Como a frequência foi estimada.** O repositório não tem telemetria de uso e o sistema ainda não está em produção com dados: a ordem abaixo é **inferida** das decisões do dono (Q1, Q2, Q3, Q15) e do que o código abre por padrão. Frequência medida: **NÃO VERIFICADO** (não existe registro de uso por tela para consultar; `registrarAcesso` grava só "painel aberto / negado / administração aberta", `src/auth/RotaProtegida.tsx:35-43`, e não foi consultado porque produção é só leitura para diagnóstico e não há dado).

### 2.1 Master (o dono)

| # | Tarefa | Passo a passo (tela → ação → tela) | Rota de cada passo |
|---|---|---|---|
| M1 | Entrar | Entrada → digita e-mail e senha, "Entrar" → mesma tela pede o código de 6 dígitos, "Confirmar" → página inicial → é levado ao primeiro painel liberado | `/entrar` → `/entrar` → `/` → `/painel/visao-geral` (`src/auth/Entrar.tsx:34-72`, `src/auth/Entrar.tsx:100-112`, `src/auth/PaginaInicial.tsx:28-32`) |
| M2 | Ver o que precisa de atenção agora | Visão geral → lê "Precisa da sua atenção", a barra do mês e o semáforo das áreas → clica no cartão da área com problema → painel da área | `/painel/visao-geral` → `/painel/<slug>` (`src/paineis/MoldeDePainel.tsx:311-322`, `src/paineis/CapaDaVisaoGeral.tsx:84-108`) |
| M3 | Abrir o painel de uma área pelo menu | Qualquer tela → clica no item da barra lateral (o ponto de semáforo ao lado do nome diz o estado) → painel da área, lê os 2 números da primeira linha e os 3 da segunda | `/painel/<slug>` (`src/casca/TrilhoLateral.tsx:126-136`, `src/paineis/MoldeDePainel.tsx:289-296`) |
| M4 | Abrir o detalhe de um número | Painel → clica no cartão do número (o cartão inteiro é o alvo) → gaveta pela direita com definição, meta, recorte e fontes → Esc ou "Fechar" → volta ao painel no mesmo ponto | `/painel/<slug>` → `/painel/<slug>?detalhe=P07.E.01` → `/painel/<slug>` (`src/design/CartaoNumero.tsx:118-127`, `src/design/useGaveta.ts:15-35`, `src/design/Gaveta.tsx:48`) |
| M5 | Responder a uma pergunta do painel | Painel → rola até "perguntas" → clica na pergunta (abre a tabela e o cartão passa a ocupar as duas colunas) → ordena por coluna → clica no nome do indicador → gaveta | `/painel/<slug>` → `/painel/<slug>?detalhe=P07.F1.I01` (`src/paineis/MoldeDePainel.tsx:149-171`, `src/design/TabelaIndicadores.tsx:59-61`, `src/design/TabelaIndicadores.tsx:130-132`) |
| M6 | Trocar empresa ou período | Qualquer painel → muda o seletor de empresa ou de período no topo → o endereço guarda o recorte e a tela inteira passa a valer nele | `/painel/<slug>?empresa=…&periodo=…` (`src/casca/Topo.tsx:106-107`, `src/dados/useRecorte.ts:66-71`) |
| M7 | Ir direto a um painel pela busca | Qualquer tela → digita no campo "Ir para o painel…" → ao bater o nome exato (ou Enter com parte do nome) abre o painel | `/painel/<slug>` (`src/casca/Topo.tsx:128-149`, `src/casca/Topo.tsx:78-90`) |
| M8 | Conferir os alertas | Painel → no bloco de alertas clica "ver as regras" → a tela desce até "Alertas previstos"; ou clica no sino do topo → caixa de alertas | `/painel/<slug>#alertas-N` (`src/paineis/BlocosDoPainel.tsx:81-87`, `src/casca/Topo.tsx:165-185`) |

Eventuais do master (não contam entre as frequentes): ligar o modo de exemplo no topo (`src/exemplo/ChaveDeExemplo.tsx:10-31`); trocar tema e modo desempenho (`src/casca/Topo.tsx:152-164`); recolher a barra lateral (`src/casca/Topo.tsx:97-102`); abrir a Administração (`/administracao`, `src/casca/TrilhoLateral.tsx:145`).

### 2.2 Leitor (colaborador liberado, inclusive o Coordenador Comercial)

| # | Tarefa | Passo a passo | Rota de cada passo |
|---|---|---|---|
| L1 | Entrar | Igual a M1; cai no primeiro painel da sua lista | `/entrar` → `/` → `/painel/<primeiro liberado>` (`src/auth/PaginaInicial.tsx:28-32`) |
| L2 | Abrir o seu painel | Barra lateral mostra só os painéis liberados → clica → painel | `/painel/<slug>` (`src/casca/gruposDeNavegacao.ts:25-30`) |
| L3 | Ler os números de entrada e abrir um detalhe | Igual a M4 | `/painel/<slug>?detalhe=…` |
| L4 | Abrir uma pergunta e a tabela de indicadores | Igual a M5 | `/painel/<slug>` |
| L5 | Trocar o período | Igual a M6 | `/painel/<slug>?periodo=…` |
| L6 | Primeiro acesso | E-mail de convite → "Definir a senha de acesso" (duas vezes a senha, mínimo 12 caracteres), "Salvar a senha" → Entrada → "Gerar código de cadastro" → lê o código com o celular, digita os 6 dígitos, "Ativar e entrar" → painel | `/entrar/definir-senha` → `/entrar` → `/` (`src/auth/DefinirSenha.tsx:141-178`, `src/auth/DefinirSenha.tsx:235`, `src/auth/Entrar.tsx:160-194`) |
| L7 | Senha esquecida | Entrada → "Esqueci a senha / primeiro acesso" → informa o e-mail, "Enviar o link" → e-mail → definir senha | `/entrar` → `/entrar/definir-senha` (`src/auth/Entrar.tsx:65-67`, `src/auth/PedidoDeLink.tsx:66-88`) |
| L8 | Perdi o autenticador | Entrada (etapa do código) → "Perdi o autenticador" → "Registrar o pedido de troca" → procura o dono fora do sistema | `/entrar` → `/entrar/perdi-o-autenticador` (`src/auth/Entrar.tsx:108-110`, `src/auth/PerdiAutenticador.tsx:53-55`) |

Telas de recusa que o leitor encontra: "Nenhum painel foi liberado para você ainda" (`src/auth/PaginaInicial.tsx:29-31`); "Sem permissão para esta área" (`src/auth/RotaProtegida.tsx:67-69`); estado "sem permissão" dentro do cartão (`src/paineis/PaginaPainel.tsx:96-102`).

### 2.3 Dev (o desenvolvedor)

| # | Tarefa | Passo a passo | Rota de cada passo |
|---|---|---|---|
| D1 | Entrar | Igual a M1 | `/entrar` → `/` |
| D2 | Conferir a casca e um painel sem login | Abre a prévia → navega pelos 13 painéis | `/dev/casca` → `/dev/casca/painel/<slug>` (`src/App.tsx:33-39`, `src/casca/previa/PreviaDaCasca.tsx:50-51`) |
| D3 | Conferir um componente em cada estado | Barra lateral → "Componentes" → catálogo | `/dev/componentes` ou `/dev/casca/dev/componentes` (`src/casca/TrilhoLateral.tsx:146`, `src/design/catalogo/Catalogo.tsx:136`) |
| D4 | Conferir tema claro, escuro e modo desempenho | Topo → botão de tema → botão de desempenho | qualquer rota (`src/casca/Topo.tsx:153-163`) |
| D5 | Ver os painéis como o master os vê, com exemplo | Prévia com `?como-master` → liga a chave do modo de exemplo | `/dev/casca/painel/<slug>?como-master` (`src/casca/previa/PreviaDaCasca.tsx:18-22`) |
| D6 | Abrir a Administração | Barra lateral → "Administração" | `/administracao` (`src/App.tsx:70-72`) |
| D7 | Percorrer o menu por teclado | Foco no menu → setas, Home e End | qualquer rota (`src/casca/TrilhoLateral.tsx:61-78`) |

---

## 3. Em cada tela dessas tarefas: o que a pessoa procura primeiro e a ação principal

A coluna "maior texto hoje" é medida no código e serve de ponto de partida para a Fase 1: ela diz se o maior elemento da tela é o que a tarefa pede.

| Tela | Informação procurada primeiro | Ação principal | Maior texto hoje (medido) |
|---|---|---|---|
| Entrada — e-mail e senha (`/entrar`) | Os dois campos; se a sessão caiu, o aviso do motivo (`src/auth/Entrar.tsx:36-37`) | Botão "Entrar" (`src/auth/Entrar.tsx:62-64`) | Frase do painel de marca, 36 px (`src/casca/MolduraDaEntrada.tsx:28`), só em tela ≥ `lg` (`src/casca/MolduraDaEntrada.tsx:23`). O cartão não tem título `h1`: nome da marca e um parágrafo de 14 px (`src/auth/Entrar.tsx:244-247`) |
| Entrada — código (`/entrar`) | O campo de 6 dígitos (`src/auth/PecasDaEntrada.tsx:12-28`) | "Confirmar", desligado até haver 6 dígitos (`src/auth/Entrar.tsx:105-107`) | Igual à linha acima |
| Entrada — cadastro do autenticador (`/entrar`) | O código para ler com o celular, 176 × 176 px (`src/auth/Entrar.tsx:180-184`), e a chave para digitar (`src/auth/Entrar.tsx:185-187`) | "Ativar e entrar" (`src/auth/Entrar.tsx:190-192`) | Igual à linha acima |
| Definir senha (`/entrar/definir-senha`) | A regra da senha (`src/auth/DefinirSenha.tsx:143-146`) e os dois campos | "Salvar a senha" (`src/auth/DefinirSenha.tsx:175-177`) | O `h1` tem 14 px em cinza (`src/auth/DefinirSenha.tsx:245`): é o menor título de página do sistema |
| Pedir link (dentro de `/entrar` e de `/entrar/definir-senha`) | O campo de e-mail | "Enviar o link" (`src/auth/PedidoDeLink.tsx:84-86`) | 14 px (`src/auth/PedidoDeLink.tsx:68`) |
| Perdi o autenticador (`/entrar/perdi-o-autenticador`) | O que fazer e com quem falar (`src/auth/PerdiAutenticador.tsx:45-49`) | "Registrar o pedido de troca" (`src/auth/PerdiAutenticador.tsx:53-55`) | `h1` de 16 px (`src/auth/PerdiAutenticador.tsx:32`) |
| Casca — barra lateral | Onde estou (item ativo) e a cor do semáforo de cada área (`src/casca/TrilhoLateral.tsx:52-56`) | Clicar no painel | Nome da marca, 17 px (`src/casca/Marca.tsx:15`); item de 14 px (`src/casca/TrilhoLateral.tsx:36`); título de grupo de 11 px (`src/casca/TrilhoLateral.tsx:122`) |
| Casca — topo | Empresa e período em vigor; há quanto tempo o dado foi atualizado (`src/casca/Topo.tsx:115-127`) | Trocar o recorte (`src/casca/Topo.tsx:106-107`) | Seletor de 14 px em pílula de 36 px (`src/design/Seletor.tsx:29`); ícones de ação de 24 px em botão de 40 px (`src/casca/Topo.tsx:57`, `src/index.css:49-51`) |
| Painel Visão geral (`/painel/visao-geral`) | "O que precisa de mim agora" (pergunta da ficha, `docs/paineis/fichas/01.json:4`): a lista de atenção, a barra do mês e o semáforo das áreas | Clicar na área para abrir o painel dela (`src/paineis/CapaDaVisaoGeral.tsx:87-91`) | Título do painel, 34 px (`src/paineis/MoldeDePainel.tsx:244`, `src/design/tokens.css:31`), **maior que o número de destaque**, 28 px (`src/design/CartaoNumero.tsx:51`, `src/design/tokens.css:32`) |
| Painel de área (os outros 12) | Os números de entrada: 2 em cartão de gráfico e 3 em cartão padrão; no máximo 5 antes do "ver todos" (`src/paineis/textos.ts:2`, `src/paineis/MoldeDePainel.tsx:184`) | Clicar no cartão para abrir o detalhe (`src/paineis/MoldeDePainel.tsx:220`) | Igual à Visão geral: título 34 px, número 28 px, título de cartão 18 px (`src/design/tokens.css:34`). O cabeçalho ocupa a célula mais larga da primeira linha, 1,586 de 3,5 partes (`src/design/tokens.css:626`), com altura mínima de 320 px (`src/paineis/MoldeDePainel.tsx:232`) |
| Painel sem ficha publicada | O nome do painel e o motivo de estar vazio | Nenhuma | `h1` de 30 px (`src/paineis/PaginaPainel.tsx:21`): um terceiro tamanho de título de painel |
| Pergunta aberta — tabela de indicadores | O valor de cada indicador e a comparação | Ordenar por coluna; clicar no nome para abrir a gaveta (`src/design/TabelaIndicadores.tsx:59-61`, `src/design/TabelaIndicadores.tsx:130-132`) | Pergunta de 15 px (`src/paineis/MoldeDePainel.tsx:159`); cabeçalho da tabela de 12 px, fixo ao rolar (`src/design/TabelaIndicadores.tsx:101`); a tabela rola dentro de 512 px (`src/design/TabelaIndicadores.tsx:98`) |
| Gaveta de detalhe (`?detalhe=`) | A definição do indicador e a meta (`src/paineis/MoldeDePainel.tsx:384-394`) | Fechar: Esc, botão ou "voltar" do navegador (`src/design/Gaveta.tsx:48`, `src/design/Gaveta.tsx:99`, `src/design/useGaveta.ts:8-9`) | Título de 20 px (`src/design/Gaveta.tsx:89`); largura máxima de 576 px (`src/design/Gaveta.tsx:20`) |
| Caixa de alertas do topo | Se há alerta ativo | Nenhuma hoje: mostra sempre o estado "aguardando implantação" (`src/casca/Topo.tsx:178-182`) | Caixa de 320 px de largura (`src/casca/Topo.tsx:176`) |
| Administração (`/administracao`) | O que será configurado | Nenhuma: não há campo (`src/administracao/Administracao.tsx:1`) | `h1` de 24 px (`src/administracao/Administracao.tsx:35`); conteúdo limitado a 768 px (`src/administracao/Administracao.tsx:33`) dentro de uma área de até 1600 px (`src/design/tokens.css:46`) |
| Catálogo (`/dev/componentes`) | O componente e o estado que quer conferir | Rolar até a seção | `h1` de 30 px (`src/design/catalogo/Catalogo.tsx:167`) |
| Não encontrada | Que o endereço não existe | Nenhuma: só o parágrafo, sem link de volta (`src/App.tsx:28`) | 14 px (`src/App.tsx:28`) |

Três fatos lidos no código que mudam o peso das tarefas (a confirmar na Fase 2):

1. A lista "Precisa da sua atenção" não leva a lugar nenhum: o único botão dela depende de `aoVerAlertas` (`src/design/ListaAtencao.tsx:161-168`), que o molde não passa (`src/paineis/MoldeDePainel.tsx:317-322`).
2. O topo nunca recebe a lista de empresas nem a hora da última coleta (`src/casca/Casca.tsx:67`): o seletor mostra só o consolidado e a pílula diz sempre "dados: aguardando implantação" (`src/casca/Topo.tsx:122-125`).
3. Há quatro tamanhos de título de página em uso: 34 px (`src/paineis/MoldeDePainel.tsx:244`), 30 px (`src/paineis/PaginaPainel.tsx:21`, `src/design/catalogo/Catalogo.tsx:167`), 24 px (`src/administracao/Administracao.tsx:35`) e 16 ou 14 px nas telas de entrada (`src/auth/PerdiAutenticador.tsx:32`, `src/auth/DefinirSenha.tsx:245`).

---

## 4. Onde é usado

| Pergunta | Resposta | O que sustenta |
|---|---|---|
| Dispositivo | **Computador.** Celular não é prioridade | Q2, `docs/MELHORIAS-E-DECISOES.md:20`; reafirmado no briefing (`docs/auditoria-design/BRIEFING.md:9`) |
| Largura para a qual o código foi desenhado | Entre 1366 e 1920 px. A conferência visual do próprio repositório captura em 1440 × 900 | `scripts/capturar-telas.ts:94`, `scripts/capturar-telas.ts:146`; conteúdo limitado a 1600 px (`src/design/tokens.css:46`); barra lateral de 248 px, 216 px até 1440 px de janela (`src/design/tokens.css:43`, `src/design/tokens.css:53-55`); a grade de três colunas liga quando o conteúdo tem 1080 px (`src/design/tokens.css:623`) |
| Celular | Entra só como verificação de quebra. O código tem comportamento previsto: grade em uma coluna abaixo de 680 px de conteúdo (`src/design/tokens.css:605`, `src/design/tokens.css:614`); busca do topo escondida abaixo de `md` (`src/casca/Topo.tsx:128`); o emblema do cabeçalho some abaixo de `md` (`src/paineis/MoldeDePainel.tsx:234`) | Barra lateral no celular: não há regra que a esconda ou vire menu (`src/casca/TrilhoLateral.tsx:97-99` só alterna entre 248 e 76 px). **NÃO VERIFICADO VISUALMENTE** |
| Uso contínuo ou eventual | **Consultas curtas e repetidas ao longo do dia**, não tela de trabalho de 8 horas: "bater o olho e agir" (Q1, `docs/MELHORIAS-E-DECISOES.md:19`), dado atualizado em até 1 minuto (Q3, `docs/MELHORIAS-E-DECISOES.md:21`), o crítico chega na hora por WhatsApp e o resto no resumo das 8h (Q15, `docs/MELHORIAS-E-DECISOES.md:33`), sessão encerrada após 30 minutos parada (`src/auth/inatividade.ts:3`) | Frequência real por perfil: **NÃO VERIFICADO** (sem telemetria; ver seção 2) |
| Monitor grande ou televisão na parede | Nenhuma decisão encontrada | **NÃO VERIFICADO**: a busca por "telão", "televisão" e "TV" em `docs/MELHORIAS-E-DECISOES.md`, `docs/plano/ESPINHA.md` e `docs/design/*.md` não devolveu nada |
| Tema | Claro e escuro, com troca por botão | Q10, `docs/MELHORIAS-E-DECISOES.md:28`; `src/casca/Topo.tsx:153-158` |

---

## 5. Todas as rotas

Critério do peso (inferido, sem telemetria): **A** = toda sessão passa por ela, ou é painel das ondas C e D do plano, as que ligam primeiro (`docs/plano/ESPINHA.md:102`); **M** = painel da onda E (depende de portão jurídico) ou tela vista uma vez por pessoa; **B** = recuperação rara, configuração sem campo, ferramenta de desenvolvimento, erro.

Os 13 painéis usam o mesmo componente: defeito no molde aparece 13 vezes. Painel **operacional** = a pergunta da ficha é sobre o agora e pede ação; **analítico** = a pergunta é de comparação e resultado (a pergunta de cada ficha está na linha 4 do seu arquivo, de `docs/paineis/fichas/01.json:4` a `docs/paineis/fichas/13.json:4`).

| # | Rota | Componente | Arquivo:linha | Tipo de tela | Classe | Peso |
|---|---|---|---|---|---|---|
| 1 | `/entrar` | `MolduraDaEntrada` + `Entrar` (4 estados: senha, pedido de link, código, cadastro do autenticador) | `src/App.tsx:45`, `src/auth/Entrar.tsx:197` | formulário | vitrine | A |
| 2 | `/entrar/perdi-o-autenticador` | `MolduraDaEntrada` + `PerdiAutenticador` | `src/App.tsx:62`, `src/auth/PerdiAutenticador.tsx:13` | formulário (um botão) | vitrine | B |
| 3 | `/entrar/definir-senha` | `MolduraDaEntrada` + `DefinirSenha` | `src/App.tsx:63`, `src/auth/DefinirSenha.tsx:187` | formulário | vitrine | M |
| 4 | `/` | `PaginaInicial` (leva ao primeiro painel liberado; sem nenhum, explica) | `src/App.tsx:66`, `src/auth/PaginaInicial.tsx:7` | passagem / estado | trabalho | A |
| 5 | `/painel/visao-geral` | `RotaDoPainel` → `PaginaPainel` → `MoldeDePainel` + `CapaDaVisaoGeral` | `src/App.tsx:67-69`, `src/paineis/fichas.ts:49`, `src/paineis/MoldeDePainel.tsx:311` | painel operacional | trabalho | A |
| 6 | `/painel/comercial` | `RotaDoPainel` → `PaginaPainel` → `MoldeDePainel` | `src/paineis/fichas.ts:50`, `src/paineis/registro.ts:19` | painel analítico | trabalho | A |
| 7 | `/painel/rentabilidade` | idem | `src/paineis/fichas.ts:51` | painel analítico | trabalho | A |
| 8 | `/painel/financeiro` | idem | `src/paineis/fichas.ts:52` | painel analítico | trabalho | A |
| 9 | `/painel/compras` | idem | `src/paineis/fichas.ts:53` | painel operacional | trabalho | A |
| 10 | `/painel/estoque` | idem | `src/paineis/fichas.ts:54` | painel operacional | trabalho | A |
| 11 | `/painel/gravacao` | idem | `src/paineis/fichas.ts:55` | painel operacional | trabalho | A |
| 12 | `/painel/logistica` | idem | `src/paineis/fichas.ts:56` | painel operacional | trabalho | A |
| 13 | `/painel/comunicacao` | idem | `src/paineis/fichas.ts:57` | painel operacional | trabalho | M |
| 14 | `/painel/pessoas` | idem | `src/paineis/fichas.ts:58` | painel analítico | trabalho | M |
| 15 | `/painel/sentinela` | idem | `src/paineis/fichas.ts:59` | painel operacional | trabalho | M |
| 16 | `/painel/visao` | idem | `src/paineis/fichas.ts:60` | painel operacional | trabalho | M |
| 17 | `/painel/sistemas` | idem | `src/paineis/fichas.ts:61` | painel operacional | trabalho | A |
| 18 | `/painel/<endereço que não existe>` | `PaginaPainel`, estado "Painel não encontrado" | `src/paineis/PaginaPainel.tsx:87-93`, `src/auth/RotaProtegida.tsx:66` | estado de erro | trabalho | B |
| 19 | `/administracao` | `Administracao` (texto, sem campo) | `src/App.tsx:70-72`, `src/administracao/Administracao.tsx:31` | configuração | trabalho | B |
| 20 | `/dev/componentes` | `Catalogo` (só em desenvolvimento, perfil dev; fora da casca) | `src/App.tsx:53`, `src/design/catalogo/Catalogo.tsx:136` | referência de componentes | trabalho | B |
| 21 | `/dev/*` (qualquer outro) | `NaoEncontrada`; em produção, todo `/dev/*` cai aqui | `src/App.tsx:54`, `src/App.tsx:58` | estado de erro | trabalho | B |
| 22 | `*` dentro da casca | `NaoEncontrada` | `src/App.tsx:73`, `src/App.tsx:28` | estado de erro | trabalho | B |
| 23 | `/dev/casca` (prévia sem login, só desenvolvimento) | `PreviaDaCasca`, leva à Visão geral | `src/App.tsx:33`, `src/casca/previa/PreviaDaCasca.tsx:50` | passagem | trabalho | B |
| 24 | `/dev/casca/painel/:slug` (os mesmos 13) | `Casca` + `RotaDoPainel` | `src/casca/previa/PreviaDaCasca.tsx:51` | painel | trabalho | B |
| 25 | `/dev/casca/dev/componentes` | `Catalogo` dentro da casca | `src/casca/previa/PreviaDaCasca.tsx:52-59` | referência de componentes | trabalho | B |
| 26 | `/dev/casca/administracao` | parágrafo fixo | `src/casca/previa/PreviaDaCasca.tsx:60` | estado | trabalho | B |
| 27 | `/dev/casca/*` | parágrafo "Página não encontrada." | `src/casca/previa/PreviaDaCasca.tsx:61` | estado de erro | trabalho | B |

**Total: 27 linhas** = 22 do aplicativo (3 de entrada, 1 inicial, 13 painéis, 1 painel inexistente, 1 administração, 1 catálogo, 2 de "não encontrada") + 5 da prévia de desenvolvimento.

Estados que mudam a tela sem mudar de rota, e que a Fase 2 precisa percorrer:

| Estado | Onde | Evidência |
|---|---|---|
| Gaveta de detalhe aberta | `?detalhe=<código>` em qualquer painel | `src/design/useGaveta.ts:5` |
| Recorte | `?empresa=`, `?periodo=`, `?setor=`, `?pessoa=`, `?nivel=` | `src/dados/useRecorte.ts:47-58` |
| Barra lateral recolhida | guardado no navegador | `src/casca/Casca.tsx:14-22` |
| Tema escuro e modo desempenho | `data-tema` e `data-vidro` no `html` | `src/main.tsx:7-8` |
| Modo de exemplo ligado (faixa fixa no pé) | qualquer rota da casca | `src/exemplo/FaixaDeExemplo.tsx:13-20` |
| Conferindo permissões / erro de permissões / sem permissão | rotas protegidas | `src/auth/RotaProtegida.tsx:48-69` |
| Painel: carregando / erro / sem permissão / aguardando ficha | `/painel/:slug` | `src/paineis/PaginaPainel.tsx:51-79` |
| Pergunta aberta (tabela) e "ver todos os números" | `/painel/:slug` | `src/paineis/MoldeDePainel.tsx:137`, `src/paineis/MoldeDePainel.tsx:298-308` |

Qual dos dois desenhos o usuário vê hoje em produção (o molde completo ou só "nome do painel + aguardando", `src/paineis/PaginaPainel.tsx:79`): **NÃO VERIFICADO** — depende de a ficha já estar publicada no banco, e o banco não foi consultado.

Tamanho de cada painel (o que o molde tem de acomodar), lido das fichas:

| Painel | Números de entrada | Perguntas | Indicadores | Alertas previstos | Fontes |
|---|---|---|---|---|---|
| Visão geral | 6 | 7 | 58 | 5 | 13 |
| Comercial | 6 | 6 | 41 | 20 | 7 |
| Rentabilidade | 6 | 6 | 40 | 13 | 8 |
| Financeiro | 6 | 8 | 51 | 26 | 8 |
| Compras | 5 | 4 | 16 | 4 | 5 |
| Estoque | 6 | 6 | 38 | 12 | 8 |
| Gravação | 6 | 6 | 41 | 11 | 11 |
| Logística | 6 | 6 | 40 | 14 | 10 |
| Comunicação | 6 | 6 | 38 | 11 | 8 |
| Pessoas | 6 | 14 | 88 | 33 | 7 |
| Sentinela | 6 | 7 | 50 | 29 | 6 |
| Visão | 6 | 16 | 97 | 80 | 10 |
| Sistemas | 6 | 6 | 44 | 16 | 10 |

Fonte: `docs/paineis/fichas/01.json` a `docs/paineis/fichas/13.json` (contagem por script descartável sobre os campos `entrada`, `familias`, `alertas`, `grupos_de_alerta` e `fontes`). Extremos para o teste de conteúdo: Compras (4 perguntas, 4 alertas) e Visão (16 perguntas, 80 alertas). Doze painéis têm 6 números e o molde mostra 5 antes do "ver todos" (`src/paineis/textos.ts:2`): em 12 de 13 painéis o botão esconde **um** número.

---

## 6. Reconhecimento técnico

### 6.1 Stack e biblioteca de UI

| Item | Valor | Evidência |
|---|---|---|
| Empacotador | Vite 8 | `package.json:61` |
| Interface | React 19 + React Router 7 | `package.json:38`, `package.json:40` |
| Linguagem | TypeScript 5.9 | `package.json:59` |
| Estilo | Tailwind 3.4, com tokens em variáveis CSS | `package.json:57`, `tailwind.config.ts:5` |
| Biblioteca de componentes | **Nenhuma.** Não há shadcn, Radix nem Headless UI no `package.json` (dependências em `package.json:34-41`); todos os componentes são próprios, em `src/design/` | — |
| Ícones | Uma biblioteca só, `lucide-react`, importada em um único arquivo; o ESLint barra a importação fora de `src/design/` | `package.json:37`, `src/design/icones.ts:1-2`, `eslint.config.js:13` |
| Gráficos | SVG e CSS próprios; a `recharts` só entra quando houver série real | `docs/decisoes/0009-graficos.md:17-23` |
| Dados | Supabase | `package.json:36` |
| Teste de acessibilidade | `vitest-axe` | `package.json:63` |
| Referência visual | Template "Kinora" (decisão Q91) | `docs/design/REFERENCIA-VISUAL.md:3` |

### 6.2 Onde vivem os tokens

| Camada | Arquivo | O que tem |
|---|---|---|
| Valores que não mudam com o tema | `src/design/tokens.css:10-47` | 6 raios (`:11-16`), 9 espaços de 4 a 48 px (`:18-26`), vão da grade de 14 px (`:28`), 7 tamanhos de texto (`:31-37`), moldura, larguras da barra lateral, altura do topo e largura do conteúdo (`:40-46`) |
| Ajustes por largura de janela | `src/design/tokens.css:48-57` | recuo da moldura menor até 1499 px; barra lateral de 216 px até 1440 px |
| Tema claro | `src/design/tokens.css:60-204` | cores em canais RGB, degradês do cartão, sombras (`:198-200`) |
| Tema escuro | `src/design/tokens.css:207-342` | o mesmo conjunto, com valores próprios (sombras em `:336-338`) |
| Classes de componente em CSS | `src/design/tokens.css:344-895` | `.vidro`, `.painel-vidro`, `.chip-icone`, `.lateral`, `.item-do-trilho`, `.topo`, `.pilula-seletor`, grade do painel (`:595-642`), tabela, gaveta, padrões de desenho |
| Ponte para o Tailwind | `tailwind.config.ts:7-54` (46 cores), `:64-72` (7 tamanhos de texto), `:73-80` (6 raios), `:81-85` (3 sombras), `:86-89` (2 larguras) | cada utilitário aponta para a variável CSS |
| Classes globais | `src/index.css:31-51` | `.cartao`, `.campo`, `.botao`, `.numero`, `.botao-leve`, `.botao-de-icone` |
| Regras de base | `src/index.css:12-27` | corpo, anel de foco de 2 px (`:16-18`), movimento reduzido (`:20-27`) |
| Tema dos gráficos | `src/design/graficos/tema.ts` | lê o tema ativo e devolve as cores para os desenhos |
| Troca de tema | `src/design/tema.ts:40-41` (lê a preferência do sistema), `src/design/tema.ts:50` (grava `data-tema`), `src/main.tsx:7-8` (aplica antes de desenhar) | — |
| Documento | `docs/design/TOKENS.md` | tabela de tokens para leitura humana |

**O documento de tokens está desatualizado em relação ao código** (6 valores conferidos):

| Token | `docs/design/TOKENS.md` | `src/design/tokens.css` |
|---|---|---|
| `--raio-controle` | 10 px (`:58`) | 12 px (`:13`) |
| `--texto-numero-grande` | 2,5 rem = 40 px (`:61`) | 1,75 rem = 28 px (`:32`) |
| `--texto-numero` | 1,75 rem = 28 px (`:62`) | 1,3125 rem = 21 px (`:33`) |
| `--texto-titulo` | 1,0625 rem = 17 px (`:63`) | 1,125 rem = 18 px (`:34`) |
| `--largura-trilho` | 232 px (`:66`) | 248 px (`:43`) |
| `--altura-topo` | 68 px (`:67`) | 70 px (`:45`) |

Além disso, `--texto-pagina` (34 px, `src/design/tokens.css:31`) e `--texto-rotulo` (13 px, `src/design/tokens.css:36`) existem no código e não aparecem na tabela do documento (`docs/design/TOKENS.md:55-67`).

Escala de texto em vigor (`src/design/tokens.css:31-37`, alturas de linha em `tailwind.config.ts:65-71`):

| Papel | Classe | Tamanho | Altura de linha |
|---|---|---|---|
| Título do painel | `text-cabecalho` | 34 px | 1,25 |
| Número do cartão de gráfico | `text-numero-grande` | 28 px | 1 |
| Número ao lado do disco de ícone | `text-numero` | 21 px | 1 |
| Título de cartão | `text-titulo` | 18 px | 1,35 |
| Corpo | `text-corpo` | 14 px | 1,5 |
| Rótulo e unidade | `text-rotulo` | 13 px | 1,3 |
| Legenda | `text-legenda` | 12 px | 1,4 |

### 6.3 Como as fontes são carregadas

| Item | Valor | Evidência |
|---|---|---|
| Família | Inter variável, servida pelo próprio pacote, sem pedido a site de fontes | `package.json:35`, `src/design/fonte.css:1-2` |
| Arquivos | 2 recortes: latino estendido e latino | `src/design/fonte.css:8`, `src/design/fonte.css:18` |
| Pesos carregados | Eixo variável inteiro, 100 a 900, em um arquivo por recorte | `src/design/fonte.css:7`, `src/design/fonte.css:17` |
| `font-display` | `swap` nos dois | `src/design/fonte.css:6`, `src/design/fonte.css:16` |
| Entrada na página | Importada antes dos tokens | `src/index.css:1` |
| Pilha de reserva | `"Inter Variable"`, Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif | `tailwind.config.ts:62` |
| Aplicação | `font-sans` no `body` | `src/index.css:13` |
| Pesos usados | 4: `font-normal` (6 ocorrências), `font-medium` (55), `font-semibold` (81), `font-bold` (2), mais um `font-weight: 500` em CSS (`src/design/tokens.css:782`) | contagem por `grep -roh "font-(normal\|medium\|semibold\|bold)"` em `src/**/*.tsx` e `*.css` |
| Fonte monoespaçada | Usada uma vez, na chave do autenticador, sem família definida no projeto (cai na pilha padrão do Tailwind) | `src/auth/Entrar.tsx:186` |
| Pré-carregamento | Não há `link rel="preload"` no `index.html` | `index.html:3-8` |

### 6.4 Componentes compartilhados

**39 componentes React**: 33 em `src/design/` e 6 em `src/casca/`. Mais 5 classes globais de componente e 11 módulos de apoio.

Design (`src/design/`) — a coluna "em tela" diz onde o componente aparece fora do catálogo:

| # | Componente | Arquivo:linha | O que faz | Em tela |
|---|---|---|---|---|
| 1 | `Anel` | `src/design/Anel.tsx:31` | Anel de atividade ou medidor em meia-lua, em SVG | painel |
| 2 | `BarraDeMeta` | `src/design/BarraDeMeta.tsx:30` | Partes somadas contra a meta, em barra ou rosca | Visão geral |
| 3 | `BarraEtapas` | `src/design/BarraEtapas.tsx:25` | Jornada por etapa, com um gargalo marcado | só no catálogo |
| 4 | `CartaoNumero` | `src/design/CartaoNumero.tsx:75` | Cartão do número de entrada: título, valor, meta, gráfico | painel |
| 5 | `Cascata` | `src/design/Cascata.tsx:75` | Cascata de margem | só no catálogo |
| 6 | `ChipDeIcone` | `src/design/ChipDeIcone.tsx:34` | Disco de ícone decorativo, 4 tamanhos (34, 36, 46 e 132 px, `:7-11`) | casca, entrada, painel |
| 7 | `Comparacao` | `src/design/Comparacao.tsx:24` | Seta, variação e contra o quê | dentro de `CartaoNumero` e `TabelaIndicadores` |
| 8 | `ComparacaoLadoALado` | `src/design/ComparacaoLadoALado.tsx:48` | Duas a quatro pessoas lado a lado | só no catálogo |
| 9 | `Esqueleto` | `src/design/Esqueleto.tsx:17` | Lugar reservado enquanto o dado chega | barra lateral, `EstadoVazio` |
| 10 | `EstadoVazio` | `src/design/EstadoVazio.tsx:35` | Tudo o que não é número (carregando, sem dado, erro, sem permissão, aguardando), em 4 tamanhos (`:15-20`) | 8 telas e 12 componentes |
| 11 | `FaixaPrevisao` | `src/design/FaixaPrevisao.tsx:49` | Cartão de previsão com faixa | só no catálogo |
| 12 | `Fundo` | `src/design/Fundo.tsx:5` | Camada de fundo e moldura da janela | casca, entrada |
| 13 | `Gaveta` | `src/design/Gaveta.tsx:26` | Detalhe que abre pela direita; prende o foco e fecha no Esc | painel |
| 14 | `Icone` | `src/design/Icone.tsx:16` | Ícone por nome, 20 px por padrão, traço 2 | 7 telas e 14 componentes |
| 15 | `LinhaDoDia` | `src/design/LinhaDoDia.tsx:56` | Trilhas da pessoa por horário | só no catálogo |
| 16 | `LinhaDoPedido` | `src/design/LinhaDoPedido.tsx:25` | Tempo trabalhado e espera por etapa | só no catálogo |
| 17 | `ListaAtencao` | `src/design/ListaAtencao.tsx:72` | "Precisa da sua atenção", até 7 itens (`src/design/textosDeEstado.ts:79`) | Visão geral |
| 18 | `MapaCalor` | `src/design/MapaCalor.tsx:25` | Mapa de calor | só no catálogo |
| 19 | `MarcaDeExemplo` | `src/design/MarcaDeExemplo.tsx:4` | Etiqueta "exemplo" | painel |
| 20 | `MigalhasNivel` | `src/design/MigalhasNivel.tsx:16` | Empresa → departamento → pessoa | topo |
| 21 | `Pilula` | `src/design/Pilula.tsx:13` | Etiqueta de estado com ícone | topo, painel |
| 22 | `Rosca` | `src/design/Rosca.tsx:29` | Rosca de fatias, em SVG | dentro de `BarraDeMeta` |
| 23 | `Seletor` | `src/design/Seletor.tsx:16` | `select` nativo em pílula | dentro dos dois seletores abaixo |
| 24 | `SeletorEmPilulas` | `src/design/SeletorEmPilulas.tsx:10` | Escolha entre poucas opções, em botões | painel (janela da tendência) |
| 25 | `SeletorEmpresa` | `src/design/SeletorEmpresa.tsx:14` | Empresa emissora ou consolidado | topo |
| 26 | `SeletorPeriodo` | `src/design/SeletorPeriodo.tsx:10` | Período do recorte | topo |
| 27 | `SeloOrigem` | `src/design/SeloOrigem.tsx:25` | De onde veio o número e quando | gaveta, cartões |
| 28 | `Semaforo` | `src/design/Semaforo.tsx:25` | Ponto de cor com rótulo | barra lateral, painel |
| 29 | `Silhueta` (e `TracoFantasma`) | `src/design/Silhueta.tsx:56` | Forma do gráfico sem valor, em traço fantasma | entrada, painel |
| 30 | `Superficie` | `src/design/Superficie.tsx:23` | O cartão: 3 níveis e 3 respiros (0, 20 e 24 px, `:13`) | painel |
| 31 | `TabelaIndicadores` | `src/design/TabelaIndicadores.tsx:75` | Tabela ordenável dos indicadores de uma pergunta | painel |
| 32 | `Tendencia` | `src/design/Tendencia.tsx:43` | Gráfico de série, linha ou barras, em SVG | painel |
| 33 | `TrilhaDeEtapas` | `src/design/TrilhaDeEtapas.tsx:23` | Jornada como trilha de nós | Visão geral |

Sete dos 33 só aparecem no catálogo (`BarraEtapas`, `Cascata`, `ComparacaoLadoALado`, `FaixaPrevisao`, `LinhaDoDia`, `LinhaDoPedido`, `MapaCalor`): são peças preparadas para as fases que ligam os dados, não código morto. Entram na auditoria pelo catálogo.

Casca (`src/casca/`):

| # | Componente | Arquivo:linha | O que faz |
|---|---|---|---|
| 34 | `Casca` | `src/casca/Casca.tsx:82` | Estrutura de toda tela logada: fundo, barra lateral, topo, área de conteúdo de até 1600 px com 16 px de recuo (`:73`) |
| 35 | `Topo` | `src/casca/Topo.tsx:63` | Barra de 70 px: recolher menu, empresa, período, migalhas, última atualização, chave de exemplo, busca, tema, desempenho, alertas |
| 36 | `TrilhoLateral` | `src/casca/TrilhoLateral.tsx:81` | Barra lateral aberta (248 px) ou recolhida (76 px): marca, 13 painéis em 5 grupos, administração, quem está conectado, sair |
| 37 | `Marca` | `src/casca/Marca.tsx:6` | Marca provisória "360 / Promo 360" |
| 38 | `MolduraDaEntrada` | `src/casca/MolduraDaEntrada.tsx:19` | Duas colunas nas telas de entrada: painel de marca e formulário |
| 39 | `PreviaDaCasca` | `src/casca/previa/PreviaDaCasca.tsx:44` | Casca sem login, só em desenvolvimento |

Classes globais de componente (CSS, sem componente React por trás):

| Classe | Arquivo:linha | O que define |
|---|---|---|
| `.cartao` | `src/index.css:31-33` | O mesmo desenho de `.vidro` |
| `.campo` | `src/index.css:34-36` | Campo de formulário: 44 px de altura mínima, texto de 14 px |
| `.botao` | `src/index.css:37-39` | Botão principal: 44 px, na cor de destaque |
| `.botao-leve` | `src/index.css:45-47` | Botão secundário: 44 px, com borda |
| `.botao-de-icone` | `src/index.css:49-51` | Botão só de ícone: 40 × 40 px |

Módulos de apoio (sem desenho): `src/design/estado.ts`, `src/design/formato.ts`, `src/design/icones.ts`, `src/design/iconesDosPaineis.ts`, `src/design/ordenacao.ts`, `src/design/tema.ts`, `src/design/textosDeEstado.ts`, `src/design/useAparencia.ts`, `src/design/useGaveta.ts`, `src/design/graficos/geometria.ts`, `src/design/graficos/tema.ts`.

### 6.5 Componentes feitos à mão dentro das telas

JSX com estilo próprio fora de `src/design/`. São os candidatos a virar componente compartilhado ou a adotar um que já existe.

| # | O que é | Arquivo:linha | Observação medida |
|---|---|---|---|
| 1 | Título de bloco (disco de ícone + `h2`) — **três versões** | `src/paineis/MoldeDePainel.tsx:72-87` (`Secao`), `src/paineis/BlocosDoPainel.tsx:36-46` (`Titulo`), `src/paineis/CapaDaVisaoGeral.tsx:30-44` (`Cabecalho`) | As três usam `ChipDeIcone` médio e `text-titulo font-semibold` |
| 2 | Cabeçalho do painel (saudação, título, pergunta, três contagens, "sobre o painel") | `src/paineis/MoldeDePainel.tsx:232-285` | Tamanhos soltos: 16 px (`:238`), 15 px (`:247`), 27 px (`:258`) |
| 3 | Botão de acordeão da pergunta | `src/paineis/MoldeDePainel.tsx:151-165` | Altura mínima de 68 px (`:156`) |
| 4 | Botão "ver todos os números" | `src/paineis/MoldeDePainel.tsx:299-307` | Borda tracejada, 48 px |
| 5 | Lista de alertas previstos | `src/paineis/MoldeDePainel.tsx:352-370` | Texto de 14,5 px (`:358`) |
| 6 | Lista de definição da gaveta | `src/paineis/MoldeDePainel.tsx:391-400` | — |
| 7 | Linha de lista de alerta e de fonte — **duas versões** | `src/paineis/BlocosDoPainel.tsx:68-76`, `src/paineis/BlocosDoPainel.tsx:170-184` | Alturas mínimas diferentes: 44 px e 36 px; textos de 14,5, 12,5 e 13,5 px (`:71`, `:74`, `:180`) |
| 8 | Link "ver as regras" | `src/paineis/BlocosDoPainel.tsx:81-87` | Único link de texto na cor de destaque |
| 9 | Cartão de área do semáforo | `src/paineis/CapaDaVisaoGeral.tsx:87-106` | Altura mínima de 84 px |
| 10 | Título e estado do painel sem ficha | `src/paineis/PaginaPainel.tsx:20-25` | `h1` de 30 px e largura máxima de 1400 px, diferentes do molde |
| 11 | Botão de ícone do topo | `src/casca/Topo.tsx:38-61` | Usa a classe `.botao-de-icone` |
| 12 | Campo de busca do topo | `src/casca/Topo.tsx:128-149` | 42 px de altura e 204 ou 228 px de largura, valores soltos (`:128`); não usa `.campo` |
| 13 | Caixa flutuante de alertas | `src/casca/Topo.tsx:173-184` | Única caixa flutuante do sistema, sem componente |
| 14 | Item da barra lateral | `src/casca/TrilhoLateral.tsx:40-59` | 44 px, 40 px em tela baixa (`:36`) |
| 15 | Título de grupo da barra lateral | `src/casca/TrilhoLateral.tsx:122-124` | 11 px, abaixo do menor token (12 px) |
| 16 | Cartão "Conectado como" | `src/casca/TrilhoLateral.tsx:150-161` | — |
| 17 | Botão "Sair" | `src/casca/TrilhoLateral.tsx:167-175` | Repete as classes do item |
| 18 | Marca | `src/casca/Marca.tsx:9-15` | Raio de 9 px e textos de 10 e 17 px, valores soltos |
| 19 | Painel de marca da entrada | `src/casca/MolduraDaEntrada.tsx:23-53` | Frase de 36 px (`:28`) |
| 20 | Cartão de entrada — **três cópias** | `src/auth/Entrar.tsx:242-243`, `src/auth/DefinirSenha.tsx:241-242`, `src/auth/PerdiAutenticador.tsx:30-31` | Mesmo `main` e mesma `section` de 384 px de largura máxima |
| 21 | Campo com rótulo — **cinco cópias** | `src/auth/Entrar.tsx:38-49`, `src/auth/Entrar.tsx:50-60`, `src/auth/DefinirSenha.tsx:147-161`, `src/auth/DefinirSenha.tsx:162-173`, `src/auth/PedidoDeLink.tsx:71-82` | Mesma `label` com `input.campo` |
| 22 | Link em forma de texto sublinhado — **sete ocorrências** | `src/auth/Entrar.tsx:65`, `src/auth/Entrar.tsx:108`, `src/auth/Entrar.tsx:253`, `src/auth/DefinirSenha.tsx:93`, `src/auth/DefinirSenha.tsx:248`, `src/auth/PedidoDeLink.tsx:49`, `src/auth/PerdiAutenticador.tsx:58` | 12 px, sem altura mínima de toque |
| 23 | Aviso de erro ou neutro | `src/auth/PecasDaEntrada.tsx:3-10` | Raio `rounded-xl` (12 px fixo), fora do token; o aviso de erro da casca usa `rounded-controle` (`src/casca/Casca.tsx:69`) |
| 24 | Campo do código de 6 dígitos | `src/auth/PecasDaEntrada.tsx:12-28` | — |
| 25 | Imagem do código do autenticador | `src/auth/Entrar.tsx:180-184` | Fundo `bg-white` e raio `rounded-xl`: cor e raio fora dos tokens |
| 26 | Chave do modo de exemplo | `src/exemplo/ChaveDeExemplo.tsx:10-31` | Único interruptor do sistema, sem componente |
| 27 | Faixa do modo de exemplo | `src/exemplo/FaixaDeExemplo.tsx:13-20` | — |
| 28 | Estado de permissões (carregando, erro, sem permissão) — **duas cópias** | `src/auth/RotaProtegida.tsx:48-69`, `src/auth/PaginaInicial.tsx:11-31` | Parágrafo solto de 14 px; não usa `EstadoVazio`, que tem os tipos "carregando", "erro" e "sem-permissao" (`src/design/EstadoVazio.tsx:35`) |
| 29 | "Página não encontrada" — **duas cópias** | `src/App.tsx:28`, `src/casca/previa/PreviaDaCasca.tsx:61` | Parágrafo solto; não usa `EstadoVazio` |
| 30 | Lista com marcadores da Administração | `src/administracao/Administracao.tsx:21-29` | — |
| 31 | Aviso fixo da prévia | `src/casca/previa/PreviaDaCasca.tsx:64-69` | Só em desenvolvimento |

Onde o cartão é feito de duas maneiras: pelo componente `Superficie` (painéis) e pela classe `.cartao` direto no JSX (`src/administracao/Administracao.tsx:42`, `src/administracao/Administracao.tsx:46`, `src/auth/Entrar.tsx:243`, `src/auth/DefinirSenha.tsx:242`, `src/auth/PerdiAutenticador.tsx:31`). No modo desempenho os dois chegam ao cartão sólido por caminhos diferentes: o componente troca de classe (`src/design/Superficie.tsx:32-33`) e a classe é redesenhada pelo CSS (`src/design/tokens.css:664`).

---

## 7. Referências de proporção

Critério: produtos maduros de painel com **documentação pública** de design. Só entra o que foi lido na página em 23/12/2026. As páginas foram lidas por ferramenta automática de leitura de página, que devolve os trechos pedidos: as frases entre aspas são as que a ferramenta devolveu como literais; antes de citar alguma fora desta auditoria, confira no link. Nenhuma das páginas lidas publica tamanho de fonte de número de destaque em pixels: onde a tabela diz "a página não publica", é isso mesmo. Referência de proporção, não de cópia.

### 7.1 Geckoboard — guia de desenho de painel

Link: <https://www.geckoboard.com/best-practice/dashboard-design/>

| O que a página diz | O que serve de referência aqui |
|---|---|
| "Use size and position to emphasize the most important information" | O maior elemento da tela tem de ser o que a tarefa pede. Hoje o título do painel (34 px) é maior que o número de destaque (28 px) |
| "the top left corner of your dashboard is the best location" | A célula de cima à esquerda da grade é a mais larga (`src/design/tokens.css:626`) e hoje guarda o cabeçalho, não um número |
| "Don't be afraid of empty space." e "It's better to leave a gap than to make something bigger just to fill it." | Respiro entre blocos é desejado; o que não se faz é esticar um elemento só para ocupar a célula. Vale para as alturas mínimas de linha da grade (376, 302 e 245 px, `src/design/tokens.css:627`, `:635`, `:640`) |
| "Grouping related metrics next to each other makes them easy to find" e "Giving groups a title makes them easier to spot." | Blocos com título, como o sistema já faz |
| "Your dashboard will be far easier to read if you use the same visualizations and layouts between groups." | Um molde só para os 13 painéis é a decisão certa; a consistência entre os três títulos de bloco feitos à mão é o que falta |
| "being overly precise can get in the way of important changes" | Arredondamento do número de destaque |
| Contexto: "include past data"; mostrar a meta junto com o progresso; "add warnings for when a metric is above or below a certain threshold" | O cartão já prevê comparação, meta e estado |
| Tamanho de fonte, grade em colunas ou espaçamento em pixels | A página não publica |

Atenção: o guia fala de painel em televisão ("Every inch on your TV dashboard is valuable real-estate"). O Promo 360 é de computador (Q2); a hierarquia vale, a distância de leitura não.

### 7.2 Grafana — boas práticas de painel e o cartão de número (Stat)

Links: <https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/best-practices/> e <https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/>

| O que a página diz | O que serve de referência aqui |
|---|---|
| "Dashboards should reduce cognitive load, not add to it" | Menos elementos decorativos disputando com o número |
| "Keep your graphs simple and focused on answering the question that you are asking." | Cada bloco responde a uma pergunta, como as "perguntas" das fichas |
| "Hierarchical dashboards with drill-downs to the next level." | É o desenho do sistema: Visão geral → painel da área → detalhe na gaveta |
| "The row order reflects the data flow." | Ordem das linhas com significado, não por encaixe |
| Cor com significado fixo, por limites: "Blue means it's good, red means it's bad." | Cor de estado separada da cor de destaque, como o sistema já faz |
| Stat: "The stat visualization automatically adjusts the layout depending on available width and height in the dashboard" | O cartão de número se adapta à célula. O `CartaoNumero` já usa a largura do próprio cartão para mover a miniatura (`src/design/CartaoNumero.tsx:113`, `:138`) |
| Stat: o gráfico de fundo é escondido quando o painel fica pequeno demais | Em célula pequena, o número fica e o gráfico sai; nunca o contrário |
| Stat: tamanho do título e do valor são campos numéricos separados ("Enter a numeric value for the stat title size" / "…stat value size") | Título e valor do cartão têm tamanhos independentes e definidos, não herdados |
| Stat, alinhamento automático: centraliza com um valor só; alinha à esquerda com vários | Regra de alinhamento do número conforme a quantidade |
| Tamanho padrão do valor em pixels; tamanho de painel | As páginas não publicam |

### 7.3 Datadog — o cartão de número (Query Value)

Link: <https://docs.datadoghq.com/dashboards/widgets/query_value/>

| O que a página diz | O que serve de referência aqui |
|---|---|
| "Query values display the current value of a given metric, APM, or log query." | Um cartão, um número |
| "They come with conditional formatting (such as a green/yellow/red background) to convey whether the value is in the expected range." | Em painel operacional, o estado do número é o que salta, por cor de fundo com regra — mas aqui sempre com ícone e texto junto (Q92, `docs/MELHORIAS-E-DECISOES.md:95`) |
| "This can be supplemented with optional backgrounds of timeseries data." | A tendência é pano de fundo do número, não concorrente dele |
| "Autoformat scales the dashboard for you based on the units."; campos `custom_unit` e `precision` | Unidade e casas decimais são propriedade do cartão; o sistema já separa prefixo, número e unidade (`src/design/CartaoNumero.tsx:48-56`) |
| Título do cartão: tem tamanho e alinhamento próprios | Título discreto, valor dominante |
| Tamanho do valor em pixels | A página não publica |

### 7.4 Apoio: dois sistemas de design com regra publicada

**Carbon (IBM) — painéis.** Link: <https://carbondesignsystem.com/data-visualization/dashboards/>

- Separa painel de apresentação ("Presentation dashboards show viewers the current status of key performance indicators (KPIs)") de painel de exploração ("Exploration dashboards allow users to interact with the data to discover insights and identify patterns"). É a mesma divisão operacional × analítico da seção 5.
- "Place the most important at the top of the page and follow the F-pattern".
- "The most important data should have the highest contrast and occupy the largest area." É a regra de proporção mais direta encontrada: área e contraste, não só tamanho de fonte.
- "All charts should use the same layout and spacing".
- Grade em colunas, espaço entre cartões e altura de cartão: a página não publica.

**Stripe — estilo dos aplicativos do Dashboard.** Link: <https://docs.stripe.com/stripe-apps/style>

- Escala de espaço publicada: 0, 2, 4, 8, 16, 24, 32 e 48 px (tokens `xxsmall` a `xxlarge`). É uma escala curta, de 8 valores, como a pedida no briefing. A deste repositório tem 9 passos de 4 a 48 px (`src/design/tokens.css:18-26`) e um vão de grade de 14 px (`src/design/tokens.css:28`) que não está em nenhuma das duas.
- Larguras por fração do contêiner (meios, terços, quartos, quintos, sextos e doze avos), não por pixel.
- Escala tipográfica do Dashboard: **NÃO VERIFICADO** — a página anuncia a tabela de estilos de texto ("The following styles are available"), mas o conteúdo lido não trouxe os valores.

### 7.5 O que não foi pesquisado

- **Linear Insights**: **NÃO VERIFICADO** — não foi aberta nenhuma página de documentação de design do Linear.
- **Stripe Dashboard, a tela em si**: só a documentação de estilo dos aplicativos foi lida; nenhuma medida foi tirada da tela real.
- Nenhuma das seis páginas lidas publica o tamanho em pixels do número de destaque, do título de página ou do título de cartão. Os pisos de tamanho da Fase 3 vêm do briefing (`docs/auditoria-design/BRIEFING.md:91`), não destas referências.

---

## 8. Não verificado (resumo desta fase)

| Item | Motivo |
|---|---|
| Frequência real de uso por tela e por perfil | Sem telemetria no repositório; sistema sem dados em produção. Pesos A/M/B são inferidos de Q1, Q2, Q3, Q15 e das ondas da `docs/plano/ESPINHA.md:102` |
| Qual desenho o usuário vê hoje em produção em `/painel/:slug` (molde completo ou "aguardando") | Depende de a ficha estar publicada no banco; banco não consultado |
| Qualquer afirmação sobre aparência (corte, sobra, alinhamento) | Fase 0 foi feita só por leitura de código; nenhuma tela foi renderizada nesta parte |
| Comportamento da barra lateral em 375 px | Não há regra no código que a esconda; o resultado só se confirma renderizando |
| Uso em monitor grande ou televisão | Nenhuma decisão encontrada nos documentos |
| Escala tipográfica do Stripe Dashboard | A tabela não veio no conteúdo lido da página |
| Linear Insights | Não pesquisado |
| Se o perfil `dev` recebe `podeAdministrar` no banco | A tela só lê o campo (`src/auth/permissoes.ts:49-52`); o valor vem de `api.minhas_permissoes()`, não conferido |
