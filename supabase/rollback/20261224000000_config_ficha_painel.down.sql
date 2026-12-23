-- Desfaz 20261224000000_config_ficha_painel.sql. Perde as fichas carregadas na tabela; a fonte
-- (docs/paineis/fichas/NN.json) continua no repositório e a carga pode ser reaplicada.
-- Com a função fora do ar, a tela publicada volta a mostrar erro ao abrir um painel: reverter a
-- origem em src/dados/fonteDasFichas.ts para 'desligada' e republicar.
drop function if exists api.painel(integer);
drop table if exists config.ficha_painel;
