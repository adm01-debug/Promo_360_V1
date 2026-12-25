import { useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../dados/cliente'
import { mensagemDeErroDeAcesso } from './acesso'
import { useAcesso } from './contexto'
import { Aviso } from '../design/Aviso'
import { Campo } from '../design/Campo'
import { LinkDeTexto } from '../design/LinkDeTexto'
import { SENHA_SALVA } from './avisos'
import { CartaoDeEntrada } from './CartaoDeEntrada'
import { CampoDeCodigo } from './PecasDaEntrada'
import { PedidoDeLink } from './PedidoDeLink'

function FormularioDeLogin({
  sessaoExpirada,
  acessoEncerrado,
  aoPedirLink,
}: {
  sessaoExpirada: boolean
  acessoEncerrado: boolean
  aoPedirLink: () => void
}) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [tentou, setTentou] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!supabase) return
    setTentou(true)
    if (!email.trim() || !senha) {
      // O foco vai para o primeiro campo que falta.
      const campo = evento.currentTarget.elements.namedItem(email.trim() ? 'senha' : 'email')
      if (campo instanceof HTMLInputElement) campo.focus()
      return
    }
    setEnviando(true)
    setErro(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) setErro(mensagemDeErroDeAcesso(error))
    setEnviando(false)
  }

  return (
    <form onSubmit={entrar} noValidate className="flex flex-col gap-4">
      {acessoEncerrado && <Aviso>Seu acesso foi encerrado. Procure o Departamento Pessoal.</Aviso>}
      {sessaoExpirada && !acessoEncerrado && <Aviso tom="neutro">Sua sessão terminou. Entre de novo.</Aviso>}
      <Campo
        rotulo="E-mail"
        name="email"
        type="email"
        autoComplete="username"
        required
        autoFocus
        valor={email}
        aoMudar={setEmail}
        erro={tentou && !email.trim() ? 'Informe o e-mail.' : null}
      />
      <Campo
        rotulo="Senha"
        name="senha"
        type="password"
        autoComplete="current-password"
        required
        valor={senha}
        aoMudar={setSenha}
        erro={tentou && !senha ? 'Informe a senha.' : null}
      />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
      <LinkDeTexto aoClicar={aoPedirLink} className="self-start">
        Esqueci a senha / primeiro acesso
      </LinkDeTexto>
      <p className="text-legenda text-suave">
        O acesso é criado pelo Departamento Pessoal. Aqui não há cadastro de conta.
      </p>
    </form>
  )
}

function ConfirmacaoDoFator() {
  const [codigo, setCodigo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function confirmar(evento: FormEvent) {
    evento.preventDefault()
    if (!supabase) return
    setEnviando(true)
    setErro(null)
    const fatores = await supabase.auth.mfa.listFactors()
    const fator = fatores.data?.totp[0]
    if (fatores.error || !fator) {
      setErro('Não foi possível localizar o seu autenticador. Tente de novo ou saia e entre outra vez.')
      setEnviando(false)
      return
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: codigo })
    if (error) {
      setErro(mensagemDeErroDeAcesso(error))
      setCodigo('')
    }
    setEnviando(false)
  }

  return (
    <form onSubmit={confirmar} className="flex flex-col gap-4">
      <p className="text-corpo text-suave">Segunda etapa: confirme com o código do seu aplicativo autenticador.</p>
      <CampoDeCodigo valor={codigo} aoMudar={setCodigo} />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando || codigo.length !== 6}>
        {enviando ? 'Conferindo…' : 'Confirmar'}
      </button>
      <LinkDeTexto para="/entrar/perdi-o-autenticador" className="self-start">
        Perdi o autenticador
      </LinkDeTexto>
    </form>
  )
}

interface FatorNovo {
  id: string
  qrCode: string
  segredo: string
}

