-- Etapa 061 · a matriz de acesso: quem vê o quê, objeto por objeto, provado por execução.
-- Cada linha: objeto · tipo da sonda · a sonda · o esperado para os oito personagens, nesta ordem:
--   sem_sessao aal1 leitor_sem leitor_com coordenador master dev inativo
-- Vocabulário: negado (erro 42501) · vazio (roda e não devolve linha) · responde (devolve linha ou executa)
--              · sim / nao (função de permissão).
-- Tipos de sonda: linhas (conta linhas) · bool (lê verdadeiro/falso) · exec (tem de executar sem erro)
--                 · autoriza (só mede a porta: 42501 = negado; qualquer outro desfecho = responde. A escrita
--                   em si é provada em api/admin.sql e acesso/*.sql).
-- Toda sonda é desfeita ao terminar: nenhuma escrita de um personagem vaza para o seguinte.
-- docs/banco/MATRIZ-DE-ACESSO.md é gerado DESTE arquivo (npm run db:matriz); uma linha por registro abaixo,
-- sempre neste formato, porque o gerador lê o arquivo.
begin;
set local search_path = extensions, pg_catalog;

select teste.criar_personagens();

-- Uma linha em cada tabela que nasce vazia: sem linha, "vazio" não provaria que a RLS esconde.
insert into nucleo.cargo (chave_origem, nome_exibicao, sistema_origem) values ('cargo-ficticio', 'Cargo Fictício', 'teste');
insert into nucleo.empresa_emissora (chave_origem, nome_exibicao, sistema_origem) values ('empresa-ficticia', 'Empresa Fictícia', 'teste');
insert into nucleo.posto_ref (id, chave_origem, nome_exibicao, tipo, sistema_origem)
values ('cccccccc-0000-4000-8000-000000000001', 'posto-ficticio', 'Posto Fictício', 'fixo_pc', 'teste');
insert into nucleo.cobertura_ref (posto_id, pessoa_que_cobre_id, sistema_origem)
select 'cccccccc-0000-4000-8000-000000000001', id, 'teste' from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem';
insert into nucleo.escala_ref (chave_origem, alvo_tipo, alvo_id, dias_semana, hora_inicio, hora_fim, vigente_de, sistema_origem)
values ('escala-ficticia', 'setor', 'bbbbbbbb-0000-4000-8000-000000000001', '{1,2,3,4,5}', '08:00', '18:00', date '2026-01-01', 'teste');
insert into nucleo.feriado_ref (data, nome, ambito, sistema_origem) values (date '2027-12-25', 'Feriado Fictício', 'nacional', 'teste');
insert into acesso.registro_acesso (usuario_id, tipo, nivel_aal) values (teste.personagem('leitor_com'), 'entrada', 'aal2');
insert into acesso.pedido_recuperacao (usuario_id) values (teste.personagem('leitor_com'));
insert into config.meta (indicador_codigo, tipo, periodo, valor) values ('P07.F2.I03', 'kpi', '2027-T1', 10);
-- Motor (etapa 106): um alerta aberto, um item de atenção e uma cor no painel 7, para "vazio" provar a regra.
delete from alerta.atencao; delete from alerta.ocorrencia; delete from medida.estado_semaforo;
insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
values ('A-P07-G0-01', medida.obter_recorte(), 7, 'empresa', 9, 5, 'resumo', 'ativo', 'causa-ficticia', 'fast');
insert into alerta.atencao (causa, titulo, painel, quantidade, desde, gravidade, posicao) values ('causa-ficticia', 'Item fictício', 7, 1, now(), 'resumo', 1);
insert into medida.estado_semaforo (painel, empresa, cor, numero_chave, motivo, desde, fonte) values (7, 'todas', 'cinza', 'P01.F5.I07', 'sem meta cadastrada', now(), 'promo360');
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte) values ('A-P07-G0-03', 'limite fictício', 3, 'teste');
insert into config.papel_setor (papel, setor_id) values ('ti', 'bbbbbbbb-0000-4000-8000-000000000001');
insert into config.regra_posto (setor_id, alerta_apos_min, vigente_de) values ('bbbbbbbb-0000-4000-8000-000000000001', 20, date '2026-01-01');
insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, 'ficticio', current_date, 'teste' from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem';
insert into config.excecao_pessoa (pessoa_id, alerta_apos_min, motivo, vigente_de)
select id, 45, 'exceção fictícia', date '2026-01-01' from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem';

create temp table matriz (ordem serial, objeto text, tipo text, sonda text, esperado text) on commit drop;
create temp table resultado (ordem integer, personagem text, obtido text) on commit drop;
grant select on matriz to public;
grant select, insert on resultado to public;

insert into matriz (objeto, tipo, sonda, esperado) values
  ('nucleo.cargo', 'linhas', $$select 1 from nucleo.cargo$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.cobertura_ref', 'linhas', $$select 1 from nucleo.cobertura_ref$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.empresa_emissora', 'linhas', $$select 1 from nucleo.empresa_emissora$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.escala_ref', 'linhas', $$select 1 from nucleo.escala_ref$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.feriado_ref', 'linhas', $$select 1 from nucleo.feriado_ref$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.pessoa_ref', 'linhas', $$select 1 from nucleo.pessoa_ref$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.posto_ref', 'linhas', $$select 1 from nucleo.posto_ref$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.setor', 'linhas', $$select 1 from nucleo.setor$$, 'negado vazio responde responde responde responde responde vazio'),
  ('nucleo.termo_ciencia_ref', 'linhas', $$select 1 from nucleo.termo_ciencia_ref$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('nucleo.unidade', 'linhas', $$select 1 from nucleo.unidade$$, 'negado vazio responde responde responde responde responde vazio'),
  ('acesso.perfil', 'linhas', $$select 1 from acesso.perfil$$, 'negado vazio responde responde responde responde responde responde'),
  ('acesso.usuario', 'linhas', $$select 1 from acesso.usuario$$, 'negado vazio responde responde responde responde responde responde'),
  ('acesso.usuario', 'linhas', $$select 1 from acesso.usuario where id <> (select auth.uid())$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('acesso.permissao_painel', 'linhas', $$select 1 from acesso.permissao_painel$$, 'negado vazio vazio responde responde responde responde responde'),
  ('acesso.permissao_painel', 'linhas', $$select 1 from acesso.permissao_painel where usuario_id <> (select auth.uid())$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('acesso.permissao_dado_sensivel', 'linhas', $$select 1 from acesso.permissao_dado_sensivel$$, 'negado vazio vazio vazio responde responde responde vazio'),
  ('acesso.registro_acesso', 'linhas', $$select 1 from acesso.registro_acesso$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('acesso.pedido_recuperacao', 'linhas', $$select 1 from acesso.pedido_recuperacao$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('api.parametros', 'linhas', $$select 1 from api.parametros$$, 'negado vazio responde responde responde responde responde vazio'),
  ('api.saude_fontes', 'linhas', $$select 1 from api.saude_fontes$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.parametro', 'linhas', $$select 1 from config.parametro$$, 'negado vazio responde responde responde responde responde vazio'),
  ('config.parametro', 'linhas', $$select 1 from config.parametro where not visivel_na_tela$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.meta', 'linhas', $$select 1 from config.meta$$, 'negado vazio vazio vazio vazio responde vazio vazio'),
  ('config.limite_alerta', 'linhas', $$select 1 from config.limite_alerta$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.destinatario_aviso', 'linhas', $$select 1 from config.destinatario_aviso$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.papel_setor', 'linhas', $$select 1 from config.papel_setor$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.chave', 'linhas', $$select 1 from config.chave$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.regra_posto', 'linhas', $$select 1 from config.regra_posto$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.excecao_pessoa', 'linhas', $$select 1 from config.excecao_pessoa$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.historico_alteracao', 'linhas', $$select 1 from config.historico_alteracao$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.politica_retencao', 'linhas', $$select 1 from config.politica_retencao$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.ficha_painel', 'linhas', $$select 1 from config.ficha_painel$$, 'negado negado negado negado negado negado negado negado'),
  ('config.okr_meta', 'linhas', $$select 1 from config.okr_meta$$, 'negado negado negado negado negado negado negado negado'),
  ('acesso.definir_dev(uuid)', 'autoriza', $$select acesso.definir_dev(null)$$, 'negado negado negado negado negado negado negado negado'),
  ('acesso.definir_master_inicial(uuid)', 'autoriza', $$select acesso.definir_master_inicial(null)$$, 'negado negado negado negado negado negado negado negado'),
  ('acesso.desativar_usuario(text,text)', 'autoriza', $$select acesso.desativar_usuario(null, null)$$, 'negado negado negado negado negado negado negado negado'),
  ('acesso.vincular_usuario(uuid,text)', 'autoriza', $$select acesso.vincular_usuario(null, null)$$, 'negado negado negado negado negado negado negado negado'),
  ('config.amarelo_venceu(timestamp with time zone,timestamp with time zone)', 'autoriza', $$select config.amarelo_venceu(now(), now())$$, 'negado negado negado negado negado negado negado negado'),
  ('config.valor_numerico(text)', 'autoriza', $$select config.valor_numerico('banco.teto_mb')$$, 'negado negado negado negado negado negado negado negado'),
  ('config.exigir_motivo(text)', 'autoriza', $$select config.exigir_motivo('x')$$, 'negado negado negado negado negado negado negado negado'),
  ('config.ultima_alteracao(text,text)', 'autoriza', $$select * from config.ultima_alteracao('x', 'x')$$, 'negado negado negado negado negado negado negado negado'),
  ('config.fim_do_periodo(text)', 'autoriza', $$select config.fim_do_periodo('2027')$$, 'negado negado negado negado negado negado negado negado'),
  ('config.limite_de_pagina(integer)', 'autoriza', $$select config.limite_de_pagina(10)$$, 'negado negado negado negado negado negado negado negado'),
  ('acesso.exige_aal2()', 'bool', $$select acesso.exige_aal2()$$, 'negado nao sim sim sim sim sim sim'),
  ('acesso.usuario_ativo()', 'bool', $$select acesso.usuario_ativo()$$, 'negado nao sim sim sim sim sim nao'),
  ('acesso.eh_master()', 'bool', $$select acesso.eh_master()$$, 'negado nao nao nao nao sim nao nao'),
  ('acesso.eh_dev()', 'bool', $$select acesso.eh_dev()$$, 'negado nao nao nao nao nao sim nao'),
  ('acesso.pode_ver_painel(integer)', 'bool', $$select acesso.pode_ver_painel(7)$$, 'negado nao nao sim nao sim nao nao'),
  ('acesso.pode_ver_painel(integer)', 'bool', $$select acesso.pode_ver_painel(2)$$, 'negado nao nao nao sim sim nao nao'),
  ('acesso.pode_ver_painel(integer)', 'bool', $$select acesso.pode_ver_painel(3)$$, 'negado nao nao nao sim sim nao nao'),
  ('acesso.pode_ver_painel(integer)', 'bool', $$select acesso.pode_ver_painel(13)$$, 'negado nao nao nao nao sim sim nao'),
  ('acesso.pode_ver_dado_sensivel(text)', 'bool', $$select acesso.pode_ver_dado_sensivel('margem')$$, 'negado nao nao nao sim sim nao nao'),
  ('acesso.pode_ver_dado_sensivel(text)', 'bool', $$select acesso.pode_ver_dado_sensivel('salario')$$, 'negado nao nao nao nao sim nao nao'),
  ('acesso.termo_assinado(text,uuid)', 'bool', $$select acesso.termo_assinado('linha_do_dia_individual', (select id from nucleo.pessoa_ref limit 1))$$, 'negado nao nao nao nao nao nao nao'),
  ('acesso.ve_pessoa(uuid)', 'bool', $$select acesso.ve_pessoa((select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem'))$$, 'negado nao nao nao nao sim nao nao'),
  ('api.minhas_permissoes()', 'linhas', $$select 1 from api.minhas_permissoes()$$, 'negado vazio responde responde responde responde responde responde'),
  ('api.minhas_permissoes()', 'bool', $$select pode_administrar from api.minhas_permissoes()$$, 'negado vazio nao nao nao sim sim nao'),
  ('api.registrar_acesso(text,integer,uuid)', 'exec', $$select api.registrar_acesso('painel_aberto', 7, null)$$, 'negado negado responde responde responde responde responde responde'),
  ('api.registrar_acesso(text,integer,uuid)', 'exec', $$select api.registrar_acesso('negado', 7, null)$$, 'negado responde responde responde responde responde responde responde'),
  ('api.pedir_troca_autenticador()', 'exec', $$select api.pedir_troca_autenticador()$$, 'negado responde responde responde responde responde responde responde'),
  ('api.painel(integer)', 'exec', $$select api.painel(7)$$, 'negado negado negado responde negado responde negado negado'),
  ('api.painel(integer)', 'exec', $$select api.painel(3)$$, 'negado negado negado negado responde responde negado negado'),
  ('api.painel(integer)', 'exec', $$select api.painel(13)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.okr_metas(integer)', 'linhas', $$select 1 from api.okr_metas(2)$$, 'negado negado negado negado responde responde negado negado'),
  ('api.admin_definir_parametro(text,jsonb,text)', 'autoriza', $$select api.admin_definir_parametro(null, null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_definir_limite(text,text,numeric,text,text)', 'autoriza', $$select api.admin_definir_limite(null, null, null, null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_definir_destinatario(jsonb,text)', 'autoriza', $$select api.admin_definir_destinatario(null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_definir_regra_posto(jsonb,text)', 'autoriza', $$select api.admin_definir_regra_posto(null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_definir_excecao_pessoa(jsonb,text)', 'autoriza', $$select api.admin_definir_excecao_pessoa(null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_registrar_troca_autenticador(uuid,text)', 'autoriza', $$select api.admin_registrar_troca_autenticador(null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_definir_meta(text,text,text,jsonb,numeric,text)', 'autoriza', $$select api.admin_definir_meta(null, null, null, null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_ligar_chave(text,text,date,text,text,date,text)', 'autoriza', $$select api.admin_ligar_chave(null, null, null, null, null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_desligar_chave(text,text)', 'autoriza', $$select api.admin_desligar_chave(null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_liberar_painel(uuid,integer,text)', 'autoriza', $$select api.admin_liberar_painel(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_revogar_painel(uuid,integer,text)', 'autoriza', $$select api.admin_revogar_painel(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_liberar_dado_sensivel(uuid,text,text)', 'autoriza', $$select api.admin_liberar_dado_sensivel(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_revogar_dado_sensivel(uuid,text,text)', 'autoriza', $$select api.admin_revogar_dado_sensivel(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_marcar_coordenador_comercial(uuid,boolean,text)', 'autoriza', $$select api.admin_marcar_coordenador_comercial(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.admin_usuarios(integer,integer)', 'linhas', $$select 1 from api.admin_usuarios()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_historico(integer,integer,text)', 'linhas', $$select 1 from api.admin_historico()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_historico(integer,integer,text)', 'linhas', $$select 1 from api.admin_historico(100, 0, 'config.meta')$$, 'negado negado negado negado negado responde vazio negado'),
  ('api.admin_registro_acesso(integer,integer,uuid)', 'linhas', $$select 1 from api.admin_registro_acesso()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.admin_pedidos_recuperacao(integer,integer)', 'linhas', $$select 1 from api.admin_pedidos_recuperacao()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_parametros()', 'linhas', $$select 1 from api.administracao_parametros()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_metas(integer,text)', 'linhas', $$select 1 from api.administracao_metas(7, '2099')$$, 'negado negado negado negado negado responde negado negado'),
  ('api.administracao_definir_meta_okr(integer,text,numeric,text,text,text)', 'autoriza', $$select api.administracao_definir_meta_okr(null, null, null, null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.administracao_alertas(integer)', 'linhas', $$select 1 from api.administracao_alertas(7)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_destinatarios()', 'linhas', $$select 1 from api.administracao_destinatarios()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_grupos_de_aviso()', 'linhas', $$select 1 from api.administracao_grupos_de_aviso()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_regras_posto()', 'linhas', $$select 1 from api.administracao_regras_posto()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_excecoes()', 'linhas', $$select 1 from api.administracao_excecoes()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_opcoes()', 'linhas', $$select 1 from api.administracao_opcoes()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_papeis()', 'linhas', $$select 1 from api.administracao_papeis()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_definir_papel(text,uuid,text)', 'autoriza', $$select api.administracao_definir_papel(null, null, null)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_chaves()', 'linhas', $$select 1 from api.administracao_chaves()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_historico(integer,integer,text,uuid,date,date)', 'linhas', $$select 1 from api.administracao_historico()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.administracao_historico(integer,integer,text,uuid,date,date)', 'linhas', $$select 1 from api.administracao_historico(100, 0, 'config.meta')$$, 'negado negado negado negado negado responde vazio negado'),
  ('api.administracao_acessos(integer,integer,uuid,date,date)', 'linhas', $$select 1 from api.administracao_acessos()$$, 'negado negado negado negado negado responde responde negado'),
  ('api.indicadores(integer,jsonb,jsonb)', 'linhas', $$select 1 from api.indicadores(7)$$, 'negado vazio negado responde negado responde negado negado'),
  ('api.entrada(integer,jsonb,jsonb)', 'linhas', $$select 1 from api.entrada(7)$$, 'negado vazio negado responde negado responde negado negado'),
  ('api.opcoes_filtro(integer,text,jsonb)', 'linhas', $$select 1 from api.opcoes_filtro(7, 'departamento')$$, 'negado vazio negado responde negado responde negado negado'),
  ('api.dimensoes(integer)', 'linhas', $$select 1 from api.dimensoes(7)$$, 'negado vazio negado responde negado responde negado negado'),
  ('api.serie(integer,text,jsonb,integer)', 'autoriza', $$select * from api.serie(7, 'P07.E.01')$$, 'negado negado negado responde negado responde negado negado'),
  ('api.dimensoes_do_numero(integer,text)', 'autoriza', $$select * from api.dimensoes_do_numero(7, 'P07.E.01')$$, 'negado negado negado responde negado responde negado negado'),
  ('api.abertura(integer,text,text,jsonb,jsonb,integer)', 'autoriza', $$select * from api.abertura(7, 'P07.E.01', 'departamento')$$, 'negado negado negado responde negado responde negado negado'),
  ('api.casos(integer,text,jsonb,jsonb,integer)', 'autoriza', $$select * from api.casos(7, 'P07.E.01')$$, 'negado negado negado responde negado responde negado negado'),
  ('api.enderecos_das_fontes()', 'exec', $$select * from api.enderecos_das_fontes()$$, 'negado responde responde responde responde responde responde responde'),
  ('api.canal_anonimo(integer)', 'autoriza', $$select * from api.canal_anonimo(10)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.registrar_erro_da_tela(timestamp with time zone,text,text,text,text,integer)', 'autoriza', $$select api.registrar_erro_da_tela(now(), '/painel/13', 'erro', 'Erro na tela', 'teste', 1)$$, 'negado negado negado negado negado responde responde negado'),
  ('api.comparar_pessoas(integer,text[],jsonb,jsonb)', 'autoriza', $$select * from api.comparar_pessoas(7, array['dp-ficticio-master','dp-ficticio-dev'])$$, 'negado responde negado negado negado negado negado negado'),
  ('api.termos_pendentes(text,text[])', 'autoriza', $$select * from api.termos_pendentes('linha_do_dia_individual', '{}')$$, 'negado negado negado negado negado responde negado negado'),
  ('api.linha_do_dia(text,date)', 'autoriza', $$select * from api.linha_do_dia('dp-ficticio-master')$$, 'negado responde negado negado negado negado negado negado'),
  ('api.ficha_colaborador(text,jsonb)', 'autoriza', $$select api.ficha_colaborador('dp-ficticio-leitor_sem')$$, 'negado negado negado negado negado responde negado negado'),
  ('api.previsoes(integer,text)', 'linhas', $$select 1 from api.previsoes(7)$$, 'negado vazio vazio responde vazio responde vazio vazio'),
  ('api.previsao_confianca()', 'linhas', $$select 1 from api.previsao_confianca()$$, 'negado vazio vazio responde responde responde vazio vazio'),
  ('api.linha_do_pedido(text)', 'autoriza', $$select * from api.linha_do_pedido('ped-1')$$, 'negado responde negado negado negado responde negado negado'),
  ('api.alertas(integer)', 'linhas', $$select 1 from api.alertas(7)$$, 'negado vazio negado responde negado responde negado negado'),
  ('api.atencao()', 'linhas', $$select 1 from api.atencao()$$, 'negado vazio negado negado negado responde negado negado'),
  ('api.semaforo()', 'linhas', $$select 1 from api.semaforo() where painel = 7$$, 'negado vazio vazio responde vazio responde vazio vazio'),
  ('api.situacao_do_motor()', 'linhas', $$select 1 from api.situacao_do_motor()$$, 'negado vazio responde responde responde responde responde vazio'),
  ('api.marcar_atencao_vista(bigint)', 'autoriza', $$select api.marcar_atencao_vista(0)$$, 'negado negado negado negado negado responde negado negado'),
  ('api.decidir_silencio(text,text,text)', 'autoriza', $$select api.decidir_silencio(null, null, null)$$, 'negado negado negado negado negado responde negado negado'),
  ('acesso.registrar_leitura_sensivel(integer,uuid)', 'autoriza', $$select acesso.registrar_leitura_sensivel(7, null)$$, 'negado negado negado negado negado negado negado negado'),
  ('api.dados_do_resumo()', 'autoriza', $$select api.dados_do_resumo()$$, 'negado negado negado negado negado negado negado negado'),
  ('api.proximo_lote_de_avisos(integer)', 'autoriza', $$select api.proximo_lote_de_avisos(0)$$, 'negado negado negado negado negado negado negado negado'),
  ('api.registrar_envio_de_aviso(bigint,text,text)', 'autoriza', $$select api.registrar_envio_de_aviso(0, 'entregue')$$, 'negado negado negado negado negado negado negado negado'),
  ('api.registrar_evento(uuid,text,text,text,timestamp with time zone,text,jsonb,text)', 'autoriza', $$select api.registrar_evento(null, null, null, null, null)$$, 'negado negado negado negado negado negado negado negado'),
  ('config.calcular_cor(boolean,numeric,numeric,text,numeric,boolean,boolean)', 'exec', $$select config.calcular_cor(true, 1, 1, 'maior_melhor', 10, false, false)$$, 'negado responde responde responde responde responde responde responde'),
  ('config.chave_ligada(text)', 'bool', $$select config.chave_ligada('pessoa_onde_esteve')$$, 'negado nao nao nao nao nao nao nao'),
  ('config.regra_posto_vigente(uuid,date)', 'linhas', $$select 1 from config.regra_posto_vigente((select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com'), current_date)$$, 'negado vazio vazio vazio vazio responde responde vazio'),
  ('config.uso_do_banco()', 'linhas', $$select 1 from config.uso_do_banco()$$, 'negado negado negado negado negado responde responde negado'),
  ('nucleo.campos_do_cadastro(text)', 'autoriza', $$select nucleo.campos_do_cadastro('pessoas')$$, 'negado negado negado negado negado negado negado negado'),
  ('nucleo.guardar_cadastros(text,bigint,jsonb,timestamp with time zone)', 'autoriza', $$select nucleo.guardar_cadastros('dp', 1, '{}', now())$$, 'negado negado negado negado negado negado negado negado'),
  ('nucleo.id_da_chave(text,text)', 'autoriza', $$select nucleo.id_da_chave('setor', 'x')$$, 'negado negado negado negado negado negado negado negado'),
  ('nucleo.dias_uteis_entre(date,date,uuid)', 'exec', $$select nucleo.dias_uteis_entre(date '2027-01-04', date '2027-01-08', null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.eh_dia_util(date,uuid)', 'exec', $$select nucleo.eh_dia_util(date '2027-01-04', null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.eh_feriado(date,uuid)', 'exec', $$select nucleo.eh_feriado(date '2027-01-04', null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.escala_vigente(uuid,date)', 'exec', $$select * from nucleo.escala_vigente(null, date '2027-01-04')$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.expediente_padrao()', 'exec', $$select * from nucleo.expediente_padrao()$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.feriados_carregados()', 'exec', $$select nucleo.feriados_carregados()$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.horas_de_escala_entre(uuid,timestamp with time zone,timestamp with time zone)', 'exec', $$select nucleo.horas_de_escala_entre(null, now(), now())$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.horas_uteis_entre(timestamp with time zone,timestamp with time zone,uuid)', 'exec', $$select nucleo.horas_uteis_entre(now(), now(), null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.horas_uteis_do_setor(timestamp with time zone,timestamp with time zone,uuid)', 'exec', $$select * from nucleo.horas_uteis_do_setor(now(), now(), null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.prazo_em_horas_uteis(timestamp with time zone,numeric,uuid)', 'exec', $$select nucleo.prazo_em_horas_uteis(now(), 1, null)$$, 'negado responde responde responde responde responde responde responde'),
  ('nucleo.somar_dias_uteis(date,integer,uuid)', 'exec', $$select nucleo.somar_dias_uteis(date '2027-01-04', 1, null)$$, 'negado responde responde responde responde responde responde responde');

-- Roda uma sonda como o personagem da vez e devolve a palavra do vocabulário. Sempre desfaz o que a sonda fez.
create function pg_temp.sondar(p_tipo text, p_sonda text) returns text
language plpgsql
as $$
declare
  v_n bigint;
  v_b boolean;
  v_saida text;
begin
  begin
    if p_tipo = 'linhas' then
      execute 'select count(*) from (' || p_sonda || ') q' into v_n;
      v_saida := case when v_n > 0 then 'responde' else 'vazio' end;
    elsif p_tipo = 'bool' then
      execute p_sonda into v_b;
      v_saida := case when v_b is null then 'vazio' when v_b then 'sim' else 'nao' end;
    else
      execute p_sonda;
      v_saida := 'responde';
    end if;
    raise exception 'desfaz a sonda' using errcode = 'P0RBK';
  exception
    when sqlstate 'P0RBK' then return v_saida;
    when insufficient_privilege then return 'negado';
    when others then
      return case when p_tipo = 'autoriza' then 'responde' else 'erro:' || sqlstate end;
  end;
end;
$$;

select teste.entrar('sem_sessao');
insert into resultado select ordem, 'sem_sessao', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('aal1');
insert into resultado select ordem, 'aal1', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('leitor_sem');
insert into resultado select ordem, 'leitor_sem', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('leitor_com');
insert into resultado select ordem, 'leitor_com', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('coordenador');
insert into resultado select ordem, 'coordenador', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('master');
insert into resultado select ordem, 'master', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('dev');
insert into resultado select ordem, 'dev', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();
select teste.entrar('inativo');
insert into resultado select ordem, 'inativo', pg_temp.sondar(tipo, sonda) from matriz;
select teste.sair();

select plan((select count(*)::integer from matriz) + 3);

select is(
  (select count(*) from matriz where array_length(string_to_array(esperado, ' '), 1) <> 8
      or not string_to_array(esperado, ' ') <@ array['negado', 'vazio', 'responde', 'sim', 'nao']),
  0::bigint, 'toda linha da matriz tem oito esperados, só com palavras do vocabulário');

-- Objeto novo sem linha na matriz reprova: tabela, view e função (menos as de gatilho) dos quatro esquemas.
select is(
  (select string_agg(o.nome, ', ' order by o.nome) from (
     select c.oid::regclass::text as nome from pg_class c
     where c.relnamespace::regnamespace::text in ('nucleo', 'acesso', 'config', 'api') and c.relkind in ('r', 'p', 'v', 'm')
     union all
     select p.oid::regprocedure::text from pg_proc p
     where p.pronamespace::regnamespace::text in ('nucleo', 'acesso', 'config', 'api') and p.prorettype <> 'trigger'::regtype
   ) o where o.nome not in (select objeto from matriz)),
  null, 'todo objeto de nucleo, acesso, config e api tem linha na matriz');
select is(
  (select string_agg(distinct m.objeto, ', ') from matriz m
   where to_regclass(m.objeto) is null and to_regprocedure(m.objeto) is null),
  null, 'toda linha da matriz aponta para um objeto que existe');

select is(
  (select string_agg(r.obtido, ' ' order by array_position(teste.personagens(), r.personagem)) from resultado r where r.ordem = m.ordem),
  m.esperado,
  m.objeto || ' · ' || m.sonda)
from matriz m order by m.ordem;

select * from finish();
rollback;
