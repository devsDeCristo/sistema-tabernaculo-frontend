import { Insignia } from '../componentes/Marca.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { tom } from '../lib/marca.js'
import { nomeDoBloco, plural } from '../lib/trilha.js'

export default function Indice() {
  const { lider, trilha } = useApp()
  return (
    <section className="ix" id="indice" {...tom('#e8a93c', '#1b1206')}>
      <div className="wrap">
        <Revela as="h2">
          As estações. <span className="gr">Entre por onde quiser.</span>
        </Revela>
        <div className="rows">
          {trilha.blocos.map((b, i) => {
            const es = trilha.doBloco(b.n)
            const aqui = trilha.proximo?.bloco === b.n
            return (
              <Revela as="a" key={b.n} className={`row ${aqui ? 'aqui' : ''}`} atraso={i * 80} href={`#bloco-${b.n}`}>
                <span className="rn">
                  <Insignia n={b.n} />
                </span>
                <span>
                  <b>{nomeDoBloco(b)}</b>
                  <small>
                    {aqui && <><em className="aq">{lider ? 'Próximo encontro aqui' : 'Você está aqui'}</em> </>}
                    {b.nome} · {plural(es.length, 'encontro')}
                    {!lider && ` · ${plural(es.filter((e) => trilha.feito(e.id)).length, 'concluído')}`}
                  </small>
                </span>
                <span className="ra" aria-hidden="true">→</span>
              </Revela>
            )
          })}
        </div>
      </div>
    </section>
  )
}
