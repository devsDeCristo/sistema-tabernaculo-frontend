import { useEffect, useRef } from 'react'
import { Insignia } from '../componentes/Marca.jsx'
import { nomeDoBloco } from '../lib/trilha.js'

/** Aviso curto de encontro concluído. Some sozinho. */
export default function Passo({ bloco, n, total, aoFechar }) {
  const ref = useRef(null)
  const fechar = useRef(aoFechar)
  useEffect(() => {
    fechar.current = aoFechar
  })
  useEffect(() => {
    let t = setTimeout(() => {
      ref.current.classList.add('sai')
      t = setTimeout(() => fechar.current(), 220)
    }, 3200)
    return () => clearTimeout(t)
  }, [])
  return (
    <div id="passo" ref={ref} role="status" style={{ '--de': (n - 1) / total, '--ate': n / total }}>
      <Insignia n={bloco.n} />
      <span>
        <b>Encontro concluído</b>
        <small>{n} de {total} em {nomeDoBloco(bloco)}</small>
        <span className="bar"><i /></span>
      </span>
      <span className="num" aria-hidden="true">{n}<u>+1</u></span>
    </div>
  )
}
