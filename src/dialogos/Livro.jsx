import { useEffect, useRef, useState } from 'react'
import { Janela, Paragrafos } from '../componentes/Basicos.jsx'
import CapaDoLivro from '../componentes/CapaDoLivro.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { dataCurta, hoje } from '../lib/datas.js'
import { SITUACOES, leituraDe, livrosDaTrilha, ondeParou, paginas, porcento } from '../lib/leitura.js'
import { parado } from '../lib/movimento.js'
import { nomeDoBloco } from '../lib/trilha.js'

const Estrela = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9Z" fill="currentColor" />
  </svg>
)
const CORES = ['#e8a93c', '#2f4aa0', '#c8243c', '#7a45a3', '#d0802f']
const CONFETES = Array.from({ length: 26 }, (_, i) => {
  const a = i * 2.399
  const q = 120 + ((i * 53) % 90)
  return {
    '--x': `${(Math.cos(a) * q).toFixed(0)}px`,
    '--y': `${(Math.sin(a) * q * 0.8 - 30).toFixed(0)}px`,
    '--g': `${(i * 67) % 360}deg`,
    '--c': CORES[i % 5],
    '--d': `${(i % 6) * 40}ms`,
  }
})
const fecharJanela = (ev) => ev.currentTarget.closest('dialog').close()
const Fechar = () => (
  <button className="fx" data-l="fechar" aria-label="Fechar" onClick={fecharJanela}>×</button>
)

