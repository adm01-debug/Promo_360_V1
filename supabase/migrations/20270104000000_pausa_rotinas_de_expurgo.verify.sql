-- Verifica 20270104000000_pausa_rotinas_de_expurgo.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when (select count(*) from config.politica_retencao
                   where manter_dias = 36500 and objeto in (
                     'ingestao.item_aceito', 'ingestao.execucao_coleta', 'ingestao.rejeitado',
                     'ingestao.evento_recebido_corpo', 'ingestao.evento_recebido', 'ingestao.ultimo_aplicado',
                     'ingestao.coleta_diaria', 'ingestao.uso_diario', 'medida.rodada')) = 9
            then 'ok: nada do sistema tem prazo curto para ser apagado' else 'FALHOU: há prazo curto de retenção' end;
