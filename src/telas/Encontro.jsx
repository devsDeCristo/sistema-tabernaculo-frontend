import { useState } from 'react'
import { Cartao, IndiceDaTela, Mensagem, Midias, Paragrafos } from '../componentes/Basicos.jsx'
import CamposDeAnotacao from '../componentes/CamposDeAnotacao.jsx'
import CartaoDeEmbarque from '../componentes/CartaoDeEmbarque.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { useSalvarTexto } from '../hooks/useSalvarTexto.js'
import { dataCurta, dataLonga } from '../lib/datas.js'
import { tom, tomDaEstacao } from '../lib/marca.js'
import { midiasDe } from '../lib/midia.js'
import { aberto, nomeDoBloco } from '../lib/trilha.js'
import FormularioDeEncontro from './FormularioDeEncontro.jsx'

const MODOS = [
  ['auto', 'Pela data'],
  ['aberto', 'Liberar agora'],
  ['fechado', 'Segurar'],
]

function Liberacao({ encontro: e }) {
  const { db, setEditando } = useApp()
  const [escolhendo, setEscolhendo] = useState(null)
  const [erro, setErro] = useState('')
  const modo = escolhendo ?? e.modo ?? 'auto'
  const mudar = async (m) => {
    setEscolhendo(m)
    setErro('')
    try {
      await db.doc(`encontros/${e.id}`).update({ modo: m })
    } catch {
      setErro('Não consegui mudar a liberação. Tente de novo.')
    }
    setEscolhendo(null)
  }
  return (
    <Cartao className="lid">
      <div className="mut">Liberação para a turma</div>
      <div className="seg" role="group" aria-label="Liberação">
        {MODOS.map(([v, t]) => (
          <button key={v} data-modo={v} aria-pressed={modo === v} disabled={!!escolhendo} onClick={() => mudar(v)}>
            {t}
          </button>
        ))}
      </div>
      <p className="mut">
        {aberto(e) ? 'A turma já vê este encontro e o cartão de embarque.' : 'A turma ainda não vê este encontro.'}
        {e.rascunho && ' Conteúdo marcado como rascunho.'}
      </p>
      <div className="links2">
        <button className="btn" data-act="editar" onClick={() => setEditando(e.id)}>Editar conteúdo</button>
        <span className="st" role="status">{erro}</span>
      </div>
    </Cartao>
  )
}

function Preparo({ encontro: e }) {
  const { preparo } = useApp()
  const { campo, situacao, salvar } = useSalvarTexto(`preparo/${e.id}`, `prep-${e.id}`, preparo[e.id]?.texto)
  return (
    <Cartao titulo="Preparo do discipulador" className="lid" id="s-prep">
      <p className="mut">Só você vê. Anote como adaptar a ministração para esta turma.</p>
      <label htmlFor={`prep-${e.id}`}>Notas de preparo</label>
      <textarea {...campo} />
      <div className="links2">
        <button className="btn" onClick={salvar}>Salvar preparo</button>
        <span className="st" role="status">{situacao}</span>
      </div>
    </Cartao>
  )
}

function Respostas({ encontro: e }) {
  const { alunos, nomeDe } = useApp()
  const respostas = alunos.filter(([, j]) => j.e?.[e.id])
  return (
    <Cartao titulo="Respostas da turma" id="s-resp">
      {!respostas.length && <p className="mut">Ninguém escreveu sobre este encontro ainda.</p>}
      {respostas.map(([u, j]) => (
        <Resposta key={u} titulo={nomeDe(u)} resposta={j.e[e.id]} />
      ))}
    </Cartao>
  )
}

export const Resposta = ({ titulo, resposta: x }) => (
  <div className="stu">
    <b>{titulo}</b> {x.feito && <span className="chip">Concluído</span>}
    <Paragrafos texto={x.nota} />
    {x.oracao && <p className="mut">Oração: {x.oracao}</p>}
  </div>
)

function Vizinho({ encontro: e, className, rotulo }) {
  const { lider } = useApp()
  if (!e) return <span style={{ visibility: 'hidden' }} />
  if (!aberto(e) && !lider) {
    return (
      <span className={className}>
        <small>{rotulo} · libera {dataCurta(e.data)}</small>
        <b>{e.titulo}</b>
      </span>
    )
  }
  return (
    <a className={className} data-dir={className === 'pv' ? 'back' : undefined} href={`#encontro-${e.id}`}>
      <small>{rotulo}</small>
      <b>{e.titulo}</b>
    </a>
  )
}

