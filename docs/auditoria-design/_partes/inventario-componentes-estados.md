# Inventário — componentes, ícones, estados, acessibilidade e textos (Fase 1, itens 10–14)

Escopo: `src/**` sem `*.test.*`. Contagens "app" excluem `src/design/catalogo/**` (só desenvolvimento). Medido pelo código (AST do TypeScript + busca); **NÃO VERIFICADO VISUALMENTE** em navegador. Testes hoje (Node 22.23.5, `npm run -s test`): **429 passed (429)**.

## 10. Componentes

### 10.1 Inventário
| Componente | Arquivo (`src/…`) | Variantes/props de aparência | Usos app | Usos catálogo | Onde (app) |
|---|---|---|--:|--:|---|
| Anel | `design/Anel.tsx` | forma anel/medidor, tamanho, espessura, interna, nucleo | 1 | 0 | `src/paineis/MoldeDePainel.tsx:101` |
| BarraDeMeta | `design/BarraDeMeta.tsx` | forma barra/rosca, formato, estado | 1 | 0 | `src/paineis/CapaDaVisaoGeral.tsx:58` |
| BarraEtapas | `design/BarraEtapas.tsx` | — | 0 | 1 | — (nenhum) |
| CartaoNumero | `design/CartaoNumero.tsx` | tamanho destaque/padrao, icone, silhueta, miniatura, grafico, estado | 1 | 8 | `src/paineis/MoldeDePainel.tsx:203` |
| Cascata | `design/Cascata.tsx` | estadoDaMargem | 0 | 2 | — (nenhum) |
| ChipDeIcone | `design/ChipDeIcone.tsx` | tamanho pequeno/medio/grande/emblema, tom destaque/ambar/neutro, quadrado | 13 | 0 | `src/casca/MolduraDaEntrada.tsx:35`; `src/casca/TrilhoLateral.tsx:156`; `src/design/CartaoNumero.tsx:114`; `src/design/ListaAtencao.tsx:85`; `src/paineis/BlocosDoPainel.tsx:39,69`; `src/paineis/CapaDaVisaoGeral.tsx:35,93`; `src/paineis/MoldeDePainel.tsx:76,158,235,245,256` |
| Comparacao | `design/Comparacao.tsx` | sentido | 2 | 0 | `src/design/CartaoNumero.tsx:154`; `src/design/TabelaIndicadores.tsx:156` |
| ComparacaoLadoALado | `design/ComparacaoLadoALado.tsx` | estado, formato | 0 | 2 | — (nenhum) |
| Esqueleto | `design/Esqueleto.tsx` | forma linha/numero/cartao | 4 | 3 | `src/casca/TrilhoLateral.tsx:109,110,111`; `src/design/EstadoVazio.tsx:41` |
| EstadoVazio | `design/EstadoVazio.tsx` | tipo (5 + carregando), tamanho marca/cartao/secao/pagina, acao | 33 | 3 | `src/App.tsx:29`; `src/casca/Topo.tsx:178`; `src/casca/TrilhoLateral.tsx:114`; `src/casca/previa/PreviaDaCasca.tsx:55`; `src/design/BarraEtapas.tsx:26,58`; `src/design/CartaoNumero.tsx:175`; `src/design/Cascata.tsx:76`; `src/design/ComparacaoLadoALado.tsx:76`; `src/design/FaixaPrevisao.tsx:78`; `src/design/Gaveta.tsx:105`; `src/design/LinhaDoDia.tsx:58,59`; `src/design/LinhaDoPedido.tsx:27,28,68`; `src/design/ListaAtencao.tsx:89,103,112`; `src/design/MapaCalor.tsx:27`; `src/design/TabelaIndicadores.tsx:79,80`; `src/design/Tendencia.tsx:62`; `src/paineis/BlocosDoPainel.tsx:145`; `src/paineis/CapaDaVisaoGeral.tsx:41`; `src/paineis/MoldeDePainel.tsx:390,411`; `src/paineis/PaginaPainel.tsx:23,54,63,69,91,99` |
| FaixaPrevisao | `design/FaixaPrevisao.tsx` | selo, estado | 0 | 4 | — (nenhum) |
| Fundo | `design/Fundo.tsx` | — | 2 | 1 | `src/casca/Casca.tsx:54`; `src/casca/MolduraDaEntrada.tsx:22` |
| Gaveta | `design/Gaveta.tsx` | largura media/larga, estado, rodape | 1 | 1 | `src/paineis/MoldeDePainel.tsx:375` |
| Icone | `design/Icone.tsx` | tamanho, traco, cor, rotulo | 36 | 4 | `src/casca/Topo.tsx:57,118,130`; `src/casca/TrilhoLateral.tsx:44,173`; `src/design/ChipDeIcone.tsx:41,65`; `src/design/Comparacao.tsx:29`; `src/design/ComparacaoLadoALado.tsx:81`; `src/design/EstadoVazio.tsx:56,63`; `src/design/Gaveta.tsx:101`; `src/design/LinhaDoDia.tsx:101`; `src/design/ListaAtencao.tsx:107,125,145,167`; `src/design/MigalhasNivel.tsx:30`; `src/design/Pilula.tsx:19`; `src/design/Seletor.tsx:23,38`; `src/design/SeloOrigem.tsx:31,61,73`; `src/design/Semaforo.tsx:45`; `src/design/TabelaIndicadores.tsx:65`; `src/design/TrilhaDeEtapas.tsx:64`; `src/exemplo/ChaveDeExemplo.tsx:22`; `src/exemplo/FaixaDeExemplo.tsx:18`; `src/paineis/BlocosDoPainel.tsx:86,189`; `src/paineis/CapaDaVisaoGeral.tsx:99`; `src/paineis/MoldeDePainel.tsx:163,265,268,305` |
| LinhaDoDia | `design/LinhaDoDia.tsx` | estado | 0 | 2 | — (nenhum) |
| LinhaDoPedido | `design/LinhaDoPedido.tsx` | estado | 0 | 1 | — (nenhum) |
| ListaAtencao | `design/ListaAtencao.tsx` | estado, deExemplo | 1 | 5 | `src/paineis/MoldeDePainel.tsx:317` |
| MapaCalor | `design/MapaCalor.tsx` | formato | 0 | 1 | — (nenhum) |
| MarcaDeExemplo | `design/MarcaDeExemplo.tsx` | className | 5 | 0 | `src/design/CartaoNumero.tsx:203`; `src/design/ListaAtencao.tsx:87`; `src/paineis/BlocosDoPainel.tsx:43`; `src/paineis/CapaDaVisaoGeral.tsx:39`; `src/paineis/MoldeDePainel.tsx:161` |
| MigalhasNivel | `design/MigalhasNivel.tsx` | — | 1 | 1 | `src/casca/Topo.tsx:110` |
| Pilula | `design/Pilula.tsx` | tom (6), icone | 12 | 3 | `src/casca/Topo.tsx:122`; `src/design/BarraEtapas.tsx:52`; `src/design/Cascata.tsx:82`; `src/design/ComparacaoLadoALado.tsx:70`; `src/design/FaixaPrevisao.tsx:68,148`; `src/design/LinhaDoDia.tsx:78`; `src/design/ListaAtencao.tsx:134`; `src/design/TabelaIndicadores.tsx:147`; `src/paineis/BlocosDoPainel.tsx:60`; `src/paineis/MoldeDePainel.tsx:241,359` |
| Rosca | `design/Rosca.tsx` | tamanho (190 padrão) | 1 | 0 | `src/design/BarraDeMeta.tsx:79` |
| Seletor | `design/Seletor.tsx` | icone, nota | 2 | 0 | `src/design/SeletorEmpresa.tsx:18`; `src/design/SeletorPeriodo.tsx:11` |
| SeletorEmPilulas | `design/SeletorEmPilulas.tsx` | — | 1 | 0 | `src/paineis/BlocosDoPainel.tsx:113` |
| SeletorEmpresa | `design/SeletorEmpresa.tsx` | — | 1 | 2 | `src/casca/Topo.tsx:106` |
| SeletorPeriodo | `design/SeletorPeriodo.tsx` | — | 1 | 1 | `src/casca/Topo.tsx:107` |
| SeloOrigem | `design/SeloOrigem.tsx` | limiteEmMinutos, prevista, className | 5 | 5 | `src/design/CartaoNumero.tsx:202`; `src/design/ComparacaoLadoALado.tsx:121`; `src/design/FaixaPrevisao.tsx:164`; `src/design/TabelaIndicadores.tsx:180`; `src/paineis/MoldeDePainel.tsx:380` |
| Semaforo | `design/Semaforo.tsx` | compacto, rotulo | 4 | 3 | `src/casca/TrilhoLateral.tsx:47,54`; `src/paineis/BlocosDoPainel.tsx:172`; `src/paineis/CapaDaVisaoGeral.tsx:94` |
| Silhueta | `design/Silhueta.tsx` | tipo (6), formato faixa/selo | 10 | 0 | `src/casca/MolduraDaEntrada.tsx:44,47,50`; `src/design/BarraDeMeta.tsx:89,113`; `src/design/CartaoNumero.tsx:196,197`; `src/design/TabelaIndicadores.tsx:176`; `src/paineis/BlocosDoPainel.tsx:144`; `src/paineis/CapaDaVisaoGeral.tsx:75` |
| TracoFantasma | `design/Silhueta.tsx` | largura, alto | 6 | 0 | `src/design/BarraDeMeta.tsx:63`; `src/design/ListaAtencao.tsx:57,58`; `src/design/TabelaIndicadores.tsx:153,156`; `src/paineis/BlocosDoPainel.tsx:182` |
| Superficie | `design/Superficie.tsx` | nivel vidro/solida/relevo, respiro nenhum/normal/amplo, como | 21 | 26 | `src/design/CartaoNumero.tsx:103`; `src/design/ComparacaoLadoALado.tsx:61`; `src/design/FaixaPrevisao.tsx:76,95`; `src/design/ListaAtencao.tsx:82`; `src/paineis/BlocosDoPainel.tsx:55,108,164`; `src/paineis/CapaDaVisaoGeral.tsx:56,82,114`; `src/paineis/MoldeDePainel.tsx:149,232,347,352`; `src/paineis/PaginaPainel.tsx:22,53,62,68,90,98` |
| TabelaIndicadores | `design/TabelaIndicadores.tsx` | estado | 1 | 1 | `src/paineis/MoldeDePainel.tsx:169` |
| Tendencia | `design/Tendencia.tsx` | variante linha/barras, preencher, grade, bolha, largura, altura | 4 | 11 | `src/design/TabelaIndicadores.tsx:174`; `src/paineis/BlocosDoPainel.tsx:133`; `src/paineis/CapaDaVisaoGeral.tsx:72`; `src/paineis/MoldeDePainel.tsx:96` |
| TrilhaDeEtapas | `design/TrilhaDeEtapas.tsx` | estado | 1 | 0 | `src/paineis/CapaDaVisaoGeral.tsx:116` |
| Casca | `casca/Casca.tsx` | — | 2 | 0 | `src/App.tsx:65`; `src/casca/previa/PreviaDaCasca.tsx:49` |
| Marca | `casca/Marca.tsx` | compacta | 4 | 0 | `src/auth/DefinirSenha.tsx:244`; `src/auth/Entrar.tsx:245`; `src/casca/MolduraDaEntrada.tsx:24`; `src/casca/TrilhoLateral.tsx:103` |
| MolduraDaEntrada | `casca/MolduraDaEntrada.tsx` | — | 3 | 0 | `src/App.tsx:45,62,63` |
| Topo | `casca/Topo.tsx` | — | 1 | 0 | `src/casca/Casca.tsx:67` |
| BotaoDeIcone | `casca/Topo.tsx` | pressionado, expandido (interno ao Topo) | 4 | 0 | `src/casca/Topo.tsx:97,152,158,165` |
| TrilhoLateral | `casca/TrilhoLateral.tsx` | recolhido, estado | 1 | 0 | `src/casca/Casca.tsx:55` |
| PreviaDaCasca | `casca/previa/PreviaDaCasca.tsx` | — (só dev) | 1 | 0 | `src/App.tsx:36` |

