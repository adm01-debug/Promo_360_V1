# Conferência visual da casca (etapas 032, 050 e 058)

Telas capturadas em Chromium, 1440 × 900, por `npx tsx scripts/capturar-telas.ts`, em 2026-12-23 e refeitas em 2026-12-24 (rodada "riqueza").
Referência: o modelo "Kinora" (decisões Q91 e Q92), em `docs/design/referencia/`. Linguagem, não cópia: nenhum código, imagem ou ícone do modelo está no repositório.

**Aprovação: aguardando o dono** (`docs/decisoes/0011-aprovacao-visual.md`).

## Rodada "riqueza" (24/12/2026)

O dono achou o desenho pobre: fundo preto chapado e uma lista de cartões cinza iguais com "aguardando implantação". Esta rodada fecha a distância para o Kinora sem inventar número.

| O que mudou | Onde ver |
|---|---|
| Profundidade: fundo com halo verde-limão no canto, cartão com degradê vertical, borda de 1 px em degradê (realce no topo no escuro) e sombra macia; chip de ícone na cor de destaque; item ativo da barra lateral em pílula; topo translúcido em uma faixa só | todas as imagens |
| Estado "aguardando implantação" por tipo: cada cartão mostra a silhueta do gráfico que vai ter (barras, linha, anel, medidor, barra contra a meta) em traço pontilhado, sem valor e sem eixo, com a marca pequena do estado e "virá de <sistema principal do painel>" | `gravacao-*.png`, `comercial-*.png`, `sistemas-*.png` |
| Painel em grade variada: cabeçalho com saudação, título grande e pergunta; cinco números com o primeiro maior; linha do meio com atenção/alertas (largo), tendência com seletor em pílulas e saúde das fontes; famílias em duas colunas, recolhíveis, com a contagem; a nota de estado foi para "Sobre este painel" | `gravacao-inteira-*.png` |
| Capa da Visão geral: "O mês até aqui" (faturado, já garantido, previsto e meta), "Como está cada área" (12 cartões que levam ao painel) e "Jornada do pedido" (trilha com as etapas da ficha) | `visao-geral-*.png`, `visao-geral-inteira-*.png` |
| Modo de exemplo (só o perfil master; desligado ao abrir e ao recarregar): preenche os desenhos com valores gerados na tela, com a faixa fixa "DADOS DE EXEMPLO — não são números da empresa" e a marca "exemplo" em cada cartão | `exemplo-visao-geral-*.png`, `exemplo-gravacao-*.png` (e as `-inteira`) |
| Telas de entrada com o mesmo fundo e um painel de marca ao lado, sem foto | `entrada-*.png`, `definir-senha-*.png` |

As imagens `exemplo-*` vêm da prévia aberta com `?como-master` e a chave ligada pelo próprio roteiro. Nas imagens de página inteira a faixa de exemplo aparece no meio: ela é fixa no pé da janela e a captura junta várias janelas.

O que ainda é mais fraco que a referência: sem dado real, a tela de produção continua sendo silhueta — a riqueza cheia só aparece no modo de exemplo; não há ilustração nem foto (decisão), então falta um ponto focal como o do Kinora; o topo quebra em duas linhas a 1440 px quando a chave de exemplo aparece.

Não conferido nesta rodada: o formulário de entrada com conta real (a máquina não tem o endereço do banco configurado), o trilho recolhido e larguras abaixo de 1280 px.

## De onde vêm as imagens

Entrar de verdade exige conta real com duas etapas, que o agente não tem. As imagens vêm de páginas que só existem em desenvolvimento (`npm run dev`) e ficam fora do pacote publicado:

- `/dev/casca/…` — a casca e os 13 painéis sem login. Nenhum número: tudo em cinza, "aguardando implantação".
- `/dev/componentes` — catálogo interno. Os números ali são **exemplos**, com a faixa "demonstração de componentes — não são números da empresa".
- `/entrar` — sem o endereço do banco configurado na máquina, mostra só o aviso de ambiente; o formulário de entrada **não foi capturado**.

## Pares

