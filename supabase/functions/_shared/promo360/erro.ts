/**
 * Formato único de resposta de erro das portas HTTP do Promo 360.
 *
 * Por que existe: cada edge inventava o seu. `receber-aviso` responde 405 com
 * `metodo_nao_aceito`, `resumo-diario` e `enviar-aviso` com `metodo_nao_permitido`;
 * e a recusa de validação (422) saía como `{ "erro": "tipo_invalido" }` — um código
 * solto, sem dizer QUAL campo reprovou. Quem integra tinha de adivinhar.
 *
 * O formato é ADITIVO: `erro` continua sendo o código curto de sempre (nada do que
 * já lê a resposta quebra) e ganham-se três campos:
 *
 *   { "erro": "<codigo>", "codigo": "<codigo>", "mensagem": "<frase curta>",
 *     "campos": [ { "campo": "dados.pecas", "motivo": "tipo_invalido" } ] }
 *
 * `campos` vem vazio quando o problema não é de campo (método errado, chave errada,
 * corpo grande demais).
 *
 * REGRA DE PRIVACIDADE: nem `mensagem` nem `motivo` repetem VALOR nenhum do corpo
 * recebido. O vocabulário de `motivo` é fechado (MOTIVOS) justamente para que um
 * valor enviado pela fonte — que pode ser dado pessoal ou número de negócio — nunca
 * volte no corpo da resposta nem caia no log HTTP de quem chamou.
 *
 * Sem nada do Deno, para rodar igual no teste local (Vitest) e na edge.
 */

/** Vocabulário fechado de motivo por campo. Nenhum deles carrega valor recebido. */
export const MOTIVOS = [
  'ausente',
  'tipo_invalido',
  'vazio',
  'fora_do_enum',
  'formato_invalido',
  'fora_do_intervalo',
  'campo_nao_previsto',
] as const;

export type Motivo = (typeof MOTIVOS)[number];

export interface CampoComProblema {
  /** Caminho do campo no corpo recebido, com ponto: `dados.pecas`, `itens[0].codigo`. */
  campo: string;
  motivo: Motivo;
}

export interface CorpoDeErro {
  /** Compatibilidade: o código curto, no mesmo lugar de sempre. */
  erro: string;
  codigo: string;
  mensagem: string;
  campos: CampoComProblema[];
}

/**
 * Frase de cada código. Curta, em português, sem valor do corpo.
 * Código que não está aqui ganha a frase genérica — o teste
 * `erro.test.ts` cobra que todo código emitido pelas edges tenha a sua.
 */
export const MENSAGENS: Readonly<Record<string, string>> = {
  // método e autenticação
  metodo_nao_permitido: 'Esta porta só aceita POST.',
  nao_autorizado: 'Chave de chamada ausente ou errada.',
  assinatura_invalida: 'Assinatura do aviso não confere.',
  sem_segredo: 'A porta está sem segredo configurado e recusa tudo.',
  // tamanho e formato do corpo
  corpo_grande_demais: 'Corpo acima do limite de 64 KiB.',
  json_invalido: 'O corpo não é um JSON válido.',
  envelope_invalido: 'O corpo precisa ser um objeto JSON com `ids` e `dados`.',
  // validação de contrato
  contrato_invalido: 'O corpo não cumpre o contrato do evento.',
  contrato_nao_registrado: 'Este par tipo + versão não tem contrato registrado.',
  contrato_versao_invalida: 'Versão de contrato desconhecida nesta porta.',
  contrato_versao_encerrada: 'Esta versão do contrato saiu do ar.',
  evento_id_invalido: '`evento_id` precisa ser um UUID.',
  tipo_invalido: '`tipo` precisa ser um nome pontuado em minúsculas.',
  versao_ausente: '`versao` precisa ser um inteiro positivo.',
  ocorrido_em_invalido: '`ocorrido_em` precisa ser um instante com fuso explícito.',
  correlacao_ausente: 'A versão 2 do envelope cobra `correlacao_id` em UUID.',
  ids_ausentes: 'A versão 2 do envelope cobra ao menos um id de negócio.',
  pedido_invalido: 'O corpo do pedido não cumpre o contrato desta porta.',
  // falhas de dentro
  registro_indisponivel: 'Não foi possível registrar o aviso agora.',
  resposta_inesperada: 'A porta de dados respondeu fora do contrato.',
  porta_de_dados_indisponivel: 'A porta de dados do banco não respondeu.',
};

const MENSAGEM_GENERICA = 'Pedido recusado.';

/** O corpo do erro, sem a Response em volta (para teste e para quem compõe). */
export function corpoDeErro(codigo: string, campos: CampoComProblema[] = []): CorpoDeErro {
  return {
    erro: codigo,
    codigo,
    mensagem: MENSAGENS[codigo] ?? MENSAGEM_GENERICA,
    campos,
  };
}

/** Resposta JSON de erro no formato único. */
export function respostaDeErro(
  codigo: string,
  status: number,
  campos: CampoComProblema[] = [],
  cabecalhos: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(corpoDeErro(codigo, campos)), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...cabecalhos },
  });
}

/** Resposta JSON de sucesso, para as portas ficarem com um só jeito de responder. */
export function respostaOk(corpo: unknown, status = 200, cabecalhos: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...cabecalhos },
  });
}
