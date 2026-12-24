#!/usr/bin/env bash
# Etapa 092: duas chamadas simultâneas de medida.recalcular não aplicam o mesmo item duas vezes, e a
# duração de uma rodada com 5 mil itens fica registrada. Roda fora de transação (precisa de duas sessões);
# tudo o que cria é apagado ao sair.
set -euo pipefail
exec </dev/null

NOME="${PROMO360_PG_NOME:-promo360-descartavel}"
sql() { docker exec -i "$NOME" psql -h 127.0.0.1 -U postgres -d postgres -X -q -A -t -v ON_ERROR_STOP=1 "$@"; }

limpar() {
  sql >/dev/null 2>&1 <<'SQL' || true
delete from medida.serie_diaria where fonte = 'simulador092';
delete from medida.valor_atual where fonte = 'simulador092';
delete from medida.recorte where cliente like 'cliente-092-%';
delete from ingestao.fonte where codigo = 'simulador092';
SQL
}
trap limpar EXIT
limpar

INICIO="$(sql -c "select clock_timestamp()")"
sql >/dev/null <<'SQL'
insert into ingestao.fonte (codigo, nome, tipo, url_porta, ativa, ligada_em, estagio)
values ('simulador092', 'Simulador: carga de 5 mil itens', 'teste', 'http://127.0.0.1:9/x', false, now(), 'em_implantacao');
insert into ingestao.item_aceito (fonte, codigo, recorte, periodo, valor, unidade, n_amostra, gerado_em)
select 'simulador092', i.codigo, jsonb_build_object('cliente', 'cliente-092-' || c),
       jsonb_build_object('tipo', 'agora', 'inicio', to_char(now(), 'YYYY-MM-DD'), 'fim', to_char(now(), 'YYYY-MM-DD')),
       c, coalesce(i.unidade, 'un'), 1, now()
from medida.indicador i cross join generate_series(1, 7) c
order by c, i.codigo limit 5000;
SQL

sql -c "select medida.recalcular()" >/dev/null &
sql -c "select medida.recalcular()" >/dev/null &
wait
# Se a rotina agendada pegou parte da fila no mesmo instante, uma terceira rodada termina o que sobrou.
sql -c "select medida.recalcular()" >/dev/null

falhas=0
conferir() { if [ "$2" = "$3" ]; then echo "ok - $1"; else echo "not ok - $1 (esperado: $3 · obtido: $2)"; falhas=$((falhas + 1)); fi; }

conferir "os 5 mil itens saíram da fila" \
  "$(sql -c "select count(*) from ingestao.item_aceito where fonte = 'simulador092' and aplicado_em is not null")" "5000"
conferir "cada item virou um valor, sem duplicar" \
  "$(sql -c "select count(*) from medida.valor_atual where fonte = 'simulador092' and origem = 'fonte'")" "5000"
# A rotina saude-fontes pode ter posto itens próprios na fila no meio do teste: a conta é sobre tudo o que foi aplicado.
conferir "o total gravado pelas rodadas é igual ao total de itens aplicados (nenhum aplicado duas vezes)" \
  "$(sql -v inicio="$INICIO" <<<"select sum(itens) from medida.rodada where rotina = 'recalculo-medidas' and resultado = 'ok' and iniciada_em >= :'inicio'")" \
  "$(sql -v inicio="$INICIO" <<<"select count(*) from ingestao.item_aceito where aplicado_em >= :'inicio' and recusa_motor is null")"
conferir "a rodada com a carga ficou abaixo do limite de aviso" \
  "$(sql -v inicio="$INICIO" <<<"select count(*) from medida.rodada where rotina = 'recalculo-medidas' and lenta and iniciada_em >= :'inicio'")" "0"
echo "# duração (ms) e itens das rodadas deste teste: $(sql -v inicio="$INICIO" <<<"select string_agg(duracao_ms || ' ms/' || itens || ' itens/' || resultado, ' · ' order by id) from medida.rodada where rotina = 'recalculo-medidas' and iniciada_em >= :'inicio'")"

[ "$falhas" -eq 0 ]