Total: 41 componentes compartilhados; 7 sem uso no app (só catálogo): BarraEtapas, Cascata, ComparacaoLadoALado, FaixaPrevisao, LinhaDoDia, LinhaDoPedido, MapaCalor. Trabalho ainda não ligado — **não apagar**.


Cobertura de teste relevante: `src/design/acessibilidade.test.tsx:313` (axe, `color-contrast` conferido à parte), `src/paineis/MoldeDePainel.test.tsx:204`, além de 14 arquivos `src/design/*.test.*` e 3 em `src/casca/`.

### 10.2 Duplicatas e JSX que refaz componente

| Padrão | Cópias | Onde |
|---|--:|---|
| Valor com prefixo/unidade menores | 3 | `src/design/CartaoNumero.tsx:52` (componente interno `Valor`); `src/paineis/BlocosDoPainel.tsx:118` (refeito, chama `partesDoValor` 5 vezes, linhas 117–122); `src/design/FaixaPrevisao.tsx:92` (refeito, com unidade em `text-corpo` e não `text-base`) |
| Cabeçalho de bloco (ChipDeIcone + h2 + marca) | 4 | `src/paineis/BlocosDoPainel.tsx:39`; `src/paineis/CapaDaVisaoGeral.tsx:35`; `src/design/ListaAtencao.tsx:85`; `src/paineis/MoldeDePainel.tsx:76` |
| Linha de lista (`.linha-de-lista`) montada à mão | 4 | `src/design/ListaAtencao.tsx:120`; `src/paineis/BlocosDoPainel.tsx:68`; `src/paineis/BlocosDoPainel.tsx:170`; `src/paineis/CapaDaVisaoGeral.tsx:90` (1ª e 2ª com classes idênticas) |
| Cartão: classe `.cartao` em vez de `Superficie` | 5 | `src/auth/Entrar.tsx:243`, `src/auth/DefinirSenha.tsx:242`, `src/auth/PerdiAutenticador.tsx:31` (`p-7`); `src/administracao/Administracao.tsx:42`, `:46` (`p-5`) |
| Cartão/popover à mão | 1 | `src/casca/Topo.tsx:173` (popover de alertas) |
| Moldura das telas de entrada (`main … p-6 > section.cartao max-w-sm`) | 3 | `src/auth/Entrar.tsx:242`; `src/auth/DefinirSenha.tsx:241`; `src/auth/PerdiAutenticador.tsx:30` |
| Link-botão sublinhado `text-xs font-semibold text-texto underline` | 7 | `src/auth/Entrar.tsx:65`, `:108`, `:253`; `src/auth/PedidoDeLink.tsx:49`; `src/auth/DefinirSenha.tsx:93`, `:248`; `src/auth/PerdiAutenticador.tsx:58` |
| Estado "erro ao conferir permissões + Tentar de novo" (idêntico) | 2 | `src/auth/PaginaInicial.tsx:20`; `src/auth/RotaProtegida.tsx:57` (refazem `EstadoVazio tipo="erro" acao`) |
| "Carregando" em `<p role="status">` em vez de `EstadoVazio`/`Esqueleto` | 3 | `src/auth/PaginaInicial.tsx:13`; `src/auth/RotaProtegida.tsx:50`; `src/auth/PerdiAutenticador.tsx:34` (+ `Aviso` neutro em `src/auth/Entrar.tsx:216` e `src/auth/DefinirSenha.tsx:214`) |
| "Sem permissão" / "não encontrado" em parágrafo solto em vez de `EstadoVazio` | 4 | `src/auth/RotaProtegida.tsx:68`; `src/App.tsx:28`; `src/casca/previa/PreviaDaCasca.tsx:61`; `src/auth/PaginaInicial.tsx:30` |
| Alerta de erro refeito (≠ `Aviso`: `rounded-controle` × `rounded-xl`) | 1 | `src/casca/Casca.tsx:69` × `src/auth/PecasDaEntrada.tsx:6` |
| Pílula refeita à mão | 3 | `src/design/Semaforo.tsx:43` (mesmas classes de `src/design/Pilula.tsx:17`); `src/design/MarcaDeExemplo.tsx:8`; `src/paineis/MoldeDePainel.tsx:162` |
| Grade pontilhada de gráfico (4 `linha-da-grade`) | 2 | `src/design/Silhueta.tsx:39`; `src/design/Tendencia.tsx:110` |

