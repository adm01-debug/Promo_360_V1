-- Etapa 073 · lote F3-1 · relógio, fuso e dado atrasado. Todo instante é timestamptz; o dia de negócio
-- é sempre o de São Paulo (nunca o dia UTC); o item cujo período já fechou entra marcado como atrasado,
-- para o motor (etapa 088) reabrir só aquele dia. Instante sem fuso e relógio no futuro já são
-- recusados por ingestao.validar_carga (etapa 064), com a tolerância de config.parametro.
-- Verificação: 20261223200900_ingestao_relogio.verify.sql · Reversão: supabase/rollback/20261223200900_ingestao_relogio.down.sql

create function ingestao.dia_sp(p_instante timestamptz) returns date
language sql
stable
set search_path = ''
as $$
  select (p_instante at time zone 'America/Sao_Paulo')::date;
$$;
comment on function ingestao.dia_sp(timestamptz) is 'Dia de negócio de um instante: sempre no fuso America/Sao_Paulo.';
revoke execute on function ingestao.dia_sp(timestamptz) from public;
grant execute on function ingestao.dia_sp(timestamptz) to service_role;

-- Mediana (não média) de quanto a resposta chega depois do gerado_em, nas últimas coletas ok.
-- Perto de zero = relógios acertados e porta rápida; alto = relógio da fonte atrasado ou dado velho.
create function ingestao.desvio_relogio(p_fonte text) returns numeric
language sql
stable
set search_path = ''
as $$
  select round((percentile_cont(0.5) within group (order by extract(epoch from u.respondida_em - u.gerado_em)))::numeric, 1)
  from (
    select e.respondida_em, e.gerado_em from ingestao.execucao_coleta e
    where e.fonte = p_fonte and e.resultado = 'ok' and e.gerado_em is not null and e.respondida_em is not null
    order by e.id desc
    limit 30
  ) u;
$$;
comment on function ingestao.desvio_relogio(text) is
  'Mediana, em segundos, de respondida_em − gerado_em das 30 últimas coletas ok da fonte. Nulo sem coleta ok.';
revoke execute on function ingestao.desvio_relogio(text) from public;

alter table ingestao.item_aceito add column chegou_atrasado boolean not null default false;
comment on column ingestao.item_aceito.chegou_atrasado is 'Verdadeiro quando o período do item já tinha fechado (dia de São Paulo) ao chegar.';

create function ingestao.marcar_atraso() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.chegou_atrasado := coalesce(
    (new.periodo ->> 'tipo') <> 'agora'
    and ingestao.dia_do_periodo(new.periodo ->> 'fim') < ingestao.dia_sp(new.recebido_em),
    false);
  return new;
end;
$$;
comment on function ingestao.marcar_atraso() is 'Gatilho de ingestao.item_aceito: marca chegou_atrasado quando o fim do período é anterior ao dia (São Paulo) da chegada.';
revoke execute on function ingestao.marcar_atraso() from public;

create trigger marcar_atraso before insert on ingestao.item_aceito
  for each row execute function ingestao.marcar_atraso();
