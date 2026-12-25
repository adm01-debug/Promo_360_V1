-- Etapa 237: sem o termo assinado, na versão certa, a pessoa não aparece em nenhum bloco atrás de chave jurídica.
begin;
set local search_path = extensions, pg_catalog;
select plan(24);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.ocorrencia; delete from medida.serie_diaria; delete from medida.valor_atual;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, timestamptz '2026-01-01 08:00-03', 'em_implantacao');
update medida.indicador set fonte = 'simulador' where codigo in ('P07.E.01', 'P11.E.01', 'P12.F14.I01');
select set_config('teste.com', 'dp-ficticio-leitor_com', true), set_config('teste.sem', 'dp-ficticio-leitor_sem', true);
select medida.gravar_valor(c, medida.obter_recorte(p_pessoa => p), 'agora', current_date, current_date, 50, 30, 'x', 'simulador', clock_timestamp())
from unnest(array['P07.E.01', 'P11.E.01', 'P12.F14.I01']) c, unnest(array['dp-ficticio-leitor_com', 'dp-ficticio-leitor_sem']) p;
insert into medida.trecho_do_dia (pessoa_id, dia, trilha, inicio, fim, estado, fonte, gerado_em)
select id, (now() at time zone 'America/Sao_Paulo')::date, 'computador', now() - interval '1 hour', now(), 'ativo', 'simulador', now()
from nucleo.pessoa_ref where chave_dp in ('dp-ficticio-leitor_com', 'dp-ficticio-leitor_sem');
insert into config.limite_alerta (regra_codigo, nome_limite, valor, fonte) values ('A-P12-G5-01', 'limite principal', 30, 'teste')
on conflict (regra_codigo, nome_limite) do update set valor = 30;
update alerta.regra set indicador = 'P12.F14.I01', comparacao = 'maior', confirmacao_min = null, tipo = 'zona', periodo_tipo = null, conta_casos = false, ativa = true where codigo = 'A-P12-G5-01';

create function pg_temp.assinar(p_pessoa text, p_versao text, p_dia date default current_date) returns void language sql as $$
  insert into nucleo.termo_ciencia_ref (pessoa_id, versao, assinado_em, sistema_origem) select id, p_versao, p_dia, 'teste' from nucleo.pessoa_ref where chave_dp = p_pessoa $$;
create function pg_temp.pessoas_no_numero(p_codigo text) returns text language sql as $$
  select coalesce(string_agg(r.pessoa, ',' order by r.pessoa), '-') from medida.valor_atual v join medida.recorte r on r.id = v.recorte_id where v.indicador = p_codigo and v.nivel = 'pessoa' $$;
create function pg_temp.comparadas() returns text language sql as $$
  select coalesce(string_agg(pessoa || ':' || grupo_tamanho, ',' order by pessoa), '-')
  from api.comparar_pessoas(7, array['dp-ficticio-leitor_com', 'dp-ficticio-leitor_sem']) where codigo = 'P07.E.01' $$;
grant execute on function pg_temp.pessoas_no_numero(text), pg_temp.comparadas() to authenticated;

-- Todas as chaves ligadas com a versão 2; uma pessoa assinou a 2, a outra só a 1.
update config.chave set ligada = true, parecer_referencia = 'ficticio', parecer_data = current_date, parecer_autor = 'teste',
  termo_ciencia_referencia = 'termo-2', termo_ciencia_data = current_date;
select teste.entrar('master');
select is(pg_temp.pessoas_no_numero('P11.E.01'), '-', 'chave ligada e ninguém assinou: Sentinela não mostra ninguém, nem ao dono');
select is(pg_temp.comparadas(), '-', 'nem a comparação');
select is((select count(*) from api.linha_do_dia('dp-ficticio-leitor_com')), 0::bigint, 'nem a linha do dia');
select teste.sair();
select alerta.avaliar();
select is((select count(*) from alerta.ocorrencia where regra = 'A-P12-G5-01'), 0::bigint, 'nem nasce alerta sobre pessoa sem termo');