function CadastroDoFator() {
  const [fator, setFator] = useState<FatorNovo | null>(null)
  const [codigo, setCodigo] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function gerar() {
    if (!supabase) return
    setEnviando(true)
    setErro(null)
    // Cadastro começado e não concluído fica pendurado no servidor e impede um novo: limpa antes.
    const anteriores = await supabase.auth.mfa.listFactors()
    for (const antigo of anteriores.data?.all ?? []) {
      if (antigo.factor_type === 'totp' && antigo.status === 'unverified') {
        await supabase.auth.mfa.unenroll({ factorId: antigo.id })
      }
    }
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', issuer: 'Promo 360' })
    if (error || !data) {
      setErro(mensagemDeErroDeAcesso(error ?? {}))
    } else {
      setFator({ id: data.id, qrCode: data.totp.qr_code, segredo: data.totp.secret })
    }
    setEnviando(false)
  }

  async function ativar(evento: FormEvent) {
    evento.preventDefault()
    if (!supabase || !fator) return
    setEnviando(true)
    setErro(null)
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: codigo })
    if (error) {
      setErro(mensagemDeErroDeAcesso(error))
      setCodigo('')
    }
    setEnviando(false)
  }

  if (!fator) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-corpo text-suave">
          Primeiro acesso: o Promo 360 exige confirmação em duas etapas. Tenha no celular um aplicativo
          autenticador (Google Authenticator, Microsoft Authenticator ou parecido) e gere o código de cadastro.
        </p>
        {erro && <Aviso>{erro}</Aviso>}
        <button className="botao" type="button" onClick={gerar} disabled={enviando}>
          {enviando ? 'Gerando…' : 'Gerar código de cadastro'}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={ativar} className="flex flex-col gap-4">
      <p className="text-corpo text-suave">
        Leia o código abaixo com o aplicativo autenticador e digite os 6 dígitos que ele mostrar.
      </p>
      <img
        src={fator.qrCode}
        alt="Código para ler com o aplicativo autenticador"
        className="h-44 w-44 self-center rounded-controle bg-white p-2"
      />
      <p className="break-all text-legenda text-suave">
        Não consegue ler? Digite esta chave no aplicativo: <span className="font-mono text-texto">{fator.segredo}</span>
      </p>
      <CampoDeCodigo valor={codigo} aoMudar={setCodigo} />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando || codigo.length !== 6}>
        {enviando ? 'Ativando…' : 'Ativar e entrar'}
      </button>
    </form>
  )
}

export function Entrar() {
  const { etapa, usuario, sessaoExpirada, acessoEncerrado = false, erro, sair, conferirDeNovo } = useAcesso()
  const local = useLocation()
  const [pedindoLink, setPedindoLink] = useState(false)
  const senhaSalva = (local.state as { aviso?: string } | null)?.aviso === SENHA_SALVA

  if (etapa === 'autenticado') {
    const destino = (local.state as { de?: string } | null)?.de
    return <Navigate to={destino && destino !== '/entrar' ? destino : '/'} replace />
  }

  let conteudo: ReactNode
  if (!supabase) {
    conteudo = (
      <Aviso>O sistema ainda não foi configurado. Avise o desenvolvedor.</Aviso>
    )
  } else if (etapa === 'carregando') {
    conteudo = <Aviso tom="neutro">Conferindo o acesso…</Aviso>
  } else if (etapa === 'sem_sessao') {
    conteudo = pedindoLink ? (
      <PedidoDeLink aoVoltar={() => setPedindoLink(false)} />
    ) : (
      <FormularioDeLogin
        sessaoExpirada={sessaoExpirada}
        acessoEncerrado={acessoEncerrado}
        aoPedirLink={() => setPedindoLink(true)}
      />
    )
  } else if (etapa === 'confirmar_fator') {
    conteudo = <ConfirmacaoDoFator />
  } else if (etapa === 'cadastrar_fator') {
    conteudo = <CadastroDoFator />
  } else {
    conteudo = (
      <button className="botao" type="button" onClick={() => void conferirDeNovo()}>
        Tentar de novo
      </button>
    )
  }

  const comSessao = etapa !== 'sem_sessao' && etapa !== 'carregando' && usuario !== null

  return (
    <CartaoDeEntrada titulo="Entrar" apoio="Painel de gestão da diretoria">
      {senhaSalva && (
        <Aviso tom="sucesso">
          {etapa === 'confirmar_fator' || etapa === 'cadastrar_fator'
            ? 'Senha salva. Falta só a segunda etapa.'
            : 'Senha salva. Entre com a nova senha.'}
        </Aviso>
      )}
      {erro && <Aviso>{erro}</Aviso>}
      {conteudo}
      {comSessao && (
        <p className="flex flex-wrap items-center gap-x-2 text-legenda text-suave">
          Entrando como {usuario.email}.
          <LinkDeTexto aoClicar={() => void sair()}>Sair</LinkDeTexto>
        </p>
      )}
    </CartaoDeEntrada>
  )
}
