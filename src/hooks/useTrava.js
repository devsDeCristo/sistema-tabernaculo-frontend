import { useApp } from '../contexto/AppContext.jsx'
import { parado } from '../lib/movimento.js'

const toques = {}

/** O que está bloqueado balança no primeiro toque; se a pessoa insistir, abre o "Calma!". */
export function useTrava(chave) {
  const { lider, setDialogo } = useApp()
  if (lider) return {}
  const tocar = (ev) => {
    toques[chave] = (toques[chave] || 0) + 1
    if (toques[chave] > 1) setDialogo({ tipo: 'calma', chave, vez: toques[chave] })
    else if (!parado()) {
      ev.currentTarget.animate(
        [{ translate: '0' }, { translate: '-7px' }, { translate: '6px' }, { translate: '-3px' }, { translate: '0' }],
        { duration: 320, easing: 'ease-out' },
      )
    }
  }
  return {
    'data-trava': chave,
    onClick: (ev) => {
      if (!ev.target.closest('a[href],button')) tocar(ev)
    },
    onKeyDown: (ev) => {
      if (ev.repeat || ev.target !== ev.currentTarget || (ev.key !== 'Enter' && ev.key !== ' ')) return
      ev.preventDefault()
      tocar(ev)
    },
  }
}
