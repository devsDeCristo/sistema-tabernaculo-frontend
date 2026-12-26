import { Janela } from '../componentes/Basicos.jsx'
import { Insignia } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { estiloDaEstacao } from '../lib/marca.js'
import { nomeDoBloco } from '../lib/trilha.js'

const RAIOS = Array.from({ length: 24 }, (_, i) => {
  const a = (i * Math.PI) / 12
  const ponto = (r, f) => (60 + r * f(a)).toFixed(1)
  const fora = i % 2 ? 76 : 84
  return { x1: ponto(66, Math.cos), y1: ponto(66, Math.sin), x2: ponto(fora, Math.cos), y2: ponto(fora, Math.sin) }
})
const depois = (s) => ({ animationDelay: `${s}s` })

/** Comemoração da estação completa. */
export default function Festa({ bloco, aoFechar }) {
  const { trilha } = useApp()
  const fim = trilha.encontros.every((e) => trilha.feito(e.id) || e.bloco === bloco.n)
  const fechar = (ev) => ev.currentTarget.closest('dialog').close()
  return (
    <Janela id="festa" titulo="fs-t" aoFechar={aoFechar}>
      <div className="fs" style={{ '--fa': bloco.n % 5 === 4 ? '#e8a93c' : estiloDaEstacao(bloco.n).ac }}>
        <div className="lz2">
          <svg className="ra2" viewBox="0 0 120 120" aria-hidden="true">
            {RAIOS.map((r, i) => (
              <line key={i} style={{ '--i': i }} {...r} />
            ))}
          </svg>
          <Insignia n={bloco.n} className="in2" />
        </div>
        <small className="sobe" style={depois(0.6)}>Insígnia conquistada</small>
        <h2 className="sobe" id="fs-t" style={depois(0.68)}>{nomeDoBloco(bloco)}</h2>
        <p className="sobe" style={depois(0.76)}>{fim ? 'Você percorreu toda a trilha.' : 'Você completou esta estação.'}</p>
        <div className="bt sobe" style={depois(0.84)}>
          <a href={fim ? '#diploma' : '#insignias'} onClick={fechar}>{fim ? 'Ver meu diploma' : 'Ver minhas insígnias'}</a>
          <button type="button" onClick={fechar}>Continuar</button>
        </div>
      </div>
    </Janela>
  )
}
