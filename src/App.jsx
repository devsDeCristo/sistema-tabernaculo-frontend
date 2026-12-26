import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Mensagem } from './componentes/Basicos.jsx'
import GestoDeVoltar from './componentes/GestoDeVoltar.jsx'
import { BarraVendoComoAluno, BotaoDePausa, Laterais } from './componentes/Laterais.jsx'
import Menu from './componentes/Menu.jsx'
import { useApp } from './contexto/AppContext.jsx'
import Dialogos from './dialogos/index.jsx'
import { useCaberNaTela } from './hooks/useCaberNaTela.js'
import { useDescansarForaDaTela } from './hooks/useDescansarForaDaTela.js'
import { useRota } from './hooks/useRota.js'
import { useSecaoAtual } from './hooks/useSecaoAtual.js'
import { secoesDaHome } from './lib/trilha.js'
import Capa from './secoes/Capa.jsx'
import Conceito from './secoes/Conceito.jsx'
import Emaus from './secoes/Emaus.jsx'
import PorQue from './secoes/PorQue.jsx'
import Diploma from './telas/Diploma.jsx'
import Encontro from './telas/Encontro.jsx'
import Entrar from './telas/Entrar.jsx'
import Inicio from './telas/Inicio.jsx'
import Registros from './telas/Registros.jsx'
import Turma from './telas/Turma.jsx'

const TELAS = { home: Inicio, enc: Encontro, turma: Turma, login: Entrar, registros: Registros, diploma: Diploma }
const PROFUNDIDADE = { home: 0, registros: 1.5 }

/* Algumas telas só existem para um dos papéis; para os outros, valem como página inicial. */
function telaPermitida(tela, { lider, trilha }) {
  if (tela === 'turma' && !lider) return 'home'
  if (tela === 'registros' && lider) return 'home'
  if (tela === 'diploma' && !lider && !trilha.concluiu) return 'home'
  return tela
}

/* Ao trocar de tela: anima para a frente ou para trás e leva a rolagem ao lugar certo. */
function useTransicao({ conteudo, carregado, tela, id, editando }) {
  const antes = useRef(null)
  const direcao = useRef(null)
  useEffect(() => {
    const ver = (ev) => {
      if (ev.target.closest('a.back')) direcao.current = 'back'
      else direcao.current = ev.target.closest('[data-dir]')?.dataset.dir || null
    }
    document.addEventListener('click', ver, true)
    return () => document.removeEventListener('click', ver, true)
  }, [])
  useLayoutEffect(() => {
    if (!carregado) return
    document.body.dataset.view = tela
    const fundo = editando ? 2 : (PROFUNDIDADE[tela] ?? 1)
    const era = antes.current
    antes.current = { tela, fundo }
    const alvo = tela === 'home' && id && document.getElementById(id)
    if (era?.tela === 'home' && tela === 'home') {
      // Dentro da página inicial, a rolagem é suave.
      if (alvo) alvo.scrollIntoView()
      else scrollTo(0, 0)
      return
    }
    if (era) {
      const dir = direcao.current || (fundo >= era.fundo ? 'fwd' : 'back')
      const el = conteudo.current
      el.classList.remove('in-f', 'in-b')
      void el.offsetWidth
      el.classList.add(dir === 'back' ? 'in-b' : 'in-f')
    }
    direcao.current = null
    if (alvo) alvo.scrollIntoView({ behavior: 'instant' })
    else scrollTo({ top: 0, behavior: 'instant' })
  }, [conteudo, carregado, tela, id, editando])
  return direcao
}

export default function App() {
  const app = useApp()
  const { carregado, aviso, trilha, lider, jornada, editando, setEditando } = app
  const conteudo = useRef(null)
  const { tela: pedida, id } = useRota()
  const tela = carregado ? telaPermitida(pedida, app) : 'home'
  const secoes = useMemo(() => secoesDaHome(trilha.blocos), [trilha.blocos])
  const secao = useSecaoAtual(secoes, tela === 'home')
  const direcao = useTransicao({ conteudo, carregado, tela, id, editando })

  useCaberNaTela(tela, trilha, lider, jornada)
  useDescansarForaDaTela(tela, trilha)

  const voltar = () => {
    direcao.current = 'back'
    if (editando) setEditando(null)
    else if (tela === 'enc') {
      const e = trilha.encontros.find((x) => x.id === id)
      location.hash = e ? `bloco-${e.bloco}` : 'trilha'
    } else if (tela === 'registros' && trilha.atual) location.hash = `encontro-${trilha.atual.id}`
    else location.hash = 'trilha'
  }
  const Tela = TELAS[tela]

  return (
    <>
      <Menu tela={tela} secao={secao} aoVoltar={voltar} />
      <GestoDeVoltar ativo={tela !== 'home'} conteudo={conteudo} aoVoltar={voltar} />
      <Laterais secoes={secoes} atual={secao} />
      <BotaoDePausa />
      <Capa />
      <PorQue />
      <Conceito />
      <Emaus />
      <main
        id="app"
        ref={conteudo}
        aria-live="polite"
        onClick={(ev) => ev.target.closest('[data-voltar]') && voltar()}
      >
        {carregado || !aviso ? <Tela id={id} /> : <Mensagem>{aviso}</Mensagem>}
      </main>
      <BarraVendoComoAluno />
      <Dialogos />
    </>
  )
}
