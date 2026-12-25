// Os períodos em que uma meta pode ser escrita: do atual em diante. Período encerrado não muda (o banco recusa).
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

export function periodosDeMeta(hoje: Date = new Date()): { id: string; rotulo: string }[] {
  const [ano = 0, mes = 1] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' })
    .format(hoje)
    .split('-')
    .map(Number)
  const trimestres = [0, 1, 2, 3].map((i) => {
    const n = Math.floor((mes - 1) / 3) + i
    return { id: `${ano + Math.floor(n / 4)}-T${(n % 4) + 1}`, rotulo: `${(n % 4) + 1}º trimestre de ${ano + Math.floor(n / 4)}` }
  })
  const meses = [0, 1, 2, 3].map((i) => {
    const n = mes - 1 + i
    const a = ano + Math.floor(n / 12)
    return { id: `${a}-${String((n % 12) + 1).padStart(2, '0')}`, rotulo: `${MESES[n % 12]} de ${a}` }
  })
  return [...trimestres, ...meses, { id: String(ano), rotulo: `ano de ${ano}` }, { id: String(ano + 1), rotulo: `ano de ${ano + 1}` }]
}
