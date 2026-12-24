-- Etapa 100 · lote F4-2 · destinatários e a fila alerta.entrega.
-- Quem recebe vem de config.destinatario_aviso (por regra ou pelo grupo da regra). Pessoa só pela chave do
-- núcleo: nenhum telefone ou e-mail é guardado aqui. Só entra na fila ocorrência crítica, fora do silêncio e
-- não suprimida; o resto vai ao resumo das 8h. Sem destinatário, a linha fica gravada como sem_destinatario
-- (o vigia da etapa 104 lê). Papéis resolvidos hoje: dono (o usuário master) e coordenador do setor (núcleo).
-- Coordenador de RH e TI não têm de onde sair no núcleo: até serem cadastrados por pessoa em
-- config.destinatario_aviso, a linha deles nasce sem_destinatario.
-- Verificação: 20261225101800_alerta_entrega.verify.sql · Reversão: supabase/rollback/20261225101800_alerta_entrega.down.sql

create table alerta.entrega (
  id bigint generated always as identity primary key,
  -- 'alerta' = aviso crítico de uma ocorrência; os demais são avisos montados pelas rotinas (etapas 102 a 104).
  tipo text not null default 'alerta' check (tipo in ('alerta', 'resumo', 'lista_presenca', 'vigia')),
  ocorrencia bigint references alerta.ocorrencia (id) on delete cascade,
  -- Dia de referência e conteúdo (só números e códigos) dos avisos que não são de ocorrência.
  dia date,
  -- O que distingue dois avisos do mesmo tipo no mesmo dia (ex.: a escala da lista de presença).
  referencia text,
  carga jsonb,
  destinatario uuid references nucleo.pessoa_ref (id),
  papel text,
  canal text not null check (canal in ('whatsapp', 'email')),
  estado text not null check (estado in ('pendente', 'enviando', 'entregue', 'falhou', 'sem_destinatario', 'aguardando_porta')),
  -- 1 = primeiro destinatário; 2 e 3 = substitutos, chamados quando o anterior não lê no prazo.
  ordem smallint not null default 1 check (ordem between 1 and 3),
  escalona_apos_min integer,
  tentativas integer not null default 0,
  proxima_tentativa_em timestamptz,
  entregue_em timestamptz,
  lida_em timestamptz,
  ninguem_viu boolean not null default false,
  erro text check (char_length(erro) <= 200),
  criada_em timestamptz not null default clock_timestamp(),
  constraint entrega_unica unique nulls not distinct (tipo, ocorrencia, dia, referencia, destinatario, papel, canal),
  constraint entrega_alerta_tem_ocorrencia check ((tipo = 'alerta') = (ocorrencia is not null)),
  constraint entrega_sem_destinatario_coerente check ((estado = 'sem_destinatario') = (destinatario is null))
);
comment on table alerta.entrega is 'Fila de avisos: uma linha por aviso (ocorrência crítica, resumo, lista de presença ou vigia) e destinatário (chave do núcleo). Não guarda telefone nem e-mail; o endereço é resolvido na hora do envio pela porta do Zapp.';
create index entrega_a_enviar on alerta.entrega (proxima_tentativa_em) where estado in ('pendente', 'falhou', 'aguardando_porta');
create index entrega_ocorrencia on alerta.entrega (ocorrencia);

alter table alerta.entrega enable row level security;
grant select on table alerta.entrega to authenticated;
grant select on table alerta.entrega to service_role;
create policy duas_etapas on alerta.entrega as restrictive for all
  using (acesso.exige_aal2()) with check (acesso.exige_aal2());
create policy leitura_master_e_dev on alerta.entrega for select to authenticated
  using (acesso.eh_master() or acesso.eh_dev());

