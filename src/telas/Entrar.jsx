import { useRef, useState } from 'react'
import { Marca } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { movimentoReduzido, reanimar } from '../lib/movimento.js'
import Posicao from './Posicao.jsx'

const linha = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }
const ICONES = {
  email: <><circle cx="12" cy="12" r="4" {...linha} /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" {...linha} /></>,
  senha: <><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" /><path d="M8 11V8a4 4 0 0 1 8 0v3" {...linha} strokeLinecap="butt" /></>,
  nome: <><circle cx="12" cy="8" r="4" fill="currentColor" /><path d="M4 21a8 8 0 0 1 16 0Z" fill="currentColor" /></>,
  codigo: <><circle cx="8" cy="15" r="4" {...linha} /><path d="M11 12l9-9M17 6l3 3" {...linha} /></>,
}
const Campo = ({ icone, rotulo, ...entrada }) => (
  <label className="fi">
    <span className="ii">
      <svg viewBox="0 0 24 24" aria-hidden="true">{ICONES[icone]}</svg>
    </span>
    <span>
      <small>{rotulo}</small>
      <input required {...entrada} />
    </span>
  </label>
)

/* Prévia do login pelo ICCV Eventos. Ainda não há autenticação: nada do que é digitado aqui é lido,
   guardado ou enviado. Ao ligar a integração, troque os dois `on...` abaixo pela chamada de verdade. */
export default function Entrar() {
  const { fonte, lider, trilha, entrar } = useApp()
  const [primeiroAcesso, setPrimeiroAcesso] = useState(false)
  const [aviso, setAviso] = useState('')
  const caixa = useRef(null)
  const posicao = useRef(null)

  const virar = (v) => {
    setAviso('')
    setPrimeiroAcesso(v)
    caixa.current.classList.add('anim')
    caixa.current.querySelector(v ? '.su input' : '.si input')?.focus({ preventScroll: true })
  }
  const mostrarPosicao = () => {
    reanimar(posicao.current, 'pulse')
    if (innerWidth < 1000) posicao.current.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'start' })
  }
  const aoEntrar = (ev) => {
    ev.preventDefault()
    ev.currentTarget.reset()
    if (!lider && trilha.atual) {
      entrar()
      location.hash = `encontro-${trilha.atual.id}`
      return
    }
    setAviso('Recebido. O login pelo ICCV Eventos ainda não está ligado: você já está dentro.')
    mostrarPosicao()
  }
  const aoPedirAcesso = (ev) => {
    ev.preventDefault()
    setAviso('Pedido anotado só nesta tela. Quando a integração estiver pronta, ele vai direto para o ICCV Eventos.')
    mostrarPosicao()
  }

  return (
    <section className="lg">
      <div className="wrap">
        <div className="kick" style={{ color: 'var(--gold)', letterSpacing: '.2em' }}>Discipulado</div>
        <h2>Bem-vindo à tenda.</h2>
        <p className="sub">Entre com o mesmo e-mail e senha do ICCV Eventos e veja onde você está na trilha.</p>
        <div className="prev" role="note">
          <b>Prévia.</b> O login pelo ICCV Eventos ainda está sendo ligado.{' '}
          {fonte?.soNesteAparelho
            ? 'Por enquanto o que você registra fica só neste aparelho'
            : 'Por enquanto o Tabernáculo já reconhece você pela sua conta Claude'}
          , e nada do que for digitado aqui é guardado ou enviado.
        </div>
        <div className="lgg">
          <div className={`dp ${primeiroAcesso ? 'swap' : ''}`} id="dp" ref={caixa}>
            <form className="fp si" data-form="login" noValidate onSubmit={aoEntrar}>
              <h3>Entrar</h3>
              <p className="mut">Use seus dados do ICCV Eventos.</p>
              <Campo icone="email" rotulo="E-mail" type="email" autoComplete="username" placeholder="voce@email.com" />
              <Campo icone="senha" rotulo="Senha" type="password" autoComplete="current-password" />
              <button
                type="button"
                className="lk"
                onClick={() => setAviso('A recuperação de senha vai funcionar pelo ICCV Eventos quando a integração estiver pronta.')}
              >
                Esqueci minha senha
              </button>
              <button className="pl" type="submit">Entrar</button>
              <p className="fst" aria-live="polite">{!primeiroAcesso && aviso}</p>
            </form>
            <form className="fp su" data-form="acesso" noValidate onSubmit={aoPedirAcesso}>
              <h3>Primeiro acesso</h3>
              <p className="mut">Peça sua entrada na turma.</p>
              <Campo icone="nome" rotulo="Nome" type="text" autoComplete="name" placeholder="Seu nome" />
              <Campo icone="email" rotulo="E-mail" type="email" autoComplete="email" placeholder="voce@email.com" />
              <Campo icone="codigo" rotulo="Código da turma" type="text" autoComplete="off" placeholder="Ex.: TURMA27" />
              <button className="pl" type="submit">Pedir acesso</button>
              <p className="fst" aria-live="polite">{primeiroAcesso && aviso}</p>
            </form>
            <div className="ov-c">
              <div className="ov">
                <i className="bl a" />
                <i className="bl b" />
                <i className="bl c" />
                <div className="op op-l">
                  <Marca cor="#e8a93c" className="m" />
                  <h3>Já tem cadastro?</h3>
                  <p>Entre com seus dados do ICCV Eventos e continue a jornada.</p>
                  <button className="pl o" type="button" data-flip="0" onClick={() => virar(false)}>Entrar</button>
                </div>
                <div className="op op-r">
                  <Marca cor="#e8a93c" className="m" />
                  <h3>Primeira vez na tenda?</h3>
                  <p>Peça seu acesso com o código da sua turma.</p>
                  <button className="pl o" type="button" data-flip="1" onClick={() => virar(true)}>Primeiro acesso</button>
                </div>
              </div>
            </div>
          </div>
          <Posicao ref={posicao} />
        </div>
      </div>
    </section>
  )
}
