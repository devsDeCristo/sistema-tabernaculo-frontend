import { useEffect } from 'react'

/** Pausa as animações das seções que estão fora da tela, para poupar bateria. */
export function useDescansarForaDaTela(...deps) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((x) => x.target.classList.toggle('fora', !x.isIntersecting)),
      { rootMargin: '120px 0px' },
    )
    document
      .querySelectorAll('#inicio,#conceito,#emaus,#por-que>section,#app>section')
      .forEach((x) => io.observe(x))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
