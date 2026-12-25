-- Desfaz 20270108000000_telas_de_detalhe.sql. As duas telas ficam sem leitura; nenhum dado é perdido.
drop function if exists api.linha_do_pedido(text);
drop function if exists api.ficha_colaborador(text, jsonb);
drop function if exists acesso.ve_pessoa(uuid);
