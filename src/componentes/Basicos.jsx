/* Peças pequenas usadas em várias telas. */
import { linkSeguro, midiasDe, nomeDaMidia } from '../lib/midia.js'
import Revela from './Revela.jsx'

/** Texto livre: cada quebra de linha vira um parágrafo. */
export const Paragrafos = ({ texto }) =>
  String(texto || '')
    .split(/\n+/)
    .filter(Boolean)
    .map((x, i) => <p key={i}>{x}</p>)

export const Mensagem = ({ children }) => <p className="load">{children}</p>

export function Cartao({ titulo, className = '', id, entra, children }) {
  const conteudo = (
    <>
      {titulo && <h3>{titulo}</h3>}
      {children}
    </>
  )
  if (entra) return <Revela className={`card ${className}`} id={id}>{conteudo}</Revela>
  return <div className={`card ${className}`} id={id}>{conteudo}</div>
}

const fotoValida = (f) => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f || '') ? f : '')

export function Avatar({ foto, nome, className = '' }) {
  return (
    <span className={`av ${className}`} aria-hidden="true">
      {fotoValida(foto) ? <img src={foto} alt="" /> : (nome[0] || '?').toUpperCase()}
    </span>
  )
}

/** Botões que rolam até as partes de uma tela. */
export const IndiceDaTela = ({ rotulo, itens }) => (
  <nav className="idx" aria-label={rotulo}>
    {itens.map(([id, t]) => (
      <button key={id} data-go={id} onClick={() => document.getElementById(id)?.scrollIntoView({ block: 'start' })}>
        {t}
      </button>
    ))}
  </nav>
)

const Nota = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="6" cy="18" r="3" fill="currentColor" />
    <circle cx="17" cy="16" r="3" fill="currentColor" />
  </svg>
)
const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5l12 7-12 7Z" fill="currentColor" />
  </svg>
)

/** Links de música e vídeo de um encontro. Com `origem`, mostra de qual encontro vieram. */
export function Midias({ encontro: e, origem }) {
  const legenda = (x) => {
    if (origem) return `Encontro ${e.num} · ${e.titulo}`
    if (x.t) return nomeDaMidia(x)
    if (x.r) return ''
    return x.k === 'm' ? 'Para ouvir durante a semana' : 'Para assistir de novo'
  }
  return midiasDe(e).map((x) => (
    <a key={x.u} className={`md ${x.k}`} href={linkSeguro(x.u)} target="_blank" rel="noopener">
      <i>{x.k === 'm' ? <Nota /> : <Play />}</i>
      <span>
        <b>{x.t || nomeDaMidia(x)}</b>
        {legenda(x) && <small>{legenda(x)}</small>}
        {x.r && <em>{x.r}</em>}
      </span>
    </a>
  ))
}

/** Janela sobre a página. Fecha com Esc, com um toque fora ou pelo `fechar` de quem usa. */
export function Janela({ id, titulo, className, aoFechar, ref, children, ...resto }) {
  return (
    <dialog
      id={id}
      className={className}
      aria-labelledby={titulo}
      ref={(d) => {
        if (ref) ref.current = d
        if (d && !d.open) d.showModal()
      }}
      onClose={(ev) => ev.target === ev.currentTarget && aoFechar()}
      onClick={(ev) => ev.target === ev.currentTarget && ev.currentTarget.close()}
      {...resto}
    >
      {children}
    </dialog>
  )
}
