-- Etapa 086 · lote F4-1 · medida.recorte: empresa emissora, três níveis e recortes de negócio.
-- Todo número do painel aponta para um recorte. Empresa, setor, unidade e pessoa só entram pela chave
-- do núcleo (pessoa = chave do Departamento Pessoal); cliente, ramo e produto são chaves dos donos
-- (Singu e Promo Gifts), guardadas como chegaram da ingestão já resolvida.
-- Verificação: 20261225100200_medida_recorte.verify.sql · Reversão: supabase/rollback/20261225100200_medida_recorte.down.sql

create table medida.recorte (
  id bigint generated always as identity primary key,
  nivel text not null check (nivel in ('empresa', 'departamento', 'pessoa')),
  -- Chave de nucleo.empresa_emissora ou 'todas' (consolidado calculado, nunca soma cega).
  empresa text not null default 'todas',
  unidade text,
  setor text,
  pessoa text,
  cliente text,
  ramo text,
  produto text,
  criado_em timestamptz not null default clock_timestamp(),
  constraint recorte_unico unique nulls not distinct (empresa, unidade, setor, pessoa, cliente, ramo, produto),
  constraint recorte_nivel_coerente check (
    (nivel = 'pessoa' and pessoa is not null)
    or (nivel = 'departamento' and pessoa is null and setor is not null)
    or (nivel = 'empresa' and pessoa is null and setor is null))
);
comment on table medida.recorte is 'Forma única de recorte de todo número: empresa emissora (ou todas), nível (empresa, departamento, pessoa) e dimensão de negócio (cliente, ramo, produto).';

alter table medida.recorte enable row level security;

grant select on table medida.recorte to authenticated;
grant select on table medida.recorte to service_role;

-- Quem pode ler número no nível pessoa: master, ou quem recebeu permissão de dado sensível de pessoa.
create function medida.pode_ver_pessoa() returns boolean
language sql
stable
set search_path = ''
as $$
  select acesso.pode_ver_dado_sensivel('salario')
      or acesso.pode_ver_dado_sensivel('advertencia')
      or acesso.pode_ver_dado_sensivel('motivo_medico');
$$;
comment on function medida.pode_ver_pessoa() is 'Verdadeiro para quem pode ler números no nível pessoa: master ou permissão de dado sensível de pessoa.';
revoke execute on function medida.pode_ver_pessoa() from public;
grant execute on function medida.pode_ver_pessoa() to authenticated, service_role;

create policy duas_etapas on medida.recorte as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura on medida.recorte for select to authenticated
  using (acesso.usuario_ativo() and (nivel <> 'pessoa' or medida.pode_ver_pessoa()));

-- Cria ou devolve o recorte. Empresa, unidade, setor ou pessoa fora do núcleo: recusa (23503).
create function medida.obter_recorte(
  p_empresa text default null, p_setor text default null, p_pessoa text default null,
  p_cliente text default null, p_ramo text default null, p_produto text default null,
  p_unidade text default null
) returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_empresa text := coalesce(nullif(btrim(p_empresa), ''), 'todas');
  v_nivel text := case when p_pessoa is not null then 'pessoa' when p_setor is not null then 'departamento' else 'empresa' end;
  v_id bigint;
begin
  perform ingestao.exigir_rotina();
  if v_empresa <> 'todas' and not exists (select 1 from nucleo.empresa_emissora e where e.chave_origem = v_empresa) then
    raise exception 'empresa fora do núcleo' using errcode = '23503', column = 'empresa';
  end if;
  if p_unidade is not null and not exists (select 1 from nucleo.unidade u where u.chave_origem = p_unidade) then
    raise exception 'unidade fora do núcleo' using errcode = '23503', column = 'unidade';
  end if;
  if p_setor is not null and not exists (select 1 from nucleo.setor s where s.chave_origem = p_setor) then
    raise exception 'setor fora do núcleo' using errcode = '23503', column = 'setor';
  end if;
  if p_pessoa is not null and not exists (select 1 from nucleo.pessoa_ref p where p.chave_dp = p_pessoa) then
    raise exception 'pessoa fora do núcleo' using errcode = '23503', column = 'pessoa';
  end if;

  select r.id into v_id from medida.recorte r
  where r.empresa = v_empresa and r.unidade is not distinct from p_unidade and r.setor is not distinct from p_setor
    and r.pessoa is not distinct from p_pessoa and r.cliente is not distinct from p_cliente
    and r.ramo is not distinct from p_ramo and r.produto is not distinct from p_produto;
  if v_id is null then
    insert into medida.recorte (nivel, empresa, unidade, setor, pessoa, cliente, ramo, produto)
    values (v_nivel, v_empresa, p_unidade, p_setor, p_pessoa, p_cliente, p_ramo, p_produto)
    on conflict on constraint recorte_unico do update set empresa = excluded.empresa
    returning id into v_id;
  end if;
  return v_id;
end;
$$;
comment on function medida.obter_recorte(text, text, text, text, text, text, text) is
  'Cria ou devolve o recorte. Recusa (23503) empresa, unidade, setor ou pessoa que não exista no núcleo. Só a rotina chama.';
revoke execute on function medida.obter_recorte(text, text, text, text, text, text, text) from public;
grant execute on function medida.obter_recorte(text, text, text, text, text, text, text) to service_role;
