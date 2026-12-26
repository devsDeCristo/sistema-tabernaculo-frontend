import { porcento } from '../lib/leitura.js'
import { estiloDaEstacao } from '../lib/marca.js'

/** Capa desenhada com as cores da estação. Com `leitura`, mostra a fita de lido ou o progresso. */
export default function CapaDoLivro({ livro, leitura: r }) {
  const t = estiloDaEstacao(livro.bloco.n)
  return (
    <span className="capa" style={{ '--cb': t.bg, '--cf': t.fg }} aria-hidden="true">
      <b>{livro.titulo}</b>
      <small>{livro.autor}</small>
      {r?.st === 'lido' && <i className="fita" />}
      {r && r.st !== 'lido' && r.st !== 'novo' && r.tot > 0 && (
        <span className="pg3">
          <i style={{ width: `${porcento(r)}%` }} />
        </span>
      )}
    </span>
  )
}
