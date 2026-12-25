// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { conferirTexto } from './conferir-design'

const regras = (classes: string) => conferirTexto('src/x.tsx', `<p className="${classes}">`).map((a) => a.regra)

describe('conferidor de design', () => {
  it.each([
    ['text-sm', 'texto'],
    ['text-[0.9rem]', 'texto'],
    ['leading-[1.7]', 'entrelinha'],
    ['gap-2.5', 'espaço'],
    ['px-[22px]', 'espaço'],
    ['-mt-0.5', 'espaço'],
    ['rounded-md', 'raio'],
    ['rounded-t-md', 'raio'],
    ['z-50', 'camada'],
    ['hover:z-[3]', 'camada'],
    ['tracking-[0.1em]', 'entreletras'],
    ['bg-texto/[0.06]', 'opacidade'],
    ['duration-300', 'duração'],
    ['min-[1500px]:flex', 'largura de quebra'],
    ['text-gray-500', 'cor'],
    ['bg-white', 'cor'],
    ['bg-[#ff0000]', 'cor'],
  ])('recusa %s', (classes, regra) => {
    expect(regras(classes)).toEqual([regra])
  })

  it('aceita a escala do sistema, cor por token e âncora de endereço', () => {
    expect(regras('text-corpo gap-3 p-6 rounded-t-bolha z-topo bg-texto/15 duration-padrao largo:flex h-0.5 text-suave accent-[rgb(var(--destaque))]')).toEqual([])
    expect(conferirTexto('src/x.tsx', '<a href="#conteudo">')).toEqual([])
  })

  it('diz o arquivo e a linha, e não olha comentário', () => {
    expect(conferirTexto('src/x.tsx', '// text-sm\n/* z-50 */\n"text-sm"')).toMatchObject([{ arquivo: 'src/x.tsx', linha: 3, trecho: 'text-sm' }])
  })

  it('a exceção vale só para o código do autenticador', () => {
    expect(conferirTexto('src/auth/Entrar.tsx', '"bg-white"')).toEqual([])
  })
})
