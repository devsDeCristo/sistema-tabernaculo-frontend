import { useEffect, useLayoutEffect, useRef } from 'react'
import IconeEstacao from '../componentes/IconeEstacao.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { useTrava } from '../hooks/useTrava.js'
import { dataLonga } from '../lib/datas.js'
import { estiloDaEstacao, tom, tomDaEstacao } from '../lib/marca.js'
import { movimentoReduzido, parado } from '../lib/movimento.js'
import { aberto, nomeDoBloco } from '../lib/trilha.js'

const Etiqueta = ({ vermelha, children }) => <span className={vermelha ? 'chip r' : 'chip'}>{children}</span>

function Etiquetas({ encontro: e, proximo }) {
  const { lider } = useApp()
  const op = aberto(e)
  if (!lider) {
    if (proximo) return <Etiqueta>{op ? 'Seu próximo encontro' : 'O próximo · em breve'}</Etiqueta>
    return <Etiqueta>{op ? 'Cartão liberado' : 'Em breve'}</Etiqueta>
  }
  return (
    <>
      {proximo && <Etiqueta>Próximo</Etiqueta>}{' '}
      {e.modo === 'aberto' ? <Etiqueta>Liberado</Etiqueta> : e.modo === 'fechado' ? <Etiqueta vermelha>Segurado</Etiqueta> : op && <Etiqueta>Aberto</Etiqueta>}{' '}
      {e.rascunho && <Etiqueta vermelha>Rascunho</Etiqueta>}
    </>
  )
}

function CartaoDoEncontro({ encontro: e, i }) {
  const { lider, trilha } = useApp()
  const trava = useTrava(e.id)
  const pode = aberto(e) || lider
  const proximo = trilha.proximo?.id === e.id
  const comum = {
    className: `ec ${trilha.feito(e.id) ? 'ok' : ''} ${pode ? '' : 'lock'} ${proximo ? 'prox' : ''}`,
    atraso: (i % 4) * 90,
  }
  const conteudo = (
    <>
      <div className="t">
        <span className="no">{e.num}</span>
        <span>
          <Etiquetas encontro={e} proximo={proximo} />
        </span>
      </div>
      <h3>{e.titulo}</h3>
      <div className="dt">{dataLonga(e.data)}</div>
    </>
  )
  if (pode) return <Revela as="a" href={`#encontro-${e.id}`} {...comum}>{conteudo}</Revela>
  return (
    <Revela role="button" tabIndex={0} aria-label={`${e.titulo}, ainda não liberado`} {...comum} {...trava}>
      {conteudo}
    </Revela>
  )
}

const noFim = (f, dx) => (dx > 0 ? f.scrollLeft <= 3 : f.scrollLeft >= f.scrollWidth - f.clientWidth - 3)

