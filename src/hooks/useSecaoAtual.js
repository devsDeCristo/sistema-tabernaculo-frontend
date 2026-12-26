import { useState } from 'react'
import { useAoRolar } from './useAoRolar.js'

/** Qual seção da página inicial está na tela agora. */
export function useSecaoAtual(secoes, ativa) {
  const [atual, setAtual] = useState('inicio')
  useAoRolar(() => {
    if (!ativa) return
    let c = 'inicio'
    for (const [id] of secoes) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top < innerHeight * (id === 'conceito' ? 0.2 : 0.5)) c = id
    }
    setAtual(c)
  }, [ativa, secoes.length])
  return atual
}
