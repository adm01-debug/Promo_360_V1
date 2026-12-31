-- Etapa 131: sem o segredo no Vault a fonte hello fica desligada, e o retorno real da porta do Hello passa no contrato.
begin;
set local search_path = extensions, pg_catalog;

select plan(2);

select is((select ativa from ingestao.fonte where codigo = 'hello'), false,
  'sem o segredo no Vault a fonte hello segue desligada');

-- Mesma forma que public.indicadores_360_hello devolve: os 4 códigos que a porta serve.
select is(
  (select count(*)::integer from ingestao.validar_carga(jsonb_build_object(
     'contrato_versao', '1', 'fonte', 'hello', 'gerado_em', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'sinal_de_vida', to_char(now() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), 'data_de_estreia', '2027-01-05',
     'itens', (select jsonb_agg(jsonb_build_object('codigo', c.codigo,
        'recorte', jsonb_build_object('empresa', null, 'setor', null, 'pessoa', null, 'cliente', null, 'ramo', null, 'produto', null),
        'periodo', jsonb_build_object('tipo', c.tipo, 'inicio', '2027-01-05', 'fim', '2027-01-05'),
        'valor', 3, 'unidade', 'ligacoes', 'n_amostra', 3, 'referencia_abrir', 'https://hello-v3.vercel.app/calls'))
       from (values ('P09.F2.I01', 'dia'), ('P09.F2.I02', 'dia'), ('P09.F1.I05', 'dia'), ('P10.F10.I03', 'mes')) c(codigo, tipo))), '1')
   where aceito),
  4, 'os quatro números do Hello passam na validação da carga');

select * from finish();
rollback;
