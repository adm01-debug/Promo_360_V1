# Quadro de progresso — 250 etapas

Uma linha por etapa do `docs/plano/PLANO.md`. Quem executa atualiza a linha da própria etapa na mesma PR (passo 5 do `PROCEDIMENTO-DO-EXECUTOR.md`). `npx tsx scripts/conferir-progresso.ts` confere o quadro e entra no `npm run verificar`.

**Estados aceitos:** `a fazer`, `em curso`, `aguardando o dono`, `aguardando sistema dono`, `feita`. Etapa `feita` exige o link da PR.

**Travas registradas:**

- Nenhuma etapa de banco da F2 (033 a 062) começa enquanto a etapa 007 (troca das credenciais expostas em 23/12) estiver em `aguardando o dono`.
- Nenhuma publicação da tela (etapa 246) acontece antes de a etapa 010 (fichas fora do pacote público) estar `feita`.

| Etapa | Título | Fase | Onda | Estado | PR | Evidência |
|---|---|---|---|---|---|---|
| 001 | Fixar o procedimento-padrão do executor | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `docs/plano/PROCEDIMENTO-DO-EXECUTOR.md`; linha no mural a cargo do coordenador |
| 002 | Criar o registro de decisões e o quadro de progresso | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `npx tsx scripts/conferir-progresso.ts` → `250 etapas, 0 problemas` |
| 003 | Preparar o ambiente local e o banco descartável | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `scripts/db/subir.sh subir && scripts/db/subir.sh testar` → 6 itens `ok`; versão do projeto oficial não verificada (etapa 033 confere) |
| 004 | Criar o comando único `npm run verificar` | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `npm run verificar` → 8 passos `ok` em 17,8 s; fixture sem RLS sai com código 1; sem gitleaks no `PATH` o comando falha e diz como instalar |
| 005 | Decidir a CI no GitHub | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `docs/decisoes/0002-ci-no-github.md`: dono decidiu sem workflow (Q72, 23/12/2026); `ls .github/workflows` não existe |
| 006 | Proteger a `main` e fixar as convenções de PR | F0 | A | aguardando o dono | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `docs/decisoes/0003-protecao-da-main.md`: `main` sem proteção (404); gancho e convenções prontos; falta o dono liberar a regra no GitHub e o modelo em `.github/` |
| 007 | Trocar as credenciais expostas em 23/12 | F0 | A | aguardando o dono | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | roteiro em `docs/operacao/ROTEIRO-TROCA-DE-CREDENCIAIS.md`; `gitleaks --log-opts="--all"` → `no leaks found`; falta o dono trocar e informar data e hora (`docs/decisoes/0004`). **Trava a F2** |
| 008 | Incluir o banco na cópia de segurança externa da casa | F0 | A | aguardando o dono | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | desenho em `docs/operacao/COPIA-DE-SEGURANCA.md` e `docs/decisoes/0005`; depende da 007 e da credencial somente-leitura; pedido ao coordenador redigido, sem resposta; primeira cópia não confirmada |
| 009 | Gerar o catálogo de indicadores e alertas a partir das fichas | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `npm run catalogo:gerar` → `13 fichas, 642 indicadores, 274 alertas`; 77 números de entrada; nenhum código repetido |
| 010 | Tirar o texto das fichas do pacote público da tela | F0 | A | aguardando o dono | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | código no lado seguro: `npm run build && npx tsx scripts/conferir-pacote.ts` → `0 trechos de ficha em dist/` (antes: 3); porta do banco pronta (lote F2-4, [#19](https://github.com/adm01-debug/Promo_360_V1/pull/19)): `config.ficha_painel`, `api.painel(n)` e a carga das 13 fichas; `npm run db:testar` → `api/painel.sql` 24 itens ok e `api/painel_conteudo.sh` 17 itens ok; tela com a origem `banco`. Falta o dono liberar o lote F2-4 e confirmar a opção em `docs/decisoes/0006`. **Trava a publicação (246)** |
| 011 | Decidir a hospedagem da tela | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | `docs/decisoes/0007-hospedagem.md`: dono decidiu Cloudflare (Q71, 23/12/2026); `npm run preview` devolve 200 em `/painel/gravacao`; nenhum serviço criado; publicação só na 246, depois da 010 |
| 012 | Levar a base atual para a estrutura de pastas da espinha | F0 | A | feita | [#12](https://github.com/adm01-debug/Promo_360_V1/pull/12) | 4 arquivos renomeados com `git mv`; `src/lib` e `src/paginas` não existem; só `src/dados/` importa o supabase-js; `docs/plano/ESTRUTURA.md` |
| 013 | Definir os tokens de design nos dois temas | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/tokens.test.ts` → 4 testes ok (mesma lista nos dois temas); `grep -rnE "#[0-9a-fA-F]{3,8}\|rgb\(" src --include=*.tsx` vazio; `docs/design/TOKENS.md`; imagens em `docs/design/conferencia-visual/` |
| 014 | Fixar tipografia, números tabulares e formatos | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/formato.test.ts` → 16 testes ok (`null → "sem dado"` em cada função); Inter pelo pacote `@fontsource-variable/inter` 5.3.2 (dependência nova): +133,5 kB de fonte em `dist/` (2 arquivos `.woff2`, latino e latino estendido); pedidos de rede só à própria origem (`CONFERENCIA.md`) |
| 015 | Construir o fundo com profundidade e a superfície de vidro | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/Superficie.test.tsx` → 5 testes ok (`data-vidro="desligado"` troca a classe para a sólida); por Q91 o "vidro" é o cartão sólido do Kinora, sem desfoque; contraste texto × superfície nos dois temas em `scripts/conferir-contraste.ts`; imagens dos modos em `docs/design/conferencia-visual/`; gravação de desempenho NÃO VERIFICADA (sem perfilador nesta sessão) |
| 016 | Adotar uma biblioteca de ícones e o logotipo oficial | F1 | A | aguardando o dono | https://github.com/adm01-debug/Promo_360_V1/pull/13 | ícones: `lucide-react` 1.96.0 (dependência nova), `grep -rln "lucide-react" src` → só `src/design/icones.ts`; `iconesDosPaineis.ts` com 13 entradas conferidas contra `PAINEIS` (5 testes ok); `dist/` +0,3 kB de JS nesta etapa; **logotipo oficial não entregue**: `Marca` segue neutra, pedido em `docs/decisoes/0008-logotipo.md` |
| 017 | Criar os componentes de estado: `Pilula`, `Semaforo` e `SeloOrigem` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/estados.test.tsx src/design/estado.test.ts` → 17 testes ok: `Semaforo` sem cor fica cinza com "sem dado"; `SeloOrigem` sem fonte não mostra hora; cada estado tem ícone e texto; `src/paineis/estado.ts` movido com `git mv` para `src/design/estado.ts` |
| 018 | Criar o `EstadoVazio` e o esqueleto de carregamento | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/EstadoVazio.test.tsx` → 7 testes ok: cinco variantes com o texto certo; `sem-permissao` não renderiza `children`; `erro` com `role="alert"`; carregando com `role="status"`; `grep -rn "sem dado" src --include=*.tsx` só em testes (o texto vive em `textosDeEstado.ts`) |
| 019 | Criar o `CartaoNumero` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/CartaoNumero.test.tsx` → 7 testes ok: `valor={null}` mostra "sem dado" sem comparação nem meta; `meta="sua-meta"` mostra "[SUA META]"; `menor-melhor` com alta fica crítico; Enter e Espaço chamam `aoAbrir` (botão nativo); imagem dos sete estados no catálogo (`docs/design/conferencia-visual/`) |
| 020 | Preparar o tema dos gráficos e a `Tendencia` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/Tendencia.test.tsx` → 8 testes ok: `null` no meio gera dois traços; série curta mostra "histórico em formação"; `tema.ts` difere no claro e no escuro; `grep -n "recharts" package.json` vazio; `docs/decisoes/0009-graficos.md` |
| 021 | Criar a `FaixaPrevisao` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/FaixaPrevisao.test.tsx` → 6 testes ok: três selos com o texto certo; sem `faixa` cai em `EstadoVazio` sem número isolado; `acerto={null}` mostra "acerto ainda não medido"; "previsão" visível em todo estado `ok` |
| 022 | Criar a `TabelaIndicadores` e a `ListaAtencao` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/listas.test.tsx` → 11 testes ok: 10 itens viram 7 e "mais 3 em Alertas"; mesma `causa` vira um; ordenar por valor deixa sem dado no fim; cabeçalhos e linhas por teclado; `grep -rniE "exportar\|baixar\|imprimir\|copiar tudo" src/design` vazio |
| 023 | Criar a `Gaveta` de detalhe | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/Gaveta.test.tsx` → 8 testes ok: Esc fecha e devolve o foco ao botão de origem; Tab não sai da gaveta; abrir leva o endereço a `?detalhe=P07.F1.I01` e voltar fecha; `sem-permissao` não renderiza `children` |
| 024 | Criar `BarraEtapas`, `Cascata` e `MapaCalor` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/desenhos.test.tsx` → 9 testes ok: `BarraEtapas` mantém a ordem e marca um só gargalo; `Cascata` com passo nulo mostra "sem dado" e não desenha o total; `MapaCalor` com célula nula não usa a cor do zero; os três dizem o estado em texto |
| 025 | Criar a `LinhaDoDia` e a `LinhaDoPedido` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/linhas.test.tsx` → 9 testes ok: quatro estados com rótulo e padrão distintos; trilha `indisponivel` sem trechos; sem escala aparece "escala não cadastrada"; `LinhaDoPedido` com etapa nula mostra "aguardando implantação" |
| 026 | Criar a `ComparacaoLadoALado` | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/ComparacaoLadoALado.test.tsx` → 8 testes ok: grupo de 4 sem posição e com aviso; amostra 19 sem posição; cinco pessoas geram erro (máximo 4); valor nulo vira "sem dado" e vai para o fim |
| 027 | Trocar a barra lateral pelo trilho compacto | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/casca/TrilhoLateral.test.tsx` → 9 testes ok: 13 painéis em cinco grupos na ordem de `PAINEIS`; sem Rentabilidade o item e o endereço somem da marcação; seta para baixo move o foco; carregando mostra esqueleto e erro mostra aviso sem itens; por Q91 a barra é a do Kinora (aberta com ícone e nome, recolhível em trilho de ícones) |
| 028 | Montar o topo: empresa, período, nível, tema e saída | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/casca/Topo.test.tsx` → 14 testes ok: trocar o período muda o endereço e sobrevive a recarregar; sem lista só "Todas as empresas" e a nota; migalhas com três níveis e "empresa" limpa os outros dois; botão de tema com `aria-pressed` grava a escolha; `src/casca/filtros.ts` movido com `git mv` para `src/dados/useRecorte.ts`; lista de empresas espera a F2 (etapa 037) |
| 029 | Fechar a acessibilidade do sistema de design | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/acessibilidade.test.tsx` → 51 testes, zero violação (axe-core 4.14 pela `vitest-axe`, dependência de teste nova); `npx tsx scripts/conferir-contraste.ts` → `78 pares conferidos; 0 abaixo do mínimo` (entrou no `npm run verificar`); `docs/design/ACESSIBILIDADE.md`; roteiro de teclado no navegador em `CONFERENCIA.md`; entrar e sair de verdade NÃO VERIFICADOS (exigem conta real) |
| 030 | Publicar o catálogo interno de componentes | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/design/catalogo` → 8 testes ok (19 seções, faixa "demonstração de componentes — não são números da empresa", sem perfil dev → "sem permissão", axe nos dois temas); `npx tsx scripts/conferir-pacote.ts` → `0 trechos de página de desenvolvimento em dist/`; rota `/dev/componentes` só existe em `npm run dev`; PARCIAL: o perfil `ehDev` em `src/auth/permissoes.ts` não foi criado (pasta da F2, fora do alcance desta fase) — o componente já aceita `podeVer` |
| 031 | Refazer a `Casca` e a `PaginaPainel` com os componentes novos | F1 | A | em curso | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx vitest run src/paineis src/casca` → 87 testes ok: os 13 endereços com título, cinco cartões, nenhum valor e nenhuma classe de tom `ok`; painel não liberado mostra "sem permissão" sem revelar o nome; `grep -rn "className=\"cartao" src/paineis src/casca` vazio; cinco números + "ver todos" (`docs/decisoes/0010-cinco-numeros.md`, aguardando o dono); o teste de "nenhum dígito" desconta o texto da própria ficha (ex.: "próximas 13 semanas"); descer de nível por clique espera a primeira linha com setor/pessoa (F6); imagens na etapa 032 |
| 032 | Conferir a tela por imagem contra a referência e o protótipo | F1 | A | aguardando o dono | https://github.com/adm01-debug/Promo_360_V1/pull/13 | `npx tsx scripts/capturar-telas.ts` → 16 imagens (8 telas, claro e escuro) em `docs/design/conferencia-visual/` e roteiro de teclado com 0 falhas; `CONFERENCIA.md` sem linha "corrigir" em aberto, contra o Kinora (Q91/Q92 no lugar do MO CRM); `docs/decisoes/0011-aprovacao-visual.md` aguardando o dono; tela de entrada com formulário e sessão real NÃO VERIFICADAS (sem conta) |
| 033 | Montar o Postgres descartável e o executor de testes | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | `npm run db:subir && npm run db:aplicar` → código 0; teste reprovado faz `db:testar` sair com código 1; após `teste.entrar_como(id, 'aal1')`, `auth.jwt()->>'aal'` = `aal1`; `DB_HOST` de fora é recusado pela trava; versão do Postgres de produção NÃO VERIFICADA (sem acesso; passo 2 do roteiro de produção) |
| 034 | Fixar o padrão de migration, verificação, reversão e aplicação em produção | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | `node scripts/db/conferir-migrations.mjs` → `21 migrations, 0 problemas`; migration falsa sem irmão → 4 problemas, código 1; `aplicar.sh --ida-volta` → `ida e volta completas`; roteiro com as quatro seções; tabela "Lotes de migration" abaixo |
| 035 | Criar extensões, esquemas, GRANTs de base e a exigência de duas etapas | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `guardas/catalogo.sql` 12 itens ok (RLS e `duas_etapas` em toda tabela, nada para `anon`, nada em `public`) |
| 036 | Expor só o esquema `api` e gerar os tipos da tela | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | `so_api.sh` → nove linhas `406 PGRST106` e `api` nunca 406; `npm run db:tipos:conferir` → `tipos em dia`, e reprova depois de edição à mão; CLI `supabase` 3.8.0 como dependência de desenvolvimento; ajuste "Esquemas expostos" em produção fica no lote F2-1 |
| 037 | Criar `nucleo.unidade`, `empresa_emissora`, `setor` e `cargo` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `nucleo/estrutura.sql` 17 itens ok |
| 038 | Criar `nucleo.pessoa_ref` com a chave única do colaborador | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `nucleo/estrutura.sql` e pela guarda de colunas de dado pessoal |
| 039 | Criar `nucleo.posto_ref` e `nucleo.cobertura_ref` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `nucleo/estrutura.sql` |
| 040 | Criar `nucleo.escala_ref` e a regra "escala não cadastrada" | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `nucleo/escala.sql` 9 itens ok |
| 041 | Criar `nucleo.feriado_ref` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `nucleo/calendario.sql` |
| 042 | Criar as funções de dias úteis e de horas úteis | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `nucleo/calendario.sql` 24 itens ok |
| 043 | Aplicar o lote F2-1 em produção (fundação e núcleo) | F2 | A | aguardando o dono | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | lote pronto em `docs/plano/APLICACAO-EM-PRODUCAO.md` (sete migrations, ordem, md5, conferência e reversão); nada aplicado; falta `APROVADO lote F2-1` do dono e a etapa 007 |
| 044 | Criar `acesso.perfil` e `acesso.usuario` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `acesso/usuario.sql` 21 itens ok |
| 045 | Criar as funções de perfil e exigir duas etapas dentro da RLS | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `acesso/usuario.sql` e pela matriz de acesso |
| 046 | Criar `acesso.permissao_painel` e `acesso.pode_ver_painel(int)` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `acesso/permissoes.sql` 27 itens ok |
| 047 | Criar `acesso.permissao_dado_sensivel` e `api.minhas_permissoes()` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `acesso/permissoes.sql` |
| 048 | Criar `acesso.registro_acesso` e o pedido de troca do autenticador | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `acesso/registro.sql` 15 itens ok |
| 049 | Aplicar o lote F2-2 e criar o master e o desenvolvedor | F2 | A | aguardando o dono | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | lote pronto em `docs/plano/APLICACAO-EM-PRODUCAO.md` (cinco migrations e os passos de autenticação, master e dev); nada aplicado, nenhuma conta criada; falta `APROVADO lote F2-2` do dono, com o nome do desenvolvedor |
| 050 | Ler as permissões do banco e esconder menus e rotas | F2 | A | em curso | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | lógica e rotas prontas: `src/auth/permissoes.test.tsx` 13 testes ok ({7, 13} → 2 painéis sem Administração; rentabilidade sem permissão registra `negado`; erro na consulta não abre nada; dono 13 painéis, dev só Sistemas). Falta: menu da casca receber as permissões de forma explícita (pasta da F1), imagens claro/escuro e o lote F2-2 em produção |
| 051 | Criar `config.parametro` e `config.historico_alteracao` com gatilho | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `config/parametro.sql` 24 itens ok (histórico só de acréscimo, até para `service_role`) |
| 052 | Criar `config.meta`, `config.limite_alerta` e `config.destinatario_aviso` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `config/metas_chaves_posto.sql` 27 itens ok |
| 053 | Criar `config.chave` com os cinco blocos jurídicos desligados | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; oito chaves (espinha, seção 6; o título da etapa fala em cinco), nenhuma ligada; ligar sem parecer e termo falha |
| 054 | Criar `config.regra_posto` e `config.excecao_pessoa` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; coberto por `config/metas_chaves_posto.sql` |
| 055 | Criar as RPCs `api.admin_*` | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `api/admin.sql` 21 itens ok (18 funções; leitor, só a senha e conta desativada recebem 42501 em todas; dev não liga nem desliga chave, Q74); tipos regenerados |
| 056 | Carregar os valores iniciais decididos pelo dono | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; 28 parâmetros com fonte (Q82 15 e 30 min; Q84; Q85; Q78; Q79; Q81; Q89) e 4 destinatários por papel; reaplicar não sobrescreve |
| 057 | Carregar a régua do manual (DD-159 e seções 7.1 e 7.2) | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; 27 parâmetros (DD-159 com sete linhas); nenhuma chave `ponto.*` (Q83); a confirmar: `ia.resumo_guarda_dias` e `visao.video_guarda_dias` |
| 058 | Tratar autenticador perdido, sessão expirada e acesso revogado | F2 | A | em curso | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | lógica pronta: `recuperacao.test.tsx` 8 testes e `provedor.test.tsx` 4 testes ok (pedido registrado uma vez; 401 avisa a sessão; `/entrar` guarda a origem; `ativo = false` sai sozinho; inatividade com relógio falso). Falta: imagens das três telas claro/escuro, a tela da administração que atende os pedidos e os lotes F2-2 e F2-3 em produção |
| 059 | Fixar as regras de cor do semáforo e do envelhecimento | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; `config/semaforo_retencao.sql` 20 itens ok (540 combinações sem dado, nenhuma verde; crítico aberto é vermelho; amarelo vence em 5 dias úteis) |
| 060 | Declarar a política de retenção e de tamanho do banco | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | irmão `.verify.sql` só com `ok`; ida e volta sem sobra; sete objetos com prazo e fonte; `config.uso_do_banco()` só para dono e dev; banco descartável em 12 MB; orçamento em `docs/banco/ORCAMENTO-DE-ESPACO.md` é estimativa (produção NÃO VERIFICADA) |
| 061 | Fechar a suíte de RLS com os sete personagens | F2 | A | feita | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | `npm run db:testar` → `15 arquivos de teste, 330 itens ok, nenhum reprovado`; matriz com 84 sondas × 8 personagens; objeto sem linha reprova; mutação (tirar `duas_etapas` de `acesso.permissao_painel`) reprova a matriz e a guarda; `docs/banco/MATRIZ-DE-ACESSO.md` gerado |
| 062 | Aplicar o lote F2-3 e encerrar a fase | F2 | A | aguardando o dono | [#14](https://github.com/adm01-debug/Promo_360_V1/pull/14) | lote pronto em `docs/plano/APLICACAO-EM-PRODUCAO.md` (nove migrations); nada aplicado; falta `APROVADO lote F2-3` do dono, depois dos lotes F2-1 e F2-2 |
| 063 | Escrever o contrato de indicadores | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `docs/contratos/indicadores-360/LEIAME.md` com as cinco seções; `npx vitest run scripts/conferir-contrato.test.ts` → 2 testes ok (0 códigos desconhecidos, nenhum número de negócio nos exemplos); bate com o `_modelo.md` já publicado; falta a aprovação do dono em comentário na PR |
| 064 | Criar o esquema de validação do contrato | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/064_validar_carga.sql` → 15 itens ok (carga válida aceita; os cinco motivos reproduzidos; `cpf` → `dado_proibido`; `authenticated` sem `EXECUTE`); esquema JSON em `supabase/contratos/`; nasce o mínimo de `medida.indicador` (a 085 completa); lote F3-1 pronto, nada aplicado em produção |
| 065 | Criar `ingestao.fonte` e `ingestao.contrato` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/065_fonte.sql` → 13 itens ok (leitor lê 0, master com `aal2` lê as 18; `ativa` = 0; RLS nas duas tabelas; nenhuma coluna guarda segredo); 17 sistemas donos e a fonte interna `promo360`, todos desligados; Q77 gravada em `modo_assinatura`; lote F3-1 pronto, nada aplicado |
| 066 | Guardar a chave de leitura de cada fonte no Vault | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/066_vault.sql` → 7 itens ok (a rotina lê o segredo de teste; `authenticated` e `service_role` recebem 42501); view do Vault conferida na versão instalada (`supabase_vault` 0.3.2: `vault.decrypted_secrets`); procedimento em `docs/operacao/chaves-das-fontes.md`; nenhuma chave gravada; falta o dono gravar cada chave em produção e o desenvolvedor revisar a rotação |
| 067 | Criar `ingestao.execucao_coleta`, `ingestao.rejeitado` e a fila de itens aceitos | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/067_registros.sql` → 11 itens ok (motivo fora da lista recusado pela restrição; RLS nas três tabelas; `rejeitado` sem coluna de carga livre; fila pendente lida pelo índice parcial `item_aceito_pendente`); acrescentado o motivo `tipo_nao_aceito` para aviso de tipo fora da lista (etapa 074); lote F3-1 pronto, nada aplicado |
| 068 | Implementar o disparo de `ingestao.coletar(fonte)` com `pg_net` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/068_coletar.sql` → 12 itens ok (fonte inativa: 0 linhas e 0 requisições; fonte ativa: 1 linha `pendente` com `pedido_net_id`; segunda chamada não dispara; a chave não aparece em `execucao_coleta`); chamada de verdade contra o simulador em `069_coleta_simulador.sh`; assinatura do `pg_net` 0.20.4 conferida no irmão de verificação; lote F3-1 pronto, nada aplicado |
| 069 | Recolher a resposta assíncrona do `pg_net` e tratar erro | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/069_recolher.sql` → 13 itens ok (200 segue para a validação; 500 e 401 → `erro_http`; estouro → `tempo_esgotado`; conexão derrubada e pedido perdido → `sem_resposta`; nenhuma pendente além de 2 × o tempo limite; erro curto, sem corpo; 401 marca a fonte); os quatro desfechos reproduzidos de verdade no simulador (`069_coleta_simulador.sh`); lote F3-1 pronto, nada aplicado |
| 070 | Validar a carga contra o contrato e separar aceitos de rejeitados | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/070_processar_carga.sql` → 16 itens ok (carga mista 2 aceitos + 2 recusados; versão desconhecida → `contrato_invalido` com 0 aceitos; carga vazia com sinal de vida → `ok`, 0 itens; valor nulo não vira zero; o corpo sai do banco depois de processado); `069_coleta_simulador.sh` → 12 itens ok com o `pg_net` chamando o simulador; `n_amostra` limitado a 9 dígitos na 064; lote F3-1 pronto, nada aplicado |
| 071 | Agendar as rotinas `coleta-<fonte>` de 1 minuto, escalonadas | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/071_agenda.sql` → 11 itens ok (rotina só para fonte ativa; agendar de novo não duplica; fonte desativada some na hora); 10 minutos de verdade com 2 fontes no simulador (`ferramentas/simulador-fonte/medir.sh 10`): 10 coletas ok por fonte (1 por minuto), 0 pares no mesmo segundo, no máximo 1 sessão da rotina por vez, 20 execuções `succeeded` no `pg_cron` 1.6.4; a rotina espera a resposta e valida na mesma rodada; lote F3-1 pronto, nada aplicado |
| 072 | Garantir idempotência e ordem na aplicação dos itens | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/072_ordem.sql` → 11 itens ok (mesma carga 3 vezes = 1 item na fila e 0 recusados; t2 antes de t1 → vale t2 e t1 vai para `rejeitado` como `mais_velho_que_aplicado`; duplicar a chave falha); tamanho estimado de `ultimo_aplicado` na PR; lote F3-1 pronto, nada aplicado |
| 073 | Tratar relógio, fuso e dado atrasado | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/073_relogio.sql` → 10 itens ok (23:30 de São Paulo cai no dia certo, não no dia UTC; sem fuso → `esquema_invalido`; 5 min à frente → `relogio_no_futuro`; item de período fechado entra com `chegou_atrasado`; desvio de relógio é mediana); nenhuma coluna `timestamp` sem fuso em `ingestao`; a reabertura do dia é da etapa 088; lote F3-1 pronto, nada aplicado |
| 074 | Criar `ingestao.evento_recebido` e `ingestao.registrar_evento` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/074_evento.sql` → 17 itens ok (mesmo `evento_id` 5 vezes = 1 linha e 4 `repetido`; tipo fora da lista não grava corpo e gera `rejeitado`; `contato.*` e `fornecedor.chave_pix.*` nunca entram; corpo com dado pessoal é recusado; `authenticated` sem `EXECUTE`; RLS ligada); porta `api.registrar_evento` só para a chave de serviço (matriz: 88 itens ok); lote F3-2 pronto, nada aplicado |
| 075 | Construir a edge function `receber-aviso` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `supabase/functions/receber-aviso/index.test.ts` → 13 testes ok (válida → 200; inválida → 401; fora da janela → 401; mesmo evento 2 vezes → 200 e 1 linha; envelope inválido → 422); `ingestao/075_receber_aviso.sh` → 11 itens ok contra o PostgREST local (20 chamadas: mediana 4,5 ms, pior 6,7 ms); kit 0.19.31 por `vendor-sync` (`check-promo-tarefas: ok`); nenhum segredo no código; função NÃO publicada (lote F3-2) |
| 076 | Definir segredos por produtor, modo de assinatura e o cadastro como destino | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `docs/integracao/destino-de-eventos.md` com uma linha por produtor (12 donos de evento), tipos sem curinga e o texto do pedido; `ingestao/076_modo_assinatura.sql` → 9 itens ok (fonte em `estrito` recusa aviso sem carimbo; `transicao` aceita até a data de fim); decisão Q77 já está em `docs/MELHORIAS-E-DECISOES.md`; nenhum pedido no mural (sai na F5); falta o dono dar a data de fim da transição |
| 077 | Criar `ingestao.saude_fonte`: sinal de vida separado de movimento | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/077_saude.sql` → 13 itens ok (sinal de vida com carga vazia → `viva_sem_movimento`; sem sinal há 16 min → `muda`; fonte desligada → `aguardando_implantacao`, mesmo com falhas; sem o painel 13 lê 0 linhas); tabela estado × cor no cabeçalho da migration e na PR; lote F3-2 pronto, nada aplicado |
| 078 | Agendar a rotina `saude-fontes` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/078_saude_rotina.sql` → 11 itens ok (`saude-fontes` em `*/5 * * * *`; coleta parada muda o estado na 2ª rodada; só grava código que existe em `medida.indicador`, 0 órfãos); 6 rodadas seguidas `succeeded` no `pg_cron` em 30 minutos (`docs/validacao/idade-do-dado.md`); lote F3-2 pronto, nada aplicado |
| 079 | Criar o mapa de chaves entre os sistemas | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/079_chaves.sql` → 15 itens ok (chave conhecida resolve; desconhecida gera `rejeitado` com `chave_nao_casa`; nome igual ao de um colaborador não resolve; coordenador lê 0 linhas); `ingestao.mapa_chave` só tem `tipo, fonte, chave_na_fonte, chave_mestra, origem, valido_desde` (conferido no irmão de verificação; `\\d` na PR); lote F3-2 pronto, nada aplicado |
| 080 | Construir o simulador local de fonte | F3 | B | feita | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `npm run simulador` e os modos (`boa`, `vazia`, `lenta`, `erro500`, `invalida`, `fora_de_ordem`, `repetida`, `silencio`, `/caso/<nome>`) em `ferramentas/simulador-fonte/`; trava com `SUPABASE_URL` do projeto oficial; usado de verdade pelos testes `069_coleta_simulador.sh` e pela medição (`medir.sh`) |
| 081 | Montar o conjunto de casos de contrato | F3 | B | feita | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | 15 casos em `supabase/tests/contrato/casos/`, todos com `esperado`; `contrato/081_contrato.sh` → 15 de 15 batem com o esperado por `ingestao.processar_carga`; `src/dados/contrato.test.ts` → 19 testes ok, os mesmos 15 arquivos contra o esquema JSON: esquema e SQL discordam em 0 casos |
| 082 | Contar chamadas de edge function e uso do `pg_net` contra o teto | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/082_uso.sql` → 12 itens ok (100 eventos de teste = `chamadas_receber_aviso` 100; projeção 100 ÷ 10 × 31 = 310; teto lido de `config.parametro` e limite de `config.limite_alerta`, regra `A-P13-G0-15`: mudou lá, muda a marca; sem o painel 13 lê 0 linhas); lote F3-3 pronto, nada aplicado; o teto de 500 mil está como `a_confirmar` |
| 083 | Agendar a rotina `limpeza-ingestao` | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `ingestao/083_limpeza.sql` → 16 itens ok (sai o que passou do prazo; item não aplicado e aviso não processado ficam; `evento_id` antigo continua barrando repetição; coletas viram resumo por dia antes de sair; sem prazo cadastrado a limpeza falha); prazos lidos de `config.politica_retencao` (10 objetos, listados na verificação); o dono aprova os prazos; lote F3-3 pronto, nada aplicado |
| 084 | Medir "até 1 minuto" de ponta a ponta: idade do dado por fonte | F3 | B | aguardando o dono | [#22](https://github.com/adm01-debug/Promo_360_V1/pull/22) | `docs/validacao/idade-do-dado.md`: 30 minutos no simulador, 30 coletas ok por fonte, do fato ao dado disponível mediana 0,23 s e pior caso 0,99 s (na tela, cerca de 30 s em média entre coletas); `ingestao/084_saude_fontes.sql` → 8 itens ok (0 linhas sem o painel 13); `useSaudeFontes.test.ts` → 12 testes ok; imagens do `SeloOrigem`: NÃO VERIFICADO (sem tocar `src/design/`); lote F3-3 pronto, nada aplicado |
| 085 | Carregar o catálogo `medida.indicador` a partir das fichas | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `085_catalogo.sql` → 11 itens ok (719 códigos: 642 indicadores + 77 de entrada; leitura por painel; ninguém altera pela sessão); carga gerada das fichas (`npm run catalogo:conferir`); as fichas não trazem unidade, sentido, fonte nem agregação em campo próprio: 19 códigos declarados em `docs/paineis/catalogo/atributos.json`, os demais ficam sem unidade e com sentido neutro; lote F4-1 preparado, não aplicado |
| 086 | Criar `medida.recorte`: empresa, três níveis e recortes de negócio | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `086_recorte.sql` → 10 itens ok (mesmo recorte = mesmo identificador; pessoa, setor e empresa fora do núcleo recusados com 23503; "todas" e cada empresa são recortes distintos; sem permissão de dado sensível de pessoa o nível pessoa não aparece); lote F4-1 preparado, não aplicado |
| 087 | Criar `medida.valor_atual` e `medida.gravar_lote` | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `087_valor.sql` → 14 itens ok (3 itens viram 3 valores com fonte e hora; nulo fica `sem_dado`, nenhum zero como sem dado; leitura mais velha não entra; sem fonte ou sem hora falha com 23502; sem o painel não lê; sessão de usuário não executa o motor). Desvio registrado: indicador sem leitura não ganha linha `aguardando_implantacao` em `valor_atual` (a coluna `fonte` é obrigatória e as fichas não dizem a fonte de cada código); quem devolve esse estado é `api.indicadores` (106); lote F4-1 preparado, não aplicado |
| 088 | Criar `medida.serie_diaria` | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `088_serie.sql` → 10 itens ok (3 dias de dado + 1 sem dado = 3 linhas; item atrasado altera só o dia dele e marca `reaberto_em`; nada antes de `ligada_em`; nível pessoa só para indicador marcado). Estimativa (conta, não medição): 719 códigos × 3 recortes médios × 30 dias ≈ 65 mil linhas/mês no teto; a ~250 bytes por linha com índices, ≈ 16 MB/mês e ≈ 195 MB em 12 meses se TODOS os códigos tiverem dado todo dia; lote F4-1 preparado, não aplicado |
| 089 | Criar as funções de mediana e pior caso | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `089_mediana.sql` → 10 itens ok (caso extremo não desloca a mediana; pior caso = extremo conforme o sentido; amostra abaixo do mínimo → `historico_em_formacao` com `n_amostra` à vista; média em indicador de tempo falha com 23514); mínimo vem de `config.parametro` (`medida.amostra_minima_padrao`, estado a confirmar, vazio = sem mínimo) ou da coluna `amostra_minima`; lote F4-1 preparado, não aplicado |
| 090 | Criar as funções de horas e dias úteis | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `090_horas_uteis.sql` → 9 itens ok (calendário vazio devolve a marca e nenhum número; setor sem escala usa 08h–18h marcado "escala não cadastrada"; escala do setor com intervalo; feriado municipal só na unidade dele); casos do kit continuam em `nucleo/calendario.sql` (24 itens). Conflito do plano: `nucleo.horas_uteis_entre` já existe desde a 042 com o 3º argumento = unidade; a conta por setor entrou como `nucleo.horas_uteis_do_setor`; lote F4-1 preparado, não aplicado |
| 091 | Comparar com o período anterior e com a meta; marcar "histórico em formação" | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `091_comparacao.sql` → 11 itens ok (fonte ligada há 10 dias → `historico_em_formacao` com a data em que a comparação passa a existir; meta em branco → `sem_meta` sem percentual; "menor é melhor" que caiu → `melhor`; mês em curso compara com o mesmo número de dias úteis; período padrão vem de `config.parametro`); lote F4-1 preparado, não aplicado |
| 092 | Implementar `medida.recalcular` e a rotina `recalculo-medidas` | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `092_recalculo.sql` → 12 itens ok (rotina a cada minuto; item aceito vira valor em uma rodada, em menos de 1 minuto do `gerado_em`; subida de nível e "todas as empresas" só para somável; mediana não é somada); `092_recalculo_concorrencia.sh` → 4 itens ok: duas chamadas simultâneas, uma sai `ocupada`, 5.000 itens aplicados uma vez só em 4.202 ms. Desvios registrados: marca d´água em `medida.rodada` (não em `config.parametro`, que geraria histórico por minuto); consolidado de mediana vem do item "todas" da fonte (o painel não guarda os casos brutos); lote F4-1 preparado, não aplicado |
| 093 | Criar `medida.estado_semaforo` e a rotina `semaforo-envelhecer` | F4 | B | aguardando o dono | [#23](https://github.com/adm01-debug/Promo_360_V1/pull/23) | `093_semaforo.sql` → 15 itens ok (sem leitura, valor nulo ou sem meta → cinza, nunca verde; no 5º dia útil em amarelo continua amarelo e no 6º vira vermelho com o motivo; feriado no meio não conta; toda linha com fonte e hora; leitura por painel). Desvio registrado: a tolerância vem de `config.parametro` (`config.limite_alerta` é por regra de alerta, não por painel); o tempo mínimo antes de trocar de cor (sugestão da ficha 01) não foi implementado; lote F4-1 preparado, não aplicado |
| 094 | Carregar `alerta.regra` a partir das fichas, com tipo de regra | F4 | B | a fazer | — | — |
| 095 | Criar `alerta.ocorrencia`, o avaliador e a rotina `avaliar-alertas` | F4 | B | a fazer | — | — |
| 096 | Avaliar o segundo sinal de outro sistema e definir a gravidade | F4 | B | a fazer | — | — |
| 097 | Aplicar a supressão por contexto | F4 | B | a fazer | — | — |
| 098 | Criar `alerta.fase_silencio` | F4 | B | a fazer | — | — |
| 099 | Criar `alerta.atencao` ("Precisa da sua atenção") | F4 | B | a fazer | — | — |
| 100 | Resolver os destinatários e criar a fila `alerta.entrega` | F4 | B | a fazer | — | — |
| 101 | Construir a edge `enviar-aviso` e a rotina `enviar-avisos` | F4 | B | a fazer | — | — |
| 102 | Montar o resumo das 8h: rotina `resumo-8h` e edge `resumo-diario` | F4 | B | a fazer | — | — |
| 103 | Agendar a rotina `lista-presenca` | F4 | B | a fazer | — | — |
| 104 | Agendar a rotina `vigia-avisos` | F4 | B | a fazer | — | — |
| 105 | Ler o desfecho do sistema dono e medir cada regra | F4 | B | a fazer | — | — |
| 106 | Publicar as views e RPCs de `api` e o canal em tempo real do crítico | F4 | B | a fazer | — | — |
| 107 | Criar os hooks de medidas, alertas, atenção e semáforo | F4 | B | a fazer | — | — |
| 108 | Testar o motor inteiro em Postgres descartável | F4 | B | a fazer | — | — |
| 109 | Registrar o pedido comum a todos os produtores | F5 | B | a fazer | — | — |
| 110 | Fast: pedir os campos que faltam e fechar o contrato | F5 | C | a fazer | — | — |
| 111 | Fast: ligar a coleta e provar com dado real | F5 | C | a fazer | — | — |
| 112 | DP V3: pedir a porta de saída e a chave única do colaborador | F5 | C | a fazer | — | — |
| 113 | DP V3: pedir usuários do painel, coordenadores, canal anônimo e aviso de desligamento | F5 | C | a fazer | — | — |
| 114 | DP V3: pedir escalas, posto, cobertura e destino do trabalho fora do expediente | F5 | C | a fazer | — | — |
| 115 | DP V3: ligar a coleta, preencher as referências e provar | F5 | D | a fazer | — | — |
| 116 | Champions: pedir pedidos, orçamentos, metas, etapas e os campos obrigatórios | F5 | D | a fazer | — | — |
| 117 | Champions: combinar empresa emissora, previsão única e o fim do módulo Diretoria | F5 | D | a fazer | — | — |
| 118 | Champions: ligar a coleta e provar | F5 | D | a fazer | — | — |
| 119 | Finance: pedir títulos, caixa, impostos, despesas e as três empresas | F5 | D | a fazer | — | — |
| 120 | Finance: pedir o bloco Controles, o caixa mínimo e a leitura da previsão única | F5 | D | a fazer | — | — |
| 121 | Finance: ligar a coleta, carregar as empresas e provar | F5 | D | a fazer | — | — |
| 122 | Supply: pedir, ligar e provar compras, cotações, fornecedor e prazos | F5 | D | a fazer | — | — |
| 123 | Estoki: pedir, ligar e provar recebimento, triagem, tempo parado e inventário | F5 | D | a fazer | — | — |
| 124 | Loggi e Lalamove: pedir expedição, transporte, corrida urbana e data-limite de despacho | F5 | D | a fazer | — | — |
| 125 | Loggi e Lalamove: ligar as coletas, receber o frete final e provar | F5 | D | a fazer | — | — |
| 126 | Promo Design: pedir, ligar e provar fila de arte, marcos de horário e rodadas | F5 | D | a fazer | — | — |
| 127 | Gifts: pedir, ligar e provar orçamentos, valor orçado, tempo padrão e catálogo | F5 | D | a fazer | — | — |
| 128 | Singu: pedir, ligar e provar clientes, ramo e carteira | F5 | D | a fazer | — | — |
| 129 | Zapp: pedir e ligar a porta de envio de alertas | F5 | C | a fazer | — | — |
| 130 | Zapp: pedir, ligar e provar tempo de resposta, quem respondeu e ativas × passivas | F5 | E | a fazer | — | — |
| 131 | Hello: pedir, ligar e provar as ligações por colaborador | F5 | E | a fazer | — | — |
| 132 | Fuxico: pedir, ligar e provar os e-mails por colaborador | F5 | E | a fazer | — | — |
| 133 | Fator X: pedir e ligar o livro de previsões | F5 | F | a fazer | — | — |
| 134 | Fator X: pedir e ligar os resumos por IA e o custo de IA | F5 | F | a fazer | — | — |
| 135 | Sentinela: pedir a trava do termo, as regras, os eventos e a cobertura de agentes | F5 | E | a fazer | — | — |
| 136 | Visão: pedir a trava do termo, a guarda de vídeo, as zonas e o estado de posto e doca | F5 | E | a fazer | — | — |
| 137 | Sentinela e Visão: ligar as coletas atrás das chaves jurídicas e provar | F5 | E | a fazer | — | — |
| 138 | Kit de tarefas: pedir a publicação de criação e mudança e ligar as tarefas delegadas | F5 | E | a fazer | — | — |
| 139 | Pedir a cada sistema a tela da própria fila de integração e ligá-la ao painel Sistemas | F5 | C | a fazer | — | — |
| 140 | Gerar do banco a matriz indicador × fonte × estado da ligação | F5 | F | a fazer | — | — |
| 141 | Mapear e publicar os dados da Visão geral | F6 | C | a fazer | — | — |
| 142 | Construir a tela de entrada da Visão geral | F6 | C | a fazer | — | — |
| 143 | Abrir o detalhe por clique da Visão geral | F6 | C | a fazer | — | — |
| 144 | Ligar alertas e objetivos da Visão geral | F6 | C | a fazer | — | — |
| 145 | Fazer o aceite da Visão geral com dado real | F6 | C | a fazer | — | — |
| 146 | Mapear e publicar os dados do Comercial | F6 | D | a fazer | — | — |
| 147 | Construir a tela de entrada do Comercial | F6 | D | a fazer | — | — |
| 148 | Abrir o detalhe por clique do Comercial | F6 | D | a fazer | — | — |
| 149 | Ligar alertas e objetivos do Comercial | F6 | D | a fazer | — | — |
| 150 | Fazer o aceite do Comercial com dado real | F6 | D | a fazer | — | — |
| 151 | Mapear e publicar os dados da Rentabilidade | F6 | D | a fazer | — | — |
| 152 | Construir a tela de entrada da Rentabilidade | F6 | D | a fazer | — | — |
| 153 | Abrir o detalhe por clique da Rentabilidade | F6 | D | a fazer | — | — |
| 154 | Ligar alertas e objetivos da Rentabilidade | F6 | D | a fazer | — | — |
| 155 | Fazer o aceite da Rentabilidade com dado real | F6 | D | a fazer | — | — |
| 156 | Mapear e publicar os dados do Financeiro | F6 | D | a fazer | — | — |
| 157 | Construir a tela de entrada do Financeiro | F6 | D | a fazer | — | — |
| 158 | Abrir o detalhe por clique do Financeiro | F6 | D | a fazer | — | — |
| 159 | Ligar alertas e objetivos do Financeiro | F6 | D | a fazer | — | — |
| 160 | Fazer o aceite do Financeiro com dado real | F6 | D | a fazer | — | — |
| 161 | Mapear e publicar os dados de Compras | F6 | D | a fazer | — | — |
| 162 | Construir a tela de entrada de Compras | F6 | D | a fazer | — | — |
| 163 | Abrir o detalhe por clique de Compras | F6 | D | a fazer | — | — |
| 164 | Ligar alertas e objetivos de Compras | F6 | D | a fazer | — | — |
| 165 | Fazer o aceite de Compras com dado real | F6 | D | a fazer | — | — |
| 166 | Mapear e publicar os dados do Estoque | F6 | D | a fazer | — | — |
| 167 | Construir a tela de entrada do Estoque | F6 | D | a fazer | — | — |
| 168 | Abrir o detalhe por clique do Estoque | F6 | D | a fazer | — | — |
| 169 | Ligar alertas e objetivos do Estoque | F6 | D | a fazer | — | — |
| 170 | Fazer o aceite do Estoque com dado real | F6 | D | a fazer | — | — |
| 171 | Mapear e publicar os dados da Gravação | F6 | C | a fazer | — | — |
| 172 | Construir a tela de entrada da Gravação | F6 | C | a fazer | — | — |
| 173 | Abrir o detalhe por clique da Gravação | F6 | C | a fazer | — | — |
| 174 | Ligar alertas e objetivos da Gravação | F6 | C | a fazer | — | — |
| 175 | Fazer o aceite da Gravação com dado real do Fast | F6 | C | a fazer | — | — |
| 176 | Mapear e publicar os dados da Logística | F6 | D | a fazer | — | — |
| 177 | Construir a tela de entrada da Logística | F6 | D | a fazer | — | — |
| 178 | Abrir o detalhe por clique da Logística | F6 | D | a fazer | — | — |
| 179 | Ligar alertas e objetivos da Logística | F6 | D | a fazer | — | — |
| 180 | Fazer o aceite da Logística com dado real | F6 | D | a fazer | — | — |
| 181 | Registrar no motor os dados do painel Comunicação | F7 | E | a fazer | — | — |
| 182 | Construir a tela de entrada do painel Comunicação | F7 | E | a fazer | — | — |
| 183 | Construir o detalhe por clique, os níveis e os recortes do painel Comunicação | F7 | E | a fazer | — | — |
| 184 | Ligar os alertas e os objetivos do painel Comunicação | F7 | E | a fazer | — | — |
| 185 | Validar o painel Comunicação com dado real | F7 | E | a fazer | — | — |
| 186 | Registrar no motor os dados do painel Pessoas | F7 | E | a fazer | — | — |
| 187 | Construir a tela de entrada do painel Pessoas | F7 | E | a fazer | — | — |
| 188 | Construir o detalhe, os níveis e a produtividade por função do painel Pessoas | F7 | E | a fazer | — | — |
| 189 | Ligar os alertas e os objetivos do painel Pessoas | F7 | E | a fazer | — | — |
| 190 | Validar o painel Pessoas com dado real | F7 | E | a fazer | — | — |
| 191 | Registrar no motor os dados do painel Sentinela | F7 | E | a fazer | — | — |
| 192 | Construir a tela de entrada do painel Sentinela | F7 | E | a fazer | — | — |
| 193 | Construir o detalhe e o risco em componentes abertos do painel Sentinela | F7 | E | a fazer | — | — |
| 194 | Ligar os alertas e os objetivos do painel Sentinela | F7 | E | a fazer | — | — |
| 195 | Validar o painel Sentinela com dado real | F7 | E | a fazer | — | — |
| 196 | Registrar no motor os dados do painel Visão | F7 | E | a fazer | — | — |
| 197 | Construir a tela de entrada do painel Visão | F7 | E | a fazer | — | — |
| 198 | Construir o detalhe por setor, posto e prova do painel Visão | F7 | E | a fazer | — | — |
| 199 | Ligar os alertas e os objetivos do painel Visão | F7 | E | a fazer | — | — |
| 200 | Validar o painel Visão com dado real | F7 | E | a fazer | — | — |
| 201 | Registrar no motor os dados do painel Sistemas | F7 | C | a fazer | — | — |
| 202 | Construir a tela de entrada do painel Sistemas | F7 | C | a fazer | — | — |
| 203 | Construir o detalhe e a saúde das filas do painel Sistemas | F7 | C | a fazer | — | — |
| 204 | Ligar os alertas e os objetivos do painel Sistemas | F7 | C | a fazer | — | — |
| 205 | Validar o painel Sistemas com dado real | F7 | C | a fazer | — | — |
| 206 | Montar os dados da ficha do colaborador | F7 | E | a fazer | — | — |
| 207 | Construir a tela da ficha do colaborador | F7 | E | a fazer | — | — |
| 208 | Montar os trechos da linha do dia | F7 | E | a fazer | — | — |
| 209 | Construir o componente LinhaDoDia e a tela do dia | F7 | E | a fazer | — | — |
| 210 | Montar a linha do pedido e o componente LinhaDoPedido | F7 | E | a fazer | — | — |
| 211 | Gerar os indícios e medir a taxa de descarte | F7 | E | a fazer | — | — |
| 212 | Montar os dados da comparação entre pessoas | F7 | E | a fazer | — | — |
| 213 | Construir a tela da comparação entre pessoas | F7 | E | a fazer | — | — |
| 214 | Ler a contagem e o desfecho do canal de aviso anônimo | F7 | E | a fazer | — | — |
| 215 | Combinar o contrato do livro de previsões e a previsão única | F8 | F | a fazer | — | — |
| 216 | Criar o espelho do livro: `previsao.leitura`, `previsao.acerto` e `previsao.ler_livro()` | F8 | F | a fazer | — | — |
| 217 | Construir `FaixaPrevisao` e o cartão padrão de previsão | F8 | F | a fazer | — | — |
| 218 | Mostrar a escada de maturidade e a regra de subir de degrau | F8 | F | a fazer | — | — |
| 219 | Ligar a previsão de vendas do dia 1 e a divisão por empresa | F8 | F | a fazer | — | — |
| 220 | Ligar o caixa em 13 semanas, os cenários e a semana que cruza o mínimo | F8 | F | a fazer | — | — |
| 221 | Ligar impostos em três estados com ficha tributária por empresa | F8 | F | a fazer | — | — |
| 222 | Ligar as demais previsões do catálogo nos painéis donos | F8 | F | a fazer | — | — |
| 223 | Construir a página "posso confiar?" e a rotina `acerto-previsoes` | F8 | F | a fazer | — | — |
| 224 | Derivar alertas de previsão com entrada dupla e saída com folga | F8 | F | a fazer | — | — |
| 225 | Mostrar os resumos por IA com conferência de números e pendências | F8 | F | a fazer | — | — |
| 226 | Travar o resumo de ligações na chave jurídica e acompanhar o custo de IA | F8 | F | a fazer | — | — |
| 227 | Abrir a casca da administração com período padrão e parâmetros | F9 | F | a fazer | — | — |
| 228 | Construir a tela de metas e OKRs do trimestre | F9 | F | a fazer | — | — |
| 229 | Construir a tela de limites de alerta e fase de silêncio | F9 | F | a fazer | — | — |
| 230 | Construir a tela de destinatários e canais | F9 | F | a fazer | — | — |
| 231 | Construir a tela de regras de tempo fora por cargo e setor | F9 | E | a fazer | — | — |
| 232 | Construir a tela de usuários e do que cada um vê | F9 | F | a fazer | — | — |
| 233 | Construir a tela das chaves jurídicas com parecer e termo | F9 | E | a fazer | — | — |
| 234 | Construir a tela de histórico de alterações e registro de acesso | F9 | F | a fazer | — | — |
| 235 | Montar a pauta do advogado e registrar cada resposta | F10 | E | a fazer | — | — |
| 236 | Montar a pauta do contador e a ficha tributária das três empresas | F10 | D | a fazer | — | — |
| 237 | Usar o termo de ciência como portão dos blocos de colaboradores | F10 | E | a fazer | — | — |
| 238 | Escrever o relatório de impacto e aplicar a política de retenção | F10 | E | a fazer | — | — |
| 239 | Auditar a segurança do banco e da tela | F10 | F | a fazer | — | — |
| 240 | Varrer a regra "nenhuma informação sai do sistema" | F10 | F | a fazer | — | — |
| 241 | Testar cada painel de ponta a ponta com dado real | F11 | F | a fazer | — | — |
| 242 | Medir desempenho e os limites do plano gratuito | F11 | F | a fazer | — | — |
| 243 | Testar a restauração da cópia de segurança externa | F11 | F | a fazer | — | — |
| 244 | Medir o período de silêncio e calibrar os limites | F11 | F | a fazer | — | — |
| 245 | Fazer o aceite painel a painel com o dono | F11 | F | a fazer | — | — |
| 246 | Publicar a tela no endereço definitivo | F11 | F | a fazer | — | — |
| 247 | Vigiar o próprio painel e o resumo das 8h | F11 | F | a fazer | — | — |
| 248 | Escrever o manual de operação e de incidentes | F11 | F | a fazer | — | — |
| 249 | Escrever o guia de uso para o dono | F11 | F | a fazer | — | — |
| 250 | Encerrar a V1: manual do ecossistema, pendências e relatório final | F11 | F | a fazer | — | — |

## Lotes de migration

Uma linha por lote aplicado no banco oficial. Roteiro, lista de migrations e md5: `docs/plano/APLICACAO-EM-PRODUCAO.md`.

| Lote | Etapas | Data | Quem liberou | Quem aplicou | Evidência |
|---|---|---|---|---|---|
| F2-1 | 035, 037 a 042 (aplicação: 043) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
| F2-2 | 044 a 048 (aplicação: 049) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
| F2-3 | 051 a 057, 059 e 060 (aplicação: 062) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
| F2-4 | 010 (fichas pelo banco) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
| F3-1 | 064 a 073 (porta `indicadores-360`, coleta e agenda) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
| F3-2 | 074, 077, 078 e 079 (avisos, saúde, mapa de chaves) e a publicação da edge `receber-aviso` (075) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; edge `receber-aviso` publicada; `docs/operacao/PUBLICACAO.md` |
| F3-3 | 082, 083 e 084 (uso do plano, limpeza, saúde na tela) | 23/12/2026 | dono (no chat) | agente coordenador | aplicado em ordem, com a verificação de cada migration; `docs/operacao/PUBLICACAO.md` |
