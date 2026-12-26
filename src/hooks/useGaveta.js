import { useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'

/** Estado de um <details> que continua aberto ou fechado quando a pessoa volta à tela. */
export function useGaveta(chave, inicial = false) {
  const { gavetas } = useApp()
  const [open, setOpen] = useState(() => gavetas.current[chave] ?? inicial)
  const onToggle = (ev) => {
    if (ev.target !== ev.currentTarget) return
    gavetas.current[chave] = ev.currentTarget.open
    setOpen(ev.currentTarget.open)
  }
  return { open, onToggle }
}
