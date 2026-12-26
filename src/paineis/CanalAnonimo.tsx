// O canal de aviso anônimo nos painéis Pessoas, Sentinela e Visão (etapa 214). Só contagem e desfecho; não há botão
// de abrir um aviso, e o número não ganha cor de semáforo: zero aviso não quer dizer que está tudo bem.
import { PAINEIS_DO_CANAL, useCanalAnonimo, type AvisoDoCanal, type lerCanalAnonimo } from '../dados/useCanalAnonimo'
import { CabecalhoDeBloco } from '../design/CabecalhoDeBloco'
import { EstadoVazio } from '../design/EstadoVazio'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { CANAL_SEM_DADO, DESFECHOS, mesPorExtenso, NOTA_DO_CANAL, TITULO_DO_CANAL } from './textos'

export function CanalAnonimo({ painel, ativo, ler }: { painel: number; ativo: boolean; ler?: typeof lerCanalAnonimo }) {
  const { situacao, dados, recarregar } = useCanalAnonimo(painel, ativo, ler)
  // Fora dos três painéis, ou banco que ainda não tem o canal: a seção não existe.
  if (!ativo || !PAINEIS_DO_CANAL.includes(painel) || (dados === null && situacao !== 'erro' && situacao !== 'sem_permissao')) return null
  if (situacao === 'sem_permissao') return null
  const porMes = new Map<string, AvisoDoCanal[]>()
  for (const aviso of dados ?? []) porMes.set(aviso.mes, [...(porMes.get(aviso.mes) ?? []), aviso])
  const id = `canal-${painel}`
  return (
    <Superficie como="section" aria-labelledby={id} data-canal-anonimo className="flex flex-col gap-4">
      <CabecalhoDeBloco id={id} icone="cadeado" titulo={TITULO_DO_CANAL} nota={NOTA_DO_CANAL} />
      {dados === null ? (
        <EstadoVazio tipo="erro" tamanho="cartao" acao={{ aoAcionar: recarregar }} />
      ) : porMes.size === 0 ? (
        <EstadoVazio tipo="aguardando-implantacao" tamanho="cartao" detalhe={CANAL_SEM_DADO} />
      ) : (
        <>
          <ul className="divide-y divide-borda border-y border-borda">
            {[...porMes.entries()].map(([mes, avisos]) => {
              const total = avisos.reduce((soma, a) => soma + a.quantidade, 0)
              return (
                <li key={mes} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2 text-corpo">
                  <span className="font-medium">{mesPorExtenso(mes)}</span>
                  <span className="text-suave">
                    {avisos.filter((a) => a.quantidade > 0).map((a) => `${a.quantidade} ${DESFECHOS[a.desfecho] ?? a.desfecho}`).join(' · ')}
                  </span>
                  <span className="numero font-semibold">{total}</span>
                </li>
              )
            })}
          </ul>
          <SeloOrigem fonte="Departamento Pessoal" atualizadoEm={(dados ?? []).reduce((m, a) => (a.geradoEm > m ? a.geradoEm : m), '')} />
        </>
      )}
    </Superficie>
  )
}
