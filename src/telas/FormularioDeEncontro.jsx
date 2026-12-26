import { useRef, useState } from 'react'
import { useApp } from '../contexto/AppContext.jsx'
import { midiasDe, validarMidias } from '../lib/midia.js'
import { nomeDoBloco } from '../lib/trilha.js'

const LINKS = [
  { k: 'm', titulo: 'Músicas no Spotify', nome: 'Música', adicionar: 'Adicionar música', remover: 'Remover esta música', link: 'https://open.spotify.com/…', exemplo: 'Nome da música ou playlist', recado: 'Ouça' },
  { k: 'v', titulo: 'Vídeos no YouTube', nome: 'Vídeo', adicionar: 'Adicionar vídeo', remover: 'Remover este vídeo', link: 'https://youtube.com/…', exemplo: 'Nome do vídeo', recado: 'Assista' },
]
let serie = 0
const linhaVazia = (k) => ({ k, u: '', t: '', r: '', chave: ++serie })
const linhasIniciais = (e) =>
  LINKS.flatMap(({ k }) => {
    const l = e ? midiasDe(e).filter((x) => x.k === k) : []
    return l.length ? l.map((x) => ({ ...linhaVazia(k), ...x })) : [linhaVazia(k)]
  })

function CamposDeMidia({ linhas, setLinhas }) {
  const mudar = (chave, m) => (ev) =>
    setLinhas((ls) => ls.map((l) => (l.chave === chave ? { ...l, [m]: ev.target.value } : l)))
  const nova = useRef(null)
  return LINKS.map((g) => (
    <div key={g.k} className="mdg" data-g={g.k}>
      <b>{g.titulo}</b>
      <div className="mdr">
        {linhas
          .filter((l) => l.k === g.k)
          .map((l) => (
            <fieldset key={l.chave} className="mdl" data-k={l.k} data-chave={l.chave}>
              <legend className="vh">{g.nome}</legend>
              <label>
                Link
                <input type="text" inputMode="url" autoCapitalize="off" spellCheck="false" data-m="u" autoFocus={nova.current === l.chave} value={l.u} onChange={mudar(l.chave, 'u')} placeholder={g.link} />
              </label>
              <div className="grid2">
                <label>
                  Título
                  <input type="text" data-m="t" value={l.t} onChange={mudar(l.chave, 't')} placeholder={g.exemplo} />
                </label>
                <label>
                  Recado (opcional)
                  <input type="text" data-m="r" value={l.r} onChange={mudar(l.chave, 'r')} placeholder={`Ex.: ${g.recado} antes de sábado`} />
                </label>
              </div>
              <button
                className="lkf"
                type="button"
                data-mdel=""
                aria-label={g.remover}
                onClick={(ev) => {
                  ev.currentTarget.closest('.mdg').querySelector('[data-madd]').focus()
                  setLinhas((ls) => ls.filter((x) => x.chave !== l.chave))
                }}
              >
                Remover
              </button>
            </fieldset>
          ))}
      </div>
      <button
        className="btn"
        type="button"
        data-madd={g.k}
        onClick={() => {
          const l = linhaVazia(g.k)
          nova.current = l.chave
          setLinhas((ls) => [...ls, l])
        }}
      >
        + {g.adicionar}
      </button>
    </div>
  ))
}

