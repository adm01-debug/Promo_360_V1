/**
 * Handler da edge resumo-diario: confere a chave de quem chama, lê `api.dados_do_resumo()` e devolve
 * o texto. Não envia nada. Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import { montarResumo, type DadosDoResumo } from './texto.ts';

export type Dependencias = {
  chave: string | undefined | null;
  urlDoRest: string;
  chaveDeServico: string;
  buscar?: typeof fetch;
};

function json(corpo: unknown, status: number): Response {
  return new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });
}

export async function resumoDiario(req: Request, deps: Dependencias): Promise<Response> {
  if (req.method !== 'POST') return json({ erro: 'metodo_nao_permitido' }, 405);
  const recebida = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!deps.chave || recebida !== deps.chave) return json({ erro: 'nao_autorizado' }, 401);

  const resposta = await (deps.buscar ?? fetch)(`${deps.urlDoRest.replace(/\/$/, '')}/rpc/dados_do_resumo`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'content-profile': 'api',
      apikey: deps.chaveDeServico,
      authorization: `Bearer ${deps.chaveDeServico}`,
    },
    body: '{}',
  });
  if (!resposta.ok) return json({ erro: `rest_${resposta.status}` }, 502);
  const dados = (await resposta.json()) as DadosDoResumo;
  return json({ dia: dados.dia, texto: montarResumo(dados) }, 200);
}
