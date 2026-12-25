import { Campo } from '../design/Campo'

export function CampoDeCodigo({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  return (
    <Campo
      rotulo="Código de 6 dígitos do aplicativo autenticador"
      className="tracking-codigo"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern="[0-9]{6}"
      maxLength={6}
      required
      autoFocus
      valor={valor}
      aoMudar={(v) => aoMudar(v.replace(/\D/g, ''))}
    />
  )
}
