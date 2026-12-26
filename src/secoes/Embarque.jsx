import CartaoDeEmbarque from '../componentes/CartaoDeEmbarque.jsx'
import Revela from '../componentes/Revela.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { livrosDaTrilha } from '../lib/leitura.js'
import { tom } from '../lib/marca.js'
import { aberto } from '../lib/trilha.js'

const NOTAS = [
  ['#2f4aa0', -4],
  ['#6b3a8c', 3],
  ['#c8243c', -2],
  ['#b8781e', 4],
]

export const BotaoNovoEncontro = () => (
  <a className="btn p" href="#encontro-novo">
    Novo encontro
  </a>
)

export default function Embarque() {
  const { lider, trilha, verComo } = useApp()
  const p = trilha.proximo
  const numeros = [
    [trilha.encontros.length, 'encontros na trilha'],
    [trilha.blocos.filter((b) => b.n > 0).length, 'estações do tabernáculo'],
    [livrosDaTrilha(trilha.blocos).length, 'livros na biblioteca'],
    lider ? [trilha.encontros.filter(aberto).length, 'liberados agora'] : [trilha.feitos, 'concluídos por você'],
  ]
  return (
    <section className="sec" id="trilha" {...tom('#e8a93c', '#1b1206')}>
      <div className="wrap">
        <Revela as="h2">
          Seu cartão de embarque.{' '}
          <span className="gr">{lider ? 'Cada encontro, um destino.' : 'Um encontro de cada vez.'}</span>
        </Revela>
        <Revela as="p" className="sub" atraso={100}>
          {lider
            ? 'A turma recebe o cartão de cada encontro quando ele é liberado. Libere, segure e adapte conforme a caminhada.'
            : 'A cada encontro você recebe um cartão com o local, a data, a leitura e a passagem. Leia, reflita, anote e marque o que concluiu.'}
        </Revela>
        {p ? <CartaoDeEmbarque key={p.id} encontro={p} /> : <Revela className="card">Você percorreu toda a trilha.</Revela>}
        <div className="notes">
          {numeros.map(([n, t], i) => (
            <Revela key={t} className="note-c" atraso={i * 120} style={{ background: NOTAS[i][0], '--r': `${NOTAS[i][1]}deg` }}>
              <b>{n}</b>
              <span>{t}</span>
            </Revela>
          ))}
        </div>
        {lider && (
          <div className="tools">
            <BotaoNovoEncontro />
            <a className="btn" href="#turma">Ver a turma</a>
            <button className="btn" onClick={() => verComo(true)}>Ver como aluno</button>
          </div>
        )}
      </div>
    </section>
  )
}
