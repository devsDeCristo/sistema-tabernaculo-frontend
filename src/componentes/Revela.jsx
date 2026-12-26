import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { movimentoReduzido } from '../lib/movimento.js'

let observador = null
const aoAparecer = new WeakMap()
const observar = (el, f) => {
  observador ||= new IntersectionObserver(
    (es) =>
      es.forEach((x) => {
        if (!x.isIntersecting) return
        aoAparecer.get(x.target)?.()
        observador.unobserve(x.target)
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  aoAparecer.set(el, f)
  observador.observe(el)
  return () => observador.unobserve(el)
}

// O que já apareceu não anima de novo quando a pessoa volta à mesma tela.
const jaVistos = new Set()
const assinatura = (el) => `${location.hash.startsWith('#encontro-') ? location.hash : ''}|${el.tagName}|${el.textContent}`

/** Elemento que entra suavemente quando chega à tela. `atraso` é em milissegundos. */
export default function Revela({ as: Tag = 'div', className = '', atraso, style, children, ...resto }) {
  const ref = useRef(null)
  const [estado, setEstado] = useState('')

  useLayoutEffect(() => {
    if (jaVistos.has(assinatura(ref.current))) setEstado(' in ja')
  }, [])
  useEffect(() => {
    if (estado) return
    const el = ref.current
    const mostrar = () => {
      jaVistos.add(assinatura(el))
      setEstado(' in')
    }
    if (movimentoReduzido()) {
      mostrar()
      return
    }
    return observar(el, mostrar)
  }, [estado])

  return (
    <Tag
      ref={ref}
      className={`${className} rv${estado}`.trim()}
      style={atraso ? { ...style, '--d': `${atraso}ms` } : style}
      {...resto}
    >
      {children}
    </Tag>
  )
}