Tabela (`TabelaIndicadores`, `MapaCalor` com papéis diferentes) e gaveta (`Gaveta`): sem duplicata.

### 10.3 Variantes divergentes

| Item | Valores encontrados | Evidência |
|---|---|---|
| Altura de controle | 30, 36, 40, 42, 44, 48 px (6) | pílula `src/design/SeletorEmPilulas.tsx:22`; seletor/chave h-9 `src/design/Seletor.tsx:29`, `src/exemplo/ChaveDeExemplo.tsx:18`; `.botao-de-icone` h-10 `src/index.css:50`; busca 42 `src/casca/Topo.tsx:128`; `.botao`/`.campo` min-h-11 `src/index.css:35`; "ver todos" min-h-12 `src/paineis/MoldeDePainel.tsx:303` |
| Título de página (h1) | 5 estilos | `src/paineis/MoldeDePainel.tsx:244` (`text-cabecalho font-medium`); `src/paineis/PaginaPainel.tsx:21` (`text-3xl`); `src/administracao/Administracao.tsx:35` (`text-2xl`); `src/auth/PerdiAutenticador.tsx:32` (`text-base`); `src/auth/DefinirSenha.tsx:245` (`text-sm text-suave`) |
| Padding de cartão | p-5, p-6, p-7, nenhum | `src/design/Superficie.tsx:13`; `src/auth/Entrar.tsx:243` |
| Título do `EstadoVazio` | legenda / titulo / titulo / text-xl | `src/design/EstadoVazio.tsx:17`–`:20` |

### 10.4 `style={{…}}` inline
| Arquivo | Qtde | Linhas → propriedades |
|---|--:|---|
| `src/design/Tendencia.tsx` | 5 | `src/design/Tendencia.tsx:107` aspectRatio; `src/design/Tendencia.tsx:127` height, minHeight; `src/design/Tendencia.tsx:178` left, top, width, height, background; `src/design/Tendencia.tsx:180` width, height; `src/design/Tendencia.tsx:194` left, bottom |
| `src/design/ChipDeIcone.tsx` | 4 | `src/design/ChipDeIcone.tsx:40` width, height; `src/design/ChipDeIcone.tsx:53` width, height; `src/design/ChipDeIcone.tsx:59` stopColor; `src/design/ChipDeIcone.tsx:60` stopColor |
| `src/design/FaixaPrevisao.tsx` | 4 | `src/design/FaixaPrevisao.tsx:116` left, right; `src/design/FaixaPrevisao.tsx:120` width; `src/design/FaixaPrevisao.tsx:124` left, right; `src/design/FaixaPrevisao.tsx:130` left |
| `src/design/BarraDeMeta.tsx` | 3 | `src/design/BarraDeMeta.tsx:50` background; `src/design/BarraDeMeta.tsx:102` width; `src/design/BarraDeMeta.tsx:106` left |
| `src/design/LinhaDoDia.tsx` | 3 | `src/design/LinhaDoDia.tsx:122` left, width (objeto `estilo`); `src/design/LinhaDoDia.tsx:132` left, width (objeto `estilo`); `src/design/LinhaDoDia.tsx:144` left |
| `src/design/Silhueta.tsx` | 3 | `src/design/Silhueta.tsx:68` height; `src/design/Silhueta.tsx:88` left, top; `src/design/Silhueta.tsx:147` width |
| `src/design/LinhaDoPedido.tsx` | 2 | `src/design/LinhaDoPedido.tsx:73` width; `src/design/LinhaDoPedido.tsx:76` width |
| `src/design/Anel.tsx` | 1 | `src/design/Anel.tsx:43` width, height |
| `src/design/BarraEtapas.tsx` | 1 | `src/design/BarraEtapas.tsx:65` height |
| `src/design/Cascata.tsx` | 1 | `src/design/Cascata.tsx:94` bottom, height |
| `src/design/Rosca.tsx` | 1 | `src/design/Rosca.tsx:38` width, height |
| `src/design/TrilhaDeEtapas.tsx` | 1 | `src/design/TrilhaDeEtapas.tsx:40` height |
| `src/paineis/MoldeDePainel.tsx` | 1 | `src/paineis/MoldeDePainel.tsx:120` width |

