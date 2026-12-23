-- Etapa 079 · lote F3-2 · pessoa, pedido, cliente e empresa só se cruzam pela chave do sistema dono,
-- nunca por nome, CNPJ digitado ou semelhança. Chave que não casa manda o item para
-- ingestao.rejeitado (chave_nao_casa); o número continua saindo no nível que casou (empresa, setor).
--
-- Chaves mestras e donos:  pessoa = dp_colaborador_id (DP) · pedido = champions_pedido_id (Champions)
--                          cliente = singu_empresa_id (Singu) · empresa = chave do Finance
-- A tabela não tem coluna de nome, CPF nem e-mail: só chaves.
-- Verificação: 20261223201300_ingestao_mapa_chave.verify.sql · Reversão: supabase/rollback/20261223201300_ingestao_mapa_chave.down.sql

create table ingestao.mapa_chave (
  tipo text not null check (tipo in ('pessoa', 'pedido', 'cliente', 'empresa')),
  -- Sistema que usa a chave_na_fonte.
  fonte text not null references ingestao.fonte (codigo) on delete cascade,
  chave_na_fonte text not null check (chave_na_fonte = btrim(chave_na_fonte) and char_length(chave_na_fonte) between 1 and 120),
  chave_mestra text not null check (chave_mestra = btrim(chave_mestra) and char_length(chave_mestra) between 1 and 120),
  -- Quem informou a ligação: 'dono' (a chave veio do próprio sistema dono) ou o sistema que mandou a tradução.
  origem text not null check (origem ~ '^[a-z0-9_]{1,40}$'),
  valido_desde date not null default current_date,
  primary key (tipo, fonte, chave_na_fonte)
);
comment on table ingestao.mapa_chave is 'Ligação entre a chave que cada sistema usa e a chave mestra do sistema dono. Só chaves: nenhum nome, CPF ou e-mail.';

create index mapa_chave_mestra on ingestao.mapa_chave (tipo, chave_mestra);

alter table ingestao.mapa_chave enable row level security;

grant select on table ingestao.mapa_chave to authenticated;
grant select on table ingestao.mapa_chave to service_role;

create policy duas_etapas on ingestao.mapa_chave as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_dev on ingestao.mapa_chave for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create function ingestao.dono_da_chave(p_tipo text) returns text
language sql
immutable
set search_path = ''
as $$
  select case p_tipo when 'pessoa' then 'dp' when 'pedido' then 'champions' when 'cliente' then 'singu' when 'empresa' then 'finance' end;
$$;
comment on function ingestao.dono_da_chave(text) is 'Sistema dono da chave mestra de cada tipo (pessoa, pedido, cliente, empresa).';
revoke execute on function ingestao.dono_da_chave(text) from public;

-- Devolve a chave mestra ou nulo. Só compara chave com chave; nunca olha nome.
create function ingestao.resolver_chave(p_tipo text, p_fonte text, p_valor text) returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_mestra text;
begin
  if p_valor is null or btrim(p_valor) = '' or ingestao.dono_da_chave(p_tipo) is null then
    return null;
  end if;
  -- 1. Tradução informada para esta fonte.
  select m.chave_mestra into v_mestra
  from ingestao.mapa_chave m where m.tipo = p_tipo and m.fonte = p_fonte and m.chave_na_fonte = p_valor;
  if found then
    return v_mestra;
  end if;
  -- 2. A própria fonte é a dona da chave.
  if p_fonte = ingestao.dono_da_chave(p_tipo) then
    return p_valor;
  end if;
  -- 3. O valor já é uma chave mestra conhecida (cadastro vindo do dono).
  if (p_tipo = 'pessoa' and exists (select 1 from nucleo.pessoa_ref p where p.chave_dp = p_valor))
     or (p_tipo = 'empresa' and exists (select 1 from nucleo.empresa_emissora e where e.chave_origem = p_valor))
     or exists (select 1 from ingestao.mapa_chave m where m.tipo = p_tipo and m.chave_mestra = p_valor) then
    return p_valor;
  end if;
  return null;
end;
$$;
comment on function ingestao.resolver_chave(text, text, text) is
  'Chave mestra de uma pessoa, pedido, cliente ou empresa a partir da chave usada pela fonte; nulo quando não casa. Nunca casa por nome.';
revoke execute on function ingestao.resolver_chave(text, text, text) from public;

-- Completa o mínimo da etapa 070: resolve pessoa, cliente e empresa do recorte. Chave vinda do próprio
-- dono fica anotada no mapa, para as outras fontes poderem citá-la. Quando uma não casa, devolve
-- {"chave_nao_casa": "<tipo>"} e o item vai para ingestao.rejeitado.
drop function ingestao.recorte_resolvido(text, jsonb);
create function ingestao.recorte_resolvido(p_fonte text, p_recorte jsonb) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_tipo text;
  v_valor text;
  v_mestra text;
  v_saida jsonb := jsonb_build_object(
    'empresa', p_recorte -> 'empresa', 'setor', p_recorte -> 'setor', 'pessoa', p_recorte -> 'pessoa',
    'cliente', p_recorte -> 'cliente', 'ramo', p_recorte -> 'ramo', 'produto', p_recorte -> 'produto');
begin
  foreach v_tipo in array array['empresa', 'pessoa', 'cliente'] loop
    v_valor := p_recorte ->> v_tipo;
    continue when v_valor is null;
    v_mestra := ingestao.resolver_chave(v_tipo, p_fonte, v_valor);
    if v_mestra is null then
      return jsonb_build_object('chave_nao_casa', v_tipo);
    end if;
    if p_fonte = ingestao.dono_da_chave(v_tipo) and char_length(v_mestra) <= 120 and v_mestra = btrim(v_mestra) then
      insert into ingestao.mapa_chave (tipo, fonte, chave_na_fonte, chave_mestra, origem)
      values (v_tipo, p_fonte, v_mestra, v_mestra, 'dono')
      on conflict do nothing;
    end if;
    v_saida := jsonb_set(v_saida, array[v_tipo], to_jsonb(v_mestra));
  end loop;
  return v_saida;
end;
$$;
comment on function ingestao.recorte_resolvido(text, jsonb) is
  'Recorte com pessoa, cliente e empresa trocados pela chave mestra. Se alguma chave não casa, devolve {"chave_nao_casa": "<tipo>"}.';
revoke execute on function ingestao.recorte_resolvido(text, jsonb) from public;
