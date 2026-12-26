import { plural } from './trilha.js'

/* A leitura de cada livro fica no campo "l" da jornada:
   { st: situação, pag, tot, nota, res: resenha, fr: frase final, log: [{ d, p, c, f }] } */
export const SITUACOES = { novo: 'Não comecei', lendo: 'Lendo', lido: 'Lido', parei: 'Pausei' }

const chaveDoLivro = (l) =>
  l
    .split(' · ')[0]
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Livros de todas as estações, sem repetir. */
export function livrosDaTrilha(blocos) {
  const vistos = new Map()
  for (const b of blocos) {
    for (const l of b.livros || []) {
      const [titulo, ...autor] = l.split(' · ')
      const k = chaveDoLivro(l)
      if (!vistos.has(k)) vistos.set(k, { k, titulo, autor: autor.join(' · '), bloco: b })
    }
  }
  return [...vistos.values()]
}

export const leituraDe = (jornada, k) => ({
  st: 'novo', pag: 0, tot: 0, nota: 0, res: '', log: [], ...(jornada.l?.[k] || {}),
})
export const porcento = (r) =>
  r.st === 'lido' ? 100 : r.tot ? Math.min(100, Math.round((r.pag / r.tot) * 100)) : 0
export const paginas = (n) => plural(n, 'página')

export function ondeParou(r) {
  if (r.st === 'lido') return r.nota ? `${r.nota} de 5 estrelas` : 'Sem avaliação'
  if (r.st === 'novo') return ''
  if (r.tot) return `${porcento(r)}% · página ${r.pag} de ${r.tot}`
  return r.pag ? `Página ${r.pag}` : 'Sem página marcada'
}
