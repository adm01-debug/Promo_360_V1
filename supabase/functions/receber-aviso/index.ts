/**
 * Edge function receber-aviso (etapa 075). Entrada do Deno: só liga o handler às variáveis de
 * ambiente. Sem JWT de usuário (`verify_jwt = false` em supabase/config.toml): quem autentica o
 * aviso é a assinatura HMAC do kit de eventos.
 *
 * Variáveis (nenhum valor no código): PROMO_EVENTOS_WEBHOOK_SECRETS, SUPABASE_URL e
 * SUPABASE_SERVICE_ROLE_KEY (as duas últimas o Supabase injeta em toda edge function).
 */
import { lerModoDeContrato } from '../_shared/promo360/contratoDoEvento.ts';
import {
  NOME_DA_VARIAVEL,
  NOME_DA_VARIAVEL_DE_CONTRATO,
  receberAviso,
  registrarPeloRest,
} from './handler.ts';

declare const Deno: {
  env: { get(nome: string): string | undefined };
  serve(tratar: (req: Request) => Promise<Response>): unknown;
};

Deno.serve((req) =>
  receberAviso(req, {
    segredos: Deno.env.get(NOME_DA_VARIAVEL),
    modoDeContrato: lerModoDeContrato(Deno.env.get(NOME_DA_VARIAVEL_DE_CONTRATO)),
    registrar: registrarPeloRest({
      url: `${Deno.env.get('SUPABASE_URL') ?? ''}/rest/v1`,
      chaveDeServico: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    }),
    logErro: console.error,
  }),
);
