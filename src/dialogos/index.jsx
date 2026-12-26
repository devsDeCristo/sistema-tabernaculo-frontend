import { useEffect } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import Calma from './Calma.jsx'
import Festa from './Festa.jsx'
import Livro from './Livro.jsx'
import Passo from './Passo.jsx'

const TIPOS = { calma: Calma, festa: Festa, livro: Livro, passo: Passo }

/** Mostra o aviso ou a janela que estiver aberta. Só existe uma por vez. */
export default function Dialogos() {
  const { dialogo, setDialogo } = useApp()
  useEffect(() => {
    const fechar = () => setDialogo((d) => (d?.tipo === 'passo' ? null : d))
    addEventListener('hashchange', fechar)
    return () => removeEventListener('hashchange', fechar)
  }, [setDialogo])
  if (!dialogo) return null
  const Tipo = TIPOS[dialogo.tipo]
  return <Tipo key={`${dialogo.tipo}-${dialogo.vez || ''}`} {...dialogo} aoFechar={() => setDialogo(null)} />
}
