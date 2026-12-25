-- Correções: item recusado é pedido de novo; aviso recebido é tratado; a api informa o estado da fonte.
begin;
set local search_path = extensions, pg_catalog;
select plan(18);

-- O padrão é guardar tudo (100 anos). Aqui o prazo curto é recolocado, só nesta transação, para provar a rotina.
update config.politica_retencao p set manter_dias = v.dias
  from (values ('ingestao.item_aceito', 2), ('ingestao.execucao_coleta', 14), ('ingestao.rejeitado', 30),
               ('ingestao.evento_recebido_corpo', 30), ('ingestao.evento_recebido', 90), ('ingestao.ultimo_aplicado', 35),
               ('ingestao.coleta_diaria', 400), ('ingestao.uso_diario', 400), ('medida.rodada', 30)) as v(objeto, dias)
 where p.objeto = v.objeto;
select teste.criar_personagens();

-- 19. Item recusado: a porta volta a ser chamada sem `desde`, no máximo uma vez por hora.
insert into ingestao.fonte (codigo, nome, tipo, url_porta, nome_segredo_vault, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', 'promo360_leitura_simulador', true, now(), 'em_implantacao');
select vault.create_secret('valor-ficticio-do-teste-116', 'promo360_leitura_simulador', 'segredo de teste');
create function pg_temp.coletar() returns text language plpgsql as $$
declare v_id bigint; v_url text;
begin
  v_id := ingestao.coletar('simulador');
  select q.url into v_url from net.http_request_queue q join ingestao.execucao_coleta e on e.pedido_net_id = q.id where e.id = v_id;
  update ingestao.execucao_coleta set resultado = 'ok', gerado_em = now(), itens_aceitos = 1 where id = v_id;
  return case when v_url like '%desde=%' then 'incremental' else 'completa' end;
end $$;
select is(pg_temp.coletar(), 'completa', 'primeira leitura é completa');
select is(pg_temp.coletar(), 'incremental', 'sem recusa, segue do ponto da anterior');
update ingestao.execucao_coleta set disparada_em = disparada_em - interval '2 hours', respondida_em = now() - interval '2 hours';
insert into ingestao.rejeitado (fonte, execucao_id, motivo, recebido_em)
select 'simulador', max(id), 'chave_nao_casa', now() - interval '1 hour' from ingestao.execucao_coleta where fonte = 'simulador';
select is(pg_temp.coletar(), 'completa', 'item recusado: pede o retrato completo de novo');
select is(pg_temp.coletar(), 'incremental', 'e não insiste a cada minuto');

update ingestao.execucao_coleta set disparada_em = disparada_em - interval '13 hours' where fonte = 'simulador';
delete from ingestao.rejeitado where fonte = 'simulador';
select is(pg_temp.coletar(), 'completa', 'sem recusa, ainda assim o retrato completo volta antes de a leitura vencer');

-- Feriado: o nome da data entra; dado pessoal continua recusado.
update ingestao.fonte set tipos_aceitos = array['calendario.feriado.criado', 'acesso.revogar'] where codigo = 'dp';
select is(ingestao.registrar_evento('00000000-0000-4000-8000-000000000c03', 'dp', 'calendario.feriado.criado', '1', now(), null,
  '{"ids": {}, "dados": {"dp_feriado_id": "f1", "data": "2027-09-07", "nome": "Independência", "origem": "nacional"}}'), 'novo', 'feriado com nome é aceito');
select is(ingestao.registrar_evento('00000000-0000-4000-8000-000000000c04', 'dp', 'calendario.feriado.criado', '1', now(), null,
  '{"dados": {"nome": "x", "email": "a@b.c"}}'), 'dado_proibido', 'feriado com outro dado pessoal é recusado');
select is(ingestao.registrar_evento('00000000-0000-4000-8000-000000000c05', 'dp', 'calendario.feriado.criado', '1', now(), null,
  '{"dados": {"nome": {"cpf": "0"}}}'), 'dado_proibido', 'nome que não é texto não esconde nada');
select is(ingestao.registrar_evento('00000000-0000-4000-8000-000000000c06', 'dp', 'acesso.revogar', '1', now(), null,
  '{"dados": {"nome": "Fulano Fictício"}}'), 'dado_proibido', 'fora do feriado, nome continua recusado');

-- 5. Aviso recebido.
update ingestao.fonte set tipos_aceitos = array['gravacao.concluida'] where codigo = 'fast';
update ingestao.fonte set tipos_aceitos = array['acesso.revogar', 'acesso.provisionar'] where codigo = 'dp';
select ingestao.registrar_evento('00000000-0000-4000-8000-000000000c01', 'fast', 'gravacao.concluida', '1', now(), null, '{}');
select ingestao.registrar_evento('00000000-0000-4000-8000-000000000c02', 'dp', 'acesso.revogar', '1', now(), null, '{"ids": {"dp_colaborador_id": "x"}}');
select is((select count(*)::integer from cron.job where jobname = 'processar-avisos-recebidos'), 1, 'há rotina consumidora');
select ingestao.processar_eventos();
select is((select resultado || ' · ' || (processado_em is not null) from ingestao.evento_recebido where tipo = 'gravacao.concluida'),
          'ignorado · true', 'aviso sem efeito definido é baixado como ignorado');
select is((select resultado || ' · ' || (processado_em is not null) from ingestao.evento_recebido where tipo = 'acesso.revogar'),
          'recebido · false', 'aviso que pede ação sem regra decidida fica pendente');
select is((select count(*)::integer from alerta.pendencia where causa = 'avisos:sem_tratamento' and resolvida_em is null), 1, 'e aparece na lista de atenção');
select ingestao.registrar_evento('00000000-0000-4000-8000-000000000c07', 'dp', 'acesso.provisionar', '1', now(), null, '{}');
update ingestao.evento_recebido set recebido_em = now() - interval '91 days' where fonte = 'dp';
select ingestao.processar_eventos();
select ingestao.limpar();
select is((select count(*)::integer from ingestao.evento_recebido where tipo = 'acesso.provisionar'), 0, 'provisionamento velho não fica guardado para sempre');
select is((select string_agg(tipo, ',' order by tipo) from ingestao.evento_recebido where processado_em is null and corpo is not null),
          'acesso.revogar,calendario.feriado.criado', 'revogação e feriado nunca somem sozinhos');

-- 7. Fonte muda: a api diz o estado da fonte e até quando o número vale.
update medida.indicador set fonte = 'simulador' where codigo = 'P07.E.01';
delete from medida.valor_atual;
select medida.gravar_valor('P07.E.01', medida.obter_recorte(), 'agora', current_date, current_date, 12, null, null, 'simulador', now());
select ingestao.atualizar_saude('simulador');
update ingestao.saude_fonte set estado = 'muda' where fonte = 'simulador';
select teste.entrar('master');
select is((select estado || ' · ' || fonte_estado from api.indicadores(7) where codigo = 'P07.E.01'), 'com_dado · muda', 'api.indicadores informa a fonte muda');
select ok((select count(fonte_estado) from api.entrada(7)) > 0, 'api.entrada também');
select ok((select valido_ate > now() from api.indicadores(7) where codigo = 'P07.E.01'), 'e até quando o número vale');
select teste.sair();

select * from finish();
rollback;
