-- Desfaz 20261225101300_alerta_ocorrencia.sql. PERDE o histórico de ocorrências.
select cron.unschedule(jobname) from cron.job where jobname = 'avaliar-alertas';
create or replace function medida.alertas_do_painel(p_painel integer, p_empresa text)
returns table (critico_aberto boolean, em_tratamento boolean)
language sql
stable
set search_path = ''
as $$
  select false, false;
$$;
drop function if exists alerta.avaliar(timestamptz);
drop function if exists alerta.enfileirar(bigint);
drop function if exists alerta.montar_atencao();
drop function if exists alerta.em_silencio(text);
drop function if exists alerta.contexto_suprime(text, bigint, timestamptz, numeric);
drop function if exists alerta.buscar_segundo_sinal(bigint);
drop function if exists alerta.compara(numeric, text, numeric);
drop function if exists alerta.em_horario_util(timestamptz);
drop table if exists alerta.condicao_pendente;
drop table if exists alerta.ocorrencia;
alter table config.destinatario_aviso drop constraint if exists destinatario_regra_do_catalogo;
alter table config.limite_alerta drop constraint if exists limite_regra_do_catalogo;
