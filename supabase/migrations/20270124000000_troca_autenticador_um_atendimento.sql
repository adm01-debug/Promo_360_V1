-- Etapa 058 · lote F2-4 · cada pedido de troca do autenticador é atendido uma vez.
-- Antes, o segundo atendimento (clique repetido, ou outro administrador com a lista antiga) não achava
-- pedido aberto e gravava um atendimento a mais. Agora é recusado: para outra troca, a pessoa registra um
-- novo pedido (docs/plano/TROCA-DE-AUTENTICADOR.md, passo 1). Quem nunca teve atendimento continua podendo
-- ser registrado sem pedido. Mesma assinatura: `create or replace` mantém dono e permissões de execução.

create or replace function api.admin_registrar_troca_autenticador(p_usuario uuid, p_motivo text) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (acesso.eh_master() or acesso.eh_dev()) then
    raise exception 'só o dono e o desenvolvedor, com as duas etapas' using errcode = '42501';
  end if;
  perform config.exigir_motivo(p_motivo);
  -- Um atendimento por vez para a mesma pessoa: o segundo espera o primeiro terminar e já o enxerga.
  perform pg_advisory_xact_lock(hashtextextended('acesso.pedido_recuperacao:' || coalesce(p_usuario::text, ''), 0));
  -- A troca em si (remover o fator no console de autenticação) é feita fora daqui, depois de a
  -- identidade ser confirmada fora do sistema (docs/plano/TROCA-DE-AUTENTICADOR.md). Aqui fica o registro.
  update acesso.pedido_recuperacao
     set estado = 'atendido', atendido_por = (select auth.uid()), atendido_em = now()
   where usuario_id = p_usuario and estado = 'aberto';
  if not found then
    if exists (select 1 from acesso.pedido_recuperacao where usuario_id = p_usuario and estado = 'atendido') then
      raise exception 'este pedido já foi atendido; para outra troca, a pessoa registra um novo pedido' using errcode = '22023';
    end if;
    insert into acesso.pedido_recuperacao (usuario_id, estado, atendido_por, atendido_em)
    values (p_usuario, 'atendido', (select auth.uid()), now());
  end if;
end;
$$;

revoke execute on function api.admin_registrar_troca_autenticador(uuid, text) from public;
grant execute on function api.admin_registrar_troca_autenticador(uuid, text) to authenticated;
