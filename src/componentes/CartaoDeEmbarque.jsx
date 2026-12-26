import { useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { useTrava } from '../hooks/useTrava.js'
import { dataCurta, dataLonga } from '../lib/datas.js'
import { estiloDaEstacao } from '../lib/marca.js'
import { aberto, primeiraPassagem } from '../lib/trilha.js'
import CodigoDeBarras from './CodigoDeBarras.jsx'
import { Marca } from './Marca.jsx'
import Revela from './Revela.jsx'

const Campo = ({ rotulo, destaque, children }) => (
  <div>
    <small>{rotulo}</small>
    <b className={destaque ? 'a' : ''}>{children}</b>
  </div>
)

/** Cartão de embarque de um encontro. Na aula (`grande`), pode ser rasgado; na página inicial, é um link. */
export default function CartaoDeEmbarque({ encontro: e, grande }) {
  const { lider, cfg, primeiroNome, trilha, jornada } = useApp()
  const [solto, setSolto] = useState(false)
  const trava = useTrava(e.id)

  const cores = estiloDaEstacao(e.bloco)
  const de = trilha.partida(e.bloco)
  const liberado = aberto(e)
  const rasgado = grande && !lider && liberado && !!jornada.r?.[e.id]
  const podeRasgar = grande && !lider && liberado
  const hora = trilha.horaDe(e)
  const estilo = { '--tb': cores.bg, '--tf': cores.fg, '--ta': cores.ac }

  const conteudo = (
    <>
      <div className="tk-m">
        <div className="tk-top">
          <span className="br">
            <Marca cor={cores.fg} />
            Tabernáculo
          </span>
          <span>Cartão de embarque</span>
        </div>
        <div className="tk-r">
          <div>
            <b>{de.c}</b>
            <small>{de.t}</small>
          </div>
          <div className="tk-path" style={{ '--t': trilha.trecho(e).toFixed(3) }}>
            <Marca cor={cores.ac} />
          </div>
          <div className="to">
            <b>{cores.c}</b>
            <small>{trilha.bloco(e.bloco)?.tenda || ''}</small>
          </div>
        </div>
        <p className="tk-t">{e.titulo}</p>
        <div className="tk-f">
          <Campo rotulo="Passageiro">{lider ? cfg?.turma || 'Turma' : primeiroNome || 'Você'}</Campo>
          <Campo rotulo="Embarque">{dataLonga(e.data)}</Campo>
          {hora && <Campo rotulo="Horário">{hora}</Campo>}
          <Campo rotulo="Portão">{trilha.localDe(e)}</Campo>
          <Campo rotulo="Leitura">{e.leitura || 'A definir'}</Campo>
          <Campo rotulo="Passagem" destaque>{primeiraPassagem(e)}</Campo>
        </div>
      </div>
      <div className="tk-s">
        <div>
          <small>Assento</small>
          <b>{e.num || '·'}</b>
        </div>
        <div>
          <small>Data</small>
          <b>{dataCurta(e.data)}</b>
        </div>
        {rasgado && <small className="cfm">✓ Embarque confirmado</small>}
        {grande && !lider && (liberado || e.id === trilha.atual?.id) && (
          <a className="emb" href="#registros">
            Embarcar <span className="ar">→</span>
          </a>
        )}
        {!podeRasgar && <div className="bars" aria-hidden="true" />}
        {podeRasgar && !rasgado && <CodigoDeBarras encontro={e} aoSoltar={setSolto} />}
      </div>
      {!liberado && <span className="stamp">Libera {dataCurta(e.data)}</span>}
    </>
  )
  const apagado = liberado ? '' : 'off'

  if (grande) {
    return (
      <article
        className={`tk ${rasgado || solto ? 'rasg' : ''} ${apagado}`}
        style={estilo}
        aria-label="Cartão de embarque"
        {...(liberado ? {} : trava)}
      >
        {conteudo}
      </article>
    )
  }
  if (liberado || lider) {
    return (
      <Revela as="a" className={`tk ${apagado}`} href={`#encontro-${e.id}`} atraso={160} style={estilo}>
        {conteudo}
      </Revela>
    )
  }
  return (
    <Revela as="article" className={`tk ${apagado}`} style={estilo} aria-label="Cartão de embarque" {...trava}>
      {conteudo}
    </Revela>
  )
}
