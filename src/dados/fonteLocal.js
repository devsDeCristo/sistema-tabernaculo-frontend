import { local } from '../lib/armazenamento.js'
import encontros from './encontros.json'
import trilha from './trilha.json'

/* Banco de mentira no próprio navegador. Serve para desenvolver e demonstrar o app:
   nada sai do aparelho, e cada navegador tem os seus dados. */
const CHAVE = 'tab-banco'
const EU = 'local'

const inicial = {
  'trilha/config': trilha,
  ...Object.fromEntries(encontros.map(({ id, ...dados }) => [`encontros/${id}`, dados])),
}

export function criarFonteLocal() {
  // Só o que mudou fica guardado; o resto vem sempre do conteúdo do projeto.
  let mudou = local.lerJson(CHAVE) || {}
  let banco = { ...inicial, ...mudou }
  const ouvintes = new Set()

  const gravar = (caminho, valor) => {
    // null marca o que foi apagado, para o conteúdo inicial não voltar.
    const novo = { ...mudou, [caminho]: valor }
    if (!local.gravarJson(CHAVE, novo)) throw new Error('Sem espaço para salvar neste aparelho')
    mudou = novo
    banco = { ...inicial, ...mudou }
    ouvintes.forEach((avisar) => avisar())
  }
  const ouvir = (foto, aoMudar) => {
    const avisar = () => aoMudar(foto())
    ouvintes.add(avisar)
    queueMicrotask(() => ouvintes.has(avisar) && avisar())
    return () => ouvintes.delete(avisar)
  }

  return {
    soNesteAparelho: true,
    db: {
      doc: (caminho) => ({
        onSnapshot: (aoMudar) =>
          ouvir(
            () => ({ exists: !!banco[caminho], data: () => structuredClone(banco[caminho]), metadata: {} }),
            aoMudar,
          ),
        set: async (v) => gravar(caminho, structuredClone(v)),
        update: async (v) => gravar(caminho, { ...banco[caminho], ...structuredClone(v) }),
        delete: async () => gravar(caminho, null),
      }),
      collection: (nome) => ({
        onSnapshot: (aoMudar) =>
          ouvir(
            () => ({
              docs: Object.entries(banco)
                .filter(([k, v]) => v && k.startsWith(`${nome}/`))
                .map(([k, v]) => ({ id: k.slice(nome.length + 1), data: () => structuredClone(v) })),
            }),
            aoMudar,
          ),
      }),
    },
    usuario: {
      id: async () => EU,
      canEdit: async () => import.meta.env.VITE_PAPEL === 'discipulador',
      profiles: async () => ({}),
    },
  }
}