Total: 30 `style={…}` em 13 arquivos. Todos calculam geometria/cor a partir de dado ou constante de medida — nenhum é cor ou espaçamento solto.


### 10.5 `!important` (3)
- `src/index.css:24` e `:25` — movimento reduzido (legítimo).
- `src/casca/TrilhoLateral.tsx:166` — `!bottom-auto` para reaproveitar `.topo-borda` na horizontal (contorno).

### 10.6 Sequências idênticas de classes (3+ vezes, só `className` literal)
| Vezes | Classes | Leitura | Exemplos |
|--:|---|---|---|
| 17 | `flex flex-col gap-4` | layout genérico — não vira componente | `src/auth/Entrar.tsx:35` |
| 13 | `flex flex-col gap-3` | idem | `src/design/Cascata.tsx:79` |
| 7 | `flex flex-wrap items-center justify-between gap-2` | cabeçalho de bloco → componente | `src/paineis/BlocosDoPainel.tsx:56` |
| 6 | `flex flex-col gap-1 text-sm font-medium` | rótulo+campo → componente `Campo` | `src/auth/PecasDaEntrada.tsx:14`, `src/auth/Entrar.tsx:38` |
| 5 | `numero font-semibold text-texto` | classe de valor | `src/design/LinhaDoPedido.tsx:81` |
| 4+ | `text-xs font-semibold text-texto underline` | componente (ver 10.2) | `src/auth/Entrar.tsx:108` |
| 4 | `text-base font-normal text-suave` | prefixo/unidade do valor (ver 10.2) | `src/design/CartaoNumero.tsx:52` |
| 4 | `px-4 py-2 text-left font-medium` | cabeçalho de coluna | `src/design/TabelaIndicadores.tsx:108` |
| 3 | `flex min-h-screen items-center justify-center p-6` | moldura de entrada | `src/auth/Entrar.tsx:242` |

## 11. Ícones

| Medida | Resultado | Evidência |
|---|---|---|
| Bibliotecas | **1** (`lucide-react`), importada em 1 arquivo | `src/design/icones.ts:65` |
| Pontos de desenho no app | 47 = 34 `<Icone>` diretos (fora `ChipDeIcone`) + 13 `<ChipDeIcone>` | tabela 10.1 |
| Tamanho 16 px | 25 dos 34 `<Icone>` diretos | ex.: `src/design/Pilula.tsx:19`, `src/casca/Topo.tsx:118` |
| Tamanho 20 px | 4 sem tamanho explícito (padrão 20) + 3 explícitos | sem: `src/casca/TrilhoLateral.tsx:44`, `:173`, `src/design/Gaveta.tsx:101`, `src/design/ListaAtencao.tsx:125`; com: `src/exemplo/FaixaDeExemplo.tsx:18`, `src/paineis/MoldeDePainel.tsx:163`, `:305` |
| Tamanho 24 px | `BotaoDeIcone` (4 usos) e selo quadrado | `src/casca/Topo.tsx:57`; `src/design/ChipDeIcone.tsx:41` |
| Fora de 16/20/24 | 21, 22, 29, 58 px (discos; 12 dos 13 usos) | `src/design/ChipDeIcone.tsx:7`–`:11` |
| Espessura de traço | 3 valores: 2 (padrão), 2,25 e 1,5 | `src/design/Icone.tsx:16`; `src/design/ChipDeIcone.tsx:65` |
| Decorativo sem `aria-hidden` | **0** — `Icone` aplica sozinho quando não há rótulo | `src/design/Icone.tsx:21` |

## 12. Estados

### 12.1 Componentes interativos
`P` = presente (arquivo:linha); `AUS` = ausente; `—` = não se aplica. **focus-visible** é global para todos (`src/index.css:16`); buscas por `active:`/`:active` em `src/` = **0**.

| Controle | hover | focus-visible | active | disabled | loading | erro |
|---|---|---|---|---|---|---|
| Botão primário `.botao` (`src/index.css:38`) | AUS | P global | AUS | P `src/index.css:38` | P troca de texto `src/auth/Entrar.tsx:63` | P `Aviso` `src/auth/Entrar.tsx:61` |
| Botão leve `.botao-leve` | P `src/index.css:46` | P | AUS | AUS | — | — |
| Botão de ícone `.botao-de-icone` | P `src/index.css:50` | P | AUS (pressionado = mesma cor do hover, `src/casca/Topo.tsx:55`) | AUS | — | — |
| Link sublinhado (entrada) | AUS `src/auth/Entrar.tsx:108` | P | AUS | — | — | — |
| Link de destaque (ver alertas, posso confiar, abrir no X) | P `src/design/ListaAtencao.tsx:164` | P | AUS | — | — | — |
| Título clicável (tabela, pedido, migalha) | P `src/design/TabelaIndicadores.tsx:133` | P | AUS | — | — | — |
| Cabeçalho de coluna ordenável | AUS `src/design/TabelaIndicadores.tsx:62` | P | AUS | — | — | — |
| Item do menu lateral | P `src/design/tokens.css:534` | P | AUS (ativo de rota `src/design/tokens.css:539`) | — | P `src/casca/TrilhoLateral.tsx:109` | P `src/casca/TrilhoLateral.tsx:114` |
| Sair (menu) | P `src/design/tokens.css:534` | P | AUS | AUS | AUS | P `src/casca/Casca.tsx:69` |
| Pílula de janela (`SeletorEmPilulas`) | P `src/design/SeletorEmPilulas.tsx:22` | P | AUS (selecionado: `aria-pressed`) | AUS | — | — |
| Seletor empresa/período (`select`) | P `src/design/Seletor.tsx:29` | P | AUS | AUS (lista com 1 opção continua ativa, `src/design/SeletorEmpresa.tsx:24`) | AUS | AUS |
| Chave "dados de exemplo" | P só desligada `src/exemplo/ChaveDeExemplo.tsx:19` | P | AUS | — | — | — |
| Campo `.campo` | AUS `src/index.css:35` | P | — | AUS | — | AUS (0 `aria-invalid`; erro só no rodapé do formulário) |
| Busca do topo | P `src/design/tokens.css:581` | P | — | — | — | AUS (sem resultado = silêncio, `src/casca/Topo.tsx:82`) |
| Cartão de número clicável | **AUS** `src/design/CartaoNumero.tsx:121` | P só no título | AUS | — | P `EstadoVazio` | P |
| Cartão de área (link) | P `src/paineis/CapaDaVisaoGeral.tsx:90` | P | AUS | — | — | — |
| Sanfona de pergunta | P `src/paineis/MoldeDePainel.tsx:156` | P, mas cortado por `overflow-hidden` `:149` | AUS | — | — | — |
| "ver todos os números" / "Sobre este painel" | P `src/paineis/MoldeDePainel.tsx:303`, `:264` | P | AUS | — | — | — |
| Trecho da linha do dia | AUS `src/design/LinhaDoDia.tsx:114` | P, cortado por `overflow-hidden` `:105` | AUS | — | — | — |
| Gaveta (fechar/véu) | P `.botao-leve` `src/design/Gaveta.tsx:98` | P | AUS | — | P `estado` | P |

