import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../dados/cliente'
import { mensagemDeErroDeAcesso } from './acesso'
import { useAcesso } from './contexto'
import { Marca } from '../casca/Marca'

function Aviso({ tom = 'erro', children }: { tom?: 'erro' | 'neutro'; children: ReactNode }) {
  const cor = tom === 'erro' ? 'bg-erro-fundo text-erro-texto' : 'bg-cinza-fundo text-cinza-texto'
  return (
    <p role={tom === 'erro' ? 'alert' : 'status'} className={`rounded-xl px-3 py-2 text-sm ${cor}`}>
      {children}
    </p>
  )
}

function CampoDeCodigo({ valor, aoMudar }: { valor: string; aoMudar: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      Código de 6 dígitos do aplicativo autenticador
      <input
        className="campo tracking-[0.3em]"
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

function FormularioDeLogin({ sessaoExpirada, acessoEncerrado }: { sessaoExpirada: boolean; acessoEncerrado: boolean }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function entrar(evento: FormEvent) {
    evento.preventDefault()
    if (!supabase) return
    setEnviando(true)
    setErro(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) setErro(mensagemDeErroDeAcesso(error))
    setEnviando(false)
  }

  return (
    <form onSubmit={entrar} className="flex flex-col gap-4">
      {acessoEncerrado && <Aviso>Seu acesso foi encerrado. Procure o Departamento Pessoal.</Aviso>}
      {sessaoExpirada && !acessoEncerrado && <Aviso tom="neutro">Sua sessão terminou. Entre de novo.</Aviso>}
      <label className="flex flex-col gap-1 text-sm font-medium">
        E-mail
        <input
          className="campo"
          type="email"
          autoComplete="username"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Senha
        <input
          className="campo"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </label>
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? 'Entrando…' : 'Entrar'}
      </button>
      <p className="text-xs text-suave">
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
      <p className="text-sm text-suave">Segunda etapa: confirme com o código do seu aplicativo autenticador.</p>
      <CampoDeCodigo valor={codigo} aoMudar={setCodigo} />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando || codigo.length !== 6}>
        {enviando ? 'Conferindo…' : 'Confirmar'}
      </button>
      <Link to="/entrar/perdi-o-autenticador" className="text-xs font-semibold text-texto underline">
        Perdi o autenticador
      </Link>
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
        <p className="text-sm text-suave">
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
      <p className="text-sm text-suave">
        Leia o código abaixo com o aplicativo autenticador e digite os 6 dígitos que ele mostrar.
      </p>
      <img
        src={fator.qrCode}
        alt="Código para ler com o aplicativo autenticador"
        className="h-44 w-44 self-center rounded-xl bg-white p-2"
      />
      <p className="break-all text-xs text-suave">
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

  if (etapa === 'autenticado') {
    const destino = (local.state as { de?: string } | null)?.de
    return <Navigate to={destino && destino !== '/entrar' ? destino : '/'} replace />
  }

  let conteudo: ReactNode
  if (!supabase) {
    conteudo = (
      <Aviso>
        Ambiente não configurado: faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (veja o
        arquivo .env.example).
      </Aviso>
    )
  } else if (etapa === 'carregando') {
    conteudo = <Aviso tom="neutro">Conferindo o acesso…</Aviso>
  } else if (etapa === 'sem_sessao') {
    conteudo = <FormularioDeLogin sessaoExpirada={sessaoExpirada} acessoEncerrado={acessoEncerrado} />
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
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="cartao flex w-full max-w-sm flex-col gap-6 p-7">
        <header className="flex flex-col gap-3">
          <Marca />
          <p className="text-sm text-suave">Painel de gestão da diretoria</p>
        </header>
        {erro && <Aviso>{erro}</Aviso>}
        {conteudo}
        {comSessao && (
          <p className="text-xs text-suave">
            Entrando como {usuario.email}.{' '}
            <button type="button" className="font-semibold text-texto underline" onClick={() => void sair()}>
              Sair
            </button>
          </p>
        )}
      </section>
    </main>
  )
}
