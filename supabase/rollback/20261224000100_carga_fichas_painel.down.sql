-- Desfaz 20261224000100_carga_fichas_painel.sql. GERADO por `npm run fichas:carga`.
-- Tira as fichas da tabela: até a carga ser reaplicada, api.painel(n) responde "ficha ainda não
-- carregada" e a tela mostra erro ao abrir um painel. Nada se perde: a fonte é docs/paineis/fichas/.
-- Para voltar ao texto de uma carga anterior, reaplique a carga anterior depois desta reversão.
select set_config('p360.motivo', 'reversão da carga das fichas de painel (etapa 010)', false);
delete from config.ficha_painel;
select set_config('p360.motivo', '', false);