### 12.2 Buscas de dados e ações

| Dado / tela | carregando | vazio | erro | sucesso |
|---|---|---|---|---|
| Ficha do painel | P `src/paineis/PaginaPainel.tsx:54` | P (aguardando) `:79` | P com tentar de novo `:99` | P `:80` |
| Permissões — página inicial | P `src/auth/PaginaInicial.tsx:13` | P `:30` | P `:20` | P `:32` |
| Permissões — rota protegida | P `src/auth/RotaProtegida.tsx:50` | P `:68` | P `:57` | P `:70` |
| Permissões — menu | P `src/casca/TrilhoLateral.tsx:109` | AUS (0 painéis = menu em branco, `:115`) | P sem tentar de novo `:114` | P |
| Alertas do topo | AUS | P fixo `src/casca/Topo.tsx:178` | AUS | AUS (sem fonte ligada) |
| Saúde das fontes | AUS | P `src/paineis/BlocosDoPainel.tsx:191` | AUS | só modo de exemplo — `useSaudeFontes` (`src/dados/useSaudeFontes.ts:101`) não é consumido por nenhuma tela |
| Entrar / código / autenticador | P `src/auth/Entrar.tsx:63` | — | P `src/auth/Entrar.tsx:61` | P redireciona `:204` |
| Pedir link | P `src/auth/PedidoDeLink.tsx:85` | — | P `:83` | P `:57` |
| Definir senha | P `src/auth/DefinirSenha.tsx:176` | — | P `:174` | **AUS** — redireciona sem confirmar `src/auth/DefinirSenha.tsx:235` |
| Pedido de troca do autenticador | P `src/auth/PerdiAutenticador.tsx:54` | — | P `:51` | P `:42` |

Ações destrutivas na interface: nenhuma (não há confirmação a cobrar). `ErrorBoundary`: 0 ocorrências.

## 13. Acessibilidade

| Verificação | Medida | Evidência |
|---|---|---|
| Imagem sem `alt` | 0 de 1 | `src/auth/Entrar.tsx:182` |
| Botão só de ícone sem nome | 0 de 5 | `src/casca/Topo.tsx:50`; `src/design/Gaveta.tsx:99` |
| Campo sem nome acessível | 0 de 8 | — |
| Campo sem rótulo **visível** | 2 de 8 componentes/pontos (busca e seletor) — 6 têm rótulo visível | `src/casca/Topo.tsx:134`; `src/design/Seletor.tsx:21` |
| Erro ligado ao campo (`aria-invalid`/`describedby`) | 0 de 6 campos de formulário | `src/auth/DefinirSenha.tsx:174` |
| Obrigatório marcado visualmente | 0 de 6 | `src/auth/Entrar.tsx:44` |
| `div`/`span` com `onClick` | 1 (véu, `aria-hidden`, com alternativa por botão e Esc) — aceitável | `src/design/Gaveta.tsx:79` |
| `outline-none` sem substituto | **0** | busca `outline-none|outline-0|outline: none` |
| Foco cortado por `overflow-hidden` (anel com offset 2 px para fora) | 2 | `src/paineis/MoldeDePainel.tsx:149`; `src/design/LinhaDoDia.tsx:105` (NÃO VERIFICADO VISUALMENTE) |
| Telas/estados com exatamente um h1 | 5 de 13 | têm: `src/paineis/MoldeDePainel.tsx:244`, `src/paineis/PaginaPainel.tsx:21`, `src/administracao/Administracao.tsx:35`, `src/auth/DefinirSenha.tsx:245`, `src/auth/PerdiAutenticador.tsx:32`. Sem: Entrar (`src/auth/Entrar.tsx:241`), rota não encontrada (`src/App.tsx:28`), início sem painel (`src/auth/PaginaInicial.tsx:30`), painel não encontrado, sem permissão, carregando, erro (`src/paineis/PaginaPainel.tsx`), rota negada (`src/auth/RotaProtegida.tsx:68`) |
| Níveis de título pulados | 0 encontrados | h1→h2→h3 em `MoldeDePainel` |
| Alvo < 24 px | 8 de 41 botões/links (altura de linha de 16–17 px) + trechos da linha do dia com largura mínima de 0,5% | os 7 links sublinhados de 10.2; `src/design/SeloOrigem.tsx:67`; `src/design/LinhaDoDia.tsx:110` |
| Animação sem `motion-reduce` | 0 de 4 | `src/design/Esqueleto.tsx:20`; `src/index.css:20`–`:26`; `src/design/tokens.css:839` |
| Estado só por cor (visual) | 2 pontos: bolinha do semáforo compacto | `src/design/Semaforo.tsx:34`, usado em `src/casca/TrilhoLateral.tsx:47`, `:54` e `src/paineis/BlocosDoPainel.tsx:172` |
| `role`/`aria-*` errados | 0 encontrados na leitura; axe coberto por teste | `src/design/acessibilidade.test.tsx:313` |
| Gaveta: foco inicial, armadilha de Tab, devolver foco, Esc | presentes; **falha**: diálogo sem `tabIndex={-1}` — clicar num texto leva o foco ao `body` e o Esc (ouvido só no wrapper) para de funcionar (NÃO VERIFICADO em navegador) | `src/design/Gaveta.tsx:78`, `:82` |
| Popover de alertas | Esc só com foco dentro; não fecha ao clicar fora nem ao trocar de rota | `src/casca/Topo.tsx:164`, `:173` |
| Menu lateral por teclado | setas/Home/End além do Tab | `src/casca/TrilhoLateral.tsx:62` |
| Título da aba por tela | 1 título fixo para todas as rotas (0 `document.title`) | `index.html:7` |
| Link "pular para o conteúdo" | 0 | `src/casca/Casca.tsx:73` |

## 14. Textos

Fontes: 456 literais extraídos de `src/**` (inclui mensagens internas) e as 13 fichas `docs/paineis/fichas/*.json`, que são o texto dos painéis.

