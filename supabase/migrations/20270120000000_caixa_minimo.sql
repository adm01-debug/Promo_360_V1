-- Etapa 220 · lote F8-3 · o caixa mínimo, que o dono define na administração: em branco até ele dizer.
-- Verificação: 20270120000000_caixa_minimo.verify.sql · Reversão: supabase/rollback/20270120000000_caixa_minimo.down.sql
select set_config('p360.motivo', 'etapa 220: parâmetro do caixa mínimo', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela)
values ('caixa.minimo', null, 'R$', 'Caixa mínimo da empresa toda. Semana com saldo previsto abaixo dele aparece marcada.', 'Q54', 'a_confirmar', true)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);
