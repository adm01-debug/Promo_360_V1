-- Etapa 101 · lote F4-3 · a fila entende a resposta "duplicado" da porta do Zapp e entrega à edge o texto do modelo.
-- Verificação: 20270101000200_fila_porta_do_zapp.verify.sql · Reversão: supabase/rollback/20270101000200_fila_porta_do_zapp.down.sql

alter table alerta.entrega add column duplicado_em timestamptz;
comment on column alerta.entrega.duplicado_em is 'Primeira vez em que a porta respondeu que já tinha o aviso (request_id repetido).';

create or replace function alerta.proximo_lote(p_limite integer default 20) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_saida jsonb := '[]'::jsonb;
  v_e record;
  v_link text := (select p.valor #>> '{}' from config.parametro p where p.chave = 'motor.link_do_painel');
begin
  perform ingestao.exigir_rotina();
  perform alerta.expirar_fila();
  for v_e in
    select e.id, e.tipo, e.canal, e.dia, e.carga, p.chave_dp, o.aberta_em, o.referencia_abrir, o.painel, r.nome as alerta, r.nivel,
           coalesce(s.nome_exibicao, 'Empresa') as setor
    from alerta.entrega e
    join nucleo.pessoa_ref p on p.id = e.destinatario
    left join alerta.ocorrencia o on o.id = e.ocorrencia
    left join alerta.regra r on r.codigo = o.regra
    left join medida.recorte c on c.id = o.recorte_id
    left join nucleo.setor s on s.chave_origem = c.setor
    where e.estado in ('pendente', 'aguardando_porta') and coalesce(e.proxima_tentativa_em, e.criada_em) <= clock_timestamp()
    order by e.id limit greatest(least(p_limite, 100), 0)
    for update of e skip locked
  loop
    -- A hora da próxima tentativa passa a marcar o início deste envio: só volta à fila 5 minutos depois.
    update alerta.entrega e set estado = 'enviando', proxima_tentativa_em = clock_timestamp() where e.id = v_e.id;
    v_saida := v_saida || jsonb_build_object(
      'entrega_id', v_e.id, 'tipo', v_e.tipo, 'canal', v_e.canal, 'dp_colaborador_id', v_e.chave_dp,
      'modelo', case when v_e.tipo = 'alerta' and v_e.nivel = 'pessoa' then 'alerta_pessoa'
                     when v_e.tipo = 'alerta' then 'alerta_critico' when v_e.tipo = 'resumo' then 'resumo_8h' else v_e.tipo end,
      'variaveis', jsonb_strip_nulls(jsonb_build_object(
        'alerta', coalesce(v_e.alerta, v_e.carga ->> 'titulo'),
        'setor', case when v_e.nivel = 'pessoa' then null else coalesce(v_e.carga ->> 'setor', v_e.setor) end,
        'hora', to_char(coalesce(v_e.aberta_em, clock_timestamp()) at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'),
        'link', coalesce(v_e.referencia_abrir, v_link))),
      'modelo_texto', (select m.texto from alerta.modelo_aviso m where m.codigo =
        case when v_e.tipo = 'alerta' and v_e.nivel = 'pessoa' then 'alerta_pessoa'
             when v_e.tipo = 'alerta' then 'alerta_critico' when v_e.tipo = 'resumo' then 'resumo_8h' else v_e.tipo end),
      'carga', v_e.carga);
  end loop;
  return v_saida;
end;
$$;

create or replace function alerta.registrar_envio(p_entrega bigint, p_resultado text, p_erro text default null) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_e alerta.entrega;
  v_max integer := coalesce(config.valor_numerico('motor.aviso_tentativas'), 6)::integer;
  v_estado text;
begin
  perform ingestao.exigir_rotina();
  select e.* into v_e from alerta.entrega e where e.id = p_entrega for update;
  if not found then
    return 'desconhecida';
  end if;
  -- Resposta atrasada não reabre aviso já entregue nem aviso vencido.
  if v_e.estado = 'entregue' or (v_e.estado = 'expirado' and p_resultado is distinct from 'entregue') then
    return v_e.estado;
  end if;
  if p_resultado = 'entregue' then
    update alerta.entrega e set estado = 'entregue', entregue_em = clock_timestamp(), erro = null, proxima_tentativa_em = null where e.id = p_entrega;
    return 'entregue';
  elsif p_resultado = 'duplicado' then
    -- O Zapp já tem este aviso, mas a resposta não diz se foi enviado ou se ainda está enviando. O "ainda
    -- enviando" dura no máximo 5 minutos: repetido depois disso, o duplicado só pode ser aviso já enviado.
    if v_e.duplicado_em <= clock_timestamp() - interval '5 minutes' then
      update alerta.entrega e set estado = 'entregue', entregue_em = clock_timestamp(), erro = null, proxima_tentativa_em = null where e.id = p_entrega;
      return 'entregue';
    end if;
    update alerta.entrega e set estado = 'pendente', erro = 'aguardando confirmação: aviso já recebido pela porta',
           duplicado_em = coalesce(e.duplicado_em, clock_timestamp()),
           proxima_tentativa_em = coalesce(e.duplicado_em, clock_timestamp()) + interval '5 minutes 10 seconds' where e.id = p_entrega;
    return 'pendente';
  elsif p_resultado = 'sem_canal' then
    -- Sem porta configurada (ou canal que ela não atende, como e-mail): o aviso fica só no painel e volta a ser olhado em 15 minutos.
    update alerta.entrega e set estado = 'aguardando_porta', erro = 'sem canal: porta de envio aguardando implantação',
           proxima_tentativa_em = clock_timestamp() + interval '15 minutes' where e.id = p_entrega;
    return 'aguardando_porta';
  elsif p_resultado = 'falhou' then
    v_estado := case when v_e.tentativas >= v_max then 'falhou' else 'pendente' end;
    update alerta.entrega e set
      estado = v_estado, tentativas = e.tentativas + 1, erro = left(coalesce(p_erro, 'falha no envio'), 200),
      proxima_tentativa_em = case when v_estado = 'pendente' then clock_timestamp() + make_interval(mins => (2 ^ e.tentativas)::integer) end
    where e.id = p_entrega;
    return v_estado;
  end if;
  raise exception 'resultado inválido' using errcode = '22023';
end;
$$;
