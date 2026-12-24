-- Etapa 100: destinatários e a fila alerta.entrega.
begin;
set local search_path = extensions, pg_catalog;
select plan(12);
select teste.criar_personagens();
delete from alerta.atencao; delete from alerta.condicao_pendente; delete from alerta.ocorrencia;
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador', 'Simulador local', 'teste', 'http://127.0.0.1:9/x', true, now(), 'em_implantacao');
-- O dono (usuário master) precisa de uma pessoa no núcleo para receber aviso: aqui, uma pessoa fictícia.
insert into nucleo.pessoa_ref (chave_dp, nome_exibicao, sistema_origem) values ('dp-ficticio-master', 'Personagem Fictício master', 'teste');
update acesso.usuario set pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-master') where perfil_codigo = 'master';
-- Setor com coordenador (leitor_com) e um coordenador de RH cadastrado por pessoa (leitor_sem).
insert into nucleo.setor (chave_origem, nome_exibicao, coordenador_chave_dp, sistema_origem)
values ('setor-100', 'Setor Fictício 100', 'dp-ficticio-leitor_com', 'teste');
select set_config('p360.motivo', 'teste da etapa 100', true);
update config.destinatario_aviso set papel = null, pessoa_id = (select id from nucleo.pessoa_ref where chave_dp = 'dp-ficticio-leitor_sem')
where grupo = 'posto_critico_descoberto' and papel = 'coordenador_rh';
create temp table rec (setor bigint, geral bigint);
insert into rec values (medida.obter_recorte(p_setor => 'setor-100'), medida.obter_recorte());

create function pg_temp.abrir(p_regra text, p_recorte bigint, p_gravidade text default 'critico', p_estado text default 'ativo') returns bigint language sql as $$
  insert into alerta.ocorrencia (regra, recorte_id, painel, nivel, valor_observado, limite_usado, gravidade, estado, causa, fonte)
  select p_regra, p_recorte, r.painel, 'departamento', 9, 5, p_gravidade, p_estado, p_regra, 'simulador' from alerta.regra r where r.codigo = p_regra
  returning id;
$$;

-- Posto crítico descoberto: dono, coordenador do setor e coordenador de RH.
select is(alerta.enfileirar(pg_temp.abrir('A-P12-G3-01', (select setor from rec))), 3, 'posto crítico descoberto gera 3 linhas na fila');
select is((select count(distinct destinatario)::integer from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P12-G3-01' and e.estado = 'pendente'), 3,
          'para 3 pessoas diferentes: dono, coordenador do setor e coordenador de RH');
-- Furto: só o dono.
select is(alerta.enfileirar(pg_temp.abrir('A-P11-G1-01', (select setor from rec))), 1, 'risco de furto gera 1 linha');
select is((select p.chave_dp from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia join nucleo.pessoa_ref p on p.id = e.destinatario where o.regra = 'A-P11-G1-01'),
          'dp-ficticio-master', 'só para o dono (o gestor da zona não recebe)');
-- Ligação parada: TI, que ainda não tem pessoa cadastrada.
select is(alerta.enfileirar(pg_temp.abrir('A-P13-G0-02', (select geral from rec))), 1, 'aviso sem destinatário cadastrado não some');
select is((select e.estado || '/' || e.papel from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P13-G0-02'), 'sem_destinatario/ti',
          'fica gravado como sem_destinatario, com o papel que faltou');
-- Dono sem pessoa no núcleo: o aviso dele também não some.
update acesso.usuario set pessoa_id = null where perfil_codigo = 'master';
select is(alerta.enfileirar(pg_temp.abrir('A-P11-G1-02', (select setor from rec))), 1, 'dono ainda sem pessoa no núcleo: a linha nasce mesmo assim');
select is((select e.estado || '/' || e.papel from alerta.entrega e join alerta.ocorrencia o on o.id = e.ocorrencia where o.regra = 'A-P11-G1-02'), 'sem_destinatario/dono',
          'como sem_destinatario, papel dono');
-- Não crítico, silêncio e repetição não entram.
select is(alerta.enfileirar(pg_temp.abrir('A-P07-G0-05', (select geral from rec), 'resumo')), 0, 'ocorrência não crítica não entra na fila');
select is(alerta.enfileirar(pg_temp.abrir('A-P07-G0-01', (select geral from rec), 'critico', 'silencio')), 0, 'ocorrência em silêncio não entra na fila');
select is(alerta.enfileirar((select id from alerta.ocorrencia where regra = 'A-P11-G1-01')), 0, 'a mesma ocorrência não é enfileirada duas vezes');
select is((select string_agg(column_name, ',') from information_schema.columns
           where table_schema = 'alerta' and table_name = 'entrega' and column_name ~ '(telefone|fone|celular|email|nome)'), null,
          'nenhum telefone, e-mail ou nome guardado na fila');

select * from finish();
rollback;
