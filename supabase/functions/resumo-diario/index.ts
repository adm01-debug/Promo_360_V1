/**
 * Edge function resumo-diario (etapa 102). Devolve o texto do resumo de agora, montado a partir de
 * `api.dados_do_resumo()`. Serve de prévia para o dono aprovar o texto; o envio de verdade sai pela
 * fila (rotina resumo-8h → alerta.entrega → edge enviar-aviso), que usa o mesmo `montarResumo`.
 *
 * Variáveis (nenhum valor no código): RESUMO_DIARIO_CHAVE, SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY.
 */
import { resumoDiario } from './handler.ts';

declare const Deno: {
  env: { get(nome: string): string | undefined };
  serve(tratar: (req: Request) => Promise<Response>): unknown;
};

Deno.serve((req) =>
  resumoDiario(req, {
    chave: Deno.env.get('RESUMO_DIARIO_CHAVE'),
    urlDoRest: `${Deno.env.get('SUPABASE_URL') ?? ''}/rest/v1`,
    chaveDeServico: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    logErro: console.error,
  }),
);