create function alerta.destinatarios(p_ocorrencia bigint)
returns table (pessoa_id uuid, papel text, canal text, ordem smallint, escalona_apos_min integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_o alerta.ocorrencia;
  v_r alerta.regra;
  v_rec medida.recorte;
  v_por_regra boolean;
begin
  perform ingestao.exigir_rotina();
  select o.* into v_o from alerta.ocorrencia o where o.id = p_ocorrencia;
  if not found then return; end if;
  select r.* into v_r from alerta.regra r where r.codigo = v_o.regra;
  select c.* into v_rec from medida.recorte c where c.id = v_o.recorte_id;
  select exists (select 1 from config.destinatario_aviso d where d.ativo and d.modo = 'imediato' and d.regra_codigo = v_r.codigo) into v_por_regra;

  return query
  with cadastro as (
    select d.pessoa_id, d.papel, d.canal, d.ordem, d.escalona_apos_min
    from config.destinatario_aviso d
    where d.ativo and d.modo = 'imediato'
      and ((v_por_regra and d.regra_codigo = v_r.codigo) or (not v_por_regra and d.grupo = v_r.grupo_destinatario))
  ), lista as (
    select * from cadastro
    union all
    -- Sem cadastro para o grupo: furto, regra individual e os demais avisos vão só ao dono.
    select null::uuid, 'dono', 'whatsapp', 1::smallint, null::integer where not exists (select 1 from cadastro)
  )
  select coalesce(l.pessoa_id, case l.papel
           when 'dono' then (select u.pessoa_id from acesso.usuario u where u.perfil_codigo = 'master' and u.ativo order by u.criado_em limit 1)
           when 'coordenador_do_setor' then (
             select p.id from nucleo.setor s join nucleo.pessoa_ref p on p.chave_dp = s.coordenador_chave_dp
             where s.chave_origem = v_rec.setor
                or s.id = (select pp.setor_id from nucleo.pessoa_ref pp where pp.chave_dp = v_rec.pessoa)
             limit 1)
         end),
         l.papel, l.canal, l.ordem, l.escalona_apos_min
  from lista l;
end;
$$;
comment on function alerta.destinatarios(bigint) is
  'Quem recebe o aviso de uma ocorrência, por config.destinatario_aviso (regra ou grupo). Papel resolvido pelo núcleo; pessoa_id nulo = ninguém cadastrado para aquele papel.';

create or replace function alerta.enfileirar(p_ocorrencia bigint) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_o alerta.ocorrencia;
  v_n integer;
begin
  perform ingestao.exigir_rotina();
  select o.* into v_o from alerta.ocorrencia o where o.id = p_ocorrencia;
  -- Só crítico, ativo (fora do silêncio), não suprimido e ainda aberto; uma vez por ocorrência.
  if not found or v_o.gravidade <> 'critico' or v_o.estado <> 'ativo' or v_o.suprimida_por is not null or v_o.encerrada_em is not null
     or exists (select 1 from alerta.entrega e where e.ocorrencia = p_ocorrencia) then
    return 0;
  end if;
  insert into alerta.entrega (ocorrencia, destinatario, papel, canal, estado, ordem, escalona_apos_min, proxima_tentativa_em)
  select p_ocorrencia, d.pessoa_id, d.papel, d.canal,
         case when d.pessoa_id is null then 'sem_destinatario' else 'pendente' end,
         d.ordem, d.escalona_apos_min, case when d.pessoa_id is not null then clock_timestamp() end
  from alerta.destinatarios(p_ocorrencia) d
  where d.ordem = 1 or d.pessoa_id is null
  on conflict on constraint entrega_unica do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    insert into alerta.entrega (ocorrencia, canal, estado) values (p_ocorrencia, 'whatsapp', 'sem_destinatario')
    on conflict on constraint entrega_unica do nothing;
    v_n := 1;
  end if;
  return v_n;
end;
$$;
comment on function alerta.enfileirar(bigint) is
  'Põe na fila de avisos a ocorrência crítica, fora do silêncio e não suprimida: uma linha por destinatário de primeira ordem; sem ninguém, uma linha sem_destinatario.';

revoke execute on function alerta.destinatarios(bigint) from public;
grant execute on function alerta.destinatarios(bigint) to service_role;