| Tela | Claro | Escuro | Par da referência |
|---|---|---|---|
| Visão geral | `visao-geral-claro.png` | `visao-geral-escuro.png` | `../referencia/kinora-claro-visao-geral.png`, `../referencia/kinora-escuro-visao-geral.png` |
| Visão geral, página inteira | `visao-geral-inteira-claro.png` | `visao-geral-inteira-escuro.png` | `../referencia/kinora-claro-atencao.png` |
| Gravação | `gravacao-claro.png` | `gravacao-escuro.png` | idem Visão geral |
| Sistemas | `sistemas-claro.png` | `sistemas-escuro.png` | idem Visão geral |
| Gaveta aberta | `gaveta-aberta-claro.png` | `gaveta-aberta-escuro.png` | sem par (o modelo não tem gaveta) |
| Catálogo (com números de exemplo) | `catalogo-claro.png` | `catalogo-escuro.png` | `../referencia/kinora-claro-visao-geral.png`, `../referencia/kinora-escuro-visao-geral.png` |
| Catálogo, página inteira | `catalogo-inteiro-claro.png` | `catalogo-inteiro-escuro.png` | — |
| Entrada (só o aviso de ambiente) | `entrada-claro.png` | `entrada-escuro.png` | sem par |
| Recuperação do autenticador (administração) | `administracao-recuperacao-claro.png` | `administracao-recuperacao-escuro.png` | sem par (a referência não tem administração) |

## Traço a traço

O plano pede a conferência contra o "MO CRM" e o protótipo antigo; a decisão Q91/Q92 trocou a referência pelo Kinora e vale sobre o texto do plano. As linhas abaixo seguem a referência vigente.

| Traço | Resultado | O que se vê |
|---|---|---|
| Fundo com profundidade | igual | cinza muito claro com mancha suave no claro; quase preto no escuro |
| Cartão (onde o plano dizia "vidro e borda clara") | diferente por decisão | cartão sólido, sem desfoque, borda de 1 px quase invisível e brilho sutil no escuro (Q91) |
| Raio dos cartões | igual | 20 px no cartão, 10 px nos controles, pílula nos seletores e na busca |
| Barra lateral com ícone e rótulo | igual | aberta com ícone + nome, recolhível pelo botão do topo; item ativo em verde-limão suave com borda |
| Grupos na barra lateral | diferente por decisão | o modelo tem lista única; aqui são 13 painéis em 4 grupos com título |
| Ponto de estado em cada item da barra | diferente por decisão | semáforo de cada painel (cinza enquanto não há dado); o modelo não tem |
| Topo | igual | botão de recolher, saudação, busca em pílula, tema, sino |
| Faixa de empresa e período abaixo do topo | diferente por decisão | o painel precisa do recorte global (Q3, Q6); o modelo põe o período dentro de cada cartão |
| Número grande | igual | algarismos tabulares, prefixo e unidade menores e em cinza (ver catálogo) |
| Pílulas | igual | cantos totalmente redondos; estado sempre com ícone ou texto, nunca só cor |
| Cor de destaque | diferente por decisão | verde-limão `#9ae600` (Q92), onde o plano dizia preto; texto sobre o verde é escuro |
| Verde como estado | diferente por decisão | o verde-limão é a cor da casa e não indica "ok"; o "ok" do semáforo é outro verde, com ícone |
| Espaçamento | igual | 16 px entre cartões, 24 px de respiro interno |
| Gráfico limpo | igual | barras de topo redondo e linha com área em degradê na cor de destaque, grade discreta (só no catálogo; nenhum gráfico na tela de negócio até haver dado) |
| Anel e rosca do modelo | diferente por decisão | não desenhados: sem dado real para eles; a biblioteca de gráficos entra na F6 (`docs/decisoes/0009-graficos.md`) |
| Fotos e ilustração do modelo | diferente por decisão | nenhuma imagem do modelo foi usada |
| Tema escuro equivalente | igual | mesmos componentes e hierarquia; superfícies quase pretas, destaque mais vivo |
| Logotipo | diferente por decisão | marcador de texto "360"; o logotipo oficial ainda não existe no repositório (`docs/decisoes/0008-logotipo.md`, aguardando o dono) |
| Tela sem dado | diferente por decisão | o modelo está cheio de números; aqui tudo aparece em cinza com o estado escrito, nunca zero |

Nenhuma linha "corrigir" em aberto.

## Corrigido durante a conferência

