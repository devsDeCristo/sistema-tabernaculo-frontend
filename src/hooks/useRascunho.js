import { useCallback, useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'

/** Campo de texto que guarda o que ainda não foi salvo, mesmo se a pessoa trocar de tela. */
export function useRascunho(chave, salvo = '') {
  const { rascunhos } = useApp()
  const [texto, setTexto] = useState(() => rascunhos.current[chave])
  const mudar = useCallback(
    (v) => {
      rascunhos.current[chave] = v
      setTexto(v)
    },
    [rascunhos, chave],
  )
  /** Descarta o rascunho depois de salvar, a não ser que a pessoa tenha continuado a escrever. */
  const confirmar = useCallback(
    (v) => {
      if (rascunhos.current[chave] !== v) return
      delete rascunhos.current[chave]
      setTexto(undefined)
    },
    [rascunhos, chave],
  )
  return { valor: texto ?? salvo, sujo: texto !== undefined && texto !== salvo, mudar, confirmar }
}
