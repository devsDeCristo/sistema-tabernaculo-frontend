import { useEffect, useRef } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { parado, vibrar } from '../lib/movimento.js'

const PUXOU = 56 // distância, em pixels, a partir da qual o papel rasga

/* A tira que se solta é uma cópia presa ao body, para sair por cima do cartão. */
function soltarTira(botao) {
  const q = botao.getBoundingClientRect()
  const cor = getComputedStyle(botao).color
  const tira = document.createElement('div')
  tira.className = 'tira'
  tira.setAttribute('aria-hidden', 'true')
  tira.append(...[...botao.childNodes].map((n) => n.cloneNode(true)))
  tira.style.cssText = `left:${q.left}px;top:${q.top}px;width:${q.width}px;height:${q.height}px;color:${cor};background:${getComputedStyle(botao.closest('.tk-s')).backgroundColor};--tf:${cor}`
  document.body.appendChild(tira)
  return tira
}

function cair(tira, dx, dy) {
  if (parado()) {
    tira.remove()
    return
  }
  const lado = dx < 0 ? -1 : 1
  tira
    .animate(
      [
        { transform: `translate(${dx}px,${dy}px) rotate(${dx * 0.06}deg)` },
        { transform: `translate(${dx + lado * 34}px,${dy - 16}px) rotate(${dx * 0.06 + lado * 7}deg)`, offset: 0.22, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: `translate(${dx + lado * 120}px,${dy + innerHeight * 0.8}px) rotate(${lado * 48}deg)`, opacity: 0 },
      ],
      { duration: 950, easing: 'cubic-bezier(.2,.7,.3,1)' },
    )
    .finished.finally(() => tira.remove())
}

/** Código de barras do cartão. Arrastar ou tocar rasga e confirma o embarque. */
export default function CodigoDeBarras({ encontro, aoSoltar }) {
  const { salvarJornada } = useApp()
  const arraste = useRef(null)
  const arrastou = useRef(false)

  const rasgar = (tira, dx = 0, dy = 0) => {
    vibrar([8, 30, 14])
    cair(tira, dx, dy)
    salvarJornada((j) => {
      j.r = { ...j.r, [encontro.id]: Date.now() }
    })
    document.querySelector('.emb')?.focus({ preventScroll: true })
  }

  useEffect(() => () => arraste.current?.tira?.remove(), [])

  const aoApertar = (ev) => {
    if (ev.button) return
    arraste.current = { x: ev.clientX, y: ev.clientY, dx: 0, dy: 0, tira: null }
    arrastou.current = false
    ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const aoMover = (ev) => {
    const a = arraste.current
    if (!a) return
    const dx = ev.clientX - a.x
    const dy = ev.clientY - a.y
    if (!a.tira) {
      if (Math.hypot(dx, dy) < 7) return
      a.tira = soltarTira(ev.currentTarget)
      arrastou.current = true
      aoSoltar(true)
    }
    a.dx = dx
    a.dy = Math.max(-8, dy)
    a.tira.style.transform = `translate(${dx}px,${a.dy}px) rotate(${dx * 0.06}deg)`
  }
  const aoLargar = (ev) => {
    const a = arraste.current
    arraste.current = null
    if (!a?.tira) return
    if (ev.type === 'pointerup' && Math.hypot(a.dx, a.dy) > PUXOU) {
      rasgar(a.tira, a.dx, a.dy)
      return
    }
    const voltar = () => {
      a.tira.remove()
      aoSoltar(false)
    }
    if (parado()) voltar()
    else {
      a.tira
        .animate([{ transform: a.tira.style.transform }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' })
        .finished.finally(voltar)
    }
  }
  const aoTocar = (ev) => {
    // O clique que vem depois de um arraste não conta.
    if (arrastou.current) {
      arrastou.current = false
      return
    }
    const tira = soltarTira(ev.currentTarget)
    aoSoltar(true)
    rasgar(tira)
  }

  return (
    <button
      className="rasga"
      data-rasga={encontro.id}
      aria-label="Rasgar o código de barras e confirmar o embarque"
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoLargar}
      onPointerCancel={aoLargar}
      onClick={aoTocar}
    >
      <span className="bars" />
      <small>Puxe para o lado ou toque</small>
    </button>
  )
}
