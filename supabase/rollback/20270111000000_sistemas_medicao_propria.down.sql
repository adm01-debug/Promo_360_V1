-- Desfaz 20270111000000_sistemas_medicao_propria.sql: volta a rotina anterior e desliga os dois números. O que já foi medido não é apagado.
update alerta.regra set indicador = null where codigo = 'A-P13-G0-15' and indicador = 'P13.F4.I06';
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
      ('P13.F2.I07', (select count(*) from ingestao.rotinas_com_falha())::numeric, 'rotinas')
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

drop function ingestao.recusas_pendentes();
update medida.indicador set unidade = null, sentido = default, fonte = null, tipo_agregacao = default where codigo in ('P13.F2.I04', 'P13.F4.I06');
select set_config('p360.motivo', 'reversão da etapa 201', false);
delete from config.parametro where chave = 'banco.teto_mb';
select set_config('p360.motivo', '', false);
