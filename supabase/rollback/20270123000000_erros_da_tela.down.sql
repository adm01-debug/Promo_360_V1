-- Reverte 20270123000000_erros_da_tela.sql. Dado perdido ao reverter: os erros de tela registrados por este monitor (a reversão recusa rodar com registros; exporte e esvazie antes).
do $$ begin if to_regclass('ingestao.erro_da_tela') is not null then lock table ingestao.erro_da_tela in access exclusive mode; if exists (select 1 from ingestao.erro_da_tela) then raise exception 'erro_da_tela tem registros: exporte e esvazie antes de reverter'; end if; end if; end $$;
update medida.indicador set unidade = null, sentido = 'neutro', fonte = null, tipo_agregacao = 'ultimo_valor' where codigo = 'P13.F1.I05';
drop function if exists api.registrar_erro_da_tela(timestamptz, text, text, text, text, integer);
drop table if exists ingestao.erro_da_tela;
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
  for v_item in
    select n.codigo, n.valor, n.unidade
    from (values
      ('P13.F2.I01', (select count(*) from ingestao.saude_fonte s where s.estado in ('muda', 'com_erro'))::numeric, 'ligacoes'),
      ('P13.F2.I03', (select round(max(s.idade_dado_s) / 60.0, 1) from ingestao.saude_fonte s
                      where s.estado <> 'aguardando_implantacao'), 'min'),
      ('P13.F2.I06', (select round(max(extract(epoch from v_agora - s.ultimo_sinal_de_vida))::numeric / 60.0, 1)
                      from ingestao.saude_fonte s where s.estado <> 'aguardando_implantacao'), 'min'),
      ('P13.F2.I07', (select count(*) from ingestao.rotinas_com_falha())::numeric, 'rotinas'),
      ('P13.F2.I04', ingestao.recusas_pendentes(), 'mensagens'),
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
revoke execute on function ingestao.rodar_saude() from public;