| O que estava feio | O que foi feito |
|---|---|
| O topo quebrava em duas linhas desalinhadas em 1440 px | topo em uma linha (recolher, saudação, busca, tema, sino, sair) e faixa própria para empresa, período e hora do dado |
| A barra lateral cortava "Sistemas" em 900 px de altura | espaços entre itens e títulos reduzidos; os 13 painéis cabem sem rolar |
| O cabeçalho do painel empurrava os números para fora da primeira tela | "recorte, quem vê e fontes previstas" recolhido em "Sobre este painel" |
| No catálogo, o selo dizia "atualizado há 342 dias" | horas de demonstração contadas a partir da abertura da página |
| Na gaveta, a lista de fontes vinha alinhada à direita em bloco | fontes em lista própria |

## Passada de fidelidade à referência (27/12/2026)

34 imagens (17 por tema), geradas por `npx tsx scripts/capturar-telas.ts`. Entraram duas telas novas por tema: `trilho-recolhido-*.png` (barra lateral recolhida) e `exemplo-trilho-recolhido-*.png` (Gravação com dados de exemplo e barra recolhida, o mesmo enquadramento da referência).

Comparações lado a lado (referência × nosso) foram montadas fora do repositório e olhadas uma a uma: cartão, disco de ícone, barra lateral aberta e recolhida, topo e gráficos, no claro e no escuro.

| Achado na conferência | Correção |
|---|---|
| Com a chave de exemplo, o topo quebrava em duas linhas a 1440 px | uma linha só: seletores em pílula que encolhem, rótulo curto da chave abaixo de 1700 px, "Sair" no pé da barra lateral (como na referência) |
| Cartão grande do primeiro número com vão no meio | texto em cima e o gráfico ocupando o resto do cartão |
| Título da página saía na cor do fundo | o tamanho do título tinha o mesmo nome de uma cor; renomeado |
| Selo de estado e desenho grande se sobrepunham no cartão largo | selo ao lado da saudação; desenho menor, no canto |
| Com a faixa de exemplo, o "Sair" da barra lateral ficava encoberto | a barra termina antes da faixa |
| Na captura de página inteira, a moldura cobria o meio da página | a máscara da moldura cobre só o recuo e os cantos |
| "Ver todos" deixava um vão na segunda linha | botão fora da grade |
| Total da rosca não cabia no miolo | texto do centro e da legenda menores |

O que ainda difere da referência, e por quê:

- Cartão largo sem ilustração: a figura do corpo não foi trazida; no lugar vai o disco de ícone do painel.
- Topo com mais itens (empresa, período, estado dos dados, chave de exemplo, modo desempenho): são funções nossas; a referência só tem busca, tema, avisos e conta.
- Barra lateral com 13 painéis em grupos e ponto de semáforo por painel; a referência tem 10 itens sem grupo.
- Cartões de número trazem meta, comparação, origem e a marca "exemplo": regras da casa (todo número diz de onde veio).
- No claro, `--suave` é um pouco mais escuro que o medido, para passar no contraste de texto.
- Sem dado, os gráficos aparecem em silhueta pontilhada; a referência sempre tem valor.

## Perfis e permissões (etapa 050, 31/12/2026)

Duas telas novas por tema, entrando na mesma execução de `npx tsx scripts/capturar-telas.ts`: 38 imagens no total.

| Tela | O que prova | Imagens |
|---|---|---|
| Perfil leitor | a barra lateral mostra só os painéis comuns (Comercial e Gravação), sem a administração | `menu-leitor-claro.png`, `menu-leitor-escuro.png` |
| Sem permissão | quem não tem o painel vê o estado "Nenhum painel liberado / Quem libera o acesso é o dono." e **continua no endereço pedido** | `sem-permissao-claro.png`, `sem-permissao-escuro.png` |

A prévia ganhou dois parâmetros de leitura única, na abertura da página: `?como-leitor` (perfil leitor, que `src/auth/permissoes.ts` já declara mas não tinha como ser visto) e `?sem-permissao` (acesso pronto, porém sem nenhum painel).

Para a tela "sem permissão" não passar sem testar (regra do mural 9339), a captura verifica o caminho depois de achar o estado: se a guarda tiver mandado para `/entrar`, a captura falha em vez de fotografar a tela de entrada. Conferido por leitura do documento depois da rodada:

