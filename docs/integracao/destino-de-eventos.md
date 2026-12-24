# Promo 360 como destino de eventos

O que cada sistema dono precisa para cadastrar o Promo 360 como destino dos avisos críticos do kit
de eventos (etapa 076 do plano). **Nada aqui foi pedido ainda**: os pedidos saem pelo mural na F5.
Enquanto o dono não cadastra, a fonte aparece no painel como "aguardando implantação".

O caminho principal dos números continua sendo a porta `indicadores-360`
(`docs/contratos/indicadores-360/LEIAME.md`). O aviso serve só para o que não pode esperar a
próxima leitura.

## O que vale para todos

| Item | Valor |
|---|---|
| Endereço | `https://kpekxndkmnrpectktpbz.supabase.co/functions/v1/receber-aviso` (só existe depois que o dono publicar a função; lote F3-2 de `docs/plano/APLICACAO-EM-PRODUCAO.md`) |
| Método | `POST`, corpo JSON no envelope do kit (`evento_id`, `tipo`, `versao`, `ocorrido_em`, `ids`, `dados`, `correlacao_id`) |
| Assinatura | HMAC-SHA256 em hexadecimal de `<x-timestamp>.<corpo cru>`, nos cabeçalhos `x-webhook-signature: sha256=<hex>` e `x-timestamp`; janela de 5 minutos |
| Tipos | Lista explícita, um a um. O curinga `*` não é aceito: o banco recusa (`ingestao.fonte.tipos_aceitos`) |
| Segredo | Um por produtor. No produtor, o nome começa em `PROMO_EVENTOS_` (coluna abaixo). No Promo 360, a mesma chave entra em `PROMO_EVENTOS_WEBHOOK_SECRETS` com o nome `promo360_hmac_<fonte>` |
| Passado | Sem carga do passado (Q55): só vale o que acontecer depois do cadastro |
| Respostas | `200` recebido (`novo` ou `repetido`) ou recusado em definitivo (`tipo_nao_aceito`, `dado_proibido`); `401` assinatura inválida ou fora da janela; `422` envelope inválido; `500` tente de novo |

O Promo 360 nunca guarda `contato.*` nem `fornecedor.chave_pix.*`, e recusa o aviso inteiro quando o
corpo traz campo de dado pessoal (`cpf`, `nome`, `email`, `telefone`, `endereco`, `chave_pix`,
`agente`, `recebido_por`…; a única exceção é o nome do feriado, no fim deste documento). Pessoa, cliente e pedido vão só pela chave do dono
(`dp_colaborador_id`, `singu_empresa_id`, `champions_pedido_id`).

## Passos no sistema produtor

1. `eventos_destino_salvar` (só `service_role`): endereço acima, `tipos` = a lista da tabela,
   nome do segredo e `nome_chave` da tabela.
2. Gravar o segredo no ambiente da edge `eventos-despachante` do produtor (ou no Vault dele).
3. `eventos_destino_ativar`.
4. Avisar o Promo 360 para a mesma chave ser gravada em `PROMO_EVENTOS_WEBHOOK_SECRETS` e os tipos
   entrarem em `ingestao.fonte.tipos_aceitos` (migration própria, com a liberação do dono).

## Uma linha por produtor

