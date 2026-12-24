// Só explica o que será configurado aqui. Nenhum campo: sem tabela no banco, formulário fingiria gravar.

const AJUSTES = [
  'Período padrão ao abrir o painel (valor inicial: este mês, contra o mês anterior e a meta).',
  'Metas e OKRs do trimestre. As metas comerciais continuam vindo do Champions.',
  'Limites de cada alerta (valores iniciais: entrega em risco a 2 dias do prazo; conta vencida há mais de 7 dias; cliente sem resposta há mais de 15 minutos; sistema fora do ar há mais de 5 minutos).',
  'Tolerâncias de atraso e de ausência.',
  'Quem recebe cada aviso e por qual canal.',
  'Usuários e permissões: o que cada pessoa vê. O usuário nasce no Departamento Pessoal; aqui o dono só libera os painéis.',
  'Dono de cada posto e quais trilhas valem para cada função.',
]

const TEMPO_FORA = [
  'Qual sinal conta como "em posto": computador, ordem em andamento, coletor ou câmera do setor.',
  'Tolerância de saída curta e pausas previstas.',
  'Zonas de trabalho válidas para a função.',
  'A partir de quanto tempo vira alerta e quem vê.',
  'Exceção por pessoa.',
]

function Lista({ itens }: { itens: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-suave">
      {itens.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function Administracao() {
  return (
    <article className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-cabecalho font-semibold tracking-tight">Administração</h1>
        <p className="text-sm text-suave">
          Área só do dono e do desenvolvedor. Ainda não há nada para ajustar: as configurações abaixo passam a
          existir quando a estrutura do banco for criada. Toda alteração ficará registrada (quem, quando e o
          valor anterior).
        </p>
      </header>
      <section className="cartao flex flex-col gap-3 p-5">
        <h2 className="text-base font-semibold">O que será ajustado aqui</h2>
        <Lista itens={AJUSTES} />
      </section>
      <section className="cartao flex flex-col gap-3 p-5">
        <h2 className="text-base font-semibold">Tempo fora por cargo e por setor</h2>
        <p className="text-sm text-suave">Cada cargo e cada setor terá a sua regra:</p>
        <Lista itens={TEMPO_FORA} />
        <p className="text-sm text-suave">
          O detalhe "onde esteve" por pessoa nasce desligado em todos os cargos e só é ligado depois do parecer
          do advogado (proposta ainda a confirmar pelo dono).
        </p>
      </section>
    </article>
  )
}
