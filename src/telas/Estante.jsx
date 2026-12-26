import { useState } from 'react'
import CapaDoLivro from '../componentes/CapaDoLivro.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { SITUACOES, leituraDe, livrosDaTrilha, ondeParou, porcento } from '../lib/leitura.js'
import { nomeDoBloco } from '../lib/trilha.js'

const FILTROS = [['', 'Todos'], ['novo', SITUACOES.novo], ['lendo', SITUACOES.lendo], ['lido', 'Lidos'], ['parei', 'Pausados']]

export default function Estante() {
  const { trilha, jornada, setDialogo } = useApp()
  const [filtro, setFiltro] = useState('')
  const livros = livrosDaTrilha(trilha.blocos).map((x) => ({ x, r: leituraDe(jornada, x.k) }))
  const com = (st) => livros.filter((o) => !st || o.r.st === st)
  const lidas = livros.reduce((a, { r }) => a + (r.st === 'lido' ? r.tot || r.pag : r.pag), 0)
  const abrir = (k) => setDialogo({ tipo: 'livro', chave: k })

  return (
    <section className="rg-s" id="s-leitura">
      <h3>Estante do discipulado</h3>
      <div className="lz">
        <span><b>{com('lido').length}</b>de {livros.length} livros lidos</span>
        <span><b>{lidas}</b>{lidas === 1 ? 'página lida' : 'páginas lidas'}</span>
      </div>
      {com('lendo').length > 0 ? (
        <div className="lendo">
          {com('lendo').map(({ x, r }) => (
            <article key={x.k} className="lv">
              <CapaDoLivro livro={x} />
              <div className="tx">
                <h4>{x.titulo}</h4>
                <span className="au">{x.autor}</span>
                <div className="pct">
                  {r.tot ? <><b>{porcento(r)}%</b><span>página {r.pag} de {r.tot}</span></> : <span>{ondeParou(r)}</span>}
                </div>
                <span className="barra"><i style={{ width: `${porcento(r)}%` }} /></span>
                <button className="btn" data-livro={x.k} aria-label={`Atualizar leitura de ${x.titulo}`} onClick={() => abrir(x.k)}>
                  Atualizar leitura
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="vz">Nenhum livro em leitura. Toque em um livro da estante e marque “Lendo” para começar o registro.</p>
      )}
      <div className="fil" role="group" aria-label="Filtrar a estante">
        {FILTROS.map(([st, t]) => (
          <button key={st} className="chipb" data-fil={st} aria-pressed={filtro === st} onClick={() => setFiltro(st)}>
            {t} {com(st).length}
          </button>
        ))}
      </div>
      {com(filtro).length > 0 ? (
        <ul className="prat">
          {com(filtro).map(({ x, r }) => (
            <li key={x.k}>
              <button data-livro={x.k} aria-label={`${x.titulo}, ${SITUACOES[r.st]}. Abrir registro`} onClick={() => abrir(x.k)}>
                <CapaDoLivro livro={x} leitura={r} />
                <span className="es" />
                <span className="rs">
                  {SITUACOES[r.st]}
                  <small>{ondeParou(r) || nomeDoBloco(x.bloco)}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vz">Nenhum livro aqui ainda.</p>
      )}
    </section>
  )
}