| Produtor | Fonte no Promo 360 | Tipos pedidos | Segredo no produtor | `nome_chave` | Modo de assinatura |
|---|---|---|---|---|---|
| Departamento Pessoal | `dp` | `calendario.feriado.criado`, `calendario.feriado.alterado`, `calendario.feriado.removido`, `acesso.provisionar`, `acesso.revogar` | `PROMO_EVENTOS_PROMO360_DP` | `promo360_hmac_dp` | estrito |
| Champions | `champions` | `pedido.formalizado`, `pedido.prazo_iniciado`, `pedido.cancelado`, `champions.pedido.status` | `PROMO_EVENTOS_PROMO360_CHAMPIONS` | `promo360_hmac_champions` | transição (Q77) |
| Promo Gifts | `gifts` | `orcamento.enviado`, `produto.variante.indisponivel` | `PROMO_EVENTOS_PROMO360_GIFTS` | `promo360_hmac_gifts` | transição (Q77) |
| Promo Design | `design` | `os.fechada` | `PROMO_EVENTOS_PROMO360_DESIGN` | `promo360_hmac_design` | transição (Q77) |
| Promo Supply | `supply` | `compra.emitida`, `compra.coleta_autorizada`, `ocorrencia.resolvida` | `PROMO_EVENTOS_PROMO360_SUPPLY` | `promo360_hmac_supply` | estrito |
| Promo Finance | `finance` | `nf.autorizada`, `pagamento.efetuado` | `PROMO_EVENTOS_PROMO360_FINANCE` | `promo360_hmac_finance` | estrito |
| Estoki | `estoki` | `recebimento.conferido`, `triagem.ok`, `ocorrencia.aberta`, `romaneio.pronto` | `PROMO_EVENTOS_PROMO360_ESTOKI` | `promo360_hmac_estoki` | transição (Q77) |
| Fast Gravações | `fast` | `gravacao.concluida`, `manuseio.concluido` | `PROMO_EVENTOS_PROMO360_FAST` | `promo360_hmac_fast` | estrito |
| Loggi Flow | `loggi` | `despacho.data_confirmada`, `pedido.despachado`, `pedido.entregue` (sem `recebido_por`), `frete_final.apurado` | `PROMO_EVENTOS_PROMO360_LOGGI` | `promo360_hmac_loggi` | estrito |
| Zapp | `zapp` | `cliente.sinalizou_fechamento` | `PROMO_EVENTOS_PROMO360_ZAPP` | `promo360_hmac_zapp` | estrito |
| Hello | `hello` | `ligacao.registrada` (com `dp_colaborador_id` no lugar de `agente`, que hoje é nome) | `PROMO_EVENTOS_PROMO360_HELLO` | `promo360_hmac_hello` | estrito |
| Singu | `singu` | `responsavel.alterado`, `singu.carteira.transferida` (o Singu ainda não despacha a fila de saída) | `PROMO_EVENTOS_PROMO360_SINGU` | `promo360_hmac_singu` | estrito |

A lista de tipos é a proposta desta fase, tirada do catálogo de eventos
(`docs/analise-ecossistema/A-kit-tarefas-eventos-acessos.md`, seção 3.2). O dono de cada sistema
pode aceitar menos; nenhum tipo entra sem estar em `ingestao.fonte.tipos_aceitos`.
Ficam de fora de propósito: `colaborador.*`, `empresa.*` e `contato.*` (trazem nome e outros dados
pessoais) e `fornecedor.chave_pix.*` (dado sensível).

## Modo de assinatura

| Modo | O que aceita | Risco |
|---|---|---|
| `estrito` (padrão) | Só aviso assinado com carimbo de hora, dentro de 5 minutos | Nenhum conhecido |
| `transicao` | Também o aviso assinado só pelo corpo, sem carimbo | Um aviso capturado pode ser reenviado depois. O dano é contido pela deduplicação (`evento_id` repetido não conta duas vezes), mas o aviso não prova quando foi enviado |

Decisão do dono (Q77, 23/12, em `docs/MELHORIAS-E-DECISOES.md`): Champions, Gifts, Design e Estoki
ficam em `transicao` enquanto corrigem a assinatura; as demais, `estrito`. A coluna
`ingestao.fonte.transicao_ate` guarda a data de fim de cada uma: está vazia, porque a data só existe
quando o dono do sistema responder no mural (F5). O modo é por fonte e é conferido no banco
(`api.registrar_evento`), não na edge.

## Texto do pedido para o mural (enviar só na F5)

> PEDIDO do Promo 360 para `<sistema>`: cadastrar o Promo 360 como destino dos tipos `<lista da
> tabela>`, com segredo próprio (`PROMO_EVENTOS_PROMO360_<SISTEMA>`, `nome_chave`
> `promo360_hmac_<fonte>`), no endereço
> `https://kpekxndkmnrpectktpbz.supabase.co/functions/v1/receber-aviso`; sem carga do passado
> (Q55). Sem `*` na lista de tipos e sem dado pessoal no corpo (pessoa só por `dp_colaborador_id`).
> Para quê: o painel avisa a direção em até 1 minuto. Responda `ACEITO` com a data ou `IMPEDIDO`
> com o motivo.

Para Champions, Gifts, Design e Estoki, acrescentar: "e passar a assinar com carimbo de hora
(`x-timestamp`), informando a data em que isso fica pronto".

## O que o Promo 360 faz com o aviso recebido

A rotina `processar-avisos-recebidos` (a cada 5 minutos) baixa o aviso como `ignorado`: este documento não define os
campos de `dados` nem o efeito de nenhum tipo, então o aviso só conta como sinal de vida e movimento da fonte. O corpo
sai aos 30 dias e a linha aos 90.

`calendario.feriado.*` e `acesso.*` pedem uma ação que depende de decisão do dono: ficam pendentes e aparecem em
"Precisa da sua atenção". Feriado e `acesso.revogar` nunca são baixados sozinhos; `acesso.provisionar` é baixado no
prazo de guarda da linha. O `nome` do feriado (nome da data) é a única exceção à recusa de dado pessoal: vale só nos
três tipos `calendario.feriado.*`, só em `dados.nome` e só se for texto.