function Conteudo({ encontro: e }) {
  const { lider, soNesteAparelho } = useApp()
  const partes = [
    (e.ideia || e.frase) && [
      's-ideia',
      'Ideia central',
      <>
        <p className="big">{e.ideia}</p>
        {e.frase && <blockquote>{e.frase}</blockquote>}
      </>,
    ],
    e.foco && ['s-foco', 'Foco', <Paragrafos texto={e.foco} />],
    e.passagens && [
      's-pass',
      'Passagens',
      <div className="pass">
        {e.passagens
          .split(';')
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => (
            <span key={x}>{x}</span>
          ))}
      </div>,
    ],
    e.leitura && ['s-leit', 'Leitura', <Paragrafos texto={e.leitura} />],
    e.perguntas?.length > 0 && [
      's-perg',
      'Para conversar',
      <ol className="q">
        {e.perguntas.map((q, i) => (
          <li key={i}>{q}</li>
        ))}
      </ol>,
    ],
    e.dinamica && ['s-din', 'Dinâmica', <Paragrafos texto={e.dinamica} />],
    midiasDe(e).length > 0 && [
      's-midia',
      'Ouvir e assistir',
      <div className="mds">
        <Midias encontro={e} />
      </div>,
    ],
  ].filter(Boolean)
  const finais = lider ? [['s-prep', 'Preparo'], ['s-resp', 'Respostas']] : [['s-mine', 'Minha tenda']]

  return (
    <>
      {lider && <Liberacao encontro={e} />}
      <IndiceDaTela rotulo="Seções do encontro" itens={[...partes, ...finais]} />
      {partes.map(([id, titulo, corpo]) => (
        <Cartao key={id} id={id} titulo={titulo} entra>
          {corpo}
        </Cartao>
      ))}
      {lider && !midiasDe(e).length && (
        <Cartao titulo="Ouvir e assistir" className="lid">
          <p className="mut">Sem playlist nem vídeo ainda. Cole os links em Editar conteúdo.</p>
        </Cartao>
      )}
      {lider ? (
        <>
          <Preparo encontro={e} />
          <Respostas encontro={e} />
        </>
      ) : (
        <Cartao titulo="Minha tenda" className="mine" id="s-mine">
          <p className="mut">
            {soNesteAparelho
              ? 'Suas anotações estão salvas só neste aparelho.'
              : 'Só você e o discipulador veem o que você escreve aqui.'}{' '}
            Tudo aparece também em <a href="#registros">Seus registros</a>.
          </p>
          <CamposDeAnotacao encontro={e} />
        </Cartao>
      )}
    </>
  )
}

export default function Encontro({ id }) {
  const { lider, trilha, editando } = useApp()
  const i = trilha.encontros.findIndex((x) => x.id === id)
  const e = trilha.encontros[i]
  if (lider && (id === 'novo' || (e && editando === id))) return <FormularioDeEncontro key={id} encontro={e} />
  if (!e) {
    return (
      <div className="rd">
        <div className="col">
          <Mensagem>Encontro não encontrado.</Mensagem>
          <a className="back" href="#trilha">← Voltar à jornada</a>
        </div>
      </div>
    )
  }
  return (
    <div key={id} className={`rd r${e.bloco % 5}`} {...tom(...tomDaEstacao(e.bloco).slice(0, 2))}>
      <div className="col">
        <a className="back" href={`#bloco-${e.bloco}`}>← {nomeDoBloco(trilha.bloco(e.bloco)) || 'Jornada'}</a>
        <CartaoDeEmbarque encontro={e} grande />
        {aberto(e) || lider ? (
          <Conteudo encontro={e} />
        ) : (
          <Cartao>
            <p className="big">
              Seu cartão para este encontro libera {e.data ? `em ${dataLonga(e.data)}` : 'quando o discipulador liberar'}.
            </p>
            <p className="mut">Até lá, siga firme no que já foi aberto.</p>
          </Cartao>
        )}
        <div className="pager">
          <Vizinho encontro={trilha.encontros[i - 1]} className="pv" rotulo="← Anterior" />
          <Vizinho encontro={trilha.encontros[i + 1]} className="nx" rotulo="Próximo →" />
        </div>
      </div>
    </div>
  )
}
