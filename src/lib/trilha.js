import { hoje } from './datas.js'
import { estiloDaEstacao } from './marca.js'

/** Um encontro abre pela data, ou antes, se o discipulador liberar. "fechado" segura mesmo depois da data. */
export const aberto = (e) => e.modo === 'aberto' || (e.modo !== 'fechado' && !!e.data && e.data <= hoje())

/** Reúne tudo que se calcula a partir da trilha e da jornada de quem está usando o app. */
export function criarTrilha({ cfg, encontros, jornada }) {
  const blocos = (cfg?.blocos || []).slice().sort((a, b) => a.n - b.n)
  const feito = (id) => !!jornada.e?.[id]?.feito
  const doBloco = (n) => encontros.filter((e) => e.bloco === n)
  const proximo = encontros.find((e) => aberto(e) && !feito(e.id)) || encontros.find((e) => !aberto(e))

  return {
    encontros,
    blocos,
    feito,
    doBloco,
    /** O próximo encontro a fazer; quando todos os abertos estão feitos, o próximo a abrir. */
    proximo,
    /** A aula em que o aluno está agora. */
    atual:
      encontros.find((e) => aberto(e) && !feito(e.id)) || encontros.filter(aberto).at(-1) || encontros[0],
    feitos: encontros.filter((e) => feito(e.id)).length,
    concluiu: encontros.length > 0 && encontros.every((e) => feito(e.id)),
    bloco: (n) => blocos.find((b) => b.n === n),
    /** A estação está completa nesta jornada? Sem jornada, usa a de quem está no app. */
    ganhou: (n, j = jornada) => {
      const es = doBloco(n)
      return es.length > 0 && es.every((e) => j.e?.[e.id]?.feito)
    },
    localDe: (e) => e.local || cfg?.local || 'A definir',
    horaDe: (e) => e.hora || cfg?.hora || '',
    /** Ponto de partida: a estação anterior; na primeira, o deserto. */
    partida: (n) => {
      const i = blocos.findIndex((b) => b.n === n)
      const a = i > 0 ? blocos[i - 1] : null
      return a ? { c: estiloDaEstacao(a.n).c, t: nomeDoBloco(a) } : { c: 'DES', t: 'Deserto' }
    },
    /** Quanto do trecho já foi andado: 0 no primeiro encontro da estação, 1 no último. */
    trecho: (e) => {
      const es = doBloco(e.bloco)
      const i = es.findIndex((x) => x.id === e.id)
      return es.length > 1 && i >= 0 ? i / (es.length - 1) : 0.5
    },
  }
}

export const nomeDoBloco = (b) => b?.tenda || b?.nome || ''
export const primeiraPassagem = (e) => (e.passagens || '').split(';')[0].trim() || 'A definir'
export const plural = (n, s, p = `${s}s`) => `${n} ${n === 1 ? s : p}`
export const semTurma = (t) => (t || '').replace(/^Turma\s*/i, '')

/** Seções da página inicial, na ordem da página. Ao criar ou mover uma seção, atualize aqui. */
export const secoesDaHome = (blocos) => [
  ['inicio', 'Início'],
  ['por-que', 'A Tenda no Caminho'],
  ['o-que-e', 'O que é o discipulado?'],
  ['por-que-discipular', 'Por que discipular?'],
  ['para-quem', 'Para quem é o discipulado?'],
  ['bem-vindo', 'Bem-vindo'],
  ['conceito', 'O conceito'],
  ['emaus', 'Emaús'],
  ['trilha', 'Embarque'],
  ['insignias', 'Insígnias'],
  ['indice', 'Estações'],
  ...blocos.map((b) => [`bloco-${b.n}`, nomeDoBloco(b)]),
  ['marca', 'A marca'],
]
