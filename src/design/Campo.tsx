import { useId, type InputHTMLAttributes } from 'react'

interface Propriedades extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'id'> {
  rotulo: string
  valor: string
  aoMudar: (valor: string) => void
  /** Mensagem do próprio campo, logo abaixo da entrada e lida junto com ela. */
  erro?: string | null
}

/** Campo de texto com rótulo, entrada e erro ligados entre si. */
export function Campo({ rotulo, valor, aoMudar, erro, className = '', 'aria-describedby': descrito, ...entrada }: Propriedades) {
  const id = useId()
  const idDoErro = `${id}-erro`
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-corpo font-medium">
        {rotulo}
      </label>
      <input
        {...entrada}
        id={id}
        className={`campo ${erro ? 'border-erro-texto' : ''} ${className}`.trim()}
        value={valor}
        aria-invalid={erro ? true : undefined}
        aria-describedby={[descrito, erro ? idDoErro : null].filter(Boolean).join(' ') || undefined}
        onChange={(evento) => aoMudar(evento.target.value)}
      />
      {erro && (
        <p id={idDoErro} className="text-legenda text-erro-texto">
          {erro}
        </p>
      )}
    </div>
  )
}
