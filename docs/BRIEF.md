# Brief comum — pesquisa de indicadores para o painel do diretor ("Promo 360")

## O que é
Um sistema novo de dashboards, de uso do diretor/dono, que SÓ LÊ indicadores dos outros sistemas da empresa,
atualizados em até 1 minuto. O diretor quer "bater o olho e agir". Cada painel abre com poucos números e desce
por clique. Todo indicador existe em 3 níveis: empresa → departamento → colaborador; e, onde fizer sentido,
nos recortes cliente, ramo de atividade do cliente, produto, fornecedor, pedido.

## O negócio (use para ADAPTAR os indicadores; não é genérico)
Distribuidora B2B de brindes promocionais personalizados, no Brasil, ~dezenas de colaboradores.
- Vende sob encomenda para empresas (inclui cooperativas de crédito e de saúde, agro, bancos). Prazo quase sempre
  amarrado a um evento do cliente: atraso = pedido perdido/cliente perdido.
- Fluxo do pedido: cliente pede orçamento (WhatsApp, telefone, e-mail) → vendedor monta orçamento com layout/arte →
  cliente aprova e formaliza por e-mail → análise de crédito → compra do produto em importadoras/distribuidores
  (compra SÓ depois do pedido fechado, casada ao pedido) → recebimento e triagem (conferência de qualidade) →
  gravação/personalização (interna ou em gravadora externa) → manuseio/embalagem → expedição → transportadora
  (rodoviário fracionado, motoboy/corrida urbana) → entrega → faturamento (NF), cobrança (boleto), comissão do vendedor.
- Sistemas donos de cada dado (siglas para a coluna "quem fornece"): Gifts (catálogo e orçamento), Champions
  (pedido, metas, comissão), Singu (clientes, fornecedores, histórico de interações), Finance (NF, a pagar, a receber,
  caixa, crédito, impostos), Supply (compras), Estoki (estoque, recebimento, triagem), Fast (gravação e manuseio),
  Loggi (coleta/entrega por transportadora), Lalamove (corrida urbana), Zapp (WhatsApp), Hello (telefonia),
  Fuxico (e-mail do Gmail), DP (colaboradores, ponto, férias, folha, atestados), Sentinela (atividade nos computadores),
  Visão (câmeras com IA: presença, zonas, alertas), promo-tarefas (quadro de tarefas delegadas), Fator X (IA: resumos e previsões).

## Regras já decididas pelo dono (respeite)
- Atendimento mede VELOCIDADE (tempo de 1ª resposta, conversas atendidas), nunca "resolução/encerramento".
- Nada de percentual composto inventado ("produtividade %", "segurança %"). Só medida com definição clara.
- Sem ranking exposto como placar: cada pessoa contra a própria meta, o próprio mês anterior e a média do setor.
- Produto sem estoque no fornecedor NÃO é critério negativo de produto.
- Metas de OKR ficam como [SUA META]: não há histórico real ainda (sistemas em implantação). Não invente alvo.
  Você PODE citar benchmark de mercado com fonte, marcado como referência externa, não como meta.
- Limites de alerta: proponha um valor inicial sensato, ajustável pelo dono.
- Painel não exporta dados, não grava em outros sistemas; cada item tem botão que abre o sistema dono.
- Monitoramento de colaborador (câmera, computador, e-mail, ligações) só liga após termo de ciência assinado (LGPD).

## O MOLDE (exemplo aprovado pelo dono: painel Compras). Siga exatamente esta estrutura e este tom.
Linguagem de negócio, PT-BR, sem jargão técnico, sem sigla sem explicar. Cada indicador: nome em negrito + definição
em uma frase que diga COMO se calcula + quem fornece.

> **Custo — a compra está protegendo a margem?**
> - **Economia realizada:** diferença entre o preço cotado no orçamento e o preço efetivamente pago, em valor e percentual.
> - **Variação de preço:** quanto o custo de cada produto subiu ou caiu em relação à última compra.
> - **Compras de urgência:** quantas foram feitas fora do prazo normal, e o custo extra de frete e preço.
> **Prazo — a compra está atrasando o pedido?**
> - **Tempo do pedido fechado até a compra emitida.** É o principal: cada dia parado aqui sai do prazo do cliente.
> - **Fila aguardando compra,** em quantidade, valor e dias parados.
> **Fornecedor — quem entrega e quem falha?**
> - **Entrega no prazo e completa,** por fornecedor. ...
> **Controle — a compra segue as regras?** ...
> **Na tela de entrada do painel** ficam cinco: (...). O restante abre por clique.
> **OKRs** — Objetivo: comprar mais rápido. Resultado-chave: reduzir o tempo do pedido fechado até a compra emitida para [SUA META] dias.

## O que entregar, POR PAINEL (um arquivo .md por painel, na pasta indicada na sua tarefa)
1. `# Painel <nome>` e uma linha: a pergunta que o painel responde ao dono.
2. 4 a 6 FAMÍLIAS, cada uma com título em forma de pergunta de negócio e 3 a 7 indicadores no molde acima
   (nome, definição/cálculo em uma frase, "Fonte: <sistema>").
3. `## Na tela de entrada` — os 5 (no máximo 6) números que aparecem ao abrir, e por que esses.
4. `## Alertas` — o que sobe para "Precisa da sua atenção", com limite inicial e canal (crítico = WhatsApp na hora;
   demais = resumo diário das 8h).
5. `## OKRs` — 3 a 4 objetivos trimestrais com 1 a 3 resultados-chave cada, metas como [SUA META].
6. `## Recortes e níveis` — por quais dimensões o dono fatia e desce.
7. `## Armadilhas` — 3 a 6 itens: o que NÃO medir ou como o número engana (com base na pesquisa).
8. `## Referências de mercado` — benchmarks encontrados (valor + fonte), marcados como referência externa.
9. `## Fontes` — links realmente consultados.

## Como pesquisar
- Pesquisa na internet EXAUSTIVA: no mínimo 8 buscas por painel, em PT e EN, e leia as páginas boas (não só o
  resumo da busca). Procure: KPIs do setor/função, fórmulas, benchmarks, OKRs de exemplo, erros comuns de medição,
  e material específico do mercado de brindes promocionais / produtos personalizados / distribuição B2B sob encomenda
  quando existir (ASI, PPAI, promotional products distributor KPIs, print/decoration shop metrics).
- Ferramentas: use ToolSearch para carregar WebSearch (select:WebSearch) e as ferramentas mcp__claude_ai_Firecrawl__*
  (firecrawl_search / firecrawl_scrape). Se uma falhar, use a outra.
- PRIVACIDADE: nunca coloque o nome da empresa, de pessoas, de sistemas internos ou qualquer dado interno em busca,
  URL ou payload. Pesquise só termos genéricos do setor.
- Não invente fonte nem benchmark. Sem fonte = não cite número.
- Não altere nenhum arquivo fora da pasta de saída. Não rode git. Não consulte bancos.

## Devolução
Escreva os arquivos e devolva SÓ: caminho de cada arquivo, nº de buscas e páginas lidas por painel, e 3 a 5
achados que mais mudaram o desenho em relação ao óbvio. Não cole o conteúdo dos arquivos na resposta.
