interface Propriedades<T extends string> {
  /** Nome do grupo para leitor de tela ("Janela da tendência"). */
  rotulo: string
  opcoes: readonly { id: T; rotulo: string }[]
  valor: T
  aoMudar: (id: T) => void
}

/** Seletor em pílulas dentro do cartão (janela do gráfico). Botões nativos: Tab e Enter funcionam. */
export function SeletorEmPilulas<T extends string>({ rotulo, opcoes, valor, aoMudar }: Propriedades<T>) {
  return (
    <div role="group" aria-label={rotulo} data-seletor-em-pilulas className="pilula-seletor inline-flex max-w-full flex-wrap p-1">
      {opcoes.map((opcao) => {
        const ativa = opcao.id === valor
        return (
          <button
            key={opcao.id}
            type="button"
            aria-pressed={ativa}
            onClick={() => aoMudar(opcao.id)}
            className={`min-h-controle-p rounded-pilula px-3 text-corpo font-medium ${
              ativa ? 'bg-superficie text-texto shadow-sombra-1' : 'text-texto-secundario hover:text-texto'
            }`}
          >
            {opcao.rotulo}
          </button>
        )
      })}
    </div>
  )
}
