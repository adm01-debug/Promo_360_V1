/**
 * Portão de contrato de `receber-aviso`: confere `{ ids, dados }` do aviso contra o
 * contrato registrado do par (tipo, versão) e traduz a recusa para o formato único.
 *
 * Por que existe: o validador do kit (`_shared/promo-tarefas/contrato.ts:134`,
 * `validarContrato`) estava no repositório, com 75 casos de teste, e NINGUÉM o
 * chamava — `receber-aviso/handler.ts` conferia só o envelope (`lerAviso`) e mandava
 * `{ ids, dados }` direto para `api.registrar_evento`. Um `custo_incorrido: null` ou
 * um `quantidade: "12"` entrava inteiro e só aparecia como número errado no painel.
 *
 * Três modos, como no recebedor do kit (`eventos.ts:246`), porque ligar a cobrança de
 * uma vez em produção recusaria aviso bom:
 *   - `off`    (padrão): não confere nada. Igual a antes desta etapa.
 *   - `avisar`: confere e registra o defeito no log; o aviso ENTRA do mesmo jeito.
 *   - `exigir`: recusa com 422 e a lista de campos.
 * Vem de `PROMO360_MODO_CONTRATO`.
 *
 * Tipo que ninguém registrou NÃO é recusado nem em `exigir`: quem decide se uma fonte
 * pode mandar um tipo é `ingestao.fonte.tipos_aceitos`, no SQL (migração
 * 20261223201000), e o registro do kit é a visão do ecossistema, não a desta porta.
 * Recusar aqui derrubaria aviso que o banco aceita. Fica o aviso no log.
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import { validarContrato } from '../promo-tarefas/contrato.ts';
import { idsSemCorrelacao, normalizarIds } from '../promo-tarefas/envelope.ts';
import type { CampoComProblema, Motivo } from './erro.ts';

export type ModoDeContrato = 'off' | 'avisar' | 'exigir';

/** `PROMO360_MODO_CONTRATO`: só `avisar` e `exigir` ligam algo; o resto é `off`. */
export function lerModoDeContrato(valor: string | undefined | null): ModoDeContrato {
  return valor === 'avisar' || valor === 'exigir' ? valor : 'off';
}

/**
 * O validador do kit devolve `"<caminho>: <motivo em texto>"`. Aqui vira
 * `{ campo, motivo }` com motivo do vocabulário fechado, e o prefixo `payload.`
 * (que só existe dentro do validador) sai do nome do campo.
 */
export function campoDoErroDoKit(erro: string): CampoComProblema {
  const corte = erro.indexOf(': ');
  const caminho = corte === -1 ? erro : erro.slice(0, corte);
  const texto = corte === -1 ? '' : erro.slice(corte + 2);
  const campo = caminho.replace(/^payload\.?/, '') || 'corpo';

  let motivo: Motivo = 'tipo_invalido';
  if (texto.startsWith('obrigatorio e ausente')) motivo = 'ausente';
  else if (texto.startsWith('campo nao previsto')) motivo = 'campo_nao_previsto';
  else if (texto.startsWith('valor fora do enum')) motivo = 'fora_do_enum';
  else if (texto.startsWith('texto vazio')) motivo = 'vazio';
  else if (texto.startsWith('lista com menos')) motivo = 'vazio';
  else if (texto.startsWith('menor que o minimo')) motivo = 'fora_do_intervalo';
  else if (texto.startsWith('nao e ')) motivo = 'formato_invalido';

  return { campo, motivo };
}

export type ConferenciaDoContrato =
  | { estado: 'ok' }
  | { estado: 'invalido'; campos: CampoComProblema[] }
  | { estado: 'nao_registrado' };

/**
 * Confere o corpo do aviso contra o contrato registrado.
 * `correlacao_id` sai de `ids` antes da conferência: é metadado do envelope, e os
 * contratos do kit fecham `ids` com `additionalProperties: false` (ele reprovaria
 * todo aviso de verdade). Mesma ordem de `eventos.ts:266-280`: apelido primeiro
 * (`pedido_id` -> `champions_pedido_id`), correlação fora depois.
 */
export function conferirContratoDoEvento(aviso: {
  tipo: string;
  versao: number;
  ids: Record<string, unknown>;
  dados: Record<string, unknown>;
}): ConferenciaDoContrato {
  const soTexto: Record<string, string> = {};
  for (const [nome, valor] of Object.entries(aviso.ids)) if (typeof valor === 'string') soTexto[nome] = valor;
  const ids = idsSemCorrelacao(normalizarIds(soTexto));
  // Id que não é texto (lista, objeto, número) volta para a conferência como veio:
  // é defeito de contrato e tem de aparecer, não sumir na normalização.
  for (const [nome, valor] of Object.entries(aviso.ids)) {
    if (typeof valor !== 'string' && nome !== 'correlacao_id') (ids as Record<string, unknown>)[nome] = valor;
  }

  let conferencia: { ok: boolean; erros: string[] };
  try {
    conferencia = validarContrato(aviso.tipo, aviso.versao, { ids, dados: aviso.dados });
  } catch {
    return { estado: 'nao_registrado' };
  }
  if (conferencia.ok) return { estado: 'ok' };
  return { estado: 'invalido', campos: conferencia.erros.map(campoDoErroDoKit) };
}

/** `1`, `"1"` e `"1.2"` viram o inteiro que indexa o registro de contratos. */
export function versaoMaiorDoContrato(versao: string | number): number {
  const n = Math.trunc(Number(String(versao).split('.')[0]));
  return Number.isFinite(n) && n > 0 ? n : 1;
}
