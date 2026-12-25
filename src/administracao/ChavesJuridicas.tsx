// Etapa 233: cada bloco de colaboradores só liga com o parecer do advogado e o termo de ciência registrados.
import { useState } from 'react'
import { useAcesso } from '../auth/contexto'
import { confirmarSegundaEtapa, gravarAdministracao, useAdmin, type LinhasDaAdministracao } from '../dados/useAdmin'
import { Superficie } from '../design/Superficie'
import { dataHora, dia } from '../design/formato'
import { Pilula } from '../design/Pilula'
import { Cabecalho, Conteudo, Formulario, Texto } from './comum'

type Chave = LinhasDaAdministracao['administracao_chaves']

function Ligar({ chave, aoGravado, aoFechar }: { chave: Chave; aoGravado: () => void; aoFechar: () => void }) {
  const [parecer, setParecer] = useState(chave.parecer_referencia ?? '')
  const [parecerData, setParecerData] = useState(chave.parecer_data ?? '')
  const [autor, setAutor] = useState(chave.parecer_autor ?? '')
  const [termo, setTermo] = useState(chave.termo_ciencia_referencia ?? '')
  const [termoData, setTermoData] = useState(chave.termo_ciencia_data ?? '')
  const [codigo, setCodigo] = useState('')

  async function gravar(motivo: string) {
    if (![parecer, parecerData, autor, termo, termoData].every((v) => v.trim())) throw new Error('Preencha o parecer e o termo por inteiro: sem eles a chave não liga.')
    if (!/^\d{6}$/.test(codigo.trim())) throw new Error('Digite os 6 números do autenticador.')
    await confirmarSegundaEtapa(codigo)
    await gravarAdministracao('admin_ligar_chave', {
      p_codigo: chave.codigo,
      p_parecer_referencia: parecer.trim(),
      p_parecer_data: parecerData,
      p_parecer_autor: autor.trim(),
      p_termo_ciencia_referencia: termo.trim(),
      p_termo_ciencia_data: termoData,
      p_motivo: motivo,
    })
  }

  return (
    <Formulario
      titulo="Ligar chave jurídica"
      subtitulo={chave.descricao}
      rotuloDeGravar="Ligar"
      aviso={
        // Banco ainda sem a contagem (migration por aplicar): o aviso antigo continua valendo.
        chave.pessoas === undefined
          ? 'O painel não confere quantas pessoas assinaram o termo: antes de ligar, confirme no Departamento Pessoal que todas assinaram.'
          : 'Quem não assinou esta versão do termo não aparece no bloco. A regra da casa pede que todas as pessoas assinem antes de ligar.'
      }
      aoGravar={gravar}
      aoGravado={aoGravado}
      aoFechar={aoFechar}
    >
      <Texto rotulo="Onde está o parecer" nota="Só a referência (pasta, número). O documento não é enviado para cá." valor={parecer} aoMudar={setParecer} />
      <Texto rotulo="Data do parecer" valor={parecerData} aoMudar={setParecerData} tipo="date" />
      <Texto rotulo="Quem assinou o parecer" valor={autor} aoMudar={setAutor} />
      <Texto rotulo="Versão do termo de ciência" valor={termo} aoMudar={setTermo} />
      <Texto rotulo="Data do termo" valor={termoData} aoMudar={setTermoData} tipo="date" />
      <Texto rotulo="Código do autenticador" nota="Ligar uma chave pede a segunda etapa de novo." valor={codigo} aoMudar={setCodigo} modo="numeric" />
    </Formulario>
  )
}

export function ChavesJuridicas() {
  const { permissoes } = useAcesso()
  const ehDono = permissoes?.permissoes.perfil === 'master'
  const leitura = useAdmin('administracao_chaves', {})
  const [ligar, setLigar] = useState<Chave | null>(null)
  const [desligar, setDesligar] = useState<Chave | null>(null)

  return (
    <section className="flex flex-col gap-5">
      <Cabecalho titulo="Chaves jurídicas">Todas nascem desligadas. Cada uma só liga com o parecer do advogado e o termo de ciência registrados, e só o dono liga ou desliga.</Cabecalho>
      <Conteudo leitura={leitura}>
        <ul className="flex flex-col gap-3">
          {leitura.dados.map((c) => (
            <Superficie como="li" key={c.codigo} data-chave={c.codigo} className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 max-w-leitura flex-1 basis-72 flex-col gap-1">
                <p className="text-corpo font-medium">{c.descricao}</p>
                <p className="text-legenda text-suave">
                  {c.parecer_referencia
                    ? `Parecer: ${c.parecer_referencia}, de ${c.parecer_autor ?? 'autor não registrado'}, ${dia(c.parecer_data)} · Termo: ${c.termo_ciencia_referencia ?? 'não registrado'}, ${dia(c.termo_ciencia_data)}`
                    : 'Sem parecer e sem termo registrados.'}
                  {c.assinaram != null && ` · Assinaram ${c.assinaram} de ${c.pessoas}`}
                  {c.ligada && c.ligada_em && ` · ligada em ${dataHora(c.ligada_em)}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Pilula tom={c.ligada ? 'destaque' : 'cinza'}>{c.ligada ? 'ligada' : 'desligada'}</Pilula>
                {ehDono && (
                  <button type="button" className="botao-leve" onClick={() => (c.ligada ? setDesligar(c) : setLigar(c))}>
                    {c.ligada ? 'Desligar' : 'Ligar'}
                    <span className="sr-only">: {c.descricao}</span>
                  </button>
                )}
              </div>
            </Superficie>
          ))}
        </ul>
      </Conteudo>
      {ligar && <Ligar chave={ligar} aoGravado={leitura.recarregar} aoFechar={() => setLigar(null)} />}
      {desligar && (
        <Formulario
          titulo="Desligar chave jurídica"
          subtitulo={desligar.descricao}
          rotuloDeGravar="Desligar"
          motivoOpcional
          aoGravar={(motivo) => gravarAdministracao('admin_desligar_chave', { p_codigo: desligar.codigo, p_motivo: motivo || 'desligada sem motivo informado' })}
          aoGravado={leitura.recarregar}
          aoFechar={() => setDesligar(null)}
        >
          <p className="text-corpo">O bloco some do painel na hora. O parecer e o termo continuam registrados.</p>
        </Formulario>
      )}
    </section>
  )
}
