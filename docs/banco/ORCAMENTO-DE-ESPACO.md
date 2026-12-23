# Orçamento de espaço do banco

O banco do Promo 360 fica no plano gratuito do Supabase: **500 MB** (Q69). O painel guarda números já
calculados e referências, nunca a cópia dos sistemas de origem, e por isso cabe. Este documento diz
quanto cada coisa pode ocupar e por quanto tempo fica. A regra vive em `config.politica_retencao`
(ajustável na administração); as rotinas que compactam e limpam nascem nas fases 3 e 4.

**Estas contas são estimativa de projeto**, feitas antes de existir dado. NÃO VERIFICADO em produção: o
banco oficial ainda está vazio. A etapa de monitoramento (`monitor-tamanho`, F4) passa a medir de
verdade com `config.uso_do_banco()` e avisa no painel Sistemas em 70% (amarelo) e 85% (vermelho).

## Quanto cada objeto pode ocupar

| Objeto | Guarda por | Compacta | Volume estimado | Espaço estimado |
|---|---|---|---|---|
| `medida.serie_diaria` | 730 dias | depois de 90 dias, vira uma linha por semana | ~640 indicadores × recortes ≈ 3 mil linhas por dia; 90 dias diários + 91 semanas | ~120 MB |
| `ingestao.evento_recebido` | 90 dias | não | até ~5 mil eventos por dia, só o envelope | ~90 MB |
| `ingestao.execucao_coleta` | 14 dias | não | 20 fontes × coleta por minuto, uma linha curta | ~40 MB |
| `ingestao.rejeitado` | 30 dias | não | só o que falhou na validação | ~10 MB |
| `alerta.entrega` | 365 dias | não | dezenas por dia | ~10 MB |
| `acesso.registro_acesso` | 1.825 dias (5 anos) | não | ~200 linhas por dia | ~40 MB em 5 anos |
| `config.historico_alteracao` | 1.825 dias (5 anos) | não | poucas por dia | ~5 MB em 5 anos |
| Referências (`nucleo`), configuração, catálogo, índices e folga do Postgres | — | — | — | ~60 MB |
| **Total estimado** | | | | **~375 MB (75% do teto)** |

Os prazos de `registro_acesso` e `historico_alteracao` vêm do manual (auditoria só de inclusão, cinco
anos). Os demais são proposta inicial e estão marcados assim na tabela.

## Regras

1. O painel não guarda linha a linha o que é dos outros sistemas (pedido, mensagem, ponto, vídeo). Guarda
   o número do dia e a referência para abrir o detalhe no sistema dono.
2. Texto de resumo por IA: 30 dias (Q81, a confirmar com o advogado). Vídeo: fica no Visão, 30 dias
   (Q89); o painel guarda só o endereço do trecho ligado a um alerta.
3. Nada é apagado por migration. Compactar e limpar é trabalho das rotinas `retencao-series` e
   `limpeza-ingestao`, que leem `config.politica_retencao`.
4. Passou de 85%: o painel Sistemas fica vermelho e o dono decide entre encurtar um prazo de guarda e
   mudar de plano (custo: decisão dele).

## Como medir

Como dono ou desenvolvedor, com as duas etapas: `select * from config.uso_do_banco()` devolve o total e
uma linha por esquema, em bytes. No banco descartável, com todas as migrations da F2 e sem dado, o
total fica em torno de 12 MB (medido em 23/12/2026 pela verificação da migration
`20261223192800_config_retencao`).
