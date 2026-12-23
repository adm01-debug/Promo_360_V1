-- Verifica 20261225100500_medida_mediana.sql. Só lê. Cada linha devolve `ok: …` ou `FALHOU: motivo`.
select case when medida.mediana(array[1, 2, 3, 4, 1000]::numeric[]) = 3 and medida.pior_caso(array[1, 2, 3, 4, 1000]::numeric[], 'menor_melhor') = 1000
            then 'ok: mediana estável e pior caso igual ao extremo'
            else 'FALHOU: mediana ou pior caso devolvem valor errado' end;

select case when count(*) = 1 then 'ok: média proibida para indicador de tempo (restrição no catálogo)'
            else 'FALHOU: falta a restrição indicador_tempo_sem_media' end
from pg_constraint where conname = 'indicador_tempo_sem_media';

select case when count(*) = 1 then 'ok: parâmetro medida.amostra_minima_padrao cadastrado'
            else 'FALHOU: falta o parâmetro medida.amostra_minima_padrao' end
from config.parametro where chave = 'medida.amostra_minima_padrao';
