import { useEffect, useRef } from 'react'
import { local } from '../lib/armazenamento.js'
import { vibrar } from '../lib/movimento.js'

const BORDA = 26
const DISTANCIA = 110

/** No celular, deslizar da borda esquerda volta de tela. Na primeira vez, uma dica ensina o gesto. */
export default function GestoDeVoltar({ ativo, conteudo, aoVoltar }) {
  const bola = useRef(null)
  const dica = useRef(null)
  const voltar = useRef(aoVoltar)
  useEffect(() => {
    voltar.current = aoVoltar
  })

  useEffect(() => {
    if (!ativo) return
    const el = conteudo.current
    let g = null
    const comecar = (e) => {
      const t = e.touches[0]
      if (e.touches.length > 1 || t.clientX > BORDA) return
      g = { x: t.clientX, y: t.clientY, dx: 0, lado: null, vibrou: false }
    }
    const mover = (e) => {
      if (!g) return
      const dx = e.touches[0].clientX - g.x
      const dy = e.touches[0].clientY - g.y
      if (g.lado === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) g.lado = Math.abs(dx) > Math.abs(dy)
      if (g.lado === false) g = null
      if (!g?.lado) return
      e.preventDefault()
      g.dx = Math.max(0, dx)
      const k = Math.min(1, g.dx / DISTANCIA)
      el.style.transition = 'none'
      el.style.transform = `translateX(${g.dx * 0.85}px)`
      el.style.opacity = String(1 - k * 0.35)
      bola.current.style.setProperty('--k', k)
      bola.current.classList.toggle('ok', k >= 1)
      if (k >= 1 && !g.vibrou) {
        g.vibrou = true
        vibrar(8)
      }
    }
    const soltar = () => {
      if (!g) return
      const foi = g.dx > DISTANCIA
      g = null
      el.style.transition = 'transform .32s var(--ease),opacity .32s'
      bola.current.style.setProperty('--k', 0)
      bola.current.classList.remove('ok')
      if (!foi) {
        el.style.transform = ''
        el.style.opacity = ''
        return
      }
      el.style.transform = 'translateX(60vw)'
      el.style.opacity = '0'
      setTimeout(() => {
        el.style.transition = ''
        el.style.transform = ''
        el.style.opacity = ''
        voltar.current()
      }, 200)
    }
    addEventListener('touchstart', comecar, { passive: true })
    addEventListener('touchmove', mover, { passive: false })
    addEventListener('touchend', soltar)
    addEventListener('touchcancel', soltar)
    return () => {
      removeEventListener('touchstart', comecar)
      removeEventListener('touchmove', mover)
      removeEventListener('touchend', soltar)
      removeEventListener('touchcancel', soltar)
    }
  }, [ativo, conteudo])

  useEffect(() => {
    if (!ativo || !matchMedia('(pointer:coarse)').matches || local.ler('tab-dica')) return
    const el = dica.current
    const ts = [
      setTimeout(() => {
        local.gravar('tab-dica', '1')
        el.classList.add('on')
      }, 700),
      setTimeout(() => el.classList.remove('on'), 4800),
    ]
    return () => {
      ts.forEach(clearTimeout)
      el.classList.remove('on')
    }
  }, [ativo])

  return (
    <>
      <div className="edge" id="edge" ref={bola} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="toast" id="toast" ref={dica} role="status">
        <i />
        Deslize da borda esquerda para voltar
      </div>
    </>
  )
}
