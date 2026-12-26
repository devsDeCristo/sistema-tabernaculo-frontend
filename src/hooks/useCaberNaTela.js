import { useEffect } from 'react'

const SECOES = '.pq,.sec,.ins,.ix,.est,.mk,.foot'

/* Rede de segurança: se o conteúdo de uma seção passar da altura da tela, reduz só o necessário (até 70%). */
function caber() {
  if (document.body.dataset.view !== 'home') return
  document.querySelectorAll(SECOES).forEach((s) => {
    const w = s.querySelector(':scope>.wrap')
    if (!w) return
    const zoom = (z) => w.style.setProperty('--z', z.toFixed(3))
    zoom(1)
    if ((innerWidth > 820 && s.matches('.sec,.ins')) || (innerWidth > 700 && s.matches('.est'))) return
    const limite = parseFloat(getComputedStyle(s).minHeight) || innerHeight
    const cabe = () => s.getBoundingClientRect().height <= limite + 1
    if (cabe()) return
    let a = 0.7
    let b = 1
    zoom(a)
    if (!cabe()) return
    for (let i = 0; i < 5; i++) {
      const m = (a + b) / 2
      zoom(m)
      if (cabe()) a = m
      else b = m
    }
    zoom(a)
  })
}

export function useCaberNaTela(...deps) {
  useEffect(() => {
    caber()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => {
    document.fonts?.ready.then(caber)
    let t = 0
    let antes = ''
    const aoMudar = () => {
      clearTimeout(t)
      t = setTimeout(() => {
        // No celular, a barra de endereço muda a altura da janela a toda hora: só mede se a tela mudou mesmo.
        const p = document.querySelector('.pq.p0')
        const k = `${innerWidth}|${p ? getComputedStyle(p).minHeight : innerHeight}`
        if (k === antes) return
        antes = k
        caber()
      }, 120)
    }
    addEventListener('resize', aoMudar)
    return () => {
      clearTimeout(t)
      removeEventListener('resize', aoMudar)
    }
  }, [])
}
