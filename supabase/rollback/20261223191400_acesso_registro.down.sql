-- Desfaz 20261223191400_acesso_registro.sql.
-- ATENÇÃO: apaga o registro de acesso (auditoria, guarda de 5 anos) e os pedidos de troca do
-- autenticador. Em produção, só com liberação do dono e cópia externa conferida antes.
drop function if exists api.pedir_troca_autenticador();
drop function if exists api.registrar_acesso(text, integer, uuid);
drop table if exists acesso.pedido_recuperacao;
drop table if exists acesso.registro_acesso;
drop function if exists acesso.recusar_alteracao();
