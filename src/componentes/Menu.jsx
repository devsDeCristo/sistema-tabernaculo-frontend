import { useEffect, useRef, useState } from 'react'
import selo from '../assets/selo.webp'
import { useApp } from '../contexto/AppContext.jsx'
import { useAntecipacao } from '../hooks/useAntecipacao.js'
import { useAoRolar } from '../hooks/useAoRolar.js'
import { PARTES } from '../lib/marca.js'
import { nomeDoBloco } from '../lib/trilha.js'
import { Insignia, Marca } from './Marca.jsx'

const Icone = ({ vermelho }) => (
  <span className="dm" style={vermelho && { background: 'var(--red)' }}>
    <Marca cor={vermelho ? '#fff' : '#e8a93c'} />
  </span>
)
const Selo = () => <img src={selo} alt="" width="42" height="42" />

function itensDaGaveta(qual, { lider, trilha }) {
  if (qual === 'j') {
    return [
      !lider && ['registros', 'Seus registros', 'Anotações, mídia e leitura', <Icone />],
      ['trilha', 'Seu cartão de embarque', 'Próximo encontro', <Icone />],
      ['insignias', 'Insígnias', 'Sua coleção', <Insignia n={0} />],
      ['conceito', 'A tenda', 'O conceito do Tabernáculo', <Icone />],
      ['por-que', 'Por que discipular?', 'A tenda no caminho', <Icone vermelho />],
      lider && ['diploma', 'Diplomas da turma', 'Quem concluiu a trilha', <Selo />],
      !lider && trilha.concluiu && ['diploma', 'Selo de conclusão', 'Seu diploma', <Selo />],
    ].filter(Boolean)
  }
  return [
    ['indice', 'Todas as estações', 'Índice da trilha', <Icone />],
    ...trilha.blocos.map((b) => [`bloco-${b.n}`, nomeDoBloco(b), b.nome, <Insignia n={b.n} />]),
    lider && ['turma', 'Turma', 'Acompanhamento', <Icone vermelho />],
  ].filter(Boolean)
}

/* O menu muda de cor conforme a seção que passa por baixo dele. */
function pintarMenu(nav, barra) {
  const y = 44
  let alvo = null
  for (const x of document.querySelectorAll('[data-ac]')) {
    if (!x.getClientRects().length) continue
    const r = x.getBoundingClientRect()
    if (r.top <= y && r.bottom > y) alvo = x
  }
  const { ac = '#e8a93c', ct = '#1b1206', dk } = alvo?.dataset || {}
  nav.style.setProperty('--nac', ac)
  nav.style.setProperty('--nct', ct)
  nav.classList.toggle('dk', !!dk)
  nav.classList.toggle('top', scrollY < 40)
  const max = document.documentElement.scrollHeight - innerHeight
  barra.style.transform = `scaleX(${max > 0 ? (scrollY / max).toFixed(3) : 0})`
  const tema = document.getElementById('tc')
  if (tema) tema.content = dk ? getComputedStyle(alvo).backgroundColor : ac
}