/* Fila de encontros. No fim dela, os cartões cedem um pouco e voltam, como elástico. */
function Fila({ encontros, rotulo }) {
  const { trilha } = useApp()
  const ref = useRef(null)
  const idProximo = trilha.proximo?.id

  /* O próximo encontro já aparece à mão, sem precisar procurar na fila. */
  useLayoutEffect(() => {
    const f = ref.current
    const c = f.querySelector('.ec.prox')
    if (c) f.scrollLeft = c.offsetLeft - f.firstElementChild.offsetLeft
  }, [idProximo])

  useEffect(() => {
    const f = ref.current
    let toque = null
    const comecar = (e) => {
      toque = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, puxa: null, d: 0 } : null
    }
    const mover = (e) => {
      if (!toque || toque.puxa === false) return
      const dx = e.touches[0].clientX - toque.x
      const dy = e.touches[0].clientY - toque.y
      if (toque.puxa === null) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return
        toque.puxa = Math.abs(dx) > Math.abs(dy) && e.cancelable && noFim(f, dx)
        if (!toque.puxa) return
      }
      e.preventDefault()
      toque.d = Math.sign(dx) * 90 * (1 - Math.exp(-Math.abs(dx) / 170))
      if (!movimentoReduzido()) f.style.transform = `translateX(${toque.d.toFixed(1)}px)`
    }
    const soltar = () => {
      const d = toque?.puxa ? toque.d : 0
      toque = null
      if (!d) return
      f.style.transform = ''
      if (movimentoReduzido()) return
      f.animate(
        [
          { transform: `translateX(${d}px)` },
          { transform: `translateX(${-d * 0.22}px)`, offset: 0.45 },
          { transform: `translateX(${d * 0.07}px)`, offset: 0.72 },
          { transform: 'none' },
        ],
        { duration: 480, easing: 'cubic-bezier(.2,.7,.3,1)' },
      )
    }
    // Direto no elemento porque o React registra o toque como passivo, e aqui é preciso segurar a rolagem.
    f.addEventListener('touchstart', comecar, { passive: true })
    f.addEventListener('touchmove', mover, { passive: false })
    f.addEventListener('touchend', soltar)
    f.addEventListener('touchcancel', soltar)
    return () => {
      f.removeEventListener('touchstart', comecar)
      f.removeEventListener('touchmove', mover)
      f.removeEventListener('touchend', soltar)
      f.removeEventListener('touchcancel', soltar)
    }
  }, [])

  const andar = (dir) => {
    const f = ref.current
    if (!noFim(f, -dir)) {
      f.scrollBy({ left: dir * f.clientWidth * 0.85, behavior: movimentoReduzido() ? 'auto' : 'smooth' })
      return
    }
    if (parado()) return
    f.animate(
      [
        { transform: 'none' },
        { transform: `translateX(${-dir * 26}px)`, offset: 0.28, easing: 'ease-out' },
        { transform: `translateX(${dir * 7}px)`, offset: 0.62 },
        { transform: 'none' },
      ],
      { duration: 420 },
    )
  }

  return (
    <>
      <div className="shelf" ref={ref} tabIndex={0} aria-label={`Encontros: ${rotulo}`}>
        {encontros.map((e, i) => (
          <CartaoDoEncontro key={e.id} encontro={e} i={i} />
        ))}
      </div>
      <div className="sbtns">
        <button data-shelf="-1" aria-label="Encontros anteriores" onClick={() => andar(-1)}>←</button>
        <button data-shelf="1" aria-label="Próximos encontros" onClick={() => andar(1)}>→</button>
      </div>
    </>
  )
}

export default function Estacao({ bloco: b }) {
  const { lider, trilha } = useApp()
  const es = trilha.doBloco(b.n)
  const t = tomDaEstacao(b.n)
  if (!es.length && !lider) return null
  return (
    <section className={`est b${b.n % 5}`} id={`bloco-${b.n}`} style={{ '--act': t[1] }} {...tom(...t)}>
      <div className="wrap">
        <div className="top">
          <div>
            <Revela className="num">
              {b.n ? `Estação 0${b.n}` : 'Ponto de partida'} · {estiloDaEstacao(b.n).c}
            </Revela>
            <Revela as="h2" atraso={80}>{nomeDoBloco(b)}</Revela>
            <Revela className="nm" atraso={140}>{b.nome}</Revela>
            <Revela as="p" className="mv" atraso={200}>{b.mov}</Revela>
            {b.livros?.length > 0 && (
              <Revela className="lib" atraso={260}>
                {b.livros.map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </Revela>
            )}
            {lider && b.tom && <div className="tom">Tom de voz: {b.tom}</div>}
          </div>
          <Revela atraso={200}>
            <IconeEstacao n={b.n} />
          </Revela>
        </div>
        <Fila encontros={es} rotulo={nomeDoBloco(b)} />
      </div>
    </section>
  )
}

/** Encontros de uma estação que não existe mais na configuração da trilha. */
export function OutrosEncontros() {
  const { trilha } = useApp()
  const resto = trilha.encontros.filter((e) => !trilha.bloco(e.bloco))
  if (!resto.length) return null
  return (
    <section className="est b1" id="outros">
      <div className="wrap">
        <h2>Outros</h2>
        <Fila encontros={resto} rotulo="Outros" />
      </div>
    </section>
  )
}
