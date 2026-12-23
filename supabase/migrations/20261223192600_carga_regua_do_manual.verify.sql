-- Verifica 20261223192600_carga_regua_do_manual.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when count(*) = 27 then 'ok: as 27 chaves da régua do manual existem'
            else 'FALHOU: esperadas 27 chaves da régua, achadas ' || count(*) end
from config.parametro where chave in ('prazo.aceite_min', 'prazo.recebimento_h', 'prazo.triagem_h', 'prazo.laser_h', 'prazo.manuseio_h', 'prazo.expedicao_h', 'estoque.sem_pedido_dias', 'prazo.cotacao_h_util', 'prazo.mockup_h_util', 'prazo.credito_h_util', 'prazo.orcamento_alta_h', 'prazo.orcamento_media_h', 'prazo.orcamento_baixa_h', 'gravacao.perda_max_pct', 'financeiro.inadimplencia_dias', 'cliente.protecao_dias', 'margem.piso_multiplo_custo', 'margem.alcada_vendedor_pct', 'margem.markup_padrao', 'frete.rateio', 'compras.tolerancia_quantidade_pct', 'compras.tolerancia_unitario_reais', 'compras.tolerancia_total_reais', 'compras.atraso_tolerado_dias', 'comissao.firme_dias', 'tarefa.atrasada_direcao_dias', 'tarefa.risco_iminente_dias');

select case when count(*) = 7 then 'ok: as sete linhas da DD-159'
            else 'FALHOU: esperadas 7 linhas com fonte DD-159, achadas ' || count(*) end
from config.parametro where fonte = 'DD-159';

select case when count(*) = 0 then 'ok: nenhuma tolerância de ponto no painel (vale a do DP, Q83)'
            else 'FALHOU: há chave ponto.* em config.parametro' end
from config.parametro where chave like 'ponto.%';

select case when count(*) = 0 then 'ok: nenhum parâmetro sem fonte'
            else 'FALHOU: ' || count(*) || ' parâmetro(s) sem fonte' end
from config.parametro where fonte is null or btrim(fonte) = '';
