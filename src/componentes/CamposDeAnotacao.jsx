import { useRef, useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { useComemorar } from '../hooks/useComemorar.js'
import { useRascunho } from '../hooks/useRascunho.js'

/** Reflexão, oração e "concluí" de um encontro. Os mesmos campos aparecem na aula e nos registros. */
export default function CamposDeAnotacao({ encontro: { id } }) {
  const { jornada, salvarJornada } = useApp()
  const comemorar = useComemorar()
  const salvo = jornada.e?.[id] || {}
  const nota = useRascunho(`nota-${id}`, salvo.nota)
  const oracao = useRascunho(`ora-${id}`, salvo.oracao)
  const [situacao, setSituacao] = useState(null)
  const rotulo = useRef(null)

  const salvar = async (feito) => {
    const [n, o] = [nota.valor, oracao.valor]
    setSituacao('Salvando…')
    const noBanco = await salvarJornada((j) => {
      j.e[id] = { nota: n, oracao: o, feito: feito ?? !!j.e[id]?.feito, t: Date.now() }
    })
    nota.confirmar(n)
    oracao.confirmar(o)
    setSituacao(noBanco ? 'Salvo' : 'Salvo só neste aparelho')
  }
  const digitar = (campo) => (ev) => {
    campo.mudar(ev.target.value)
    setSituacao('Não salvo')
  }
  const aoSair = (campo) => () => {
    if (campo.sujo) salvar()
  }
  const marcar = (ev) => {
    comemorar(id, ev.target.checked, rotulo.current)
    salvar(ev.target.checked)
  }

  return (
    <>
      <label htmlFor={`nota-${id}`}>Reflexão e anotações</label>
      <textarea id={`nota-${id}`} value={nota.valor} onChange={digitar(nota)} onBlur={aoSair(nota)} />
      <label htmlFor={`ora-${id}`}>Oração ou compromisso da semana</label>
      <textarea id={`ora-${id}`} value={oracao.valor} onChange={digitar(oracao)} onBlur={aoSair(oracao)} />
      <label className="chk" ref={rotulo}>
        <input type="checkbox" id={`feito-${id}`} checked={!!salvo.feito} onChange={marcar} /> Concluí este encontro
      </label>
      <div className="links2">
        <button className="btn p" onClick={() => salvar()}>Salvar</button>
        <span className="st" id={`st-${id}`} role="status">{situacao ?? (salvo.t ? 'Salvo' : '')}</span>
      </div>
    </>
  )
}
