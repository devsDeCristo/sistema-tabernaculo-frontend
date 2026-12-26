import { useState } from 'react'
import { Avatar, Cartao } from '../componentes/Basicos.jsx'
import { Insignia } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { useGaveta } from '../hooks/useGaveta.js'
import { useRascunho } from '../hooks/useRascunho.js'
import { useSalvarTexto } from '../hooks/useSalvarTexto.js'
import { dataLonga, somarDias } from '../lib/datas.js'
import { aberto, plural } from '../lib/trilha.js'
import { Resposta } from './Encontro.jsx'

function Aluno({ id, jornada: j }) {
  const { trilha, nomeDe, acomp } = useApp()
  const gaveta = useGaveta(`aluno-${id}`)
  const { campo, situacao, salvar } = useSalvarTexto(`acomp/${id}`, `ac-${id}`, acomp[id]?.texto)
  const total = trilha.encontros.length
  const feitos = trilha.encontros.filter((e) => j.e?.[e.id]?.feito).length
  const pct = total ? Math.round((feitos / total) * 100) : 0
  return (
    <details className="card" data-u={id} {...gaveta}>
      <summary>
        <Avatar foto={j.foto} nome={nomeDe(id)} className="t" />
        <span style={{ flex: 1 }}>
          <b>{nomeDe(id)}</b>
          <br />
          <span className="mut">
            {feitos} de {total} concluídos
            {j.t && ` · última anotação em ${new Date(j.t).toLocaleDateString('pt-BR')}`}
          </span>
        </span>
        <span style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {trilha.blocos.filter((b) => trilha.ganhou(b.n, j)).map((b) => (
            <Insignia key={b.n} n={b.n} style={{ width: 34, height: 34 }} />
          ))}
          <span className="chip">{pct}%</span>
        </span>
      </summary>
      <div className="pg2">
        <i style={{ width: `${pct}%` }} />
      </div>
      <label htmlFor={`ac-${id}`}>Acompanhamento (só você vê)</label>
      <textarea {...campo} />
      <div className="links2">
        <button className="btn" onClick={salvar}>Salvar acompanhamento</button>
        <span className="st" role="status">{situacao}</span>
      </div>
      {trilha.encontros
        .filter((e) => j.e?.[e.id]?.nota || j.e?.[e.id]?.oracao)
        .map((e) => (
          <Resposta key={e.id} titulo={`${e.num ? `${e.num} · ` : ''}${e.titulo}`} resposta={j.e[e.id]} />
        ))}
    </details>
  )
}

function Ajustes() {
  const { db, cfg, trilha } = useApp()
  const turma = useRascunho('t-nome', cfg?.turma)
  const local = useRascunho('t-local', cfg?.local)
  const hora = useRascunho('t-hora', cfg?.hora)
  const inicio = useRascunho('t-ini', trilha.encontros[0]?.data)
  const [salvo, setSalvo] = useState('')
  const [datas, setDatas] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const campo = (c, id) => ({ id, value: c.valor, onChange: (ev) => c.mudar(ev.target.value) })

  const salvar = async () => {
    const v = { turma: turma.valor.trim(), local: local.valor.trim(), hora: hora.valor }
    try {
      const doc = db.doc('trilha/config')
      await (cfg ? doc.update(v) : doc.set({ ...v, blocos: [] }))
      ;[turma, local, hora].forEach((c) => c.confirmar(c.valor))
      setSalvo('Salvo')
    } catch {
      setSalvo('Não consegui salvar.')
    }
  }
  const reprogramar = async () => {
    if (!inicio.valor) return setDatas('Escolha a data do primeiro encontro.')
    if (!confirmando) return setConfirmando(true)
    setOcupado(true)
    setDatas('Reprogramando…')
    try {
      for (const [i, e] of trilha.encontros.entries()) {
        await db.doc(`encontros/${e.id}`).update({ data: somarDias(inicio.valor, i * 7) })
      }
      inicio.confirmar(inicio.valor)
      setDatas('Datas atualizadas')
    } catch {
      setDatas('Parte das datas não foi salva. Tente de novo.')
    }
    setOcupado(false)
    setConfirmando(false)
  }

  return (
    <Cartao titulo="Ajustes da turma" className="lid">
      <label htmlFor="t-nome">Nome da turma</label>
      <input type="text" {...campo(turma, 't-nome')} />
      <div className="grid2">
        <div>
          <label htmlFor="t-local">Local padrão (portão)</label>
          <input type="text" {...campo(local, 't-local')} placeholder="Ex.: Sala 2 da ICCV" />
        </div>
        <div>
          <label htmlFor="t-hora">Horário padrão</label>
          <input type="time" {...campo(hora, 't-hora')} />
        </div>
      </div>
      <div className="links2">
        <button className="btn" onClick={salvar}>Salvar ajustes</button>
        <span className="st" role="status">{salvo}</span>
      </div>
      <label htmlFor="t-ini">Reprogramar datas a partir de</label>
      <input type="date" {...campo(inicio, 't-ini')} />
      <p className="mut">Coloca um encontro por semana, na ordem da trilha, a partir dessa data.</p>
      <div className="links2">
        <button className="btn" disabled={ocupado} onClick={reprogramar}>
          {confirmando
            ? `Confirmar: ${trilha.encontros.length} encontros, semanais, a partir de ${dataLonga(inicio.valor)}`
            : 'Reprogramar datas'}
        </button>
        <span className="st" role="status">{datas}</span>
      </div>
    </Cartao>
  )
}

export default function Turma() {
  const { alunos, trilha } = useApp()
  return (
    <div className="rd">
      <div className="col">
        <h2 style={{ font: '400 clamp(52px,8vw,96px)/1 var(--serif)' }}>A turma.</h2>
        <p className="mut">
          {plural(alunos.length, 'participante')} com registros · {trilha.encontros.filter(aberto).length} de{' '}
          {trilha.encontros.length} encontros liberados
        </p>
        {alunos.map(([id, j]) => (
          <Aluno key={id} id={id} jornada={j} />
        ))}
        {!alunos.length && (
          <Cartao>
            <p>Ninguém da turma salvou anotações ainda. Cada pessoa aparece aqui quando salvar a primeira reflexão.</p>
          </Cartao>
        )}
        <Ajustes />
      </div>
    </div>
  )
}
