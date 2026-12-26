import { useEffect, useRef } from 'react'

/** Chama a função no máximo uma vez por quadro enquanto a página rola ou muda de tamanho. */
export function useAoRolar(funcao, deps) {
  const atual = useRef(funcao)
  useEffect(() => {
    atual.current = funcao
  })
  useEffect(() => {
    let q = 0
    const pedir = () => {
      q ||= requestAnimationFrame(() => {
        q = 0
        atual.current()
      })
    }
    pedir()
    document.fonts?.ready.then(pedir)
    addEventListener('scroll', pedir, { passive: true })
    addEventListener('resize', pedir)
    return () => {
      cancelAnimationFrame(q)
      removeEventListener('scroll', pedir)
      removeEventListener('resize', pedir)
    }
    // As dependências vêm de quem usa: servem para medir de novo quando o conteúdo muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
