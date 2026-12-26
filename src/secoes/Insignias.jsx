import selo from '../assets/selo.webp'
import { Insignia, ParteDaTenda } from '../componentes/Marca.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { useTrava } from '../hooks/useTrava.js'
import { CRUZ, PARTES, tom } from '../lib/marca.js'
import { nomeDoBloco } from '../lib/trilha.js'

const Cadeado = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor" stroke="none" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </svg>
)
const Selo = () => <img src={selo} alt="" width="72" height="72" />

/* A tenda que se monta: uma parte por estação, e a cruz na última. */
function Tenda({ quantosGanharam, ganhou }) {
  const { lider, alunos } = useApp()
  const k = [0, 1, 2, 3, 4].filter(ganhou).length
  const titulo = `Sua tenda: ${k} de 5 partes`
  return (
    <Revela className="tc">
      <svg viewBox="0 4 100 96" role="img" aria-label={titulo}>
        {(ganhou(4) || lider) && <path className="glowx" d={CRUZ} fill="#e8a93c" opacity={ganhou(4) ? undefined : '.5'} />}
        {PARTES.map((d, i) => {
          const parte = alunos.length ? quantosGanharam(i) / alunos.length : 0
          return (
            <g key={d}>
              {(lider || !ganhou(i)) && <path className="no" d={d} />}
              {(lider || ganhou(i)) && <ParteDaTenda i={i} opacity={lider ? (0.35 + 0.65 * parte).toFixed(2) : undefined} />}
            </g>
          )
        })}
      </svg>
      <p>{lider ? 'A tenda da turma' : titulo}. Cada estação encaixa uma parte, e a última completa a cruz.</p>
    </Revela>
  )
}

function SeloDeConclusao() {
  const { lider, trilha } = useApp()
  const trava = useTrava('selo')
  if (lider || trilha.concluiu) {
    return (
      <Revela as="a" className="dipc" href="#diploma">
        <Selo />
        <span>
          <b>{lider ? 'Diplomas da turma' : 'Selo de conclusão'}</b>
          <small>{lider ? 'Veja quem já concluiu e o modelo do diploma.' : 'Conquistado! Toque para ver seu diploma.'}</small>
        </span>
        <i aria-hidden="true">→</i>
      </Revela>
    )
  }
  return (
    <Revela as="a" className="dipc trc" role="button" tabIndex={0} aria-label="Selo de conclusão, bloqueado" {...trava}>
      <span className="sw">
        <Selo />
        <Cadeado />
      </span>
      <span>
        <b>Selo de conclusão</b>
        <small>
          Liberado ao concluir todas as estações · {trilha.feitos} de {trilha.encontros.length} encontros
        </small>
      </span>
      <i aria-hidden="true">
        <Cadeado />
      </i>
    </Revela>
  )
}

export default function Insignias() {
  const { lider, alunos, trilha } = useApp()
  const quantosGanharam = (n) => alunos.filter(([, j]) => trilha.ganhou(n, j)).length
  const ganhou = (n) => (lider ? quantosGanharam(n) > 0 : trilha.ganhou(n))
  return (
    <section className="ins" id="insignias" {...tom('#e8a93c', '#1b1206', true)}>
      <div className="wrap">
        <Revela as="h2">
          {lider ? 'As insígnias da turma.' : 'Suas insígnias.'}{' '}
          <span className="gr">{lider ? 'Quem já completou cada estação.' : 'Complete uma estação, ganhe a insígnia.'}</span>
        </Revela>
        <div className="insg">
          <Tenda quantosGanharam={quantosGanharam} ganhou={ganhou} />
          <div>
            <div className="bgrid">
              {trilha.blocos.map((b, i) => {
                const es = trilha.doBloco(b.n)
                const feitos = es.filter((e) => trilha.feito(e.id)).length
                return (
                  <Revela key={b.n} className={`bd ${ganhou(b.n) ? 'got' : ''}`} atraso={i * 110}>
                    <Insignia n={b.n} ganha={lider || ganhou(b.n)} />
                    <b>{nomeDoBloco(b)}</b>
                    <small>
                      {lider
                        ? `${quantosGanharam(b.n)} de ${alunos.length} participantes`
                        : `${feitos} de ${es.length} encontros`}
                    </small>
                    {!lider && (
                      <div className="pg">
                        <i style={{ width: `${es.length ? Math.round((feitos / es.length) * 100) : 0}%` }} />
                      </div>
                    )}
                  </Revela>
                )
              })}
            </div>
            <SeloDeConclusao />
          </div>
        </div>
      </div>
    </section>
  )
}
