// Apoio de 075_receber_aviso.sh: passa avisos assinados pelo handler da edge function receber-aviso,
// que grava de verdade pelo PostgREST local (api.registrar_evento). Imprime linhas `ok - …` / `not ok - …`.
// Lê do ambiente: REST_URL, JWT_SEGREDO (segredo local do PostgREST descartável) e o prefixo dos eventos.
import { createHmac, randomBytes } from 'node:crypto';
import { cabecalhosAssinados, assinarCorpo } from '../../functions/_shared/promo-tarefas/assinatura.ts';
import { receberAviso, registrarPeloRest } from '../../functions/receber-aviso/handler.ts';

const { REST_URL, JWT_SEGREDO, PREFIXO } = process.env;
const b64 = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const corpoJwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ role: 'service_role', exp: Math.floor(Date.now() / 1000) + 300 })}`;
const chaveDeServico = `${corpoJwt}.${createHmac('sha256', JWT_SEGREDO).update(corpoJwt).digest('base64url')}`;

// Segredos HMAC gerados na hora: vivem só neste processo.
const segredoFast = randomBytes(24).toString('hex');
const segredoChampions = randomBytes(24).toString('hex');
const dep = {
  segredos: JSON.stringify({ promo360_hmac_fast: segredoFast, promo360_hmac_champions: segredoChampions }),
  registrar: registrarPeloRest({ url: REST_URL, chaveDeServico }),
};

let falhas = 0;
function conferir(rotulo, obtido, esperado) {
  if (String(obtido) === String(esperado)) console.log(`ok - ${rotulo}`);
  else {
    console.log(`not ok - ${rotulo} (esperado: ${esperado} · obtido: ${obtido})`);
    falhas += 1;
  }
}
const envelope = (n, tipo = 'gravacao.concluida') => ({
  evento_id: `${PREFIXO}-${String(n).padStart(12, '0')}`,
  tipo,
  versao: 1,
  ocorrido_em: new Date().toISOString(),
  ids: { fast_ordem_id: `ordem-de-teste-${n}` },
  dados: { pecas: n },
});
async function enviar(corpo, { segredo = segredoFast, semCarimbo = false, assinatura } = {}) {
  const texto = JSON.stringify(corpo);
  const headers = semCarimbo
    ? { 'content-type': 'application/json', 'x-webhook-signature': await assinarCorpo(segredo, texto) }
    : await cabecalhosAssinados(segredo, texto);
  if (assinatura) headers['x-webhook-signature'] = assinatura;
  const inicio = performance.now();
  const resposta = await receberAviso(new Request('http://localhost/receber-aviso', { method: 'POST', headers, body: texto }), dep);
  return { status: resposta.status, corpo: await resposta.json(), ms: performance.now() - inicio };
}

const primeira = await enviar(envelope(1));
conferir('assinatura válida: 200 novo, gravado pelo PostgREST local', `${primeira.status} ${primeira.corpo.resultado}`, '200 novo');
const segunda = await enviar(envelope(1));
conferir('o mesmo evento de novo: 200 repetido', `${segunda.status} ${segunda.corpo.resultado}`, '200 repetido');
conferir('assinatura inválida: 401', (await enviar(envelope(2), { assinatura: `sha256=${'0'.repeat(64)}` })).status, 401);
conferir('fonte em estrito recusa aviso assinado sem carimbo de hora: 401', (await enviar(envelope(3), { semCarimbo: true })).status, 401);
const transicao = await enviar(envelope(4, 'pedido.aprovado'), { segredo: segredoChampions, semCarimbo: true });
conferir('fonte em transição aceita aviso sem carimbo: 200 novo', `${transicao.status} ${transicao.corpo.resultado}`, '200 novo');
const foraDaLista = await enviar(envelope(5, 'gravacao.reaberta'));
conferir('tipo fora da lista da fonte: 200 tipo_nao_aceito', `${foraDaLista.status} ${foraDaLista.corpo.resultado}`, '200 tipo_nao_aceito');

const tempos = [];
for (let n = 100; n < 120; n += 1) {
  const r = await enviar(envelope(n));
  if (r.status !== 200) falhas += 1;
  tempos.push(r.ms);
}
tempos.sort((a, b) => a - b);
const mediana = (tempos[9] + tempos[10]) / 2;
const pior = tempos[19];
conferir(`20 chamadas de ponta a ponta abaixo de 500 ms (mediana ${mediana.toFixed(1)} ms · pior ${pior.toFixed(1)} ms)`, pior < 500, true);

process.exit(falhas === 0 ? 0 : 1);
