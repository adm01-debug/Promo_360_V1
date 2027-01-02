-- Lote F4-6: quem tem o painel mas não a permissão do tipo não vê o número, em nenhum caminho de leitura;
-- uma permissão não libera os outros tipos; número por pessoa não sensível continua como estava.
begin;
set local search_path = extensions, pg_catalog;
select plan(28);
select teste.criar_personagens();
delete from alerta.sinal_critico; delete from alerta.atencao; delete from alerta.entrega; delete from alerta.condicao_pendente; delete from alerta.ocorrencia; delete from alerta.pendencia;
delete from medida.estado_semaforo; delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-01-01 08:00-03', 'em_implantacao');
insert into acesso.permissao_painel (usuario_id, painel, liberado_por)
select teste.personagem('leitor_com'), p, teste.personagem('master') from unnest(array[1, 4, 10]) p;

-- Um número de cada tipo: salário, advertência, motivo médico, os três juntos e um comum (P10.F5.I03).
create temp table alvo (codigo text, tipo text);
insert into alvo values ('P10.F2.I02', 'salario'), ('P10.F4.I03', 'advertencia'), ('P10.F1.I03', 'motivo_medico'), ('P10.F4.I01', 'tres'),
  ('P10.F5.I03', 'comum'), ('P10.E.06', 'salario'), ('P10.E.02', 'motivo_medico');
grant select on alvo to authenticated;
update medida.indicador set fonte = 'simulador' where codigo in (select codigo from alvo);
select medida.gravar_valor(a.codigo, r.id, 'mes', date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo')::date,
         (date_trunc('month', clock_timestamp() at time zone 'America/Sao_Paulo') + interval '1 month - 1 day')::date, 7, null, 'x', 'simulador', clock_timestamp())
from alvo a,
  (select medida.obter_recorte() as id union all select medida.obter_recorte(p_setor => 'setor-ficticio')
   union all select medida.obter_recorte(p_pessoa => 'dp-ficticio-leitor_sem')) r;
update medida.indicador set serie_por_pessoa = true where codigo in (select codigo from alvo);
select medida.fechar_dia((clock_timestamp() at time zone 'America/Sao_Paulo')::date);

-- O que cada caminho de leitura entrega à sessão, por tipo.
create function pg_temp.vistos(p_recorte jsonb) returns text language sql as $$
  select coalesce(string_agg(codigo, ',' order by codigo), '-') from api.indicadores(10, p_recorte) where codigo in (select codigo from alvo) and valor is not null;
$$;
create function pg_temp.entrada() returns text language sql as $$
  select coalesce(string_agg(codigo, ',' order by codigo), '-') from api.entrada(10) where codigo in (select codigo from alvo) and valor is not null;
$$;
create function pg_temp.tabelas(p_nivel text) returns text language sql as $$
  select coalesce(string_agg(distinct indicador, ',' order by indicador), '-') from (
    select indicador from medida.valor_atual where nivel = p_nivel union all select indicador from medida.serie_diaria where nivel = p_nivel) x;
$$;
grant execute on function pg_temp.vistos(jsonb), pg_temp.entrada(), pg_temp.tabelas(text) to authenticated;

select teste.entrar('leitor_com');
select is(pg_temp.vistos('{}'), 'P10.F5.I03', 'sem permissão: api.indicadores só entrega o número comum');
select is(pg_temp.vistos('{"setor":"setor-ficticio"}'), 'P10.F5.I03', 'sem permissão: também no departamento');
select is(pg_temp.entrada(), '-', 'sem permissão: api.entrada não entrega número sensível');
select is(pg_temp.tabelas('empresa'), 'P10.F5.I03', 'sem permissão: valor vigente e série (empresa)');
select is(pg_temp.tabelas('departamento'), 'P10.F5.I03', 'sem permissão: valor vigente e série (departamento)');
select is(pg_temp.tabelas('pessoa'), '-', 'sem permissão nenhuma: nada por pessoa');
select is((select count(*)::integer from api.indicadores(10) where codigo in (select codigo from alvo) and estado = 'sem_permissao'), 6, 'os seis sensíveis saem "sem permissão"');
select teste.sair();

insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por) values (teste.personagem('leitor_com'), 'salario', teste.personagem('master'));
select teste.entrar('leitor_com');
select is(pg_temp.vistos('{}'), 'P10.E.06,P10.F2.I02,P10.F5.I03', 'com salário: só salário (e o comum); o de três tipos não');
select is(pg_temp.entrada(), 'P10.E.06', 'com salário: a entrada de folha aparece, a de afastados não');
select is(pg_temp.vistos('{"pessoa":"dp-ficticio-leitor_sem"}'), 'P10.E.06,P10.F2.I02,P10.F5.I03', 'com salário: por pessoa não libera os outros tipos');
select is(pg_temp.tabelas('pessoa'), 'P10.E.06,P10.F2.I02,P10.F5.I03', 'com salário: idem na série e no valor por pessoa');
select teste.sair();
delete from acesso.permissao_dado_sensivel where usuario_id = teste.personagem('leitor_com');

insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por) values (teste.personagem('leitor_com'), 'advertencia', teste.personagem('master'));
select teste.entrar('leitor_com');
select is(pg_temp.vistos('{}'), 'P10.F4.I03,P10.F5.I03', 'com advertência: só advertência (e o comum)');
select teste.sair();
delete from acesso.permissao_dado_sensivel where usuario_id = teste.personagem('leitor_com');

