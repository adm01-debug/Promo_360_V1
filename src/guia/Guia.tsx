// Guia de uso para o dono (etapa 249). Os selos e estados são os componentes de verdade: o guia não
// envelhece quando o desenho muda, e nenhum número aparece como se fosse da empresa.
import type { ReactNode } from 'react'
import { EstadoVazio } from '../design/EstadoVazio'
import { Pilula } from '../design/Pilula'
import { Semaforo } from '../design/Semaforo'
import { SeloOrigem } from '../design/SeloOrigem'
import { Superficie } from '../design/Superficie'
import { DESATUALIZADO, SUA_META, TEXTO_DO_SELO, TIPOS_DE_VAZIO, TITULO_DA_ATENCAO, type SeloDePrevisao, type TipoDeVazio } from '../design/textosDeEstado'
import type { CorDoSemaforo } from '../design/estado'
import { useTituloDaPagina } from '../useTituloDaPagina'

const CORES: Record<CorDoSemaforo, string> = {
  verde: 'Está dentro do combinado.',
  amarelo: 'Saiu do combinado, mas ainda dá para corrigir. Se ficar assim por mais de 5 dias úteis, vira crítico sozinho.',
  vermelho: 'Passou do limite. Olhe hoje.',
  cinza: 'Não há número para julgar. Cinza nunca quer dizer que está tudo bem.',
}

const ESTADOS: Record<TipoDeVazio, string> = {
  'sem-dado': 'O sistema está ligado, mas não mandou nada para este período ou filtro. Não é zero.',
  'aguardando-implantacao': 'O sistema que tem esse número ainda não foi ligado ao painel.',
  'historico-em-formacao': 'Já há número, mas ainda poucos dias para comparar.',
  'sem-permissao': 'O conteúdo existe para outra pessoa, ou ainda não foi liberado. O dono libera em Administração, Usuários.',
  erro: 'A leitura falhou. Se já havia um número, ele continua na tela com a hora da última leitura boa.',
}

const SELOS: Record<SeloDePrevisao, string> = {
  'baseada-em-fatos': 'Soma do que já está contratado ou agendado.',
  'estimativa-simples': 'Projeção pela média do que já aconteceu.',
  'modelo-testado': 'Conta que já foi comparada com o que aconteceu de verdade.',
}

function Parte({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Superficie como="section" aria-label={titulo} className="flex flex-col gap-3">
      <h2 className="text-subtitulo font-semibold">{titulo}</h2>
      <div className="flex max-w-3xl flex-col gap-3 text-corpo">{children}</div>
    </Superficie>
  )
}

function Lista({ itens }: { itens: readonly { chave: string; marca: ReactNode; texto: string }[] }) {
  return (
    <dl className="flex flex-col divide-y divide-borda">
      {itens.map((item) => (
        <div key={item.chave} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[16rem_1fr]">
          <dt>{item.marca}</dt>
          <dd className="text-suave">{item.texto}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Guia() {
  useTituloDaPagina('Guia de uso')
  return (
    <article className="mx-auto flex w-full max-w-conteudo flex-col gap-6">
      <header>
        <h1 className="text-cabecalho font-semibold tracking-tight">Guia de uso</h1>
        <p className="pt-1 text-corpo text-suave">O que cada cor, selo e aviso do painel quer dizer.</p>
      </header>

      <Parte titulo="Por onde começar">
        <p>Abra a Visão geral e leia de cima para baixo: primeiro o que pede decisão, depois se o mês vai fechar, depois como está cada área.</p>
        <p>{`"${TITULO_DA_ATENCAO}" mostra no máximo 7 itens, um por causa. Clicar abre o item no sistema onde ele se resolve.`}</p>
      </Parte>

      <Parte titulo="As cores">
        <Lista itens={(Object.keys(CORES) as CorDoSemaforo[]).map((cor) => ({ chave: cor, marca: <Semaforo cor={cor} />, texto: CORES[cor] }))} />
      </Parte>

      <Parte titulo="Quando não aparece número">
        <Lista itens={TIPOS_DE_VAZIO.map((tipo) => ({ chave: tipo, marca: <EstadoVazio tipo={tipo} tamanho="marca" />, texto: ESTADOS[tipo] }))} />
      </Parte>

      <Parte titulo="De onde vem cada número">
        <Lista
          itens={[
            { chave: 'fonte', marca: <SeloOrigem />, texto: 'Todo número traz o sistema de onde veio e a hora. Enquanto o sistema não é ligado, aparece este aviso.' },
            { chave: 'velho', marca: <Pilula tom="ambar">{DESATUALIZADO}</Pilula>, texto: 'O número é mais velho do que deveria, ou o sistema de origem parou de responder. Confira antes de decidir.' },
            { chave: 'meta', marca: <Pilula tom="cinza">{SUA_META}</Pilula>, texto: 'Falta você dizer a meta, em Administração, Metas. Sem meta, o painel não pinta o número de verde nem de vermelho.' },
          ]}
        />
      </Parte>

      <Parte titulo="Escolher empresa, período e detalhe">
        <p>Empresa e período ficam no topo e valem para todos os painéis. O botão Filtros mostra os que existem naquele painel, como cliente, fornecedor ou pedido.</p>
        <p>Com uma pessoa escolhida no filtro, aparece o botão para abrir a ficha dela. Com um pedido escolhido, o botão para ver onde ele esperou.</p>
        <p>Filtro sem nenhum número mostra isso por escrito: o painel nunca mostra o total no lugar do filtrado.</p>
      </Parte>

      <Parte titulo="Previsões">
        <Lista
          itens={(Object.keys(SELOS) as SeloDePrevisao[]).map((selo) => ({ chave: selo, marca: <Pilula tom="neutro">{TEXTO_DO_SELO[selo]}</Pilula>, texto: SELOS[selo] }))}
        />
        <p>Previsão aparece sempre com uma faixa, do pior ao melhor caso, e com o quanto ela acertou antes.</p>
      </Parte>

      <Parte titulo="Alertas e avisos">
        <p>Todo alerta nasce em silêncio: aparece no painel, mas não manda mensagem. Quando ele estiver acertando, você o promove em Administração, Alertas. Os de segurança física avisam desde o primeiro dia.</p>
        <p>Quem recebe cada aviso é escolhido em Administração, Quem recebe.</p>
      </Parte>

      <Parte titulo="Blocos desligados">
        <p>Comparação entre pessoas, linha do dia e outros blocos sobre pessoas nascem desligados. Cada um só liga em Administração, Chaves jurídicas, com o parecer do advogado e o termo de ciência registrados. Desligar é imediato.</p>
        <p>Cada abertura de ficha de colaborador fica registrada no Histórico.</p>
      </Parte>

      <Parte titulo="O que o painel não faz">
        <p>Ele não aprova, não altera e não exporta nada dos outros sistemas. Para agir, clique no item e resolva no sistema dele.</p>
        <p>A chave "dados de exemplo" mostra o painel cheio com números inventados, sempre com a faixa de aviso. Eles nunca se misturam com os seus.</p>
      </Parte>
    </article>
  )
}
