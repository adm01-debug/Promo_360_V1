// @vitest-environment node
/**
 * Contrato do versionamento v1/v2 e da janela de descontinuação.
 *
 * A regra que mais importa: versão DEPRECIADA continua respondendo igual. Quem
 * descontinua avisa; não derruba.
 */
import { describe, expect, it } from 'vitest';
import {
  CABECALHO_VERSAO,
  DESCONTINUADAS,
  VERSAO_PADRAO,
  VERSOES,
  cabecalhosDaVersao,
  estadoDaVersao,
  normalizarVersao,
  versaoPedida,
  type Descontinuacao,
  type VersaoDeContrato,
} from './versao.ts';

const DIA = 24 * 60 * 60 * 1000;
const DESDE = Date.parse('2027-03-01T00:00:00Z');
const SAI_EM = Date.parse('2027-06-01T00:00:00Z');
const JANELA: Readonly<Partial<Record<VersaoDeContrato, Descontinuacao>>> = {
  v1: { desde: '2027-03-01', sai_em: '2027-06-01' },
};

describe('catálogo de versões', () => {
  it('as versões são v1 e v2, e o padrão é o dialeto que as fontes falam hoje', () => {
    expect([...VERSOES]).toEqual(['v1', 'v2']);
    expect(VERSAO_PADRAO).toBe('v1');
  });

  it('nenhuma versão está descontinuada hoje — quando uma estiver, é só acrescentar a linha', () => {
    expect(DESCONTINUADAS).toEqual({});
  });
});

describe('como a fonte escolhe a versão', () => {
  const agoraMs = DESDE - 30 * DIA;

  it('sem dizer nada, vale o padrão', () => {
    expect(versaoPedida({ agoraMs })).toEqual({ ok: true, versao: 'v1', estado: 'vigente' });
    expect(versaoPedida({ cabecalho: null, corpo: {}, agoraMs })).toMatchObject({ ok: true, versao: 'v1' });
    expect(versaoPedida({ cabecalho: '', corpo: null, agoraMs })).toMatchObject({ ok: true, versao: 'v1' });
  });

  it('o cabeçalho manda', () => {
    expect(versaoPedida({ cabecalho: 'v2', agoraMs })).toMatchObject({ ok: true, versao: 'v2' });
  });

  it('sem cabeçalho, vale `contrato_versao` do corpo', () => {
    expect(versaoPedida({ corpo: { contrato_versao: 2 }, agoraMs })).toMatchObject({ ok: true, versao: 'v2' });
    expect(versaoPedida({ corpo: { contrato_versao: '2' }, agoraMs })).toMatchObject({ ok: true, versao: 'v2' });
    expect(versaoPedida({ corpo: { contrato_versao: 'v2' }, agoraMs })).toMatchObject({ ok: true, versao: 'v2' });
  });

  it('cabeçalho ganha do corpo quando os dois vêm', () => {
    expect(versaoPedida({ cabecalho: 'v1', corpo: { contrato_versao: 2 }, agoraMs })).toMatchObject({
      ok: true,
      versao: 'v1',
    });
  });

  it('`2`, `v2` e `V2` chegam na mesma versão', () => {
    expect(normalizarVersao('v2')).toBe('v2');
    expect(normalizarVersao('V2')).toBe('v2');
    expect(normalizarVersao(2)).toBe('v2');
    expect(normalizarVersao(' 2 ')).toBe('v2');
  });

  it('versão que não existe é recusa, e diz em qual campo ela veio', () => {
    expect(normalizarVersao('v9')).toBeNull();
    expect(normalizarVersao('abacaxi')).toBeNull();
    expect(normalizarVersao({})).toBeNull();
    expect(versaoPedida({ cabecalho: 'v9', agoraMs })).toEqual({
      ok: false,
      codigo: 'contrato_versao_invalida',
      campo: CABECALHO_VERSAO,
      versao: 'v9',
    });
    expect(versaoPedida({ corpo: { contrato_versao: 7 }, agoraMs })).toMatchObject({
      ok: false,
      codigo: 'contrato_versao_invalida',
      campo: 'contrato_versao',
    });
  });

  it('versão absurda não vira texto gigante na resposta', () => {
    const r = versaoPedida({ cabecalho: 'v'.repeat(5000), agoraMs });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.versao.length).toBeLessThanOrEqual(12);
  });
});

describe('janela de descontinuação', () => {
  it('antes de a janela abrir, a versão é simplesmente vigente', () => {
    expect(estadoDaVersao('v1', DESDE - DIA, JANELA)).toBe('depreciada');
    expect(estadoDaVersao('v2', DESDE - DIA, JANELA)).toBe('vigente');
  });

  it('DENTRO da janela a versão continua valendo: nada de recusa', () => {
    for (const quando of [DESDE, DESDE + DIA, SAI_EM - 1]) {
      const r = versaoPedida({ cabecalho: 'v1', agoraMs: quando, catalogo: JANELA });
      expect(r).toEqual({ ok: true, versao: 'v1', estado: 'depreciada' });
    }
  });

  it('dentro da janela a resposta avisa que a versão vai sair, e quando', () => {
    const cabecalhos = cabecalhosDaVersao('v1', 'depreciada', JANELA);
    expect(cabecalhos[CABECALHO_VERSAO]).toBe('v1');
    expect(cabecalhos.deprecation).toBe('true');
    expect(cabecalhos.sunset).toBe(new Date(SAI_EM).toUTCString());
  });

  it('a versão que não está saindo não ganha aviso nenhum', () => {
    expect(cabecalhosDaVersao('v2', 'vigente', JANELA)).toEqual({ [CABECALHO_VERSAO]: 'v2' });
  });

  it('no dia de sair, e depois dele, a versão responde recusa', () => {
    for (const quando of [SAI_EM, SAI_EM + DIA]) {
      expect(estadoDaVersao('v1', quando, JANELA)).toBe('encerrada');
      expect(versaoPedida({ cabecalho: 'v1', agoraMs: quando, catalogo: JANELA })).toEqual({
        ok: false,
        codigo: 'contrato_versao_encerrada',
        campo: CABECALHO_VERSAO,
        versao: 'v1',
      });
    }
  });

  it('versão encerrada pedida sem dizer nada (padrão) também é recusa, não um 200 calado', () => {
    // Caso de virada: o padrão é o v1. Se o v1 sair sem VERSAO_PADRAO mudar junto,
    // quem não manda cabeçalho tem de tomar a recusa, e não entrar por engano.
    expect(versaoPedida({ agoraMs: SAI_EM, catalogo: JANELA })).toEqual({
      ok: false,
      codigo: 'contrato_versao_encerrada',
      campo: CABECALHO_VERSAO,
      versao: 'v1',
    });
  });

  it('invariante: a versão padrão nunca pode estar encerrada no catálogo que vai para produção', () => {
    // É esta linha que impede o deploy de tirar o v1 do ar sem mover VERSAO_PADRAO.
    const agora = Date.now();
    expect(estadoDaVersao(VERSAO_PADRAO, agora)).not.toBe('encerrada');
    expect(estadoDaVersao(VERSAO_PADRAO, agora + 365 * DIA)).not.toBe('encerrada');
  });
});
