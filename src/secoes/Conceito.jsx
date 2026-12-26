import { memo, useEffect, useRef, useState } from 'react'
import { tom } from '../lib/marca.js'
import { movimentoReduzido } from '../lib/movimento.js'

const FRASE =
  'Assim como uma tenda no deserto, o celular serve para muita coisa, inclusive para o que nos afasta de Deus. Mas, usado do jeito certo, ele deixa de ser distração e vira tabernáculo: uma ferramenta de santificação onde Deus habita no meio de nós.'
const LETRAS = [...FRASE]
const DESTAQUES = new Set(
  ['tabernáculo', 'Deus'].flatMap((w) => {
    const k = FRASE.lastIndexOf(w)
    return Array.from(w, (_, j) => k + j)
  }),
)
const entre = (min, v, max) => Math.min(max, Math.max(min, v))

/* Medidas do colchete de vidro para o tamanho atual do texto. As hastes vão até o centro e são cortadas ali:
   as duas metades se encontram numa moldura só. */
function medirMoldura(gb) {
  const h = gb.offsetHeight
  const w = gb.offsetWidth
  if (!h) return null
  const t = Math.round(entre(14, h * 0.055, 34))
  const braco = Math.round(entre(54, h * 0.2, 130))
  const folga = Math.round(entre(6, w * 0.014, 16))
  const R = Math.round(t * 1.7)
  const pad = t + folga
  const A = Math.ceil(w / 2 + 2 * t + folga)
  return { t, R, A, H: h + pad * 2, W: A + t * 0.5, top: 70 - pad, left: 90 - pad, minimo: 2 * braco - 2 * pad + 2 }
}

