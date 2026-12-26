import { useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { useRascunho } from './useRascunho.js'

/** Anotação do discipulador em um documento próprio. Salva pelo botão ou ao sair do campo. */
export function useSalvarTexto(caminho, chave, salvo = '') {
  const { db } = useApp()
  const { valor, sujo, mudar, confirmar } = useRascunho(chave, salvo)
  const [situacao, setSituacao] = useState('')
  const salvar = async () => {
    setSituacao('Salvando…')
    try {
      await db.doc(caminho).set({ texto: valor, t: Date.now() })
      confirmar(valor)
      setSituacao('Salvo')
    } catch {
      setSituacao('Não consegui salvar. Tente de novo.')
    }
  }
  const campo = {
    id: chave,
    value: valor,
    onChange: (ev) => {
      mudar(ev.target.value)
      setSituacao('Não salvo')
    },
    onBlur: () => sujo && salvar(),
  }
  return { campo, situacao, salvar }
}
