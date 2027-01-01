-- Etapa 247 · lote E094 · Registro de erro de tela sem dado pessoal e fonte P13.F1.I05.
-- Verificação: 20270123000000_erros_da_tela.verify.sql · Reversão: supabase/rollback/20270123000000_erros_da_tela.down.sql

create table ingestao.erro_da_tela (
  id bigint generated always as identity primary key,
  recebido_em timestamptz not null default now(),
  ocorrido_em timestamptz not null,
  rota text not null check (char_length(rota) between 1 and 64 and rota ~ '^(/[a-z0-9-]{1,30})+$'),
  tipo text not null check (char_length(tipo) between 1 and 40 and tipo ~ '^[A-Za-z_][A-Za-z0-9_]*$'),
  mensagem text not null check (char_length(mensagem) between 1 and 200),
  versao text not null check (char_length(versao) between 1 and 60 and versao !~ '[<>]'),
  contagem integer not null default 1 check (contagem between 1 and 1000),
  ultima_vez_em timestamptz not null default now(),
  constraint erro_da_tela_sem_dado_pessoal check (
    mensagem !~* '@' and mensagem !~* 'senha|token|authorization|cookie|bearer|cpf' and mensagem !~ '[0-9]{9,}'),
  constraint erro_da_tela_ocorrido_no_passado check (ocorrido_em > timestamptz '2020-01-01'),
  constraint erro_da_tela_agrupado unique (rota, tipo, mensagem, versao)
);
comment on table ingestao.erro_da_tela is 'Erros vistos pelo usuário, agrupados por rota, tipo, mensagem e versão. Nunca guarda nome, e-mail, texto digitado, chave ou token.';
alter table ingestao.erro_da_tela enable row level security;
revoke all on table ingestao.erro_da_tela from public, anon, authenticated;
grant select on table ingestao.erro_da_tela to authenticated;
grant all on table ingestao.erro_da_tela to service_role;
create policy duas_etapas on ingestao.erro_da_tela as restrictive for all using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_de_quem_pode on ingestao.erro_da_tela for select to authenticated using (acesso.usuario_ativo());

create function api.registrar_erro_da_tela(
  p_ocorrido_em timestamptz,
  p_rota text,
  p_tipo text,
  p_mensagem text,
  p_versao text,
  p_contagem integer
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_agora timestamptz := date_trunc('second', clock_timestamp());
begin
  if not acesso.exige_aal2() or not acesso.usuario_ativo() then
    raise exception 'sem acesso ao registro de erro' using errcode = '42501';
  end if;
  if p_ocorrido_em is null or p_ocorrido_em > v_agora + interval '5 minutes'
     or p_ocorrido_em < v_agora - interval '7 days' then
    raise exception 'horário do erro fora da janela' using errcode = '22023';
  end if;
  if p_rota is null or p_rota !~ '^(/[a-z0-9-]{1,30})+$' or char_length(p_rota) > 64 then
    raise exception 'rota inválida' using errcode = '22023';
  end if;
  if p_tipo is null or p_tipo !~ '^[A-Za-z_][A-Za-z0-9_]{0,39}$' then
    raise exception 'tipo inválido' using errcode = '22023';
  end if;
  if p_mensagem is null or char_length(trim(p_mensagem)) not between 1 and 200
     or p_mensagem ~* '@' or p_mensagem ~* 'senha|token|authorization|cookie|bearer|cpf' or p_mensagem ~ '[0-9]{9,}' then
    raise exception 'mensagem recusada' using errcode = '22023';
  end if;
  if p_versao is null or char_length(p_versao) not between 1 and 60 or p_versao ~ '[<>]' then
    raise exception 'versão inválida' using errcode = '22023';
  end if;
  if p_contagem is null or p_contagem not between 1 and 1000 then
    raise exception 'contagem inválida' using errcode = '22023';
  end if;
  if (select count(*) from ingestao.erro_da_tela where recebido_em > v_agora - interval '1 minute') >= 200 then
    raise exception 'limite de registros por minuto atingido' using errcode = '54000';
  end if;
  insert into ingestao.erro_da_tela (ocorrido_em, rota, tipo, mensagem, versao, contagem, ultima_vez_em, recebido_em)
  values (p_ocorrido_em, p_rota, p_tipo, trim(p_mensagem), p_versao, p_contagem, v_agora, v_agora)
  on conflict (rota, tipo, mensagem, versao) do update
    set contagem = least(ingestao.erro_da_tela.contagem + excluded.contagem, 2147483647),
        ultima_vez_em = greatest(ingestao.erro_da_tela.ultima_vez_em, excluded.ultima_vez_em),
        ocorrido_em = greatest(ingestao.erro_da_tela.ocorrido_em, excluded.ocorrido_em);
end;
$$;
comment on function api.registrar_erro_da_tela(timestamptz, text, text, text, text, integer) is 'Registra erro de tela sem dado pessoal; agrupa repetidos e recusa conteúdo proibido.';
revoke execute on function api.registrar_erro_da_tela(timestamptz, text, text, text, text, integer) from public;
grant execute on function api.registrar_erro_da_tela(timestamptz, text, text, text, text, integer) to authenticated;

update medida.indicador set unidade = 'erros', sentido = 'menor_melhor', fonte = 'promo360', tipo_agregacao = 'ultimo_valor' where codigo = 'P13.F1.I05';

select set_config('p360.motivo', 'regra de alerta de erro de tela (etapa 247)', false);
insert into alerta.regra (codigo, painel, grupo, nome, texto_regra, tipo, indicador, comparacao, confirmacao_min, segundo_sinal_texto, quando_avisar, condicao_na_hora, nivel, chave_juridica, seguranca_fisica, grupo_destinatario, ativa)
values ('A-P13-G0-17', 13, null, 'Erros vistos pelo usuário', '80 erros de tela em 24 horas.', 'limite_simples', null, 'maior', null, null, 'resumo_8h', null, 'setor', null, false, 'dono', true)
on conflict (codigo) do update set indicador = excluded.indicador;
update alerta.regra set indicador = 'P13.F1.I05' where codigo = 'A-P13-G0-17' and indicador is null;
insert into config.limite_alerta (regra_codigo, nome_limite, valor, unidade, fonte, estado)
values ('A-P13-G0-17', 'limite principal', 80, 'erros', 'ficha 13 (limite provisório da etapa 247)', 'vigente')
on conflict (regra_codigo, nome_limite) do update set valor = excluded.valor, unidade = excluded.unidade, estado = excluded.estado;
select set_config('p360.motivo', '', false);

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
      ('P13.F1.I05', (select coalesce(sum(e.contagem), 0) from ingestao.erro_da_tela e
                      where e.ultima_vez_em >= v_agora - interval '24 hours'), 'erros'),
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