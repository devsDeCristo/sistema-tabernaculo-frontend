import { useState } from 'react'
import selo from '../assets/selo.webp'
import { Insignia, Marca } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { dataDoDiploma } from '../lib/datas.js'
import { nomeDoBloco } from '../lib/trilha.js'

export default function Diploma() {
  const { lider, alunos, nomeDe, trilha, jornada, eu, primeiroNome, cfg } = useApp()
  const [escolhido, setEscolhido] = useState(null)
  /** Momento em que a pessoa concluiu o último encontro, ou 0 se ainda falta algum. */
  const conclusao = (j) => {
    const es = trilha.encontros.map((e) => j?.e?.[e.id])
    return es.length && es.every((x) => x?.feito) ? Math.max(...es.map((x) => x.t || 0)) : 0
  }
  const estacoes = new Intl.ListFormat('pt-BR').format(trilha.blocos.map(nomeDoBloco))
  const concluiram = alunos.filter(([, j]) => conclusao(j))
  const aluno = lider && alunos.find(([u]) => u === escolhido)

  let nome = eu.nome || 'Você'
  let quando = `Concluído em ${dataDoDiploma(conclusao(jornada))}`
  if (lider) {
    nome = aluno ? nomeDe(escolhido) : 'Nome do participante'
    quando = aluno ? `Concluído em ${dataDoDiploma(conclusao(aluno[1]))}` : 'Data de conclusão'
  }

  return (
    <section className="dip">
      <div className="wrap">
        <h2>
          {lider ? 'Diplomas da turma.' : `Parabéns${primeiroNome && `, ${primeiroNome}`}.`}{' '}
          <span className="gr">{lider ? 'O selo de quem percorreu toda a trilha.' : 'Você percorreu toda a trilha.'}</span>
        </h2>
        {lider && (
          <div className="dsel">
            <span className="mut">
              {concluiram.length ? 'Concluíram:' : 'Ninguém concluiu a trilha ainda. Abaixo, o modelo do diploma.'}
            </span>
            {concluiram.map(([u]) => (
              <button key={u} className="chipb" data-dip={u} aria-pressed={escolhido === u} onClick={() => setEscolhido(u)}>
                {nomeDe(u)}
              </button>
            ))}
            {escolhido && <button className="chipb" onClick={() => setEscolhido(null)}>Ver modelo</button>}
          </div>
        )}
        <div className="papel">
          <div className="pp" role="img" aria-label={`Diploma de conclusão do Discipulado de ${nome}`}>
            {['c1', 'c2', 'c3', 'c4'].map((c) => (
              <div key={c} className={`cant ${c}`} />
            ))}
            <div className="dtop">
              <Marca />
              <span>Tabernáculo</span>
            </div>
            <p className="dkk">Igreja de Cristo no Brasil em Cidade Verde</p>
            <p className="dt1">Diploma</p>
            <p className="dt2">de conclusão do Discipulado</p>
            <p className="dc">Certificamos que</p>
            <p className="dn">{nome}</p>
            <p className="dtx">
              concluiu a trilha de Discipulado Tabernáculo, percorrendo as estações {estacoes}
              {cfg?.turma && `, na ${cfg.turma}`}.
            </p>
            <div className="dbadges">
              {trilha.blocos.map((b) => (
                <Insignia key={b.n} n={b.n} />
              ))}
            </div>
            <p className="dd">{quando}</p>
            <p className="dv">“Sede meus imitadores, como também eu sou de Cristo.” · 1 Coríntios 11:1</p>
            <div className="dfoot">
              <div className="ass"><span /><small>Discipulador</small></div>
              <div className="dseal"><img src={selo} alt="Selo do Discipulado" width="320" height="320" /></div>
              <div className="ass"><span /><small>Pastor</small></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
