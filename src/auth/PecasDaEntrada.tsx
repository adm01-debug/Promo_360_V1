import type { ReactNode } from 'react'

export function Aviso({ tom = 'erro', children }: { tom?: 'erro' | 'neutro'; children: ReactNode }) {
  const cor = tom === 'erro' ? 'bg-erro-fundo text-erro-texto' : 'bg-cinza-fundo text-cinza-texto'
  return (
    <p role={tom === 'erro' ? 'alert' : 'status'} className={`rounded-controle px-3 py-2 text-corpo ${cor}`}>
      {children}
    </p>
  )
}

export function CampoDeCodigo({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-corpo font-medium">
      Código de 6 dígitos do aplicativo autenticador
      <input
        className="campo tracking-codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        autoFocus
        value={valor}
        onChange={(e) => aoMudar(e.target.value.replace(/\D/g, ''))}
      />
    </label>
  )
}
