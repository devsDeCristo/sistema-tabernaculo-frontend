import { useEffect } from 'react'
import { Avatar } from '../componentes/Basicos.jsx'
import { Marca } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { dataCurta } from '../lib/datas.js'
import { CORES_DAS_PARTES, CRUZ, PARTES, estiloDaEstacao } from '../lib/marca.js'
import { aberto, plural, semTurma } from '../lib/trilha.js'

const PINOS = [[41, 35], [59, 35], [29, 74], [80, 84], [50, 48]]

function Mapa({ estacao, rotulo }) {
  const { lider, trilha } = useApp()
  const ganhou = (n) => !lider && trilha.ganhou(n)
  const [cx, cy] = PINOS[estacao]
  return (
    <svg viewBox="0 4 100 96" role="img" aria-label={`Mapa da trilha: você está em ${rotulo}`}>
      {ganhou(4) && <path d={CRUZ} fill="#e8a93c" />}
      {PARTES.map((d, i) => {
        const aqui = i === estacao
        const cor = ganhou(i) ? CORES_DAS_PARTES[i] : null
        return (
          <path
            key={d}
            d={d}
            fill={cor || (aqui ? '#cfd8ea' : '#e9e4da')}
            stroke={cor || (aqui ? '#2f4aa0' : '#e9e4da')}
            strokeWidth={aqui ? 1.6 : 2.4}
            strokeLinejoin="round"
          />
        )
      })}
      <circle className="pin" cx={cx} cy={cy} r="3.2" fill="#c8243c" />
      <circle cx={cx} cy={cy} r="3.2" fill="#c8243c" stroke="#fff" strokeWidth="1.4" />
    </svg>
  )
}

const Campo = ({ rotulo, children }) => (
  <div>
    <small>{rotulo}</small>
    <b>{children}</b>
  </div>
)

/** "Onde você está": a posição na trilha, ao lado do login. */
export default function Posicao({ ref }) {
  const { lider, primeiroNome, jornada, trilha, cfg } = useApp()
  const p = trilha.proximo
  const n = p ? p.bloco : (trilha.blocos.at(-1)?.n ?? 4)
  const conta = lider ? aberto : (e) => trilha.feito(e.id)
  const daEstacao = trilha.doBloco(n)
  const andados = daEstacao.filter(conta).length
  const trecho = daEstacao.length ? andados / daEstacao.length : 0
  const total = trilha.encontros.length
  const pct = total ? Math.round((trilha.encontros.filter(conta).length / total) * 100) : 0
  const de = trilha.partida(n)
  const tenda = trilha.bloco(n)?.tenda || ''
  const nome = lider ? 'Discipulador' : primeiroNome || 'Você'

  useEffect(() => {
    const t = setTimeout(() => ref.current?.classList.add('run'), 250)
    return () => clearTimeout(t)
  }, [ref])

  return (
    <aside
      className="ph2"
      id="ph2"
      ref={ref}
      aria-label="Sua posição na trilha"
      style={{ '--a': `${(trecho * 180).toFixed(1)}deg`, '--o': (157 * (1 - trecho)).toFixed(1) }}
    >
      <div className="tp2">
        <b>Onde você está</b>
        <Avatar foto={lider ? '' : jornada.foto} nome={nome} />
      </div>
      <div className="rt">
        <div>
          <b>{de.c}</b>
          <small>{de.t}</small>
        </div>
        <div className="arc">
          <svg viewBox="0 0 120 62" aria-hidden="true">
            <path d="M10 55A50 50 0 0 1 110 55" fill="none" stroke="#ffffff40" strokeWidth="2" strokeDasharray="3 4" />
            <path className="tr" d="M10 55A50 50 0 0 1 110 55" fill="none" stroke="#e8a93c" strokeWidth="2.4" />
            <g className="mk2">
              <g transform="translate(2 47) scale(.16)" fill="#e8a93c" stroke="#e8a93c" strokeWidth="2.4" strokeLinejoin="round">
                {PARTES.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
            </g>
          </svg>
          {andados} de {plural(daEstacao.length, lider ? 'liberado' : 'encontro')}
        </div>
        <div className="to2">
          <b>{estiloDaEstacao(n).c}</b>
          <small>{tenda}</small>
        </div>
      </div>
      <div className="wc">
        <div className="hd">
          <div>
            <div className="br2">
              <Marca />
              Tabernáculo
            </div>
            <div className="pc2">{pct}<sup>%</sup></div>
            <small>{lider ? 'da trilha liberada para a turma' : 'da trilha percorrida'}</small>
          </div>
          <div className="mapa">
            <Mapa estacao={n % 5} rotulo={tenda} />
          </div>
        </div>
        <div className="wf">
          <Campo rotulo="Passageiro">{nome}</Campo>
          <Campo rotulo="Próximo">{p ? dataCurta(p.data) : 'A definir'}</Campo>
          <Campo rotulo="Portão">{p ? trilha.localDe(p) : 'A definir'}</Campo>
          <Campo rotulo="Horário">{(p && trilha.horaDe(p)) || 'A definir'}</Campo>
          <Campo rotulo="Assento">{p?.num || '·'}</Campo>
          <Campo rotulo="Turma">{semTurma(cfg?.turma) || 'A definir'}</Campo>
        </div>
        <div className="perf" />
        <div className="bp">Cartão de embarque</div>
        <div className="bars2" aria-hidden="true" />
      </div>
    </aside>
  )
}