| Medida | Resultado | Evidência |
|---|---|---|
| Capitalização de rótulo de ação | 21 de 30 começam com maiúscula; 9 em minúscula: "tentar de novo", "ver todos…", "mostrar só…", "ver as regras de todos", "abrir no sistema dono", "abrir no {fonte}", "ver alertas", "posso confiar?", "ver com dados de exemplo" | `src/design/textosDeEstado.ts:53` × `src/auth/Entrar.tsx:235`; `src/paineis/textos.ts:16`, `:17`, `:29`; `src/design/ListaAtencao.tsx:144`, `:166`; `src/design/SeloOrigem.tsx:72`; `src/design/FaixaPrevisao.tsx:159`; `src/exemplo/modo.ts:7` |
| Título Em Maiúsculas × Frase | 0 divergências (padrão Frase); caixa alta só por CSS | `src/casca/TrilhoLateral.tsx:122` |
| "Chega:" × "chega:" | 2 grafias | `src/paineis/MoldeDePainel.tsx:359`; `src/paineis/BlocosDoPainel.tsx:74` |
| Falta de dado — nomes para a mesma situação | 4 no mesmo painel: "aguardando implantação", "fonte ainda não ligada", "nenhuma ligada ainda", "lugar reservado… quando a fonte for ligada" | `src/design/textosDeEstado.ts:36`, `:14`, `:20`; `src/paineis/textos.ts:30`; juntos no mesmo cartão: `src/design/CartaoNumero.tsx:175` + `src/design/SeloOrigem.tsx:32` |
| Sistema de onde vem o dado | 3 nomes: "sistema dono", "sistema de origem", "fonte" | `src/design/ListaAtencao.tsx:144`; `src/design/textosDeEstado.ts:44`; `src/design/SeloOrigem.tsx:51` |
| "alerta" × "aviso" | usados como sinônimos, e "aviso" também é uma gravidade | `src/paineis/textos.ts:9`, `:28`; `src/casca/Topo.tsx:181`; `src/design/ListaAtencao.tsx:68` |
| "painel" × "dashboard" | 0 "dashboard" | — |
| "sair" × "encerrar" | botão sempre "Sair"; "encerrado/terminou" só em mensagem | `src/auth/Entrar.tsx:36`, `:255` |
| Botões sem verbo | 1 de 30 ("Sobre este painel…") | `src/paineis/textos.ts:4` |
| Mensagens de erro específicas e acionáveis | 20 de 29 | genéricas/sem saída: `src/auth/acesso.ts:55`, `src/design/textosDeEstado.ts:39`, `src/casca/TrilhoLateral.tsx:114`, `src/auth/ProvedorDeAcesso.tsx:38`, `src/dados/fonteDasFichas.ts:68`; técnicas: `src/auth/Entrar.tsx:211`, `src/auth/DefinirSenha.tsx:209`, `src/dados/fonteDasFichas.ts:62`, `:75` |
| Termos internos expostos | "[SUA META]" (3 pontos); código `Pnn.Fx.Iyy` no subtítulo da gaveta; "Q8, Q14, Q53, Q29…" em 6 campos de ficha (14 ocorrências) | `src/design/textosDeEstado.ts:62` → `src/design/CartaoNumero.tsx:162`, `src/design/TabelaIndicadores.tsx:162`, `src/paineis/MoldeDePainel.tsx:393`; `src/paineis/MoldeDePainel.tsx:378`; `docs/paineis/fichas/01.json:5`, `:130`, `04.json:125` mostrados por `src/paineis/MoldeDePainel.tsx:279`, `:361` |
| Inglês exposto | nas fichas: follow-up, lead, status, online, backup, ticket, OKRs (backup/status/e-mail/OKR são de uso corrente) | `docs/paineis/fichas/09.json:79`; `src/administracao/Administracao.tsx:5` |
| Data/moeda/número fora do pt-BR | formatação central em pt-BR (7 `Intl` em 2 arquivos; 0 `toLocale*` solto) | `src/design/formato.ts:19` |
| Divergências de formato | hora "08h" × duração "8 h"; sinal negativo "−" (cascata) × "-" (moeda/variação) | `src/design/LinhaDoDia.tsx:145` × `src/design/formato.ts:67`; `src/design/Cascata.tsx:29` × `src/design/formato.ts:34` |
| Abreviações | "mil", "mi", "bi", "R$" consistentes (mil com 1 casa, mi/bi com 2) | `src/design/formato.ts:35`–`:37` |
| Reticências | 100% com "…"; 0 "..." em texto | `src/casca/Topo.tsx:135` |
| Truncamento sem `title`/dica | 7 | `src/design/BarraDeMeta.tsx:46`; `src/design/LinhaDoDia.tsx:96`, `:97`; `src/design/ComparacaoLadoALado.tsx:88`; `src/paineis/CapaDaVisaoGeral.tsx:97`; `src/casca/TrilhoLateral.tsx:51`, `:122` |

## Linha de base

| Item | Dentro do padrão | Numerador / denominador (critério) |
|---|--:|---|
| 10 Componentes | **46%** | 19 de 41 botões/links do app usam estilo compartilhado (`.botao` 12, `.botao-leve` 3, `.botao-de-icone` 1, `SeletorEmPilulas` 1, `.item-do-trilho` 2) |
| 11 Ícones | **74%** | 35 de 47 pontos de desenho em 16/20/24 px (biblioteca única: 1/1) |
| 12 Estados | **56%** | 44 de 79 células aplicáveis de 12.1 com o estado presente |
| 13 Acessibilidade | **72%** | 62 de 86 verificações (conta abaixo) |
| 14 Textos | **69%** | 20 de 29 mensagens de erro acionáveis (capitalização de ação: 21/30 = 70%) |

Conta do item 13: imagens 1/1 + botões de ícone 5/5 + nome de campo 8/8 + rótulo visível 6/8 + erro ligado ao campo 0/6 + h1 5/13 + alvo ≥24 px 33/41 + movimento 4/4 = **62/86 = 72%**.

## Achados candidatos a etapa

**B-01 — Criar estado hover no botão primário.** Problema: `.botao` não muda ao passar o ponteiro (12 usos). Evidência: `src/index.css:38`. De → para: sem hover → `hover:` com tom do token de destaque. Aceite: a regra `.botao` contém `hover:`; ponteiro sobre "Entrar" muda o fundo.

**B-02 — Definir estado pressionado (active) nos botões compartilhados.** Problema: nenhum controle tem retorno ao clicar (0 `active:`). Evidência: `src/index.css:38`, `:46`, `:50`. De → para: 0 → `active:` em `.botao`, `.botao-leve`, `.botao-de-icone`. Aceite: `grep -c "active:" src/index.css` ≥ 3.

**B-03 — Dar estado desabilitado ao botão leve e ao de ícone.** Problema: só `.botao` tem `disabled:`. Evidência: `src/index.css:46`, `:50` × `:38`. De → para: → `disabled:opacity-50` e sem hover quando desabilitado. Aceite: botão `disabled` das 3 classes fica esmaecido.

**B-04 — Diferenciar botão de ícone ligado do hover.** Problema: "pressionado" usa a mesma cor do hover. Evidência: `src/casca/Topo.tsx:55`, `src/index.css:50`. De → para: `bg-realce` → fundo de destaque suave (`destaque-suave`/`destaque-texto`). Aceite: com o tema escuro ligado, o botão se distingue dos demais sob o ponteiro.

**B-05 — Sinalizar que o cartão de número abre detalhe.** Problema: cartão inteiro clicável sem hover nem foco no contorno (todos os números de entrada dos 13 painéis). Evidência: `src/design/CartaoNumero.tsx:121`. De → para: só área invisível → hover na borda + anel de foco no cartão. Aceite: passar o ponteiro muda o cartão; Tab desenha o anel em volta dele.

