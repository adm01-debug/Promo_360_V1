-- Etapa 098 · lote F4-2 · fase de silêncio: nas primeiras 2 a 4 semanas o alerta aparece só no painel (Q67).
-- Toda regra nasce em silêncio; a ocorrência dela não entra na fila de avisos. Exceção: as regras de
-- segurança física nascem liberadas. A contagem começa no dia em que a fonte do indicador da regra foi
-- ligada. Passado o prazo máximo sem decisão, a regra CONTINUA em silêncio e vira item de "Precisa da sua
-- atenção": nunca se libera sozinha. Só o master decide, e a decisão fica em config.historico_alteracao.
-- Verificação: 20261225101600_alerta_fase_silencio.verify.sql · Reversão: supabase/rollback/20261225101600_alerta_fase_silencio.down.sql

create table alerta.fase_silencio (
  regra text primary key references alerta.regra (codigo) on delete cascade,
  inicio date,
  fim_minimo date,
  fim_maximo date,
  estado text not null default 'silencio' check (estado in ('silencio', 'liberada', 'mantida_no_painel')),
  decidido_por uuid,
  decidido_em timestamptz,
  atualizado_em timestamptz not null default clock_timestamp()
);
comment on table alerta.fase_silencio is 'Fase de silêncio de cada regra: início (fonte ligada), prazos mínimo e máximo, estado e quem decidiu. Regra em silêncio ou mantida no painel não avisa.';
alter table alerta.fase_silencio enable row level security;
grant select on table alerta.fase_silencio to authenticated;
grant select on table alerta.fase_silencio to service_role;
create policy duas_etapas on alerta.fase_silencio as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on alerta.fase_silencio for select to authenticated
  using (exists (select 1 from alerta.regra r where r.codigo = regra));
create trigger historico after insert or update or delete on alerta.fase_silencio
  for each row execute function config.registrar_alteracao('regra');

select set_config('p360.motivo', 'carga inicial: toda regra nasce em silêncio, menos as de segurança física (etapa 098)', false);
insert into alerta.fase_silencio (regra, estado)
select r.codigo, case when r.seguranca_fisica then 'liberada' else 'silencio' end from alerta.regra r
on conflict (regra) do nothing;
select set_config('p360.motivo', '', false);

create or replace function alerta.em_silencio(p_regra text) returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select f.estado <> 'liberada' from alerta.fase_silencio f where f.regra = p_regra),
    (select not r.seguranca_fisica from alerta.regra r where r.codigo = p_regra),
    true);
$$;
comment on function alerta.em_silencio(text) is 'Verdadeiro enquanto a regra não foi liberada pelo dono (silêncio ou mantida no painel). Regra sem linha: em silêncio, salvo segurança física.';

-- Dá início à contagem da regra quando a fonte do indicador dela é ligada; cria a linha de regra nova.
create function alerta.atualizar_silencio() returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_min integer := config.valor_numerico('alerta.silencio_semanas_min')::integer;
  v_max integer := config.valor_numerico('alerta.silencio_semanas_max')::integer;
begin
  perform ingestao.exigir_rotina();
  perform set_config('p360.motivo', 'rotina: início da fase de silêncio (fonte ligada)', true);
  insert into alerta.fase_silencio (regra, estado)
  select r.codigo, case when r.seguranca_fisica then 'liberada' else 'silencio' end from alerta.regra r
  on conflict (regra) do nothing;

  with ligada as (
    select r.codigo, min((f.ligada_em at time zone 'America/Sao_Paulo')::date) as dia
    from alerta.regra r
    join medida.indicador i on i.codigo = r.indicador
    join ingestao.fonte f on f.ligada_em is not null
      and (f.codigo = i.fonte or exists (select 1 from medida.valor_atual v where v.indicador = i.codigo and v.fonte = f.codigo))
    group by r.codigo
  )
  update alerta.fase_silencio s set inicio = l.dia, fim_minimo = l.dia + v_min * 7, fim_maximo = l.dia + v_max * 7,
         atualizado_em = clock_timestamp()
  from ligada l where l.codigo = s.regra and s.inicio is null;
  get diagnostics v_n = row_count;
  perform set_config('p360.motivo', '', true);
  return v_n;
end;
$$;
comment on function alerta.atualizar_silencio() is 'Marca o início e os prazos da fase de silêncio das regras cuja fonte foi ligada. Não libera nada.';

-- Decisão do dono: liberar o aviso, manter só no painel, ou voltar ao silêncio. Só o master.
create function alerta.decidir_silencio(p_regra text, p_decisao text, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if acesso.eh_master() is not true then
    raise exception 'só o master decide a saída do silêncio' using errcode = '42501';
  end if;
  if p_decisao not in ('liberada', 'mantida_no_painel', 'silencio') then
    raise exception 'decisão inválida' using errcode = '22023';
  end if;
  perform config.exigir_motivo(p_motivo);
  perform set_config('p360.motivo', p_motivo, true);
  update alerta.fase_silencio s set estado = p_decisao, decidido_por = (select auth.uid()), decidido_em = clock_timestamp(),
         atualizado_em = clock_timestamp()
  where s.regra = p_regra;
  if not found then
    raise exception 'regra desconhecida' using errcode = 'P0002';
  end if;
  perform set_config('p360.motivo', '', true);
end;
$$;
comment on function alerta.decidir_silencio(text, text, text) is 'O master libera a regra, mantém só no painel ou devolve ao silêncio, com motivo. Fica em config.historico_alteracao.';

revoke execute on function alerta.atualizar_silencio(), alerta.decidir_silencio(text, text, text) from public;
grant execute on function alerta.atualizar_silencio() to service_role;
grant execute on function alerta.decidir_silencio(text, text, text) to authenticated;

select cron.schedule('avaliar-alertas', '* * * * *', 'select alerta.atualizar_silencio(); select alerta.avaliar();');
