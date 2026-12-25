import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../dados/cliente'
import { Marca } from '../casca/Marca'
import { mensagemDeErroDeAcesso } from './acesso'
import { lerChegada, limparEndereco, parametrosDoEndereco, type Chegada } from './chegadaPorLink'
import { Aviso, CampoDeCodigo } from './PecasDaEntrada'
import { PedidoDeLink } from './PedidoDeLink'

const TAMANHO_MINIMO = 12
// Limite do servidor de acesso (bcrypt): acima disso ele recusa.
const TAMANHO_MAXIMO = 72

type Cliente = NonNullable<typeof supabase>
type Fase = 'conferindo' | 'invalido' | 'pedir_link' | 'codigo' | 'senha'

/**
 * Quem já tem o autenticador cadastrado só troca a senha depois do código: a sessão que vem do
 * link é de uma etapa só (aal1), e o e-mail sozinho não pode valer pelas duas.
 */
async function faseDaSessao(cliente: Cliente): Promise<'invalido' | 'codigo' | 'senha'> {
  const { data, error } = await cliente.auth.mfa.getAuthenticatorAssuranceLevel()
  if (error || !data) return 'invalido'
  return data.nextLevel === 'aal2' && data.currentLevel !== 'aal2' ? 'codigo' : 'senha'
}

async function conferirChegada(cliente: Cliente, chegada: Chegada): Promise<'invalido' | 'codigo' | 'senha'> {
  // Espera o cliente terminar de ler o endereço (é ele quem consome o `#access_token`) e só
  // então apaga o que sobrou: nada do link fica no endereço nem no histórico.
  const { data } = await cliente.auth.getSession()
  const sobrou = parametrosDoEndereco(window.location.href)
  limparEndereco()

  if (chegada.forma === 'sem_link' || chegada.forma === 'erro') return 'invalido'
  if (chegada.forma === 'sessao') {
    // Trecho ainda no endereço = o cliente não conseguiu abrir a sessão com ele.
    if (!chegada.tipo || sobrou.has('access_token') || !data.session) return 'invalido'
  } else if (chegada.forma === 'token') {
    const token = sobrou.get('token_hash')
    if (!chegada.tipo || !token) return 'invalido'
    const { error } = await cliente.auth.verifyOtp({ token_hash: token, type: chegada.tipo })
    if (error) return 'invalido'
  } else {
    // Com o cliente em PKCE ele mesmo troca o código e o tira do endereço; se sobrou, troca aqui.
    const codigo = sobrou.get('code')
    if (codigo) {
      const { error } = await cliente.auth.exchangeCodeForSession(codigo)
      if (error) return 'invalido'
    } else if (!data.session) {
      return 'invalido'
    }
  }
  return faseDaSessao(cliente)
}

function EtapaDoCodigo({ aoConfirmar }: { aoConfirmar: () => void }) {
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
      setErro('Não foi possível localizar o seu autenticador. Tente de novo ou peça um novo link.')
      setEnviando(false)
      return
    }
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: codigo })
    if (error) {
      setErro(mensagemDeErroDeAcesso(error))
      setCodigo('')
      setEnviando(false)
      return
    }
    aoConfirmar()
  }

  return (
    <form onSubmit={confirmar} className="flex flex-col gap-4">
      <p className="text-corpo text-suave">
        Antes de trocar a senha, confirme que é você com o código do seu aplicativo autenticador.
      </p>
      <CampoDeCodigo valor={codigo} aoMudar={setCodigo} />
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando || codigo.length !== 6}>
        {enviando ? 'Conferindo…' : 'Confirmar'}
      </button>
      <Link to="/entrar/perdi-o-autenticador" className="text-legenda font-semibold text-texto underline">
        Perdi o autenticador
      </Link>
    </form>
  )
}

function mensagemDeErroDeSenha(erro: { code?: string; status?: number; name?: string }): string {
  if (erro.code === 'weak_password') {
    return 'O servidor recusou esta senha por ser fraca. Use uma senha mais longa, com letras, números e símbolos.'
  }
  if (erro.code === 'same_password') return 'A nova senha precisa ser diferente da atual.'
  return mensagemDeErroDeAcesso(erro)
}

