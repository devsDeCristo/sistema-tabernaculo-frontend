import { Mensagem } from '../componentes/Basicos.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import AMarca from '../secoes/AMarca.jsx'
import Embarque, { BotaoNovoEncontro } from '../secoes/Embarque.jsx'
import Encerramento from '../secoes/Encerramento.jsx'
import Estacao, { OutrosEncontros } from '../secoes/Estacao.jsx'
import Indice from '../secoes/Indice.jsx'
import Insignias from '../secoes/Insignias.jsx'

/** Parte da página inicial que depende da trilha. A capa e a apresentação ficam no App. */
export default function Inicio() {
  const { lider, trilha, carregado } = useApp()
  if (!carregado) return <Mensagem>Armando a tenda…</Mensagem>
  if (!trilha.encontros.length) {
    return (
      <section className="sec" id="trilha">
        <div className="wrap">
          <h2>A jornada</h2>
          <p className="sub">
            {lider
              ? 'A trilha está vazia. Comece pelo primeiro encontro.'
              : 'O discipulador ainda está montando a trilha. Volte em breve.'}
          </p>
          {lider && (
            <div className="tools">
              <BotaoNovoEncontro />
            </div>
          )}
        </div>
      </section>
    )
  }
  return (
    <>
      <Embarque />
      <Insignias />
      <Indice />
      {trilha.blocos.map((b) => (
        <Estacao key={b.n} bloco={b} />
      ))}
      <OutrosEncontros />
      <AMarca />
      <Encerramento />
    </>
  )
}
