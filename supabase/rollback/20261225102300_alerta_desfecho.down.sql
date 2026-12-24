-- Desfaz 20261225102300_alerta_desfecho.sql. Perde olhado_em e prova_preservada já gravados.
drop view if exists alerta.qualidade_regra;
create or replace function alerta.marcar_visto(p_item bigint) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if acesso.pode_ver_painel(1) is not true then
    raise exception 'sem acesso à lista de atenção' using errcode = '42501';
  end if;
  update alerta.atencao a set visto_em = coalesce(a.visto_em, clock_timestamp()) where a.id = p_item and a.resolvido_em is null;
end;
$$;
drop function if exists alerta.registrar_desfecho(text, text, text, timestamptz, timestamptz, boolean);
select set_config('p360.motivo', 'reversão da etapa 105', false);
delete from config.parametro where chave = 'motor.qualidade_amostra_minima';
select set_config('p360.motivo', '', false);
alter table alerta.ocorrencia drop column if exists prova_preservada, drop column if exists olhado_em;
