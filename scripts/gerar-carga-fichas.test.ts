// @vitest-environment node
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { RAIZ, arquivosDaCarga, cargaVigente, lerFichasDeOrigem, verificacaoDeCargaSubstituida } from './gerar-carga-fichas'

const fichas = lerFichasDeOrigem()

describe('carga das fichas de painel', () => {
  it('lê as 13 fichas, em ordem, com o conteúdo inteiro e o md5 do arquivo', () => {
    expect(fichas.map((f) => f.painel)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
    const sete = readFileSync(join(RAIZ, 'docs/paineis/fichas/07.json'))
    expect(fichas[6]?.md5).toBe(createHash('md5').update(sete).digest('hex'))
    expect(JSON.parse(fichas[6]?.conteudo ?? '')).toEqual(JSON.parse(sete.toString('utf8')))
  })

  it('a carga que está no repositório é a que as fichas geram (migration, verificação e reversão)', () => {
    for (const [caminho, conteudo] of Object.entries(arquivosDaCarga(fichas, cargaVigente()))) {
      expect(readFileSync(join(RAIZ, caminho), 'utf8'), caminho).toBe(conteudo)
    }
  })

  it('gera cabeçalho no padrão, uma linha por ficha e a verificação com os 13 md5', () => {
    const base = '20270101000000_carga_fichas_painel'
    const arquivos = arquivosDaCarga(fichas, { base, lote: 'F6-1', etapa: '141' })
    const migration = arquivos[`supabase/migrations/${base}.sql`] ?? ''
    expect(migration.split('\n')[0]).toMatch(/^-- Etapa 141 · lote F6-1 · /)
    expect(migration.match(/\$ficha_\d{2}\$::jsonb/g)).toHaveLength(13)
    expect(migration).toContain('on conflict (painel) do update')
    const verificacao = arquivos[`supabase/migrations/${base}.verify.sql`] ?? ''
    for (const ficha of fichas) expect(verificacao).toContain(`(${ficha.painel}, '${ficha.md5}')`)
    expect(verificacao).toContain("'ok: ")
    expect(verificacao).toContain('FALHOU: ')
    expect(arquivos[`supabase/rollback/${base}.down.sql`]).toContain('delete from config.ficha_painel')
  })

  it('recusa ficha que contenha o próprio marcador de texto do SQL', () => {
    const adulterada = [{ painel: 7, conteudo: '{"n":7,"x":"$ficha_07$"}', md5: '0'.repeat(32) }]
    expect(() => arquivosDaCarga(adulterada, { base: 'x', lote: 'F2-4', etapa: '010' })).toThrow('marcador')
  })

  it('carga substituída: o irmão antigo deixa de conferir md5 e segue só lendo', () => {
    const verificacao = verificacaoDeCargaSubstituida('a', 'b', 13)
    expect(verificacao).not.toContain('md5_origem')
    expect(verificacao).toContain("'ok: 13 fichas")
    expect(verificacao).toContain('FALHOU: ')
  })
})
