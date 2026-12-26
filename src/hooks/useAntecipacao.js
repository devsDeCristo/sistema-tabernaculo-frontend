import { useRef } from 'react'
import { parado } from '../lib/movimento.js'
import { irPara } from '../lib/rota.js'

/** Antecipação: a seta do botão recua e parte; a página abre logo depois. */
export function useAntecipacao() {
  const indo = useRef(false)
  return (ev) => {
    if (parado() || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey) return
    ev.preventDefault()
    if (indo.current) return
    indo.current = true
    const a = ev.currentTarget
    a.classList.add('vai')
    setTimeout(() => {
      irPara(a.getAttribute('href'))
      setTimeout(() => {
        a.classList.remove('vai')
        indo.current = false
      }, 60)
    }, 120)
  }
}
