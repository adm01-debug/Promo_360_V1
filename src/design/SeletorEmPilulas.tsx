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
    <div role="group" aria-label={rotulo} data-seletor-em-pilulas className="inline-flex rounded-pilula border border-borda bg-relevo p-0.5">
      {opcoes.map((opcao) => {
        const ativa = opcao.id === valor
        return (
          <button
            key={opcao.id}
            type="button"
            aria-pressed={ativa}
            onClick={() => aoMudar(opcao.id)}
            className={`min-h-8 rounded-pilula px-3 text-legenda font-semibold ${
              ativa ? 'bg-superficie text-texto shadow-sombra-1' : 'text-suave hover:text-texto'
            }`}
          >
            {opcao.rotulo}
          </button>
        )
      })}
    </div>
  )
}