/** Cria ou edita um encontro. Sem `encontro`, é um novo. */
export default function FormularioDeEncontro({ encontro }) {
  const { db, cfg, trilha, setEditando } = useApp()
  const e = encontro || {
    bloco: trilha.blocos[0]?.n ?? 0,
    ordem: Math.max(0, ...trilha.encontros.map((x) => x.ordem || 0)) + 1,
  }
  const [linhas, setLinhas] = useState(() => linhasIniciais(encontro))
  const [situacao, setSituacao] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const form = useRef(null)

  const campo = (name) => ({ id: `f-${name}`, name, defaultValue: e[name] ?? '' })
  const linha = (name, rotulo, type = 'text', placeholder = '') => (
    <div>
      <label htmlFor={`f-${name}`}>{rotulo}</label>
      <input type={type} placeholder={placeholder} {...campo(name)} />
    </div>
  )
  const texto = (name, rotulo, extra) => (
    <>
      <label htmlFor={`f-${name}`}>{rotulo}</label>
      <textarea {...campo(name)} {...extra} />
    </>
  )

  const salvar = async (ev) => {
    ev.preventDefault()
    const f = new FormData(ev.currentTarget)
    const g = (k) => String(f.get(k) || '').trim()
    // Músicas primeiro, depois vídeos, como aparecem no formulário.
    const emOrdem = LINKS.flatMap(({ k }) => linhas.filter((l) => l.k === k))
    const { erro, linha: comErro, ...midia } = validarMidias(emOrdem)
    if (erro) {
      setSituacao(erro)
      form.current.querySelector(`[data-chave="${emOrdem[comErro].chave}"] [data-m=u]`)?.focus()
      return
    }
    const id = encontro?.id || `e${Date.now().toString(36)}`
    const antes = { ...encontro }
    delete antes.id
    const textos = ['titulo', 'num', 'data', 'hora', 'local', 'ideia', 'frase', 'foco', 'passagens', 'leitura', 'dinamica']
    setSituacao('Salvando…')
    try {
      await db.doc(`encontros/${id}`).set({
        ...antes,
        ...Object.fromEntries(textos.map((k) => [k, g(k)])),
        bloco: Number(g('bloco')),
        ordem: Number(g('ordem')) || 0,
        perguntas: g('perguntas').split('\n').map((x) => x.trim()).filter(Boolean),
        ...midia,
        rascunho: f.get('rascunho') === 'on',
        modo: antes.modo || 'auto',
      })
      setEditando(null)
      location.hash = `encontro-${id}`
    } catch {
      setSituacao('Não consegui salvar. Confira sua permissão de edição.')
    }
  }
  const excluir = async () => {
    if (!confirmando) return setConfirmando(true)
    try {
      await db.doc(`encontros/${encontro.id}`).delete()
      location.hash = 'trilha'
    } catch {
      setSituacao('Não consegui excluir.')
    }
  }

  return (
    <div className="rd">
      <div className="col">
        <button className="back" data-voltar="">← Cancelar</button>
        <h2 style={{ font: '400 clamp(40px,6vw,64px)/1 var(--serif)', margin: '8px 0' }}>
          {encontro ? 'Editar encontro' : 'Novo encontro'}
        </h2>
        <form id="fm" className="card" ref={form} onSubmit={salvar}>
          <label htmlFor="f-titulo">Título</label>
          <input type="text" required {...campo('titulo')} />
          <div className="grid2">
            <div>
              <label htmlFor="f-bloco">Estação</label>
              <select {...campo('bloco')}>
                {trilha.blocos.map((b) => (
                  <option key={b.n} value={b.n}>{nomeDoBloco(b)}</option>
                ))}
              </select>
            </div>
            {linha('num', 'Número', 'text', 'Ex.: 2.3')}
            {linha('ordem', 'Ordem na trilha', 'number')}
            {linha('data', 'Data', 'date')}
            {linha('hora', 'Horário', 'time')}
            {linha('local', 'Local (portão)', 'text', cfg?.local ? `Padrão: ${cfg.local}` : 'Ex.: Sala 2 da ICCV')}
          </div>
          {texto('ideia', 'Ideia central')}
          {linha('frase', 'Frase de destaque')}
          {texto('foco', 'Foco')}
          {linha('passagens', 'Passagens bíblicas', 'text', 'Separe com ; Ex.: Gn 3:8-9; Rm 8:29')}
          {texto('leitura', 'Leitura')}
          {texto('perguntas', 'Perguntas para conversar', {
            placeholder: 'Uma pergunta por linha',
            defaultValue: (e.perguntas || []).join('\n'),
          })}
          {texto('dinamica', 'Dinâmica')}
          <CamposDeMidia linhas={linhas} setLinhas={setLinhas} />
          <label className="chk">
            <input type="checkbox" name="rascunho" defaultChecked={!!e.rascunho} /> Ainda é rascunho
          </label>
          <div className="links2">
            <button className="btn p" type="submit">Salvar encontro</button>
            {encontro && (
              <button className="btn d" type="button" onClick={excluir}>
                {confirmando ? 'Confirmar exclusão (não dá para desfazer)' : 'Excluir encontro'}
              </button>
            )}
            <span className="st" id="stf" role="status">{situacao}</span>
          </div>
        </form>
      </div>
    </div>
  )
}
