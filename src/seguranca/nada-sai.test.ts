// Regra do dono: nenhuma informação sai do sistema (etapa 240). A tela não exporta, não baixa, não copia tudo e não imprime.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'

const CODIGO = /\bdownload(?=[\s=>])|createObjectURL|\.print\(|text\/csv|navigator\.clipboard|execCommand|navigator\.share|showSaveFilePicker/
const BOTAO = />\s*(Exportar|Baixar|Imprimir|Copiar tudo|Compartilhar)\b/
const PACOTES = /xlsx|exceljs|papaparse|jspdf|pdfmake|html2canvas|file-saver|react-to-print|dom-to-image/

function arquivos(pasta: string): string[] {
  return readdirSync(pasta, { withFileTypes: true }).flatMap((item) => {
    const caminho = join(pasta, item.name)
    return item.isDirectory() ? arquivos(caminho) : [caminho]
  })
}

const caminhosDeSaida = (texto: string) => CODIGO.test(texto) || BOTAO.test(texto)

it('reconhece os caminhos de saída', () => {
  for (const ruim of ['<a download="x">', '<a download>', 'window.print()', 'URL.createObjectURL(b)', 'navigator.clipboard.writeText(t)', '<button>Exportar</button>']) {
    expect(caminhosDeSaida(ruim), ruim).toBe(true)
  }
  expect(caminhosDeSaida('Ele não aprova, não altera e não exporta nada')).toBe(false)
})

it('a tela não tem nenhum', () => {
  const ruins = arquivos('src').filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.') && caminhosDeSaida(readFileSync(f, 'utf8')))
  expect(ruins).toEqual([])
})

it('não há biblioteca de planilha, PDF ou captura de tela', () => {
  const { dependencies } = JSON.parse(readFileSync('package.json', 'utf8')) as { dependencies: Record<string, string> }
  expect(Object.keys(dependencies).filter((nome) => PACOTES.test(nome))).toEqual([])
})

it('a impressão do navegador sai em branco', () => {
  expect(readFileSync('src/index.css', 'utf8')).toMatch(/@media print \{\s*body \{\s*display: none/)
})
