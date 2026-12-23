-- Desfaz 20261223201100_ingestao_saude.sql. A saúde é recalculável: nenhum dado de origem é perdido.
drop function if exists ingestao.atualizar_saude(text);
drop table if exists ingestao.saude_fonte;
select set_config('p360.motivo', 'reversão da etapa 077', false);
delete from config.parametro where chave in
  ('ingestao.fonte_muda_apos_min', 'ingestao.falhas_seguidas_para_erro', 'ingestao.movimento_janela_h');
select set_config('p360.motivo', '', false);