**B-06 — Não cortar o anel de foco da sanfona de perguntas.** Problema: `overflow-hidden` corta o anel de foco (NÃO VERIFICADO VISUALMENTE). Evidência: `src/paineis/MoldeDePainel.tsx:149`, `:156`. De → para: anel externo → `outline-offset` negativo nesse botão. Aceite: Tab na pergunta mostra o anel inteiro.

**B-07 — Manter Esc e foco dentro da gaveta após clicar no conteúdo.** Problema: o diálogo não é focável; o foco cai no `body`. Evidência: `src/design/Gaveta.tsx:78`, `:82`. De → para: → `tabIndex={-1}` no `role="dialog"`. Aceite: teste: clicar num texto da gaveta e teclar Esc fecha.

**B-08 — Fechar o popover de alertas fora, no Esc e ao navegar.** Problema: fica aberto ao clicar fora ou trocar de painel. Evidência: `src/casca/Topo.tsx:164`, `:173`. De → para: → fecha nos três casos e devolve o foco ao sino. Aceite: teste cobre os três casos.

**B-09 — Avisar quando a busca de painel não encontra nada.** Problema: Enter sem correspondência não faz nada. Evidência: `src/casca/Topo.tsx:82`. De → para: silêncio → texto "nenhum painel com esse nome". Aceite: digitar "xyz" + Enter mostra a mensagem.

**B-10 — Ampliar os links de texto das telas de entrada para 24 px.** Problema: 7 links/botões com ~16 px de altura. Evidência: `src/auth/Entrar.tsx:65`, `:108`, `:253`; `src/auth/DefinirSenha.tsx:93`, `:248`; `src/auth/PedidoDeLink.tsx:49`; `src/auth/PerdiAutenticador.tsx:58`. De → para: `text-xs … underline` solto → um componente `LinkDeTexto` com `min-h-6` e hover. Aceite: `grep -rn "font-semibold text-texto underline" src --include=*.tsx` = 0 fora do componente.

**B-11 — Ampliar o link "abrir no <fonte>" para 24 px.** Problema: alvo de ~17 px. Evidência: `src/design/SeloOrigem.tsx:67`. De → para: → `min-h-6`. Aceite: altura medida ≥ 24 px.

**B-12 — Pôr ícone ou forma no semáforo compacto.** Problema: no menu e em fontes o estado é só cor. Evidência: `src/design/Semaforo.tsx:34` (3 pontos de uso). De → para: bolinha única → forma/ícone por cor. Aceite: em escala de cinza os 4 estados se distinguem.

**B-13 — Dar h1 à tela Entrar.** Problema: a tela mais usada antes do painel não tem título. Evidência: `src/auth/Entrar.tsx:241`–`:246`. De → para: `p` "Painel de gestão…" → `h1` (mesmo visual). Aceite: teste: `getByRole("heading",{level:1})` em /entrar.

**B-14 — Dar h1 aos estados de página sem painel.** Problema: 7 telas/estados sem h1. Evidência: `src/App.tsx:28`; `src/auth/RotaProtegida.tsx:68`; `src/auth/PaginaInicial.tsx:30`; `src/paineis/PaginaPainel.tsx:21`. De → para: `EstadoVazio tamanho="pagina"` com título em `h1`. Aceite: cada estado tem exatamente 1 h1.

**B-15 — Definir o título da aba por tela.** Problema: todas as rotas se chamam "Promo 360". Evidência: `index.html:7` (0 `document.title`). De → para: → "<Painel> · Promo 360". Aceite: trocar de painel muda o título da aba.

**B-16 — Adicionar "pular para o conteúdo".** Problema: teclado percorre menu e topo antes do conteúdo. Evidência: `src/casca/Casca.tsx:73`. De → para: 0 → link visível no foco para o `main`. Aceite: primeiro Tab mostra o link; Enter foca o `main`.

**B-17 — Criar componente Campo com erro ligado.** Problema: 6 rótulo+campo repetidos, sem `aria-invalid` nem erro abaixo do campo. Evidência: `src/auth/PecasDaEntrada.tsx:14`; `src/auth/Entrar.tsx:38`; `src/auth/DefinirSenha.tsx:174`. De → para: JSX repetido → `Campo` (rótulo, erro abaixo, `aria-invalid`, `aria-describedby`). Aceite: senhas diferentes: erro aparece sob o 2º campo, com `aria-invalid="true"`.

**B-18 — Confirmar que a senha foi salva.** Problema: salva e volta para /entrar sem dizer nada. Evidência: `src/auth/DefinirSenha.tsx:235`. De → para: → aviso "Senha salva. Entre com a nova senha.". Aceite: mensagem visível após salvar.

**B-19 — Unificar os estados de permissão no EstadoVazio.** Problema: carregando/erro/sem permissão feitos à mão (bloco de erro idêntico 2×). Evidência: `src/auth/PaginaInicial.tsx:13`–`:30`; `src/auth/RotaProtegida.tsx:50`–`:68`. De → para: parágrafos soltos → `EstadoVazio`. Aceite: `grep -rn "Nada foi aberto" src --include=*.tsx` = 1 ocorrência.

**B-20 — Oferecer "tentar de novo" no erro do menu.** Problema: erro de permissões no menu sem ação. Evidência: `src/casca/TrilhoLateral.tsx:114`. De → para: → `acao={{aoAcionar: recarregarPermissoes}}`. Aceite: botão aparece e refaz a leitura.

**B-21 — Explicar o menu vazio.** Problema: sem painel liberado o menu fica em branco. Evidência: `src/casca/TrilhoLateral.tsx:115`. De → para: vazio → "nenhum painel liberado". Aceite: menu com 0 painéis mostra o texto.

**B-22 — Extrair o componente de valor com unidade.** Problema: 3 implementações, com unidade em tamanhos diferentes. Evidência: `src/design/CartaoNumero.tsx:52`; `src/paineis/BlocosDoPainel.tsx:117`; `src/design/FaixaPrevisao.tsx:92`. De → para: 3 → 1 `ValorComUnidade`. Aceite: `grep -rn "partesDoValor(" src --include=*.tsx` = 1.

**B-23 — Extrair o cabeçalho de bloco.** Problema: 4 implementações. Evidência: `src/paineis/BlocosDoPainel.tsx:39`; `src/paineis/CapaDaVisaoGeral.tsx:35`; `src/design/ListaAtencao.tsx:85`; `src/paineis/MoldeDePainel.tsx:76`. De → para: 4 → 1 `CabecalhoDeBloco`. Aceite: os 4 arquivos importam o mesmo componente.

**B-24 — Extrair a linha de lista.** Problema: 4 montagens de `.linha-de-lista`. Evidência: `src/design/ListaAtencao.tsx:120`; `src/paineis/BlocosDoPainel.tsx:68`, `:170`; `src/paineis/CapaDaVisaoGeral.tsx:90`. De → para: 4 → 1 `LinhaDeLista`. Aceite: `grep -rn "linha-de-lista" src --include=*.tsx` = 1.

