// A régua do sistema de design, lida dos próprios nomes que as telas usam.
import { Superficie } from '../Superficie'

const TEXTOS = [
  ['vitrine', 'text-vitrine font-semibold', '36 px'],
  ['cabecalho', 'text-cabecalho font-semibold', '24 px'],
  ['numero-grande', 'text-numero-grande font-semibold', '28 px'],
  ['numero', 'text-numero font-semibold', '20 px'],
  ['titulo', 'text-titulo font-semibold', '18 px'],
  ['subtitulo', 'text-subtitulo', '16 px'],
  ['corpo', 'text-corpo', '14 px'],
  ['legenda', 'text-legenda', '12 px'],
] as const
const ESPACOS = [
  ['1', 'w-1', '4 px'],
  ['2', 'w-2', '8 px'],
  ['3', 'w-3', '12 px'],
  ['4', 'w-4', '16 px'],
  ['5', 'w-5', '20 px'],
  ['6', 'w-6', '24 px'],
  ['8', 'w-8', '32 px'],
  ['12', 'w-12', '48 px'],
] as const
const RAIOS = [
  ['cartao', 'rounded-cartao'],
  ['controle', 'rounded-controle'],
  ['bolha', 'rounded-bolha'],
  ['pilula', 'rounded-pilula'],
] as const
const SOMBRAS = [
  ['sombra-1', 'shadow-sombra-1'],
  ['sombra-2', 'shadow-sombra-2'],
  ['sombra-3', 'shadow-sombra-3'],
] as const
const ALTURAS = [
  ['controle-p', 'h-controle-p', '32 px, dentro de linha'],
  ['controle-m', 'h-controle-m', '40 px, padrão'],
  ['controle-g', 'h-controle-g', '44 px, formulário'],
] as const
const CAMADAS = ['base', 'fixo', 'lateral', 'topo', 'popover', 'gaveta', 'aviso'] as const

const Titulo = ({ children }: { children: string }) => <h3 className="text-legenda font-medium uppercase tracking-rotulo text-suave">{children}</h3>

export function Escala() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Superficie className="flex flex-col gap-4 lg:col-span-2">
        <Titulo>Texto</Titulo>
        <ul className="flex flex-col gap-3">
          {TEXTOS.map(([nome, classe, medida]) => (
            <li key={nome} className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
              <span className="w-44 text-legenda text-suave">
                {nome} · {medida}
              </span>
              <span data-papel={nome} className={classe}>
                A empresa inteira em uma tela
              </span>
            </li>
          ))}
        </ul>
      </Superficie>
      <Superficie className="flex flex-col gap-4">
        <Titulo>Espaço</Titulo>
        <ul className="flex flex-col gap-2 text-legenda text-suave">
          {ESPACOS.map(([nome, classe, medida]) => (
            <li key={nome} className="flex items-center gap-3">
              <span className="w-20">
                {nome} · {medida}
              </span>
              <span aria-hidden="true" className={`h-3 rounded-pilula bg-barra ${classe}`} />
            </li>
          ))}
        </ul>
      </Superficie>
      <Superficie className="flex flex-col gap-4">
        <Titulo>Raio e sombra</Titulo>
        <ul className="flex flex-wrap gap-4 text-legenda text-suave">
          {RAIOS.map(([nome, classe]) => (
            <li key={nome} className="flex flex-col items-center gap-2">
              <span aria-hidden="true" className={`h-16 w-16 border border-borda-controle bg-relevo ${classe}`} />
              {nome}
            </li>
          ))}
          {SOMBRAS.map(([nome, classe]) => (
            <li key={nome} className="flex flex-col items-center gap-2">
              <span aria-hidden="true" className={`h-16 w-16 rounded-controle bg-superficie ${classe}`} />
              {nome}
            </li>
          ))}
        </ul>
        <Titulo>Altura de controle</Titulo>
        <ul className="flex flex-col gap-2 text-legenda text-suave">
          {ALTURAS.map(([nome, classe, medida]) => (
            <li key={nome} className={`flex items-center rounded-controle border border-borda-controle px-3 ${classe}`}>
              {nome} · {medida}
            </li>
          ))}
        </ul>
        <Titulo>Camadas, de baixo para cima</Titulo>
        <ol className="flex flex-wrap gap-2 text-legenda text-suave">
          {CAMADAS.map((nome) => (
            <li key={nome} className="rounded-pilula bg-relevo px-3 py-1">
              {nome}
            </li>
          ))}
        </ol>
      </Superficie>
    </div>
  )
}
