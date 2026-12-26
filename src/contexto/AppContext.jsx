import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { abrirFonte } from '../dados/fonte.js'
import { local, sessao } from '../lib/armazenamento.js'
import { juntarJornadas } from '../lib/jornada.js'
import { criarTrilha } from '../lib/trilha.js'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

const pedeVisaoDeAluno = () => location.hash === '#aluno' || sessao.ler('tab-aluno') === '1'
const porId = (s) => Object.fromEntries(s.docs.map((x) => [x.id, x.data()]))
const DEMORA = 10000

export function AppProvider({ children }) {
  const [fonte, setFonte] = useState(null)
  const [aviso, setAviso] = useState('')
  const [eu, setEu] = useState({ id: null, nome: '' })
  const [podeLiderar, setPodeLiderar] = useState(false)
  const [comoAluno, setComoAluno] = useState(false)

  const [cfg, setCfg] = useState(null)
  const [encontros, setEncontros] = useState([])
  const [pronto, setPronto] = useState({ cfg: false, encontros: false })
  const [turma, setTurma] = useState({})
  const [acomp, setAcomp] = useState({})
  const [preparo, setPreparo] = useState({})
  const [nomes, setNomes] = useState({})

  // A jornada do aluno: o que o banco confirmou e o que ainda está só neste aparelho.
  const [noBanco, setNoBanco] = useState(null)
  const [pendente, setPendente] = useState(null)
  const [bancoLido, setBancoLido] = useState(false)
  const [falhou, setFalhou] = useState(false)
  const jornadaRef = useRef({ e: {} })

  const [dentro, setDentro] = useState(() => sessao.ler('tab-dentro') === '1')
  const [dialogo, setDialogo] = useState(null)
  // Encontro que o discipulador está editando. Trocar de tela sai da edição.
  const [editando, setEditando] = useState(null)
  useEffect(() => {
    const sair = () => setEditando(null)
    addEventListener('hashchange', sair)
    return () => removeEventListener('hashchange', sair)
  }, [])
  // Textos digitados e ainda não salvos, e gavetas abertas: sobrevivem à troca de tela.
  const rascunhos = useRef({})
  const gavetas = useRef({})

  const lider = podeLiderar && !comoAluno
  const carregado = pronto.cfg && pronto.encontros
  const db = fonte?.db

  /* quem está usando o app */
  useEffect(() => {
    let vivo = true
    ;(async () => {
      const f = await abrirFonte()
      if (!vivo) return
      if (!f.db) {
        setAviso('Entre na sua conta para abrir a trilha e salvar suas reflexões.')
        return
      }
      const [edita, id] = await Promise.all([
        Promise.resolve(f.usuario?.canEdit()).catch(() => false),
        Promise.resolve(f.usuario?.id()).catch(() => null),
      ])
      if (!vivo) return
      setPodeLiderar(!!edita)
      setComoAluno(!!edita && pedeVisaoDeAluno())
      setEu({ id: id || null, nome: '' })
      setPendente(local.lerJson(`tab-jor:${id || ''}`))
      setFonte(f)
      if (id) {
        const p = await Promise.resolve(f.usuario.profiles([id])).catch(() => null)
        if (vivo && p?.[id]?.name) setEu({ id, nome: p[id].name })
      }
    })()
    return () => {
      vivo = false
    }
  }, [])

  useEffect(() => {
    if (carregado || aviso) return
    const t = setTimeout(
      () => setAviso('A trilha está demorando para carregar. Confira a conexão e abra de novo.'),
      DEMORA,
    )
    return () => clearTimeout(t)
  }, [carregado, aviso])

  /* trilha e encontros */
  useEffect(() => {
    if (!db) return
    const fimCfg = () => setPronto((p) => ({ ...p, cfg: true }))
    const fimEnc = () => setPronto((p) => ({ ...p, encontros: true }))
    const sair = [
      db.doc('trilha/config').onSnapshot((s) => {
        setCfg(s.exists ? s.data() : null)
        fimCfg()
      }, fimCfg),
      db.collection('encontros').onSnapshot((s) => {
        setEncontros(
          s.docs.map((x) => ({ ...x.data(), id: x.id })).sort((a, b) => (a.ordem || 0) - (b.ordem || 0)),
        )
        fimEnc()
      }, fimEnc),
    ]
    return () => sair.forEach((f) => f?.())
  }, [db])

  /* o discipulador vê a turma; o aluno, só a própria jornada */
  useEffect(() => {
    if (!db || !podeLiderar) return
    const nada = () => {}
    const sair = [
      db.collection('jornada').onSnapshot((s) => setTurma(porId(s)), nada),
      db.collection('acomp').onSnapshot((s) => setAcomp(porId(s)), nada),
      db.collection('preparo').onSnapshot((s) => setPreparo(porId(s)), nada),
    ]
    return () => sair.forEach((f) => f?.())
  }, [db, podeLiderar])

  // Em "Ver como aluno", o discipulador experimenta sem gravar uma jornada em seu nome.
  useEffect(() => {
    if (!db || !eu.id || podeLiderar) return
    return db.doc(`jornada/${eu.id}`).onSnapshot(
      (s) => {
        if (s.exists) setNoBanco(s.data())
        if (!s.metadata?.fromCache) setBancoLido(true)
      },
      () => setFalhou(true),
    )
  }, [db, eu.id, podeLiderar])

  useEffect(() => {
    const faltam = Object.keys(turma).filter((u) => !(u in nomes))
    if (!faltam.length || !fonte?.usuario?.profiles) return
    let vivo = true
    Promise.resolve(fonte.usuario.profiles(faltam))
      .then((ps) => {
        if (vivo) setNomes((n) => ({ ...n, ...Object.fromEntries(faltam.map((u) => [u, ps?.[u]?.name || ''])) }))
      })
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [turma, nomes, fonte])

  const jornada = useMemo(() => juntarJornadas(noBanco, pendente), [noBanco, pendente])
  useEffect(() => {
    jornadaRef.current = jornada
  }, [jornada])

  /* Salva a jornada. O texto vai primeiro para o aparelho e só sai de lá quando o banco confirma.
     Devolve true quando chegou ao banco. */
  const chave = `tab-jor:${eu.id || ''}`
  const salvarJornada = useCallback(
    async (mudar) => {
      const nova = structuredClone(jornadaRef.current)
      nova.e ||= {}
      mudar?.(nova)
      nova.t = Date.now()
      jornadaRef.current = nova
      setPendente(nova)
      local.gravarJson(chave, nova)
      if (!db || !eu.id || !bancoLido) return false
      try {
        await db.doc(`jornada/${eu.id}`).set(nova)
      } catch {
        setFalhou(true)
        return false
      }
      setNoBanco(nova)
      setFalhou(false)
      // Outro salvamento pode ter começado enquanto este terminava.
      if (jornadaRef.current === nova) {
        setPendente(null)
        local.apagar(chave)
      }
      return !fonte.soNesteAparelho
    },
    [db, eu.id, bancoLido, chave, fonte],
  )

  /* reenvia o que ficou no aparelho, ao abrir o app e quando a internet volta */
  const temPendente = !!pendente
  useEffect(() => {
    if (!bancoLido || !temPendente) return
    const reenviar = () => salvarJornada()
    addEventListener('online', reenviar)
    return () => removeEventListener('online', reenviar)
  }, [bancoLido, temPendente, salvarJornada])
  const reenviou = useRef(false)
  useEffect(() => {
    if (!bancoLido || reenviou.current) return
    reenviou.current = true
    if (temPendente) salvarJornada()
  }, [bancoLido, temPendente, salvarJornada])

  const verComo = useCallback((aluno) => {
    if (aluno) sessao.gravar('tab-aluno', '1')
    else sessao.apagar('tab-aluno')
    setComoAluno(aluno)
    setEditando(null)
    if (!aluno && location.hash === '#aluno') history.replaceState(null, '', location.pathname + location.search)
    scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const entrar = useCallback(() => {
    sessao.gravar('tab-dentro', '1')
    setDentro(true)
  }, [])

  const trilha = useMemo(() => criarTrilha({ cfg, encontros, jornada }), [cfg, encontros, jornada])

  const valor = {
    carregado,
    aviso,
    fonte,
    db,
    eu,
    primeiroNome: eu.nome.split(' ')[0],
    lider,
    comoAluno: podeLiderar && comoAluno,
    verComo,
    dentro,
    entrar,
    cfg,
    trilha,
    jornada,
    jornadaLida: bancoLido || falhou || !eu.id || podeLiderar,
    salvarJornada,
    soNesteAparelho: !!fonte?.soNesteAparelho || !eu.id || falhou,
    /** Jornadas da turma, sem a do próprio discipulador: [[id, jornada], ...] */
    alunos: Object.entries(turma).filter(([u]) => u !== eu.id),
    nomeDe: (u) => nomes[u] || 'Participante',
    acomp,
    preparo,
    dialogo,
    setDialogo,
    editando,
    setEditando,
    rascunhos,
    gavetas,
  }
  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>
}