| Endereço | Menu lateral | O que aparece |
|---|---|---|
| `/dev/casca/painel/comercial` (dev) | 13 painéis + Componentes | painel Comercial |
| `/dev/casca/painel/comercial?como-leitor` | Comercial, Gravação | painel Comercial |
| `/dev/casca/painel/comercial?sem-permissao` | nenhum | "Nenhum painel liberado" — e o endereço continua `.../painel/comercial` |

O `teclado.json` desta rodada registra o foco inicial já em Comercial (primeiro item do menu) e a seta indo para Rentabilidade; nas rodadas anteriores o primeiro foco saía de Visão geral. O roteiro abre Visão geral e o primeiro Tab entra na barra lateral — a diferença é só qual item recebe o foco, não um desvio de rota: aberta por endereço, `/painel/visao-geral` continua em `visao-geral` com `data-painel="1"` (conferido em navegador nesta rodada).

## Administração na prévia (etapa 058, 31/12/2026)

A administração lia o banco direto, então a prévia a deixava de fora e nenhuma das nove telas dela
tinha imagem. Nesta rodada ela entra na prévia com um dublê de rede: `/dev/casca/administracao/recuperacao?como-master`
abre a tela real e o `scripts/capturar-telas.ts` responde ele mesmo às três funções de leitura do banco
(`admin_pedidos_recuperacao` e `registrar_acesso`, mais um `null` para as demais). **Nenhum pedido sai do
computador** e o dublê fica só no script: não entra no pacote publicado (o `conferir-pacote.ts` proíbe marca
de desenvolvimento em `dist/`).

| Tela | O que prova | Imagens |
|---|---|---|
| Recuperação do autenticador | a nona tela do menu, com três pedidos de exemplo: um aguardando, um atendido e um recusado | `administracao-recuperacao-claro.png`, `administracao-recuperacao-escuro.png` |

A captura agora faz 20 telas por tema, 40 imagens no total. Conferido por leitura do documento (script de
prova fora do pacote, apagado depois da rodada):

| O que | Resultado |
|---|---|
| Endereço depois de abrir | `/dev/casca/administracao/recuperacao` (não caiu em `/entrar`) |
| Título e subtítulo | "Administração" e "Recuperação do autenticador" |
| Aviso | "1 pessoa espera atendimento." |
| Linhas na tabela | 3 (`Ana Ribeiro`, `Bruno Salles`, `Carla Nunes`) |
| Itens no menu da administração | 9 |

NÃO VERIFICADO: a mesma tela com conta real, e o registro do atendimento gravando de verdade na produção —
a prova acima usa acesso de faz de conta e banco de mentira.

## Teclado (roteiro da etapa 029, no navegador)

Resultado gravado em `teclado.json` pela mesma execução.

| Passo | Resultado |
|---|---|
| Tab alcança a barra lateral | ok |
| Seta para baixo vai ao painel seguinte | ok (Comercial → Rentabilidade) |
| Enter abre o painel | ok |
| Enter no cartão abre a gaveta | ok (`?detalhe=P02.E.01`) |
| O foco entra na gaveta e Tab não sai dela | ok |
| Esc fecha a gaveta e o foco volta ao cartão | ok |
| Espaço no botão de tema troca para o escuro, e o tema sobrevive a recarregar | ok |
| Tab alcança "Sair" | ok |
| Entrar (campos e botão por Tab) | NÃO VERIFICADO: sem ambiente configurado a tela não mostra o formulário |
| Entrar e sair de verdade | NÃO VERIFICADO: exigem conta real com duas etapas |

## Não verificado

- Tela de entrada com o formulário e a segunda etapa.
- A casca com sessão real (o caminho publicado); a prévia usa os mesmos componentes, com um acesso de faz de conta.
- A administração com conta real: as nove telas estão na prévia com banco de mentira; só a Recuperação do autenticador tem imagem.
- Gravação de desempenho no navegador (etapa 015).
- Outros navegadores além do Chromium; larguras abaixo de 1280 px e acima de 1440 px (a moldura de 16 px e a barra de 248 px não foram capturadas).
- Barra lateral aberta no escuro contra a referência: não há captura da referência nesse estado.
