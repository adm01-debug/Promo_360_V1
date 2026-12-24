// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { resumoDiario } from './handler.ts';
import { montarResumo, valorOuSemDado, type DadosDoResumo, type NumeroDoResumo } from './texto.ts';

const semDado = (rotulo: string, codigo: string | null = null): NumeroDoResumo => ({ rotulo, codigo, valor: null, unidade: null, estado: 'sem_dado' });

function dados(troca: Partial<DadosDoResumo> = {}): DadosDoResumo {
  return {
    dia: '2027-01-05',
    dia_da_semana: 2,
    numeros: [semDado('Faturamento'), semDado('Ticket médio (com a mediana ao lado)'), semDado('Inadimplência'), semDado('Notas emitidas')],
    entregas_paradas: semDado('Entregas paradas'),
    entregue_sem_faturamento: semDado('Entregue sem faturamento'),
    contas_da_semana: null,
    alertas: [],
    atencao: [],
    mais_atencao: 0,
    semaforo: [],
    corte_dos_dados: '05/01 08:00',
    link: 'https://painel.invalid',
    ...troca,
  };
}

describe('texto do resumo das 8h', () => {
  it('dia sem nenhuma fonte: só "sem dado", nenhum número', () => {
    const texto = montarResumo(dados());
    expect(texto).toBe(
      [
        'Promo 360 · resumo de 05/01/2027',
        '',
        'Números',
        '- Faturamento: sem dado',
        '- Ticket médio (com a mediana ao lado): sem dado',
        '- Inadimplência: sem dado',
        '- Notas emitidas: sem dado',
        '- Entregas paradas: sem dado',
        '- Entregue sem faturamento: sem dado',
        '',
        'Precisa da sua atenção',
        '- nada aberto agora',
        '',
        'Dados até 05/01 08:00. Detalhe no painel: https://painel.invalid',
      ].join('\n'),
    );
    expect(texto.replace(/05\/01\/2027|05\/01 08:00|360/g, '')).not.toMatch(/\d/);
  });

  it('valor nulo nunca vira zero', () => {
    expect(valorOuSemDado(semDado('x'))).toBe('sem dado');
    expect(valorOuSemDado({ rotulo: 'x', codigo: null, valor: 0, unidade: 'pedidos', estado: 'com_dado' })).toBe('0 pedidos');
    expect(valorOuSemDado({ rotulo: 'x', codigo: null, valor: 3, unidade: null, estado: 'historico_em_formacao' })).toBe('3 (histórico em formação)');
  });

  it('segunda-feira inclui contas da semana; terça não', () => {
    const contas = semDado('Contas da semana');
    expect(montarResumo(dados({ dia: '2027-01-04', dia_da_semana: 1, contas_da_semana: contas }))).toContain('- Contas da semana: sem dado');
    expect(montarResumo(dados({ dia_da_semana: 2, contas_da_semana: contas }))).not.toContain('Contas da semana');
  });

  it('não traz mensagens, contatos ativos nem execuções de automação (Q80), mesmo que cheguem nos dados', () => {
    const texto = montarResumo(
      dados({ numeros: [semDado('Faturamento'), semDado('Mensagens'), semDado('Contatos ativos'), semDado('Execuções de automação')] }),
    );
    expect(texto).toContain('Faturamento');
    expect(texto).not.toMatch(/mensagens|contatos ativos|automa/i);
  });

  it('lista a atenção com a contagem, o "mais N" e só as áreas fora do verde', () => {
    const texto = montarResumo(
      dados({
        atencao: [{ titulo: 'Ordem que vai estourar a data', quantidade: 3, gravidade: 'critico' }],
        mais_atencao: 2,
        semaforo: [
          { painel: 7, cor: 'vermelho', motivo: 'número-chave além da tolerância' },
          { painel: 8, cor: 'verde', motivo: 'número-chave dentro da meta' },
          { painel: 9, cor: 'cinza', motivo: 'sem meta cadastrada' },
        ],
      }),
    );
    expect(texto).toContain('- Ordem que vai estourar a data (3)');
    expect(texto).toContain('- mais 2');
    expect(texto).toContain('- painel 7: vermelho (número-chave além da tolerância)');
    expect(texto).toContain('- painel 9: cinza (sem meta cadastrada)');
    expect(texto).toContain('- as outras 1 áreas estão verdes');
    expect(texto).not.toContain('painel 8');
  });
});

describe('edge resumo-diario', () => {
  const deps = {
    chave: 'chave-ficticia',
    urlDoRest: 'https://banco.invalid/rest/v1',
    chaveDeServico: 'servico-ficticio',
    buscar: (async () => new Response(JSON.stringify(dados()), { status: 200 })) as unknown as typeof fetch,
  };
  const pedido = (chave: string | null) =>
    new Request('https://edge.invalid/resumo-diario', { method: 'POST', headers: chave ? { authorization: `Bearer ${chave}` } : {} });

  it('com a chave devolve o texto do dia; sem ela, 401', async () => {
    const resposta = await resumoDiario(pedido('chave-ficticia'), deps);
    expect(resposta.status).toBe(200);
    expect(((await resposta.json()) as { texto: string }).texto).toContain('Promo 360 · resumo de 05/01/2027');
    expect((await resumoDiario(pedido(null), deps)).status).toBe(401);
    expect((await resumoDiario(pedido('outra'), deps)).status).toBe(401);
  });
});
