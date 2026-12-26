import { useEffect, useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { local } from '../lib/armazenamento.js'
import { Marca } from './Marca.jsx'

/** No computador: a aba com a próxima seção, à esquerda, e os pontos da página, à direita. */
export function Laterais({ secoes, atual }) {
  const i = secoes.findIndex(([id]) => id === atual)
  const proxima = secoes[i + 1]
  const texto = proxima ? `Próximo: ${proxima[1]}` : 'Voltar ao início'
  // As cores vêm da própria seção.
  const [cores, setCores] = useState({ ac: '#e8a93c', escuro: false })
  useEffect(() => {
    const d = document.getElementById(atual)?.dataset
    setCores({ ac: d?.ac || '#e8a93c', escuro: !!d?.dk })
  }, [atual])
  return (
    <>
      <div className="side sl" aria-label="Próxima seção">
        <a
          key={atual}
          className={`stab sw ${cores.escuro ? 'lt' : ''}`}
          id="stab"
          href={`#${proxima ? proxima[0] : 'inicio'}`}
          aria-label={texto}
          style={{ '--sac': cores.ac }}
        >
          <span className="si">
            <Marca cor={cores.escuro ? '#0b1530' : cores.ac} />
          </span>
          <span className="stx">{texto}</span>
          <span className="sa" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${proxima ? 0 : 180}deg)` }}>
              <path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" />
            </svg>
          </span>
        </a>
      </div>
      <div className="side sr">
        <div className="dots" id="dots" aria-hidden="true">
          {secoes.map(([id, nome]) => (
            <a key={id} href={`#${id}`} data-dot={id} className={id === atual ? 'on' : ''} aria-label={nome} tabIndex={-1} />
          ))}
        </div>
      </div>
    </>
  )
}

export function BotaoDePausa() {
  const [pausado, setPausado] = useState(() => !!local.ler('tab-pause'))
  useEffect(() => {
    document.documentElement.classList.toggle('paused', pausado)
    local.gravar('tab-pause', pausado ? '1' : '')
  }, [pausado])
  const rotulo = pausado ? 'Retomar animações' : 'Pausar animações'
  return (
    <button className="pause" id="pause" aria-pressed={pausado} aria-label={rotulo} title={rotulo} onClick={() => setPausado(!pausado)}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d={pausado ? 'M6 4l10 6-10 6Z' : 'M6 4h3v12H6zM11 4h3v12h-3z'} fill="currentColor" />
      </svg>
    </button>
  )
}

export function BarraVendoComoAluno() {
  const { comoAluno, verComo } = useApp()
  if (!comoAluno) return null
  return (
    <div id="prevbar" role="status">
      <span>Vendo como aluno</span>
      <button type="button" onClick={() => verComo(false)}>Sair</button>
    </div>
  )
}