function Parabens({ livro, r, aviso, avaliar }) {
  const { primeiroNome } = useApp()
  const depois = useRef(avaliar)
  useEffect(() => {
    if (parado()) return
    const t = setTimeout(() => depois.current(), 3400)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="in fest">
      <div className="palco2">
        {CONFETES.map((c, i) => (
          <i key={i} style={c} />
        ))}
        <CapaDoLivro livro={livro} />
      </div>
      <h2 id="lv-t">Parabéns{primeiroNome && `, ${primeiroNome}`}!</h2>
      <p>
        Você terminou <b>{livro.titulo}</b>
        {r.tot > 0 && `. Foram ${paginas(r.tot)} de leitura`}.
      </p>
      <button className="btn p" data-l="avaliar" autoFocus onClick={avaliar}>Avaliar o livro</button>
      {aviso && <p className="st" role="status">{aviso}</p>}
    </div>
  )
}

function Historico({ log, apagar }) {
  const [confirmar, setConfirmar] = useState(-1)
  return (
    <>
      <b>Histórico de leitura</b>
      <ul className="hist">
        {log
          .map((l, i) => ({ ...l, i, lidas: l.p - (log[i - 1]?.p || 0) }))
          .reverse()
          .map((l) => (
            <li key={l.i}>
              <time dateTime={l.d}>{dataCurta(l.d).toLowerCase()}</time>
              <div>
                <b>Página {Number(l.p)}</b>
                {l.lidas > 0 && <> <span className="mut">+{paginas(l.lidas)}</span></>}
                {l.f && <blockquote>“{l.f}”</blockquote>}
                <Paragrafos texto={l.c} />
              </div>
              <button
                data-del={l.i}
                aria-label={`${confirmar === l.i ? 'Confirmar: apagar' : 'Apagar'} registro da página ${Number(l.p)}`}
                onClick={() => {
                  if (confirmar !== l.i) return setConfirmar(l.i)
                  setConfirmar(-1)
                  apagar(l.i)
                }}
              >
                {confirmar === l.i ? 'Confirmar' : 'Apagar'}
              </button>
            </li>
          ))}
      </ul>
    </>
  )
}

/** Registro de leitura de um livro: situação, página, comentários, frase, avaliação e histórico. */
export default function Livro({ chave, aoFechar }) {
  const { trilha, jornada, salvarJornada } = useApp()
  const livro = livrosDaTrilha(trilha.blocos).find((l) => l.k === chave)
  const r = leituraDe(jornada, chave)
  const janela = useRef(null)
  // '' é o registro; depois de anotar uma página vem 'frase'; ao terminar o livro, 'festa'.
  const [fase, setFase] = useState('')
  const [aviso, setAviso] = useState('')
  // O que foi digitado e ainda não salvo. O que não está aqui vem da leitura salva.
  const [campos, setCampos] = useState({})

  const c = { pag: r.pag || '', tot: r.tot || '', com: '', fim: r.fr ?? '', res: r.res, fr: '', ...campos }
  const campo = (k) => ({ id: `lv-${k}`, value: c[k], onChange: (ev) => setCampos((x) => ({ ...x, [k]: ev.target.value })) })
  const anotado = (p, resto) => ({ ...r, ...resto, pag: p, log: [...r.log, { d: hoje(), p, c: c.com.trim() }] })
  const comFrase = (f) => ({ ...r, log: r.log.map((l, i) => (i === r.log.length - 1 ? { ...l, f } : l)) })
  const gravar = (nova) => salvarJornada((j) => {
    j.l = { ...j.l, [chave]: nova }
  })
  const focar = (sel) => janela.current?.querySelector(sel)?.focus({ preventScroll: true })
  const recusar = (texto, sel) => {
    setAviso(texto)
    focar(sel)
  }

  const salvar = async (nova, texto, { proxima = '', manter = false } = {}) => {
    const noBanco = await gravar(nova)
    setFase(proxima)
    setAviso(noBanco ? texto : `${texto} Por enquanto, só neste aparelho.`.trim())
    if (!manter) setCampos({})
    if (proxima) janela.current?.scrollTo(0, 0)
  }

  const registrar = (ev) => {
    ev.preventDefault()
    const p = Number(c.pag)
    const t = Number(c.tot) || 0
    const comentou = !!c.com.trim()
    if (c.pag === '' || !Number.isInteger(p) || p < 0 || !Number.isInteger(t) || t < 0) {
      return recusar('Escreva a página em que você parou.', '#lv-pag')
    }
    if (t && p > t) return recusar(`A página ${p} passa do total de ${t}. Confira os números.`, '#lv-pag')
    const terminou = t > 0 && p === t
    if (p === r.pag && !comentou && !terminou) {
      if (t !== r.tot) return salvar({ ...r, tot: t }, 'Total de páginas salvo.')
      return setAviso('Mude a página ou escreva um comentário para registrar.')
    }
    return salvar(anotado(p, { tot: t, st: terminou ? 'lido' : 'lendo' }), terminou ? '' : 'Leitura registrada.', {
      proxima: terminou ? 'festa' : 'frase',
    })
  }
  const mudarSituacao = (st) => {
    if (st === r.st) return
    const lido = st === 'lido'
    const p = lido && r.tot ? r.tot : r.pag
    salvar(p !== r.pag ? anotado(p, { st }) : { ...r, st }, lido ? '' : 'Situação salva.', {
      proxima: lido ? 'festa' : '',
      manter: true,
    })
  }
  const terminar = () => {
    const t = Number(c.tot) || r.tot
    const p = t || Number(c.pag) || r.pag
    const resto = { tot: t, st: 'lido' }
    const nova = p && (p !== r.pag || c.com.trim()) ? anotado(p, resto) : { ...r, ...resto, pag: p }
    salvar(nova, '', { proxima: 'festa' })
  }
  const guardarFrase = () => {
    if (!c.fr.trim()) return recusar('Escreva a frase ou toque em Agora não.', '#lv-fr')
    return salvar(comFrase(c.fr.trim()), 'Frase guardada.')
  }
  const apagar = (i) => {
    const log = r.log.filter((_, j) => j !== i)
    setCampos((x) => ({ ...x, pag: undefined }))
    salvar({ ...r, log, pag: log.at(-1)?.p || 0 }, 'Registro apagado.')
  }
  const avaliar = () => {
    setFase('')
    setAviso('')
    setCampos({})
    janela.current?.scrollTo(0, 0)
    requestAnimationFrame(() => focar('.estr button'))
  }
  const fechar = () => {
    // Fechou com a frase escrita: guarda assim mesmo.
    if (fase === 'frase' && c.fr.trim()) gravar(comFrase(c.fr.trim()))
    aoFechar()
    document.querySelector(`#app [data-livro="${CSS.escape(chave)}"]`)?.focus({ preventScroll: true })
  }

  if (!livro) return null
  return (
    <Janela id="livro" titulo="lv-t" ref={janela} aoFechar={fechar}>
      {fase === 'festa' && <Parabens livro={livro} r={r} aviso={aviso} avaliar={avaliar} />}
      {fase === 'frase' && (
        <div className="in">
          <div className="cb">
            <CapaDoLivro livro={livro} leitura={r} />
            <div>
              <h2 id="lv-t">Que frase marcou você?</h2>
              <p className="mut">{aviso.startsWith('Leitura') ? aviso : 'Leitura registrada.'} {livro.titulo}, página {Number(r.log.at(-1)?.p) || 0}.</p>
            </div>
            <Fechar />
          </div>
          <label htmlFor="lv-fr">Frase ou passagem</label>
          <textarea {...campo('fr')} autoFocus placeholder="Copie aqui o trecho que falou com você" />
          <div className="links2">
            <button className="btn p" data-l="frase" onClick={guardarFrase}>Guardar frase</button>
            <button
              className="btn"
              data-l="pula"
              onClick={() => {
                setFase('')
                setAviso('')
                setCampos({})
              }}
            >
              Agora não
            </button>
          </div>
          <p className="st" id="lv-st" role="status">{aviso.startsWith('Leitura') ? '' : aviso}</p>
        </div>
      )}
      {fase === '' && (
        <div className="in">
          <div className="cb">
            <CapaDoLivro livro={livro} leitura={r} />
            <div>
              <h2 id="lv-t">{livro.titulo}</h2>
              <p className="mut">
                {livro.autor}
                {livro.autor && <br />}
                {nomeDoBloco(livro.bloco)}
              </p>
              {r.st !== 'novo' && (
                <>
                  <b>{ondeParou(r)}</b>
                  <span className="barra">
                    <i style={{ width: `${porcento(r)}%` }} />
                  </span>
                </>
              )}
            </div>
            <Fechar />
          </div>
          <div className="seg" role="group" aria-label="Situação da leitura">
            {Object.entries(SITUACOES).map(([st, t]) => (
              <button key={st} data-st={st} aria-pressed={r.st === st} onClick={() => mudarSituacao(st)}>
                {t}
              </button>
            ))}
          </div>
          {r.st === 'lendo' && (
            <form noValidate onSubmit={registrar}>
              <div className="pp2">
                <div>
                  <label htmlFor="lv-pag">Parei na página</label>
                  <input type="number" inputMode="numeric" min="0" {...campo('pag')} />
                </div>
                <div>
                  <label htmlFor="lv-tot">Total de páginas</label>
                  <input type="number" inputMode="numeric" min="1" {...campo('tot')} />
                </div>
              </div>
              <label htmlFor="lv-com">Comentário sobre este trecho</label>
              <textarea {...campo('com')} placeholder="O que chamou sua atenção?" />
              <div className="links2">
                <button className="btn p" type="submit">Registrar leitura</button>
                <button className="btn" type="button" data-l="fim" onClick={terminar}>Terminei o livro</button>
              </div>
            </form>
          )}
          {r.st === 'lido' && (
            <>
              <label id="lv-n">Sua avaliação</label>
              <div className="estr" role="group" aria-labelledby="lv-n">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    data-n={n}
                    className={n <= r.nota ? 'on' : ''}
                    aria-pressed={n === r.nota}
                    aria-label={`${n} de 5 estrelas`}
                    onClick={() => salvar({ ...r, nota: n === r.nota ? 0 : n }, 'Avaliação salva.', { manter: true })}
                  >
                    <Estrela />
                  </button>
                ))}
              </div>
              <label htmlFor="lv-fim">Frase ou passagem que marcou você</label>
              <textarea {...campo('fim')} placeholder="Copie aqui o trecho que falou com você" />
              <label htmlFor="lv-res">O que fica deste livro</label>
              <textarea {...campo('res')} />
              <div className="links2">
                <button className="btn p" data-l="res" onClick={() => salvar({ ...r, res: c.res.trim(), fr: c.fim.trim() }, 'Salvo.')}>
                  Salvar
                </button>
              </div>
            </>
          )}
          <p className="st" id="lv-st" role="status">{aviso}</p>
          {r.log.length > 0 && <Historico log={r.log} apagar={apagar} />}
        </div>
      )}
    </Janela>
  )
}
