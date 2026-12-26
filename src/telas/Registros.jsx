import { useRef, useState } from 'react'
import { Avatar, IndiceDaTela, Mensagem, Midias } from '../componentes/Basicos.jsx'
import CamposDeAnotacao from '../componentes/CamposDeAnotacao.jsx'
import { Insignia } from '../componentes/Marca.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { useGaveta } from '../hooks/useGaveta.js'
import { dataCurta } from '../lib/datas.js'
import { reduzirFoto } from '../lib/foto.js'
import { estiloDaEstacao, tom, tomDaEstacao } from '../lib/marca.js'
import { midiasDe } from '../lib/midia.js'
import { aberto, nomeDoBloco } from '../lib/trilha.js'
import Estante from './Estante.jsx'

function Perfil() {
  const { jornada, primeiroNome, salvarJornada } = useApp()
  const arquivo = useRef(null)
  const [situacao, setSituacao] = useState('')
  const { foto } = jornada
  const escolher = () => arquivo.current.click()
  const aoEscolher = async (ev) => {
    const f = ev.target.files[0]
    ev.target.value = ''
    if (!f) return
    setSituacao('Preparando a foto…')
    try {
      const nova = await reduzirFoto(f)
      await salvarJornada((j) => {
        j.foto = nova
      })
      setSituacao('')
    } catch {
      setSituacao('Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG.')
    }
  }
  const remover = () =>
    salvarJornada((j) => {
      // Vazio em vez de apagado: assim a remoção também vale sobre o que está no banco.
      j.foto = ''
    })
  return (
    <div className="perfil">
      <input ref={arquivo} type="file" accept="image/*" hidden onChange={aoEscolher} />
      <button data-foto="nova" aria-label={`${foto ? 'Trocar' : 'Adicionar'} foto de perfil`} onClick={escolher}>
        <Avatar foto={foto} nome={primeiroNome || 'V'} className="g" />
        <i aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M4 8h3l2-3h6l2 3h3v11H4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </i>
      </button>
      <span>
        <button className="lkf" data-foto="nova" onClick={escolher}>{foto ? 'Trocar foto' : 'Adicionar foto'}</button>
        {foto && <button className="lkf" data-foto="tira" onClick={remover}>Remover</button>}
        <span className="st" id="ft-st" role="status">{situacao}</span>
      </span>
    </div>
  )
}

function Caderno({ encontro: e, inicial }) {
  const { jornada } = useApp()
  const gaveta = useGaveta(`n-${e.id}`, inicial)
  const j = jornada.e?.[e.id] || {}
  return (
    <details className="cad" data-u={`n-${e.id}`} {...gaveta}>
      <summary>
        <span>
          <b>{e.num && `${e.num} · `}{e.titulo}</b>
          <span className="tr">{j.nota || j.oracao || 'Nada escrito ainda'}</span>
        </span>
        {j.feito && <span className="chip">Concluído</span>}
        <span className="sg" aria-hidden="true">+</span>
      </summary>
      <div className="cad-c mine" style={{ border: 0 }}>
        <CamposDeAnotacao encontro={e} />
      </div>
    </details>
  )
}

function OuvirEAssistir({ atual, anteriores }) {
  const gaveta = useGaveta('m-antes')
  const antes = anteriores.filter((e) => midiasDe(e).length)
  return (
    <section id="s-ouvir">
      <h3>Ouvir e assistir</h3>
      {aberto(atual) && midiasDe(atual).length ? (
        <div className="mds">
          <Midias encontro={atual} origem />
        </div>
      ) : (
        <p className="vz">O discipulador ainda não recomendou música nem vídeo para este encontro.</p>
      )}
      {antes.length > 0 && (
        <details className="antes" {...gaveta}>
          <summary>
            De encontros anteriores<span aria-hidden="true">+</span>
          </summary>
          <div className="mds">
            {antes.map((e) => (
              <Midias key={e.id} encontro={e} origem />
            ))}
          </div>
        </details>
      )}
    </section>
  )
}

export default function Registros() {
  const { trilha, primeiroNome, soNesteAparelho, jornadaLida } = useApp()
  const e = trilha.atual
  if (!e) {
    return (
      <div className="rd">
        <div className="rg">
          <Mensagem>O discipulador ainda está montando a trilha.</Mensagem>
        </div>
      </div>
    )
  }
  // Antes de ler a jornada não dá para saber qual é a aula atual, que já vem aberta.
  if (!jornadaLida) {
    return (
      <div className="rd">
        <Mensagem>Abrindo seus registros…</Mensagem>
      </div>
    )
  }
  const cores = estiloDaEstacao(e.bloco)
  const abertos = trilha.encontros.filter(aberto).reverse()
  const ganhas = trilha.blocos.filter((b) => trilha.ganhou(b.n))
  return (
    <div className={`rd r${e.bloco % 5}`} {...tom(...tomDaEstacao(e.bloco).slice(0, 2))}>
      <div className="rg">
        <div className="rg-top">
          <Perfil />
          <div>
            <h2>Seus registros.</h2>
            <p>
              {primeiroNome ? `${primeiroNome}, você` : 'Você'} concluiu {trilha.feitos} de {trilha.encontros.length} encontros.{' '}
              {soNesteAparelho
                ? 'O que você escreve fica só neste aparelho.'
                : 'Só você e o discipulador veem o que você registra.'}
            </p>
          </div>
          {ganhas.length > 0 && (
            <a className="rg-i" href="#insignias" aria-label={`Suas insígnias: ${ganhas.map(nomeDoBloco).join(', ')}`}>
              {ganhas.map((b) => (
                <span key={b.n}>
                  <Insignia n={b.n} />
                  <small>{nomeDoBloco(b)}</small>
                </span>
              ))}
            </a>
          )}
        </div>
        <a className="agora" data-dir="back" href={`#encontro-${e.id}`} style={{ '--tb': cores.bg, '--tf': cores.fg, '--ta': cores.ac }}>
          <span className="cod">{cores.c}</span>
          <span>
            <small>Encontro {e.num}</small>
            <b>{e.titulo}</b>
          </span>
          <span className="ir">{aberto(e) ? 'Ver a aula' : 'Ver o cartão'}</span>
        </a>
        <IndiceDaTela
          rotulo="Seções dos registros"
          itens={[['s-notas', 'Anotações'], ['s-ouvir', 'Ouvir e assistir'], ['s-leitura', 'Leitura']]}
        />
        <div className="rg-g">
          <section id="s-notas">
            <h3>Anotações</h3>
            {!abertos.length && (
              <p className="vz">
                Suas anotações abrem com o primeiro encontro{e.data && `, em ${dataCurta(e.data).toLowerCase()}`}. A estante
                de leitura já está liberada.
              </p>
            )}
            {abertos.map((x) => (
              <Caderno key={x.id} encontro={x} inicial={x.id === e.id} />
            ))}
          </section>
          <OuvirEAssistir atual={e} anteriores={abertos.filter((x) => x.id !== e.id)} />
        </div>
        <Estante />
      </div>
    </div>
  )
}
