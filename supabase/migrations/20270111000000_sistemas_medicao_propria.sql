-- Etapa 201 · lote F7-2 · o Promo 360 passa a medir mais dois números do painel Sistemas: mensagens recusadas à espera de
-- conserto (P13.F2.I04) e quanto do limite do plano este banco já ocupa (P13.F4.I06), que liga a regra A-P13-G0-15.
-- A regra nasce em silêncio, como as outras: aparece no painel e não manda aviso.
-- Verificação: 20270111000000_sistemas_medicao_propria.verify.sql · Reversão: supabase/rollback/20270111000000_sistemas_medicao_propria.down.sql

select set_config('p360.motivo', 'carga inicial: limite de tamanho do banco (etapa 201)', false);
insert into config.parametro (chave, valor, unidade, descricao, fonte, estado, visivel_na_tela) values
  ('banco.teto_mb', '500'::jsonb, 'MB', 'Tamanho máximo do banco no plano gratuito do Supabase.',
   'Q69 (plano gratuito: 500 MB de banco)', 'vigente', false)
on conflict (chave) do nothing;
select set_config('p360.motivo', '', false);

update medida.indicador set unidade = 'mensagens', sentido = 'menor_melhor', fonte = 'promo360', tipo_agregacao = 'contagem' where codigo = 'P13.F2.I04';
update medida.indicador set unidade = 'pct', sentido = 'menor_melhor', fonte = 'promo360', tipo_agregacao = 'ultimo_valor' where codigo = 'P13.F4.I06';
update alerta.regra set indicador = 'P13.F4.I06' where codigo = 'A-P13-G0-15' and indicador is null;

-- Vale o que foi recusado da última leitura completa em diante: ela traz o retrato inteiro, e o que passou nela foi consertado.
create function ingestao.recusas_pendentes() returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct (r.fonte, r.codigo, r.motivo, r.campo, r.indice))::numeric
  from ingestao.rejeitado r
  where r.execucao_id is not null and r.motivo <> 'mais_velho_que_aplicado'
    and r.execucao_id >= coalesce((select max(e.id) from ingestao.execucao_coleta e
                                   where e.fonte = r.fonte and e.resultado = 'ok' and e.desde is null), 0);
$$;
comment on function ingestao.recusas_pendentes() is 'Itens recusados desde a última leitura completa de cada fonte, sem repetir o mesmo item.';
revoke execute on function ingestao.recusas_pendentes() from public;

create or replace function ingestao.rodar_saude() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := date_trunc('second', clock_timestamp());
  v_fontes integer;
  v_item record;
begin
  perform ingestao.exigir_rotina();

  select count(ingestao.atualizar_saude(f.codigo)) into v_fontes from ingestao.fonte f;

  update ingestao.saude_fonte s
  set rotina_parada = exists (select 1 from ingestao.rotinas_com_falha() r where r.rotina = 'coleta-' || s.fonte);

  -- Números do painel 13 que nascem aqui, como itens da fonte interna. Só grava o código que já
  -- existe no catálogo (medida.indicador é carregado na etapa 085): nunca cria código por conta.
  for v_item in
    select n.codigo, n.valor, n.unidade
    from (values
      -- Ligações paradas: fontes ligadas que estão mudas ou com erro.
      ('P13.F2.I01', (select count(*) from ingestao.saude_fonte s where s.estado in ('muda', 'com_erro'))::numeric, 'ligacoes'),
      -- Idade do dado mais antigo entre as fontes ligadas, em minutos. Sem fonte ligada: sem dado (nulo), nunca zero.
      ('P13.F2.I03', (select round(max(s.idade_dado_s) / 60.0, 1) from ingestao.saude_fonte s
                      where s.estado <> 'aguardando_implantacao'), 'min'),
      -- Maior tempo sem sinal de vida entre as fontes ligadas, em minutos (o detalhe por sistema está em ingestao.saude_fonte).
      ('P13.F2.I06', (select round(max(extract(epoch from v_agora - s.ultimo_sinal_de_vida))::numeric / 60.0, 1)
                      from ingestao.saude_fonte s where s.estado <> 'aguardando_implantacao'), 'min'),
      -- Rotinas automáticas com falha.
      ('P13.F2.I07', (select count(*) from ingestao.rotinas_com_falha())::numeric, 'rotinas'),
      -- Itens que o painel recusou e continuam recusados, sem contar o mesmo item duas vezes.
      ('P13.F2.I04', ingestao.recusas_pendentes(), 'mensagens'),
      -- Tamanho deste banco sobre o limite do plano. Só o banco do Promo 360: os outros são medidos pelo dono de cada um.
      ('P13.F4.I06', (select round(100.0 * pg_database_size(current_database()) / 1048576 / (p.valor #>> '{}')::numeric, 1)
                      from config.parametro p where p.chave = 'banco.teto_mb'), 'pct')
    ) as n (codigo, valor, unidade)
    join medida.indicador i on i.codigo = n.codigo
  loop
    perform ingestao.aceitar_item('promo360', null, jsonb_build_object(
      'codigo', v_item.codigo, 'recorte', '{}'::jsonb,
      'periodo', jsonb_build_object('tipo', 'agora', 'inicio', ingestao.dia_sp(v_agora), 'fim', ingestao.dia_sp(v_agora)),
      'valor', v_item.valor, 'unidade', v_item.unidade), v_agora);
  end loop;

  return v_fontes;
end;
$$;
