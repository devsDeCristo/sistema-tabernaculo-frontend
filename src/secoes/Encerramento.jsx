import assinatura from '../assets/assinatura.svg'
import { Insignia, Marca } from '../componentes/Marca.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { tom } from '../lib/marca.js'

const RAIOS = [-62, -38, -14, 10, 34, 58].map((graus) => {
  const a = (graus * Math.PI) / 180
  return [(100 + 92 * Math.sin(a)).toFixed(1), (146 - 92 * Math.cos(a)).toFixed(1)]
})

const Palco = () => (
  <div
    className="palco"
    role="img"
    aria-label="O ícone do Tabernáculo sai da tela de um celular, as cinco insígnias giram em volta dele e ele parte como um cometa"
  >
    <svg className="raios" viewBox="0 0 200 200" aria-hidden="true">
      {RAIOS.map(([x, y], i) => (
        <line key={x} x1="100" y1="146" x2={x} y2={y} style={{ '--d': `${i * 60}ms` }} />
      ))}
    </svg>
    <svg className="livro cel" viewBox="0 0 120 200" aria-hidden="true">
      <rect x="4" y="4" width="112" height="192" rx="22" fill="#0b1530" />
      <rect x="11" y="14" width="98" height="172" rx="14" fill="#f6efe2" />
      <rect x="44" y="8" width="32" height="5" rx="2.5" fill="#1d2b4f" />
      <rect x="18" y="150" width="84" height="22" rx="8" fill="#e8a93c" opacity=".9" />
      <rect x="18" y="122" width="60" height="7" rx="3.5" fill="#0b1530" opacity=".25" />
      <rect x="18" y="134" width="44" height="7" rx="3.5" fill="#0b1530" opacity=".18" />
      <circle className="glw" cx="60" cy="64" r="34" fill="#e8a93c" opacity=".35" />
    </svg>
    <div className="orb">
      {[0, 1, 2, 3, 4].map((n) => (
        <div key={n} className="sat" style={{ '--a': `${n * 72 - 90}deg`, '--d': `${n * 90}ms` }}>
          <div className="sat-i">
            <Insignia n={n} />
          </div>
        </div>
      ))}
    </div>
    <div className="sm">
      <span className="trail t1" />
      <span className="trail t2" />
      <span className="trail t3" />
      <div className="appi">
        <Marca cor="#e8a93c" />
      </div>
    </div>
  </div>
)

export default function Encerramento() {
  const { cfg } = useApp()
  return (
    <>
      <section className="foot" {...tom('#e8a93c', '#1b1206')}>
        <div className="wrap">
          <Palco />
          <Revela as="h2">
            Leve a tenda <span className="gr">para onde você for.</span>
          </Revela>
          <Revela as="p" atraso={100}>
            Discipulado não é um curso com data para acabar. É a vida de Cristo reproduzida em nós.
          </Revela>
          <Revela as="p" className="fcnx" atraso={160}>
            Tabernáculo é o app de discipulado da Igreja de Cristo.
          </Revela>
          <Revela as="p" atraso={220}>
            <a className="btn" href="#por-que">Por que discipular?</a>
          </Revela>
        </div>
      </section>
      <section className="bband" {...tom('#e8a93c', '#1b1206', true)}>
        <div className="wrap">
          <img className="assi" src={assinatura} alt="Igreja de Cristo no Brasil em Cidade Verde e Tabernáculo Discipulado" width="1645" height="380" />
          <p className="cp">Igreja de Cristo no Brasil em Cidade Verde · Discipulado · {cfg?.turma}</p>
        </div>
      </section>
    </>
  )
}
