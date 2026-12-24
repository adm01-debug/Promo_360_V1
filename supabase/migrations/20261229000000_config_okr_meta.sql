-- Etapa 228 · lote F9-1 · meta numérica dos resultados-chave dos OKRs, para a tela mostrar quanto da meta foi atingido.
-- O texto dos OKRs continua vindo da ficha (api.painel). Aqui só entram os resultados-chave com meta
-- já escrita pelo dono; sem linha, a meta está em branco ([SUA META]). `trecho` é o resultado-chave
-- exatamente como está na ficha; `indicador_codigo` só é preenchido quando o texto é o do indicador.
-- Ninguém lê a tabela direto: a porta é api.okr_metas(n), com a mesma regra de acesso de api.painel(n).
-- Verificação: 20261229000000_config_okr_meta.verify.sql · Reversão: supabase/rollback/20261229000000_config_okr_meta.down.sql

create table config.okr_meta (
  painel integer not null check (painel between 1 and 13),
  trecho text not null check (btrim(trecho) <> ''),
  meta numeric not null,
  unidade text not null check (unidade in ('%', 'h', 'min', 'dias_uteis', 'BRL', 'un')),
  sentido text not null check (sentido in ('maior_melhor', 'menor_melhor')),
  indicador_codigo text references medida.indicador (codigo),
  fonte text not null check (btrim(fonte) <> ''),
  atualizado_em timestamptz not null default now(),
  primary key (painel, trecho)
);
comment on table config.okr_meta is
  'Meta numérica de resultado-chave de OKR (texto na ficha do painel). Sem linha = [SUA META]. Leitura só por api.okr_metas(n).';

alter table config.okr_meta enable row level security;

grant select on table config.okr_meta to service_role;

create policy duas_etapas on config.okr_meta as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_de_quem_ve_o_painel on config.okr_meta for select to authenticated
  using (acesso.pode_ver_painel(painel));

create trigger carimbar_atualizacao
  before update on config.okr_meta
  for each row execute function config.carimbar_atualizacao();
create trigger registrar_alteracao
  after insert or update or delete on config.okr_meta
  for each row execute function config.registrar_alteracao('painel', 'trecho');

select set_config('p360.motivo', 'metas de OKR já escritas pelo dono (etapa 228)', false);

insert into config.okr_meta (painel, trecho, meta, unidade, sentido, indicador_codigo, fonte) values
  (2, 'tempo do pedido do cliente até o orçamento enviado, em mediana, em 8 horas úteis (meta já escrita pelo dono)',
   8, 'h', 'menor_melhor', 'P02.E.02', 'ficha do painel 2: meta já escrita pelo dono'),
  (2, 'conversão de orçamentos acima de 30% (meta já escrita pelo dono)',
   30, '%', 'maior_melhor', 'P02.E.03', 'ficha do painel 2: meta já escrita pelo dono'),
  (4, 'análise de crédito em 2 horas úteis (prazo já escrito pelo dono)',
   2, 'h', 'menor_melhor', 'P04.F3.I01', 'ficha do painel 4: prazo já escrito pelo dono')
on conflict (painel, trecho) do nothing;

select set_config('p360.motivo', '', false);

create function api.okr_metas(p_painel integer)
returns table (trecho text, meta numeric, unidade text, sentido text, indicador_codigo text)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if acesso.pode_ver_painel(p_painel) is not true then
    raise exception 'sem acesso a este painel' using errcode = '42501';
  end if;
  return query
    select m.trecho, m.meta, m.unidade, m.sentido, m.indicador_codigo
    from config.okr_meta m where m.painel = p_painel order by m.trecho;
end;
$$;
comment on function api.okr_metas(integer) is
  'Metas numéricas dos resultados-chave do painel N. Só para sessão ativa, com as duas etapas e com o painel liberado; os demais recebem 42501.';

revoke execute on function api.okr_metas(integer) from public;
grant execute on function api.okr_metas(integer) to authenticated;
