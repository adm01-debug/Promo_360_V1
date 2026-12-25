import { useState, type FormEvent } from 'react'
import { supabase } from '../dados/cliente'
import { Aviso } from '../design/Aviso'
import { Campo } from '../design/Campo'
import { LinkDeTexto } from '../design/LinkDeTexto'
import { ROTA_DE_DEFINIR_SENHA } from './chegadaPorLink'

type Situacao = 'parado' | 'enviando' | 'enviado'

interface ErroDeEnvio {
  name?: string
  status?: number
}

/** O pedido nem chegou ao servidor: dizer isso não revela nada sobre a conta. */
const semConexao = (erro: ErroDeEnvio) => erro.name === 'AuthRetryableFetchError' || erro.status === 0

/**
 * Pede por e-mail o link de definir a senha (primeiro acesso ou senha esquecida). A resposta na
 * tela é a mesma exista ou não a conta, e também quando o servidor recusa o envio (limite de
 * envios, por exemplo, só acontece com conta que existe): a tela não revela quem tem conta.
 */
export function PedidoDeLink({ aoVoltar }: { aoVoltar?: () => void }) {
  const [email, setEmail] = useState('')
  const [tentou, setTentou] = useState(false)
  const [situacao, setSituacao] = useState<Situacao>('parado')
  const [erro, setErro] = useState<string | null>(null)

  async function pedir(evento: FormEvent) {
    evento.preventDefault()
    if (!supabase) return
    setTentou(true)
    if (!email.trim()) return
    setSituacao('enviando')
    setErro(null)
    let chegouAoServidor = true
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}${ROTA_DE_DEFINIR_SENHA}`,
      })
      if (error && semConexao(error)) chegouAoServidor = false
    } catch {
      chegouAoServidor = false
    }
    if (chegouAoServidor) {
      setSituacao('enviado')
    } else {
      setErro('Sem conexão com o servidor de acesso. Confira a internet e tente de novo.')
      setSituacao('parado')
    }
  }

  const voltar = aoVoltar && (
    <LinkDeTexto aoClicar={aoVoltar} className="self-start">
      Voltar para a entrada
    </LinkDeTexto>
  )

  if (situacao === 'enviado') {
    return (
      <div className="flex flex-col gap-4">
        <Aviso tom="neutro">
          Se houver conta com este e-mail, enviamos um link para definir a senha. Confira a caixa de entrada e a de
          spam; o link vale por pouco tempo.
        </Aviso>
        {voltar}
      </div>
    )
  }

  return (
    <form onSubmit={pedir} noValidate className="flex flex-col gap-4">
      <p className="text-corpo text-suave">
        Primeiro acesso ou senha esquecida: informe o seu e-mail e enviamos um link para definir a senha.
      </p>
      <Campo
        rotulo="E-mail"
        type="email"
        autoComplete="username"
        required
        autoFocus
        valor={email}
        aoMudar={setEmail}
        erro={tentou && !email.trim() ? 'Informe o e-mail.' : null}
      />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={situacao === 'enviando'}>
        {situacao === 'enviando' ? 'Enviando…' : 'Enviar o link'}
      </button>
      {voltar}
    </form>
  )
}