insert into acesso.permissao_dado_sensivel (usuario_id, tipo, liberado_por) values (teste.personagem('leitor_com'), 'motivo_medico', teste.personagem('master'));
select teste.entrar('leitor_com');
select is(pg_temp.vistos('{}'), 'P10.E.02,P10.F1.I03,P10.F5.I03', 'com motivo médico: só atestado/afastamento (e o comum)');
select teste.sair();
delete from acesso.permissao_dado_sensivel where usuario_id = teste.personagem('leitor_com');

select teste.entrar('master');
select is(pg_temp.vistos('{}'), 'P10.E.02,P10.E.06,P10.F1.I03,P10.F2.I02,P10.F4.I01,P10.F4.I03,P10.F5.I03', 'o dono vê todos');
select teste.sair();

-- Alertas, atenção e semáforo.
update alerta.regra set indicador = 'P10.F2.I02' where codigo = (select min(codigo) from alerta.regra where painel = 10 and nivel <> 'pessoa');
insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
select codigo, medida.obter_recorte(), 10, 'empresa', 999, 5, 'resumo', 'ativo', codigo, 'simulador' from alerta.regra where indicador = 'P10.F2.I02';
select alerta.montar_atencao();
insert into medida.estado_semaforo (painel, empresa, cor, numero_chave, valor, meta, motivo, desde, fonte)
values (10, 'todas', 'vermelho', 'P01.F5.I10', 12, 3, 'número-chave além da tolerância', now(), 'simulador');
select teste.entrar('leitor_com');
select is((select count(*)::integer from api.alertas(10)), 0, 'alerta de número sensível não aparece sem a permissão');
select is((select count(*)::integer from api.atencao()), 0, 'nem na lista de atenção');
select is((select count(*)::integer from alerta.ocorrencia) + (select count(*)::integer from alerta.atencao), 0, 'nem nas tabelas');
select is((select cor || ' · ' || coalesce(valor::text, 'sem valor') || ' · ' || coalesce(meta::text, 'sem meta') from api.semaforo() where painel = 10),
          'vermelho · sem valor · sem meta', 'semáforo: a cor sai, o número-chave sensível não');
select is((select count(*)::integer from medida.estado_semaforo), 0, 'nem pela tabela');
select teste.sair();
select teste.entrar('master');
select is((select count(*)::integer from api.alertas(10)) || '/' || (select count(*)::integer from api.atencao()) || '/' || (select valor::text from api.semaforo() where painel = 10),
          '1/1/12', 'o dono vê alerta, atenção e o número do semáforo');
select teste.sair();

-- Resumo das 7h: número e alerta sensíveis não saem, seja quem for o destinatário.
update medida.indicador set sigilo = '{salario}' where codigo = 'P04.F5.I01';
select medida.gravar_valor('P04.F5.I01', medida.obter_recorte(), 'dia', current_date, current_date, 4321, null, 'x', 'simulador', clock_timestamp());
select is((select n ->> 'estado' || ' · ' || coalesce(n ->> 'valor', 'sem valor') from jsonb_array_elements(alerta.dados_do_resumo() -> 'numeros') n where n ->> 'codigo' = 'P04.F5.I01'),
          'restrito · sem valor', 'resumo: número sensível sai sem valor');
select is(jsonb_array_length(alerta.dados_do_resumo() -> 'alertas') + jsonb_array_length(alerta.dados_do_resumo() -> 'atencao'), 0, 'resumo: alerta sensível não entra');

-- Carga do catálogo não desmarca, e marca nova vale para as linhas que já existiam.
update medida.indicador set dado_sensivel = null, sigilo = '{}' where codigo = 'P10.F2.I02';
select is((select sigilo::text from medida.indicador where codigo = 'P10.F2.I02'), '{salario}', 'update não apaga a marca');
insert into medida.indicador (codigo, painel, familia, nome) values ('P10.F2.I02', 10, 'F2', 'x')
on conflict (codigo) do update set nome = excluded.nome, na_entrada = excluded.na_entrada;
select is((select sigilo::text from medida.indicador where codigo = 'P10.F2.I02'), '{salario}', 'recarga do catálogo não apaga a marca');
update medida.indicador set sigilo = '{salario}' where codigo = 'P10.F5.I03';
select is((select count(*)::integer from medida.valor_atual where indicador = 'P10.F5.I03' and sigilo <> '{salario}')
        + (select count(*)::integer from medida.serie_diaria where indicador = 'P10.F5.I03' and sigilo <> '{salario}'), 0, 'marca nova alcança valor e série já gravados');
select teste.entrar('leitor_com');
select is(pg_temp.vistos('{}'), '-', 'e passa a esconder o que já estava gravado');
select teste.sair();

select is((select count(*)::integer from medida.indicador where painel = 10 and nome ~* 'atestad|advert|folha|custo total') -
          (select count(*)::integer from medida.indicador where painel = 10 and nome ~* 'atestad|advert|folha|custo total' and sigilo <> '{}'), 0,
          'nenhum indicador de folha, advertência ou atestado do painel Pessoas sem marca');
select ok((select bool_and(sigilo <> '{}') from medida.valor_atual where indicador = 'P10.F1.I03'), 'linha de atestado marcada');

select * from finish();
rollback;