export default function Menu({ tela, secao, aoVoltar }) {
  const app = useApp()
  const { lider, dentro, trilha, carregado } = app
  const nav = useRef(null)
  const barra = useRef(null)
  const espera = useRef(0)
  // Aberta com o mouse, a gaveta fecha ao sair; aberta com um toque, o segundo toque fecha.
  const [gaveta, setGaveta] = useState(null)
  const [visivel, setVisivel] = useState(false)
  const antecipar = useAntecipacao()

  useAoRolar(() => pintarMenu(nav.current, barra.current), [tela, carregado])

  const fechar = () => {
    clearTimeout(espera.current)
    setVisivel(false)
    espera.current = setTimeout(() => setGaveta(null), 170)
  }
  const abrir = (qual, botao, porToque) => {
    clearTimeout(espera.current)
    const r = botao.getBoundingClientRect()
    const width = Math.min(340, innerWidth - 16)
    setGaveta({
      qual,
      porToque,
      estilo: {
        width,
        left: Math.max(8, Math.min(r.left, innerWidth - width - 8)),
        top: nav.current.getBoundingClientRect().bottom + 8,
      },
    })
    requestAnimationFrame(() => requestAnimationFrame(() => setVisivel(true)))
  }
  const comMouse = (f) => (ev) => ev.pointerType === 'mouse' && f(ev)
  const sairLogo = comMouse(() => {
    if (!visivel) return
    clearTimeout(espera.current)
    espera.current = setTimeout(fechar, 280)
  })
  const ficar = comMouse(() => visivel && clearTimeout(espera.current))

  useEffect(() => {
    if (!visivel) return
    const fora = (ev) => !ev.target.closest('#drw,[data-dd]') && fechar()
    const esc = (ev) => ev.key === 'Escape' && fechar()
    document.addEventListener('click', fora)
    addEventListener('keydown', esc)
    addEventListener('hashchange', fechar)
    addEventListener('resize', fechar)
    return () => {
      document.removeEventListener('click', fora)
      removeEventListener('keydown', esc)
      removeEventListener('hashchange', fechar)
      removeEventListener('resize', fechar)
    }
  }, [visivel])

  const botao = (qual, texto) => {
    const aberta = visivel && gaveta?.qual === qual
    return (
      <button
        className="nl"
        data-dd={qual}
        aria-expanded={aberta}
        aria-haspopup="true"
        onClick={(ev) => (aberta && gaveta.porToque ? fechar() : abrir(qual, ev.currentTarget, true))}
        onPointerEnter={comMouse((ev) => !aberta && abrir(qual, ev.currentTarget, false))}
      >
        {texto} <i>▾</i>
      </button>
    )
  }

  const aula = dentro && !lider && trilha.atual
  const p = trilha.proximo
  let destino = '#registros'
  if (lider) destino = p ? `#encontro-${p.id}` : '#trilha'

  return (
    <>
      <nav className="fnav top" aria-label="Menu principal" ref={nav} onPointerLeave={sairLogo} onPointerEnter={ficar}>
        <button className="bk" id="bk" aria-label="Voltar" onClick={aoVoltar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <a className="logo" href="#inicio">
          <svg viewBox="0 4 100 96" aria-hidden="true">
            <g className="g" strokeWidth="2.4" strokeLinejoin="round">
              {PARTES.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </svg>
          <span className="lt">Tabernáculo</span>
        </a>
        <div className="links" id="links">
          {botao('j', 'Jornada')}
          {botao('e', 'Estações')}
          <a href="#marca" aria-current={secao === 'marca'}>A marca</a>
        </div>
        <a
          className="lgn"
          id="lgn"
          href={aula ? `#encontro-${aula.id}` : '#entrar'}
          aria-current={tela === (aula ? 'enc' : 'login') ? 'page' : 'false'}
        >
          {aula ? 'Aula' : 'Login'}
        </a>
        <a className="cta" id="cta" href={destino} aria-label={lider ? 'Próximo encontro' : 'Embarcar: seus registros'} onClick={antecipar}>
          <b>Embarcar</b> <span className="ar">→</span>
        </a>
        <i className="prog" id="prog" ref={barra} />
      </nav>
      {gaveta && (
        <div className={`drw ${visivel ? 'on' : ''}`} id="drw" style={gaveta.estilo} onPointerLeave={sairLogo} onPointerEnter={ficar}>
          {itensDaGaveta(gaveta.qual, app).map(([id, titulo, sub, icone], i) => (
            <a key={id} href={`#${id}`} style={{ '--i': i }} onClick={fechar}>
              {icone}
              <span>
                <b>{titulo}</b>
                <small>{sub}</small>
              </span>
            </a>
          ))}
        </div>
      )}
    </>
  )
}