select pg_temp.assinar('dp-ficticio-leitor_com', 'termo-2');
select pg_temp.assinar('dp-ficticio-leitor_sem', 'termo-1');
select teste.entrar('master');
select is(pg_temp.pessoas_no_numero('P11.E.01'), 'dp-ficticio-leitor_com', 'Sentinela: só quem assinou a versão certa');
select is(pg_temp.pessoas_no_numero('P12.F14.I01'), 'dp-ficticio-leitor_com', 'tempo fora: idem');
select is(pg_temp.pessoas_no_numero('P07.E.01'), 'dp-ficticio-leitor_com,dp-ficticio-leitor_sem', 'número que não depende de chave continua igual');
select is((select string_agg(chave, ',') from api.opcoes_filtro(11, 'pessoa')), 'dp-ficticio-leitor_com', 'filtro do Sentinela: só o nome de quem assinou');
select is(pg_temp.comparadas(), 'dp-ficticio-leitor_com:1', 'comparação: quem não assinou não aparece nem conta no grupo');
select is((select count(*) from api.linha_do_dia('dp-ficticio-leitor_com')), 1::bigint, 'linha do dia de quem assinou');
select is((select count(*) from api.linha_do_dia('dp-ficticio-leitor_sem')), 0::bigint, 'versão antiga conta como pendente');
select is((select count(*) from medida.trecho_do_dia), 1::bigint, 'e a tabela dos trechos também esconde');
select is((select valor from api.indicadores(11, '{"pessoa":"dp-ficticio-leitor_sem"}') where codigo = 'P11.E.01'), null, 'painel no recorte da pessoa: sem número');
select is((select estado from api.indicadores(11, '{"pessoa":"dp-ficticio-leitor_sem"}') where codigo = 'P11.E.01'), 'sem_permissao', 'e o estado não diz que falta dado');
select is((select valor::integer from api.indicadores(11, '{"pessoa":"dp-ficticio-leitor_com"}') where codigo = 'P11.E.01'), 50, 'quem assinou aparece no painel');
select is((select string_agg(pessoa, ',') from api.termos_pendentes('linha_do_dia_individual', array['dp-ficticio-leitor_com', 'dp-ficticio-leitor_sem'])), 'dp-ficticio-leitor_sem', 'a tela sabe quem está pendente');
select is((select assinaram from api.administracao_chaves() where codigo = 'linha_do_dia_individual'), 1, 'a tela das chaves conta quem assinou');
select ok((select pessoas > 1 from api.administracao_chaves() where codigo = 'linha_do_dia_individual'), 'sobre o total de colaboradores');
select teste.sair();
select alerta.avaliar();
select is((select string_agg(r.pessoa, ',') from alerta.ocorrencia o join medida.recorte r on r.id = o.recorte_id where o.regra = 'A-P12-G5-01'), 'dp-ficticio-leitor_com', 'alerta só sobre quem assinou');

-- Termo novo: quem tinha assinado volta a ficar pendente.
update config.chave set termo_ciencia_referencia = 'termo-3' where codigo = 'linha_do_dia_individual';
select teste.entrar('master');
select is((select count(*) from api.linha_do_dia('dp-ficticio-leitor_com')), 0::bigint, 'trocou a versão: precisa assinar de novo');
select teste.sair();
select pg_temp.assinar('dp-ficticio-leitor_com', 'termo-3', current_date + 5);
select ok(not acesso.termo_assinado('linha_do_dia_individual', (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com')), 'assinatura com data futura não vale');
select ok(not coalesce(acesso.termo_assinado('chave_que_nao_existe', (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_com')), true), 'chave desconhecida: fechado');
select teste.entrar('leitor_com');
select throws_ok($$ select * from api.termos_pendentes('linha_do_dia_individual', array['dp-ficticio-leitor_sem']) $$, '42501', null, 'quem não é o dono não consulta pendência');
select is((select count(*) from nucleo.termo_ciencia_ref), 0::bigint, 'nem vê as assinaturas');
select teste.sair();
select * from finish();
rollback;
