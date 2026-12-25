/**
 * Edge function enviar-aviso (etapa 101). Entrada do Deno: só liga o handler às variáveis de ambiente.
 * Sem JWT de usuário (`verify_jwt = false` em supabase/config.toml): quem chama é a rotina
 * `enviar-avisos` do banco, com a chave ENVIAR_AVISO_CHAVE no cabeçalho Authorization.
 *
 * Variáveis (nenhum valor no código): ENVIAR_AVISO_CHAVE, ZAPP_ALERTAS_URL, ZAPP_ALERTAS_SEGREDO,
 * SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (as duas últimas o Supabase injeta em toda edge function).
 * Sem ZAPP_ALERTAS_URL a porta do Zapp é tratada como "aguardando implantação": nada é enviado.
 */
import { enviarAviso, portasPeloRest } from './handler.ts';

declare const Deno: {
  env: { get(nome: string): string | undefined };
  serve(tratar: (req: Request) => Promise<Response>): unknown;
};

Deno.serve((req) =>
  enviarAviso(req, {
    chaveDaRotina: Deno.env.get('ENVIAR_AVISO_CHAVE'),
    zappUrl: Deno.env.get('ZAPP_ALERTAS_URL'),
    zappSegredo: Deno.env.get('ZAPP_ALERTAS_SEGREDO'),
    ...portasPeloRest({
      url: `${Deno.env.get('SUPABASE_URL') ?? ''}/rest/v1`,
      chaveDeServico: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      logErro: console.error,
    }),
    logErro: console.error,
  }),
);
