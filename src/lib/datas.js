const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const partes = (s) => s.split('-').map(Number)
const ymd = (x) =>
  `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`

/** Data de hoje no fuso do aparelho, em AAAA-MM-DD. */
export const hoje = () => ymd(new Date())

export const somarDias = (s, n) => {
  const [a, m, d] = partes(s)
  return ymd(new Date(a, m - 1, d + n))
}

/** "sáb, 13 fev 2027" */
export const dataLonga = (s) => {
  if (!s) return 'Sem data'
  const [a, m, d] = partes(s)
  return `${SEMANA[new Date(a, m - 1, d).getDay()]}, ${d} ${MESES[m - 1]} ${a}`
}

/** "13 FEV" */
export const dataCurta = (s) => {
  if (!s) return 'A definir'
  const [, m, d] = partes(s)
  return `${String(d).padStart(2, '0')} ${MESES[m - 1].toUpperCase()}`
}

/** "sábado, 13 de fevereiro" */
export const diaPorExtenso = (s) => {
  const [a, m, d] = partes(s)
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}

/** Recebe um instante em milissegundos: "13 de fevereiro de 2027" */
export const dataDoDiploma = (t) =>
  t ? new Date(t).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''

export const diasAte = (s) => Math.round((Date.parse(s) - Date.parse(hoje())) / 864e5)