function Colchete({ lado, m }) {
  const { t, R, A, H, W } = m
  const forma = `M${A} 0H${R}A${R} ${R} 0 0 0 0 ${R}V${H - R}A${R} ${R} 0 0 0 ${R} ${H}H${A}A${t / 2} ${t / 2} 0 0 0 ${A} ${H - t}H${t + 4}Q${t} ${H - t} ${t} ${H - t - 4}V${t + 4}Q${t} ${t} ${t + 4} ${t}H${A}A${t / 2} ${t / 2} 0 0 0 ${A} 0Z`
  const o = t * 0.72
  const brilho = `M${A - t * 0.3} ${o}H${o + R * 0.35}Q${o} ${o} ${o} ${o + R * 0.35}V${H - o - R * 0.35}Q${o} ${H - o} ${o + R * 0.35} ${H - o}H${A - t * 0.3}`
  const id = `vidro-${lado}`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".35" stopColor="#d6e4ec" stopOpacity=".42" />
          <stop offset=".7" stopColor="#96b0c0" stopOpacity=".38" />
          <stop offset="1" stopColor="#ebf5fa" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <path d={forma} fill={`url(#${id})`} stroke="#5f8195" strokeOpacity=".4" strokeWidth="3" />
      <path d={forma} fill="none" stroke="#fff" strokeOpacity=".95" strokeWidth="1.4" />
      <path d={brilho} fill="none" stroke="#46697e" strokeOpacity=".5" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/* As letras nunca mudam: só a classe "on", ligada direto no DOM durante a rolagem. */
const Letras = memo(function Letras() {
  return LETRAS.map((ch, i) => (
    <span key={i} className={DESTAQUES.has(i) ? 'c ac' : 'c'}>
      {ch}
    </span>
  ))
})

/** A frase se escreve e os colchetes se abrem conforme a pessoa rola a página. */
export default function Conceito() {
  const secao = useRef(null)
  const gb = useRef(null)
  const tp = useRef(null)
  const cursor = useRef(null)
  const [moldura, setMoldura] = useState(null)
  const minimo = useRef(0)

  useEffect(() => {
    const caixa = gb.current
    const texto = tp.current
    const letras = [...texto.querySelectorAll('.c')]
    const vidros = caixa.querySelectorAll('.gl')
    const total = letras.length
    let largura = 0 // largura da caixa de texto; 0 pede nova medição
    let maxX = [0] // borda direita mais distante depois de n letras
    let posicoes = [] // lugar do cursor depois de n letras
    let primeiraLinha = total
    let escritas = 0
    let alvo = 0
    let atual = null
    let quadro = 0
    let antes = 0

    const medir = () => {
      largura = caixa.offsetWidth
      if (!largura) return
      const fs = parseFloat(getComputedStyle(texto).fontSize)
      const dy = letras[0].offsetHeight * 0.5 - fs * 0.36
      const y0 = letras[0].offsetTop
      let m = 0
      primeiraLinha = 0
      maxX = [0]
      posicoes = [[letras[0].offsetLeft, y0 + dy]]
      letras.forEach((c, i) => {
        const x = c.offsetLeft + c.offsetWidth
        m = Math.max(m, x)
        maxX.push(m)
        posicoes.push([x + fs * 0.03, c.offsetTop + dy])
        if (!primeiraLinha && c.offsetTop > y0 + 4) primeiraLinha = i
      })
      primeiraLinha ||= total
    }
    const escrever = (n) => {
      for (let i = escritas; i < n; i++) letras[i].classList.add('on')
      for (let i = n; i < escritas; i++) letras[i].classList.remove('on')
      escritas = n
      const q = posicoes[n]
      if (q) cursor.current.style.transform = `translate3d(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px,0)`
    }
    /* A abertura dos colchetes acompanha a linha mais larga já escrita. */
    const aplicar = (p) => {
      if (!largura) medir()
      if (!largura) return
      const f = p < 0.36 ? (p / 0.36) * primeiraLinha : primeiraLinha + ((p - 0.36) / 0.64) * (total - primeiraLinha)
      const n = Math.min(total, Math.floor(f))
      const abertura = Math.min(largura, Math.max(minimo.current, maxX[n] + ((maxX[n + 1] ?? maxX[n]) - maxX[n]) * (f - n)))
      const desvio = `translate3d(${((largura - abertura) / 2).toFixed(1)}px,0,0)`
      texto.style.transform = desvio
      vidros.forEach((v) => {
        v.style.transform = desvio
      })
      escrever(Math.min(total, Math.round(f)))
    }
    /* O progresso é suavizado uma vez só e move abertura, texto e digitação no mesmo ritmo. */
    const passo = (agora) => {
      quadro = 0
      const dt = Math.min(64, Math.max(0, agora - antes))
      antes = agora
      const d = alvo - atual
      atual = Math.abs(d) < 0.0004 ? alvo : atual + d * (1 - Math.exp(-dt / 110))
      aplicar(atual)
      if (atual !== alvo) quadro = requestAnimationFrame(passo)
    }
    const aoRolar = () => {
      if (document.body.dataset.view !== 'home') return
      const r = secao.current.getBoundingClientRect()
      const curso = Math.max(1, secao.current.offsetHeight - secao.current.firstElementChild.offsetHeight)
      caixa.classList.toggle('on', r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5)
      alvo = movimentoReduzido() ? 1 : entre(0, -r.top / (curso * 0.9), 1)
      if (movimentoReduzido() || atual === null) {
        atual = alvo
        aplicar(atual)
      } else if (!quadro) {
        antes = performance.now()
        quadro = requestAnimationFrame(passo)
      }
    }
    /* Avisa também quando a seção reaparece, ao voltar de outra tela. */
    const tamanho = new ResizeObserver(() => {
      const m = medirMoldura(caixa)
      if (!m) return
      minimo.current = m.minimo
      setMoldura(m)
      largura = 0
      atual = null
      aoRolar()
    })
    tamanho.observe(caixa)
    addEventListener('scroll', aoRolar, { passive: true })
    return () => {
      cancelAnimationFrame(quadro)
      tamanho.disconnect()
      removeEventListener('scroll', aoRolar)
    }
  }, [])

  const estiloDoVidro = moldura && { width: moldura.W, height: moldura.H, top: moldura.top, left: moldura.left }
  return (
    <section ref={secao} className="concept tent-bg" id="conceito" aria-label="O conceito" {...tom('#c8243c', '#ffffff')}>
      <div className="stick">
        <div className="wrap">
          <div className="card2">
            <div className="gb" id="gb" ref={gb}>
              <p className="tp" id="tp" ref={tp}>
                <Letras />
                <i className="car" ref={cursor} />
              </p>
              {['esq', 'dir'].map((lado) => (
                <span key={lado} className={lado === 'dir' ? 'gw gw-r' : 'gw'} aria-hidden="true">
                  <span className="gl" style={estiloDoVidro || undefined}>
                    {moldura && <Colchete lado={lado} m={moldura} />}
                  </span>
                </span>
              ))}
            </div>
            <div className="pe">
              <small>“O Verbo se fez carne e habitou entre nós.” · João 1:14</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
