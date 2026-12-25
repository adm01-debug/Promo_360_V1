/**
 * Ponte entre o Zod e o formato único de erro (`erro.ts`).
 *
 * Por que existe: a mensagem que o Zod escreve sozinho REPETE o valor recebido
 * ("Expected number, received string", "Invalid enum value. Expected 'a' | 'b',
 * received 'xyz'"). Nas portas do Promo 360 o valor recebido pode ser dado pessoal
 * ou número de negócio, e ele não pode voltar no corpo da resposta nem cair no log
 * HTTP de quem chamou. Então nenhuma mensagem do Zod sai daqui: cada problema vira
 * `{ campo, motivo }` com motivo saído de um vocabulário fechado (MOTIVOS).
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */
import type { ZodError, ZodIssue, ZodTypeAny } from 'zod';
import type { CampoComProblema, Motivo } from './erro.ts';

/** `['dados', 'itens', 0, 'codigo']` -> `dados.itens[0].codigo`. Raiz -> `corpo`. */
export function caminhoDoCampo(caminho: readonly (string | number)[]): string {
  if (caminho.length === 0) return 'corpo';
  let texto = '';
  for (const parte of caminho) {
    if (typeof parte === 'number') texto += `[${parte}]`;
    else texto += texto === '' ? parte : `.${parte}`;
  }
  return texto;
}

function motivoDoProblema(problema: ZodIssue): Motivo {
  switch (problema.code) {
    case 'invalid_type':
      return problema.received === 'undefined' || problema.received === 'null' ? 'ausente' : 'tipo_invalido';
    case 'unrecognized_keys':
      return 'campo_nao_previsto';
    case 'invalid_enum_value':
    case 'invalid_literal':
      return 'fora_do_enum';
    case 'invalid_string':
    case 'invalid_date':
    case 'custom':
      return 'formato_invalido';
    case 'too_small':
      // Texto ou lista com mínimo 1 é "vazio"; número abaixo do piso é intervalo.
      return (problema.type === 'string' || problema.type === 'array') && Number(problema.minimum) <= 1
        ? 'vazio'
        : 'fora_do_intervalo';
    case 'too_big':
    case 'not_multiple_of':
      return 'fora_do_intervalo';
    default:
      return 'tipo_invalido';
  }
}

function achatar(problema: ZodIssue, saida: CampoComProblema[]): void {
  // `unrecognized_keys` traz os nomes das chaves sobrando: uma linha por chave,
  // para a resposta dizer exatamente qual campo não está previsto no contrato.
  if (problema.code === 'unrecognized_keys') {
    for (const chave of problema.keys) {
      saida.push({ campo: caminhoDoCampo([...problema.path, chave]), motivo: 'campo_nao_previsto' });
    }
    return;
  }
  // União: o Zod guarda um erro por ramo. Reporta o campo uma vez, com o motivo do
  // primeiro ramo que tenha algo a dizer sobre ele — mais do que isso só confunde.
  if (problema.code === 'invalid_union') {
    const deDentro: CampoComProblema[] = [];
    for (const erro of problema.unionErrors) {
      for (const dentro of erro.issues) achatar(dentro, deDentro);
    }
    const primeiro = deDentro.find((c) => c.campo === caminhoDoCampo(problema.path));
    saida.push(primeiro ?? { campo: caminhoDoCampo(problema.path), motivo: 'tipo_invalido' });
    return;
  }
  saida.push({ campo: caminhoDoCampo(problema.path), motivo: motivoDoProblema(problema) });
}

/** Todos os problemas de um ZodError como `{ campo, motivo }`, sem repetir o par. */
export function camposDoErro(erro: ZodError): CampoComProblema[] {
  const bruto: CampoComProblema[] = [];
  for (const problema of erro.issues) achatar(problema, bruto);
  const vistos = new Set<string>();
  const saida: CampoComProblema[] = [];
  for (const c of bruto) {
    const chave = `${c.campo}|${c.motivo}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    saida.push(c);
  }
  return saida;
}

export type Conferido<T> = { ok: true; valor: T } | { ok: false; campos: CampoComProblema[] };

/**
 * Confere um valor contra um esquema e devolve ou o valor tipado, ou a lista de
 * campos reprovados. Nunca levanta: a porta decide o status.
 */
export function conferir<T extends ZodTypeAny>(esquema: T, valor: unknown): Conferido<T['_output']> {
  const r = esquema.safeParse(valor);
  return r.success ? { ok: true, valor: r.data } : { ok: false, campos: camposDoErro(r.error) };
}
