-- Desfaz 20270124000000_troca_autenticador_um_atendimento.sql: volta à versão de 20261223192400_api_admin.sql.
-- Nenhum dado é apagado: pedidos e histórico ficam como estão.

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
  -- A troca em si (remover o fator no console de autenticação) é feita fora daqui, depois de a
  -- identidade ser confirmada fora do sistema (docs/plano/TROCA-DE-AUTENTICADOR.md). Aqui fica o registro.
  update acesso.pedido_recuperacao
     set estado = 'atendido', atendido_por = (select auth.uid()), atendido_em = now()
   where usuario_id = p_usuario and estado = 'aberto';
  if not found then
    insert into acesso.pedido_recuperacao (usuario_id, estado, atendido_por, atendido_em)
    values (p_usuario, 'atendido', (select auth.uid()), now());
  end if;
end;
$$;