function EtapaDaSenha({ aoPrecisarDoCodigo, aoConcluir }: { aoPrecisarDoCodigo: () => void; aoConcluir: () => void }) {
  const [senha, setSenha] = useState('')
  const [repeticao, setRepeticao] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(evento: FormEvent) {
    evento.preventDefault()
    if (!supabase) return
    if (senha.length < TAMANHO_MINIMO) {
      setErro(`A senha precisa ter pelo menos ${TAMANHO_MINIMO} caracteres.`)
      return
    }
    if (senha !== repeticao) {
      setErro('As duas senhas não são iguais. Digite a mesma senha nos dois campos.')
      return
    }
    setEnviando(true)
    setErro(null)
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (!error) {
      aoConcluir()
      return
    }
    setEnviando(false)
    // O servidor também exige a segunda etapa de quem tem autenticador: volta para o código.
    if (error.code === 'insufficient_aal') {
      aoPrecisarDoCodigo()
      return
    }
    setErro(mensagemDeErroDeSenha(error))
  }

  return (
    <form onSubmit={salvar} className="flex flex-col gap-4" noValidate>
      <p id="regra-da-senha" className="text-corpo text-suave">
        Escolha a senha do seu acesso. Regra: pelo menos {TAMANHO_MINIMO} caracteres. Uma frase longa, que só você
        conhece, é uma boa senha.
      </p>
      <label className="flex flex-col gap-1 text-corpo font-medium">
        Nova senha
        <input
          className="campo"
          type="password"
          autoComplete="new-password"
          aria-describedby="regra-da-senha"
          minLength={TAMANHO_MINIMO}
          maxLength={TAMANHO_MAXIMO}
          required
          autoFocus
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-corpo font-medium">
        Repita a nova senha
        <input
          className="campo"
          type="password"
          autoComplete="new-password"
          maxLength={TAMANHO_MAXIMO}
          required
          value={repeticao}
          onChange={(e) => setRepeticao(e.target.value)}
        />
      </label>
      {erro && <Aviso>{erro}</Aviso>}
      <button className="botao" type="submit" disabled={enviando}>
        {enviando ? 'Salvando…' : 'Salvar a senha'}
      </button>
    </form>
  )
}

/**
 * Destino do link do convite e do link de recuperação: a pessoa define a senha e segue para o
 * autenticador em /entrar (cadastro, se ainda não tem; senão o código já foi pedido aqui).
 * Rota pública, como /entrar; fora do link ela só oferece pedir um link novo.
 */
export function DefinirSenha() {
  const navegar = useNavigate()
  // Lido na primeira montagem, antes de o cliente do Supabase apagar o trecho do endereço.
  const [chegada] = useState<Chegada>(() => lerChegada(window.location.href))
  const [fase, setFase] = useState<Fase>('conferindo')
  const conferido = useRef(false)

  useEffect(() => {
    // Uma vez só: o link vale para um uso, e o modo estrito do React repete o efeito.
    if (conferido.current) return
    conferido.current = true
    if (!supabase) {
      limparEndereco()
      return
    }
    conferirChegada(supabase, chegada).then(setFase, () => setFase('invalido'))
  }, [chegada])

  let conteudo: ReactNode
  if (!supabase) {
    conteudo = (
      <Aviso>
        Ambiente não configurado: faltam VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (veja o
        arquivo .env.example).
      </Aviso>
    )
  } else if (fase === 'conferindo') {
    conteudo = <Aviso tom="neutro">Conferindo o link…</Aviso>
  } else if (fase === 'invalido') {
    conteudo = (
      <>
        <Aviso>
          Este link não vale mais: ele venceu, já foi usado ou está incompleto. Peça um novo link e use o e-mail
          mais recente.
        </Aviso>
        <button className="botao" type="button" onClick={() => setFase('pedir_link')}>
          Pedir novo link
        </button>
      </>
    )
  } else if (fase === 'pedir_link') {
    conteudo = <PedidoDeLink />
  } else if (fase === 'codigo') {
    conteudo = <EtapaDoCodigo aoConfirmar={() => setFase('senha')} />
  } else {
    conteudo = (
      <EtapaDaSenha
        aoPrecisarDoCodigo={() => setFase('codigo')}
        aoConcluir={() => void navegar('/entrar', { replace: true })}
      />
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="cartao flex w-full max-w-sm flex-col gap-6 p-7">
        <header className="flex flex-col gap-3">
          <Marca />
          <h1 className="text-corpo text-suave">Definir a senha de acesso</h1>
        </header>
        {conteudo}
        <Link to="/entrar" className="text-legenda font-semibold text-texto underline">
          Voltar para a entrada
        </Link>
      </section>
    </main>
  )
}