**B-25 — Extrair a moldura das telas de entrada.** Problema: mesma casca copiada 3×. Evidência: `src/auth/Entrar.tsx:242`; `src/auth/DefinirSenha.tsx:241`; `src/auth/PerdiAutenticador.tsx:30`. De → para: 3 → 1 componente sobre `Superficie`. Aceite: a sequência `flex min-h-screen items-center justify-center p-6` aparece 1×.

**B-26 — Padronizar a altura dos controles do topo.** Problema: 36, 40 e 42 px na mesma linha. Evidência: `src/design/Seletor.tsx:29`; `src/index.css:50`; `src/casca/Topo.tsx:128`. De → para: 36/40/42 → 40 px (token de controle). Aceite: os controles do topo têm a mesma altura.

**B-27 — Unificar o alerta de erro da casca com o Aviso.** Problema: segundo estilo de alerta. Evidência: `src/casca/Casca.tsx:69`; `src/auth/PecasDaEntrada.tsx:6`. De → para: parágrafo próprio → `Aviso`. Aceite: `grep -rn "bg-erro-fundo" src --include=*.tsx` = 1.

**B-28 — Padronizar o traço e o tamanho dos ícones em disco.** Problema: glifos 21/22/29/58 px e traços 2,25/1,5 fora do padrão. Evidência: `src/design/ChipDeIcone.tsx:7`, `:65`. De → para: → 20/24 px (emblema mantém, como ilustração) e traço 2. Aceite: nos discos pequeno/médio/grande, glifo ∈ {20,24} e traço 2.

**B-29 — Capitalizar os rótulos de ação.** Problema: 9 de 30 em minúscula ("tentar de novo" × "Tentar de novo"). Evidência: `src/design/textosDeEstado.ts:53`; `src/paineis/textos.ts:16`, `:17`, `:29`; `src/design/ListaAtencao.tsx:144`, `:166`; `src/design/SeloOrigem.tsx:72`; `src/design/FaixaPrevisao.tsx:159`; `src/exemplo/modo.ts:7`. De → para: minúscula → Frase com inicial maiúscula. Aceite: `grep -rnE "TENTAR_DE_NOVO = .tentar|>\s*(ver|abrir|posso) " src` = 0.

**B-30 — Grafar "Chega:" de um só jeito.** Problema: "Chega:" e "chega:". Evidência: `src/paineis/MoldeDePainel.tsx:359`; `src/paineis/BlocosDoPainel.tsx:74`. De → para: → "Chega:". Aceite: `grep -rn "chega: {" src` = 0.

**B-31 — Usar um termo por situação de dado ausente.** Problema: 4 expressões no mesmo painel, 2 no mesmo cartão. Evidência: `src/design/textosDeEstado.ts:14`, `:36`, `:20`; `src/paineis/textos.ts:30`. De → para: → "aguardando ligação da fonte" (um termo). Aceite: `grep -rnE "fonte ainda não ligada|aguardando implantação|nenhuma ligada" src/design src/paineis` = 0.

**B-32 — Usar "sistema de origem" em toda a interface.** Problema: "sistema dono" é jargão interno. Evidência: `src/design/ListaAtencao.tsx:144`; `src/design/textosDeEstado.ts:44`. De → para: "abrir no sistema dono" → "Abrir no sistema de origem". Aceite: `grep -rn "no sistema dono" src --include=*.tsx` = 0.

**B-33 — Usar só "alerta".** Problema: "aviso" como sinônimo e como gravidade. Evidência: `src/paineis/textos.ts:9`, `:28`; `src/casca/Topo.tsx:181`; `src/design/ListaAtencao.tsx:68`. De → para: "avisos começam" → "alertas começam"; gravidade "aviso" → "informativo". Aceite: `grep -rn "os avisos" src` = 0.

**B-34 — Trocar "[SUA META]" por texto legível.** Problema: marcador de rascunho exposto em 3 pontos. Evidência: `src/design/textosDeEstado.ts:62`. De → para: "[SUA META]" → "Meta não definida". Aceite: `grep -rn "\[SUA META\]" src --include=*.ts --exclude=*.test.*` = 0.

**B-35 — Tirar códigos de decisão dos textos das fichas.** Problema: "Q8, Q14, Q53…" aparecem para quem usa (14 ocorrências em 6 campos). Evidência: `docs/paineis/fichas/01.json:5`, `:130`; `docs/paineis/fichas/04.json:125`; exibidos em `src/paineis/MoldeDePainel.tsx:279`, `:361`. De → para: remover os parênteses de código dos campos exibidos (conferir carga das fichas no banco). Aceite: 0 `\bQ[0-9]+\b` nos campos `quem_ve` e `regra` das 13 fichas.

**B-36 — Tirar o código de catálogo do subtítulo da gaveta.** Problema: "P07.F1.I01" não significa nada para quem usa. Evidência: `src/paineis/MoldeDePainel.tsx:378`. De → para: "código · grupo" → só o grupo. Aceite: subtítulo da gaveta não casa `P\d\d\.`.

**B-37 — Reescrever as mensagens de erro técnicas.** Problema: variáveis de ambiente e código de banco na tela. Evidência: `src/auth/Entrar.tsx:211`; `src/auth/DefinirSenha.tsx:209`; `src/dados/fonteDasFichas.ts:62`, `:75`. De → para: → "O sistema não está configurado. Avise o desenvolvedor.". Aceite: `grep -rn "VITE_SUPABASE" src/auth/*.tsx` = 0.

**B-38 — Dizer o que fazer nos erros genéricos.** Problema: erro sem próximo passo. Evidência: `src/design/textosDeEstado.ts:39`; `src/dados/fonteDasFichas.ts:68`; `src/auth/ProvedorDeAcesso.tsx:38`. De → para: "não foi possível carregar" → "Não foi possível carregar. Tente de novo em instantes.". Aceite: as 3 mensagens incluem uma ação.

**B-39 — Uniformizar hora e sinal negativo.** Problema: "08h" × "8 h" e "−" × "-". Evidência: `src/design/LinhaDoDia.tsx:145`; `src/design/Cascata.tsx:29`; `src/design/formato.ts:34`. De → para: → "8 h" e um só sinal, vindos de `formato.ts`. Aceite: teste de formato cobre os dois.

**B-40 — Mostrar o texto completo do que é truncado.** Problema: nomes cortados sem dica. Evidência: `src/design/BarraDeMeta.tsx:46`; `src/design/LinhaDoDia.tsx:96`; `src/design/ComparacaoLadoALado.tsx:88`; `src/paineis/CapaDaVisaoGeral.tsx:97`. De → para: → `title` com o texto inteiro. Aceite: nome de 80 caracteres exibe dica nos 4 pontos.

