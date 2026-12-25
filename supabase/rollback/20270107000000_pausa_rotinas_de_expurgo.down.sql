-- Desfaz 20270107000000_pausa_rotinas_de_expurgo.sql: volta aos prazos anteriores. Só com ordem do dono,
-- porque a rodada seguinte das rotinas apaga o que passou do prazo.
update config.politica_retencao p
   set manter_dias = v.dias, fonte = v.fonte
  from (values
    ('ingestao.item_aceito', 2, 'proposta inicial (etapa 083): depois de aplicado pelo motor'),
    ('ingestao.execucao_coleta', 14, 'proposta inicial'),
    ('ingestao.rejeitado', 30, 'proposta inicial'),
    ('ingestao.evento_recebido_corpo', 30, 'proposta inicial (etapa 083): o evento_id fica, sai só o corpo'),
    ('ingestao.evento_recebido', 90, 'proposta inicial'),
    ('ingestao.ultimo_aplicado', 35, 'proposta inicial (etapa 083): dias depois do fim do período do item'),
    ('ingestao.coleta_diaria', 400, 'proposta inicial (etapa 083): resumo por dia e fonte'),
    ('ingestao.uso_diario', 400, 'proposta inicial (etapa 083)'),
    ('medida.rodada', 30, 'plano, etapa 092')
  ) as v(objeto, dias, fonte)
 where p.objeto = v.objeto;
