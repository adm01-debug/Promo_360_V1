// @vitest-environment node
/**
 * Contrato da ponte Zod -> `{ campo, motivo }`.
 *
 * O caso que mais importa aqui é o último: o Zod escreve "received 'xyz'" nas
 * mensagens dele, e `xyz` pode ser o CPF de alguém ou o valor de um pedido. Nenhum
 * valor recebido pode sair desta camada.
 */
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { camposDoErro, caminhoDoCampo, conferir } from './validar.ts';

const PESSOA = z
  .object({
    nome: z.string().min(1),
    idade: z.number().int().min(0).max(130),
    papel: z.enum(['dono', 'diretor']),
    email: z.string().email(),
    etiquetas: z.array(z.string()).min(1),
    endereco: z.object({ rua: z.string().min(1) }),
  })
  .strict();

function camposDe(valor: unknown) {
  const r = PESSOA.safeParse(valor);
  if (r.success) throw new Error('era para reprovar');
  return camposDoErro(r.error);
}

const COMPLETA = {
  nome: 'Fulano',
  idade: 40,
  papel: 'dono',
  email: 'pessoa@exemplo.invalid',
  etiquetas: ['a'],
  endereco: { rua: 'Rua A' },
};

describe('caminho do campo', () => {
  it('monta o caminho com ponto e colchete; a raiz vira `corpo`', () => {
    expect(caminhoDoCampo([])).toBe('corpo');
    expect(caminhoDoCampo(['dados'])).toBe('dados');
    expect(caminhoDoCampo(['dados', 'itens', 0, 'codigo'])).toBe('dados.itens[0].codigo');
    expect(caminhoDoCampo([0, 'tipo'])).toBe('[0].tipo');
  });
});

describe('motivo de cada classe de defeito', () => {
  it('campo ausente', () => {
    expect(camposDe({ ...COMPLETA, nome: undefined })).toContainEqual({ campo: 'nome', motivo: 'ausente' });
  });

  it('campo nulo onde não se aceita nulo também é ausente', () => {
    expect(camposDe({ ...COMPLETA, idade: null })).toContainEqual({ campo: 'idade', motivo: 'ausente' });
  });

  it('tipo errado', () => {
    expect(camposDe({ ...COMPLETA, idade: '40' })).toContainEqual({ campo: 'idade', motivo: 'tipo_invalido' });
  });

  it('texto vazio', () => {
    expect(camposDe({ ...COMPLETA, nome: '' })).toContainEqual({ campo: 'nome', motivo: 'vazio' });
  });

  it('lista vazia', () => {
    expect(camposDe({ ...COMPLETA, etiquetas: [] })).toContainEqual({ campo: 'etiquetas', motivo: 'vazio' });
  });

  it('valor fora do enum', () => {
    expect(camposDe({ ...COMPLETA, papel: 'estagiario' })).toContainEqual({ campo: 'papel', motivo: 'fora_do_enum' });
  });

  it('formato errado', () => {
    expect(camposDe({ ...COMPLETA, email: 'nao-e-email' })).toContainEqual({ campo: 'email', motivo: 'formato_invalido' });
  });

  it('número fora do intervalo', () => {
    expect(camposDe({ ...COMPLETA, idade: 900 })).toContainEqual({ campo: 'idade', motivo: 'fora_do_intervalo' });
  });

  it('campo que o contrato não prevê, com o nome do campo sobrando', () => {
    expect(camposDe({ ...COMPLETA, telefone: '11999999999' })).toContainEqual({
      campo: 'telefone',
      motivo: 'campo_nao_previsto',
    });
  });

  it('defeito dentro de objeto aninhado aponta o caminho inteiro', () => {
    expect(camposDe({ ...COMPLETA, endereco: { rua: '' } })).toContainEqual({ campo: 'endereco.rua', motivo: 'vazio' });
  });

  it('defeito dentro de lista aponta o índice', () => {
    expect(camposDe({ ...COMPLETA, etiquetas: [1] })).toContainEqual({ campo: 'etiquetas[0]', motivo: 'tipo_invalido' });
  });

  it('união reporta o campo uma vez só, não um motivo por ramo', () => {
    const esquema = z.object({ valor: z.union([z.number(), z.string().min(3)]) });
    const r = esquema.safeParse({ valor: true });
    if (r.success) throw new Error('era para reprovar');
    const campos = camposDoErro(r.error);
    expect(campos.filter((c) => c.campo === 'valor')).toHaveLength(1);
  });

  it('vários defeitos ao mesmo tempo viram uma lista, não só o primeiro', () => {
    const campos = camposDe({ ...COMPLETA, nome: '', idade: 'x', papel: 'nada' });
    expect(campos.map((c) => c.campo).sort()).toEqual(['idade', 'nome', 'papel']);
  });

  it('o mesmo par campo+motivo não aparece duas vezes', () => {
    const campos = camposDe({ ...COMPLETA, telefone: 'a', celular: 'b' });
    const chaves = campos.map((c) => `${c.campo}|${c.motivo}`);
    expect(new Set(chaves).size).toBe(chaves.length);
  });
});

describe('nenhum valor recebido vaza na recusa', () => {
  it('nem o valor do campo, nem as opções do enum, nem a palavra "received"', () => {
    const campos = camposDe({
      nome: 'Nome-De-Pessoa-Real',
      idade: 12345678901,
      papel: 'cpf-12345678901',
      email: 'pessoa.real@empresa-real.invalid',
      etiquetas: ['segredo-do-negocio'],
      endereco: { rua: 'Rua Secreta, 42' },
      numero_do_pedido: 'PED-998877',
    });
    const texto = JSON.stringify(campos);
    for (const vazamento of [
      'Nome-De-Pessoa-Real',
      '12345678901',
      'pessoa.real',
      'empresa-real',
      'segredo-do-negocio',
      'Rua Secreta',
      'PED-998877',
      'received',
      'Expected',
      'dono',
      'diretor',
    ]) {
      expect(texto, vazamento).not.toContain(vazamento);
    }
    // o NOME do campo pode e deve aparecer: é o que a fonte precisa para corrigir
    expect(texto).toContain('numero_do_pedido');
  });
});

describe('conferir', () => {
  it('devolve o valor tipado quando passa', () => {
    const r = conferir(PESSOA, COMPLETA);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.valor.nome).toBe('Fulano');
  });

  it('nunca levanta: valor absurdo vira lista de campos', () => {
    for (const absurdo of [null, undefined, 42, 'texto', [], [1, 2], true]) {
      const r = conferir(PESSOA, absurdo);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.campos.length).toBeGreaterThan(0);
    }
  });
});
