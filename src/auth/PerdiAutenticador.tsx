import { useState } from 'react'
import { Link } from 'react-router-dom'
import { pedirTrocaDoAutenticador } from '../dados/trocaDeAutenticador'
import { useAcesso } from './contexto'

type Situacao = 'parado' | 'enviando' | 'registrado' | 'erro'

/**
 * Quem entrou com a senha e perdeu o autenticador registra aqui o pedido de troca. A troca em si é
 * feita pelo dono ou pelo desenvolvedor, depois de confirmar a identidade fora do sistema
 * (docs/plano/TROCA-DE-AUTENTICADOR.md). O painel não cria nem recria usuário (Q52).
 */
export function PerdiAutenticador() {
  const { etapa } = useAcesso()
  const [situacao, setSituacao] = useState<Situacao>('parado')

  async function pedir() {
    setSituacao('enviando')
    try {
      await pedirTrocaDoAutenticador()
      setSituacao('registrado')
    } catch {
      setSituacao('erro')
    }
  }

  const entrouComASenha = etapa === 'confirmar_fator' || etapa === 'cadastrar_fator'

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="cartao flex w-full max-w-sm flex-col gap-4 p-7 text-corpo">
        <h1 className="text-subtitulo font-semibold">Perdi o autenticador</h1>
        {etapa === 'carregando' ? (
          <p role="status" className="text-suave">
            Conferindo o acesso…
          </p>
        ) : !entrouComASenha ? (
          <p className="text-suave">
            Para pedir a troca, entre primeiro com o seu e-mail e a sua senha. O pedido aparece na etapa do código.
          </p>
        ) : situacao === 'registrado' ? (
          <p role="status">Pedido registrado. Procure o dono ou o desenvolvedor para confirmar que é você.</p>
        ) : (
          <>
            <p className="text-suave">
              O autenticador só pode ser trocado pelo dono ou pelo desenvolvedor, depois de confirmarem que é você, fora do
              sistema. Registre o pedido aqui e procure um deles. Depois da troca, você entra com a senha e cadastra o
              autenticador novo.
            </p>
            {situacao === 'erro' && (
              <p role="alert">Não foi possível registrar o pedido. Confira a internet e tente de novo.</p>
            )}
            <button className="botao" type="button" onClick={() => void pedir()} disabled={situacao === 'enviando'}>
              {situacao === 'enviando' ? 'Registrando…' : situacao === 'erro' ? 'Tentar de novo' : 'Registrar o pedido de troca'}
            </button>
          </>
        )}
        <Link to="/entrar" className="text-legenda font-semibold text-texto underline">
          Voltar para a entrada
        </Link>
      </section>
    </main>
  )
}
