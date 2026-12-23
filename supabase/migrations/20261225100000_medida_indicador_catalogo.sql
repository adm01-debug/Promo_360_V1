-- Etapa 085 · lote F4-1 · o catálogo de indicadores ganha os atributos de medição que o motor usa.
-- medida.indicador nasceu mínima na etapa 064; aqui entram sentido, fonte, tipo de agregação e a marca
-- de série por pessoa. As fichas não trazem esses atributos em campo próprio: o que a ficha afirma em
-- texto está em docs/paineis/catalogo/atributos.json; o resto fica no padrão (sem unidade, sentido
-- 'neutro' = semáforo cinza, agregação 'ultimo_valor'). A carga vem na migration seguinte, gerada.
-- Verificação: 20261225100000_medida_indicador_catalogo.verify.sql · Reversão: supabase/rollback/20261225100000_medida_indicador_catalogo.down.sql

alter table medida.indicador
  add column sentido text not null default 'neutro' check (sentido in ('maior_melhor', 'menor_melhor', 'neutro')),
  add column fonte text references ingestao.fonte (codigo),
  add column tipo_agregacao text not null default 'ultimo_valor'
    check (tipo_agregacao in ('soma', 'contagem', 'mediana', 'pior_caso', 'ultimo_valor', 'media')),
  add column serie_por_pessoa boolean not null default false;

comment on column medida.indicador.sentido is 'maior_melhor, menor_melhor ou neutro. Neutro = sem direção declarada na ficha: não entra em cor nem em seta de melhora.';
comment on column medida.indicador.fonte is 'Sistema dono do número (ingestao.fonte). Nulo enquanto a ficha não diz.';
comment on column medida.indicador.tipo_agregacao is 'Como o número sobe de nível e fecha o dia. Tempo nunca usa média (Q15): mediana e pior caso.';
comment on column medida.indicador.serie_por_pessoa is 'Só indicador marcado guarda histórico diário no nível pessoa (etapa 088).';

create index indicador_painel on medida.indicador (painel) where ativo;

-- A fonte de um código de alerta ou meta passa a ser o catálogo: código fora dele falha na escrita.
alter table config.meta
  add constraint meta_indicador_do_catalogo foreign key (indicador_codigo) references medida.indicador (codigo) not valid;
