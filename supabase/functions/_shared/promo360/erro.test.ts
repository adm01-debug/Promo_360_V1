// @vitest-environment node
/**
 * Contrato do formato único de erro: toda recusa das portas sai com os mesmos quatro
 * campos, e nenhum valor recebido volta na resposta.
 */
import { describe, expect, it } from 'vitest';
import { MENSAGENS, MOTIVOS, corpoDeErro, respostaDeErro, respostaOk } from './erro.ts';

/**
 * Todo código que as três portas podem responder. A lista é conferida contra o que
 * está escrito nos handlers pelo teste `inventario.test.ts`.
 */
const CODIGOS_DAS_PORTAS = [
  'metodo_nao_permitido',
  'nao_autorizado',
  'assinatura_invalida',
  'corpo_grande_demais',
  'json_invalido',
  'envelope_invalido',
  'contrato_invalido',
  'contrato_versao_invalida',
  'contrato_versao_encerrada',
  'evento_id_invalido',
  'tipo_invalido',
  'versao_ausente',
  'ocorrido_em_invalido',
  'correlacao_ausente',
  'ids_ausentes',
  'pedido_invalido',
  'registro_indisponivel',
  'resposta_inesperada',
  'porta_de_dados_indisponivel',
] as const;

describe('formato único de erro', () => {
  it('o corpo tem sempre codigo, mensagem e lista de campos, com `erro` igual ao código', () => {
    const corpo = corpoDeErro('tipo_invalido', [{ campo: 'tipo', motivo: 'formato_invalido' }]);
    expect(corpo).toEqual({
      erro: 'tipo_invalido',
      codigo: 'tipo_invalido',
      mensagem: MENSAGENS.tipo_invalido,
      campos: [{ campo: 'tipo', motivo: 'formato_invalido' }],
    });
    expect(Object.keys(corpo)).toEqual(['erro', 'codigo', 'mensagem', 'campos']);
  });

  it('sem campos a lista vem vazia, nunca ausente (quem lê não precisa testar undefined)', () => {
    expect(corpoDeErro('nao_autorizado').campos).toEqual([]);
  });

  it('todo código que as portas respondem tem frase própria', () => {
    const semFrase = CODIGOS_DAS_PORTAS.filter((c) => MENSAGENS[c] === undefined);
    expect(semFrase).toEqual([]);
  });

  it('código desconhecido não estoura: cai na frase genérica', () => {
    const corpo = corpoDeErro('codigo_que_ninguem_escreveu');
    expect(corpo.codigo).toBe('codigo_que_ninguem_escreveu');
    expect(corpo.mensagem).toBe('Pedido recusado.');
  });

  it('nenhuma frase traz número de negócio nem valor recebido', () => {
    for (const [codigo, frase] of Object.entries(MENSAGENS)) {
      expect(frase, codigo).not.toMatch(/\d{3,}/);
      expect(frase.length, codigo).toBeLessThanOrEqual(120);
    }
  });

  it('o vocabulário de motivo é fechado e curto', () => {
    expect([...MOTIVOS]).toEqual([
      'ausente',
      'tipo_invalido',
      'vazio',
      'fora_do_enum',
      'formato_invalido',
      'fora_do_intervalo',
      'campo_nao_previsto',
    ]);
  });

  it('a resposta sai como JSON com o status pedido e os cabeçalhos extras', async () => {
    const r = respostaDeErro('json_invalido', 422, [{ campo: 'corpo', motivo: 'formato_invalido' }], { 'x-teste': '1' });
    expect(r.status).toBe(422);
    expect(r.headers.get('content-type')).toBe('application/json; charset=utf-8');
    expect(r.headers.get('x-teste')).toBe('1');
    expect(await r.json()).toMatchObject({ erro: 'json_invalido', codigo: 'json_invalido' });
  });

  it('a resposta de sucesso usa o mesmo content-type e aceita cabeçalho', async () => {
    const r = respostaOk({ resultado: 'novo' }, 200, { 'x-promo360-contrato': 'v1' });
    expect(r.status).toBe(200);
    expect(r.headers.get('x-promo360-contrato')).toBe('v1');
    expect(await r.json()).toEqual({ resultado: 'novo' });
  });
});
