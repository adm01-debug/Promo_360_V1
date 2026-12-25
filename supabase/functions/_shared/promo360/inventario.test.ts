// @vitest-environment node
/**
 * Inventário das portas HTTP: nenhuma pode ficar sem validação de contrato nem sem
 * teste de contrato.
 *
 * Por que existe: a conferência de payload é fácil de esquecer em porta NOVA — e
 * esquecer não dá erro nenhum, só deixa entrar o que não deveria. Este arquivo lê a
 * pasta `supabase/functions/` e reprova a PR que acrescente uma edge function sem:
 *  - conferir o corpo que recebe contra um esquema;
 *  - responder no formato único de erro;
 *  - ter o `contrato.test.ts` dela.
 *
 * Reprova também código de erro que uma porta responde e que não tem frase própria em
 * MENSAGENS, e porta cujo teste não esteja no alcance do Vitest.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MENSAGENS } from './erro.ts';

const RAIZ = fileURLToPath(new URL('../../../..', import.meta.url));
const PASTA_DAS_FUNCOES = join(RAIZ, 'supabase/functions');

/** Uma pasta de `supabase/functions/` com `index.ts` é uma porta publicada. */
function portas(): string[] {
  return readdirSync(PASTA_DAS_FUNCOES)
    .filter((nome) => !nome.startsWith('_') && !nome.startsWith('.'))
    .filter((nome) => statSync(join(PASTA_DAS_FUNCOES, nome)).isDirectory())
    .filter((nome) => {
      try {
        return statSync(join(PASTA_DAS_FUNCOES, nome, 'index.ts')).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

const PORTAS = portas();
const handlerDe = (porta: string) => readFileSync(join(PASTA_DAS_FUNCOES, porta, 'handler.ts'), 'utf8');

describe('inventário das portas HTTP', () => {
  it('as portas publicadas são exatamente as três conhecidas (porta nova cai aqui)', () => {
    expect(PORTAS).toEqual(['enviar-aviso', 'receber-aviso', 'resumo-diario']);
  });

  it('toda porta tem handler e teste de contrato próprios', () => {
    const faltando: string[] = [];
    for (const porta of PORTAS) {
      for (const arquivo of ['handler.ts', 'index.ts', 'contrato.test.ts']) {
        try {
          statSync(join(PASTA_DAS_FUNCOES, porta, arquivo));
        } catch {
          faltando.push(`${porta}/${arquivo}`);
        }
      }
    }
    expect(faltando).toEqual([]);
  });

  it('toda porta confere o que recebe contra um esquema e responde no formato único', () => {
    const semValidacao: string[] = [];
    const semFormato: string[] = [];
    for (const porta of PORTAS) {
      const fonte = handlerDe(porta);
      if (!fonte.includes("from '../_shared/promo360/validar.ts'")) semValidacao.push(porta);
      if (!fonte.includes("from '../_shared/promo360/erro.ts'")) semFormato.push(porta);
    }
    expect(semValidacao).toEqual([]);
    expect(semFormato).toEqual([]);
  });

  it('nenhuma porta monta Response de erro na mão: todas passam por respostaDeErro', () => {
    const naMao: string[] = [];
    for (const porta of PORTAS) {
      // `new Response(` só pode aparecer em erro.ts; nas portas, não.
      if (/new Response\(/.test(handlerDe(porta))) naMao.push(porta);
    }
    expect(naMao).toEqual([]);
  });

  it('todo código de erro que as portas respondem tem frase própria', () => {
    const semFrase: string[] = [];
    for (const porta of PORTAS) {
      const fonte = handlerDe(porta);
      for (const achado of fonte.matchAll(/respostaDeErro\(\s*'([a-z0-9_]+)'/g)) {
        const codigo = achado[1] as string;
        if (MENSAGENS[codigo] === undefined) semFrase.push(`${porta}: ${codigo}`);
      }
    }
    expect(semFrase).toEqual([]);
  });

  it('nenhuma porta usa `as` para dar forma à resposta do banco (molde de tipo some na compilação)', () => {
    const comMolde: string[] = [];
    for (const porta of PORTAS) {
      const fonte = handlerDe(porta);
      // `(await resposta.json()) as X` e `lote as X[]` eram exatamente os dois furos.
      if (/\.json\(\)\s*\)?\s*as\s+[A-Z]/.test(fonte)) comMolde.push(`${porta}: json() as Tipo`);
    }
    expect(comMolde).toEqual([]);
  });

  it('o Vitest alcança os testes de contrato de todas as portas e deste módulo', () => {
    const config = readFileSync(join(RAIZ, 'vite.config.ts'), 'utf8');
    expect(config).toContain('supabase/functions/{receber-aviso,enviar-aviso,resumo-diario}/**/*.test.ts');
    expect(config).toContain('supabase/functions/_shared/promo360/**/*.test.ts');
  });

  it('as portas das edges entram no typecheck', () => {
    const tsconfig = readFileSync(join(RAIZ, 'tsconfig.functions.json'), 'utf8');
    for (const porta of PORTAS) expect(tsconfig).toContain(`supabase/functions/${porta}`);
    expect(tsconfig).toContain('supabase/functions/_shared/promo360');
    expect(readFileSync(join(RAIZ, 'package.json'), 'utf8')).toContain('tsconfig.functions.json');
  });

  it('o Deno resolve o `zod` que as portas importam', () => {
    const mapa = JSON.parse(readFileSync(join(PASTA_DAS_FUNCOES, 'deno.json'), 'utf8')) as {
      imports?: Record<string, string>;
    };
    expect(mapa.imports?.zod).toMatch(/^npm:zod@/);
    const noPackage = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    // a MESMA versão nos dois lados: o teste local e a edge não podem validar diferente
    expect(mapa.imports?.zod).toBe(`npm:zod@${noPackage.dependencies?.zod}`);
  });

  it('nenhuma porta escreve no console direto: o registrador entra por injeção', () => {
    const comConsole: string[] = [];
    for (const porta of PORTAS) {
      if (/console\.(log|error|warn|info)/.test(handlerDe(porta))) comConsole.push(porta);
    }
    expect(comConsole).toEqual([]);
  });
});
