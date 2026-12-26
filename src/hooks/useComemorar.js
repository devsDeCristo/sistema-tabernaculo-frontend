import { useApp } from '../contexto/AppContext.jsx'
import { local } from '../lib/armazenamento.js'
import { parado, reanimar, vibrar } from '../lib/movimento.js'

/* A festa de cada estação acontece uma vez só por pessoa. */
const jaFestejou = (k) => {
  const v = local.lerJson('tab-festa') || []
  if (v.includes(k)) return true
  return !local.gravarJson('tab-festa', [...v, k])
}

/** Ao concluir: o encontro ganha um aviso curto; a estação completa ganha a comemoração inteira. */
export function useComemorar() {
  const { trilha, eu, setDialogo } = useApp()
  return (id, marcado, rotulo) => {
    if (!marcado) {
      setDialogo(null)
      return
    }
    reanimar(rotulo, 'pop')
    vibrar(12)
    const b = trilha.bloco(trilha.encontros.find((e) => e.id === id)?.bloco)
    if (!b) return
    const es = trilha.doBloco(b.n)
    const n = es.filter((e) => e.id === id || trilha.feito(e.id)).length
    if (n === es.length && !jaFestejou(`${eu.id || ''}:${b.n}`)) {
      setDialogo(null)
      setTimeout(() => setDialogo({ tipo: 'festa', bloco: b }), parado() ? 0 : 260)
    } else setDialogo({ tipo: 'passo', bloco: b, n, total: es.length, vez: Date.now() })
  }
}
