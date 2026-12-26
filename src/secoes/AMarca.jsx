import { Marca } from '../componentes/Marca.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { CORES_DAS_PARTES, tom } from '../lib/marca.js'
import { semTurma } from '../lib/trilha.js'

const SIGNIFICADOS = [
  ['A tenda', 'Quatro partes formam o lugar de encontro no deserto. Êxodo 33:7', '#0b1530'],
  ['A cruz', 'O vazio que atravessa a tenda é a porta: Cristo. João 10:9', '#c98a1e'],
  ['As estações', 'Cada estação concluída encaixa uma parte. A última completa a tenda e a cruz.', '#6b3a8c'],
  ['Um só lugar', 'O Verbo se fez carne e habitou entre nós. João 1:14', '#c8243c'],
]
const PARTES = [
  'M184 62.4V176H124.4Z',
  'M216 62.4V176H275.6Z',
  'M108 208H184V368H24Z',
  'M216 208H287.2V279.2L296.8 288.8V368H376Z',
]

const Construcao = () => (
  <svg viewBox="0 0 400 400" role="img" aria-label="A logo do Tabernáculo sendo construída sobre uma grade">
    <g transform="translate(0 -10)">
      <g className="cg" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2">
        <circle cx="200" cy="192" r="180.8" />
        <circle cx="200" cy="192" r="88" />
        <path d="M200 21.6 383.9 372.8H16.1Z" strokeDasharray="6 6" />
        <path d="M188.8 0v400M211.2 0v400M0 104h400M0 180.8h400M0 203.2h400M0 372.8h400M200 21.6 16.1 372.8M200 21.6 383.9 372.8M16.1 0v400M383.9 0v400" />
      </g>
      <path className="xf" d="M184 62.4H216V176H275.6L292 208H211.2V368H184V208H108L124.4 176H184Z" fill="#e8a93c" />
      <g strokeWidth="9.6" strokeLinejoin="round">
        {PARTES.map((d, i) => (
          <path key={d} className={`p${i + 1}`} d={d} fill="#0b1530" stroke="#0b1530" />
        ))}
      </g>
      <g className="xc" strokeWidth="9.6" strokeLinejoin="round">
        {PARTES.map((d, i) => (
          <path key={d} d={d} fill={CORES_DAS_PARTES[i]} stroke={CORES_DAS_PARTES[i]} />
        ))}
      </g>
    </g>
  </svg>
)

export default function AMarca() {
  const { cfg } = useApp()
  const usos = [
    { nome: 'Marca', cor: '#0b1530', estilo: { background: '#e8a93c', color: '#0b1530' }, texto: 'Tabernáculo' },
    { nome: 'Negativo', cor: '#f6f0e4', estilo: { background: '#0b1530', color: '#f6f0e4' }, texto: 'Tabernáculo' },
    {
      nome: 'Padrão',
      cor: '#c8243c',
      classe: 'tent-bg',
      estilo: { color: '#0b1530', '--zz': '#e0d3bb', backgroundColor: '#efe6d6' },
      texto: `Turma ${semTurma(cfg?.turma)}`,
    },
    { nome: 'Ícone do app', cor: '#f6f0e4', classe: 'i', estilo: { background: '#c8243c', color: '#fff' }, texto: 'No bolso' },
  ]
  return (
    <>
      <section className="mk" id="marca" {...tom('#c8243c', '#ffffff')}>
        <div className="wrap">
          <Revela as="h2">
            A marca. <span className="gr">Uma tenda, uma cruz, uma jornada.</span>
          </Revela>
          <div className="mkg">
            <Revela className="mkp mkw">
              <Construcao />
            </Revela>
            <ol className="mean">
              {SIGNIFICADOS.map(([t, d, cor], i) => (
                <li key={t}>
                  <i style={{ background: cor }}>0{i + 1}</i>
                  <span>
                    <b>{t}</b>
                    <span>{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <section className="mk" aria-label="A marca em uso" {...tom('#c8243c', '#ffffff')}>
        <div className="wrap">
          <Revela as="h2">
            A marca <span className="gr">em uso.</span>
          </Revela>
          <div className="apps">
            {usos.map((u, i) => (
              <Revela key={u.nome} className={`ap ${u.classe || ''}`} atraso={i * 100} style={u.estilo}>
                <small>{u.nome}</small>
                <Marca cor={u.cor} className="m" />
                <span className="wm">{u.texto}</span>
              </Revela>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
