-- Etapa 083 · lote F3-1 · guardar tudo: os prazos que faziam as rotinas apagarem passam a 100 anos.
-- Verificação: 20270107000000_pausa_rotinas_de_expurgo.verify.sql · Reversão: supabase/rollback/20270107000000_pausa_rotinas_de_expurgo.down.sql
--
-- As rotinas continuam rodando (resumo, uso do dia, recálculo); só deixam de achar o que apagar.
-- Continuam com prazo curto apenas as respostas do pg_net e o histórico do agendador (dado técnico).
-- A tabela de prazos já registra cada alteração em config.historico_alteracao.

update config.politica_retencao
   set manter_dias = 36500,
       fonte = 'ordem do dono em 25/12/2026: guardar tudo'
 where objeto in (
         'ingestao.item_aceito', 'ingestao.execucao_coleta', 'ingestao.rejeitado',
         'ingestao.evento_recebido_corpo', 'ingestao.evento_recebido', 'ingestao.ultimo_aplicado',
         'ingestao.coleta_diaria', 'ingestao.uso_diario', 'medida.rodada'
       )
   and manter_dias <> 36500;
