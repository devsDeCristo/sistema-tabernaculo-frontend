/* A marca: uma tenda cortada por uma cruz, em quatro partes. */
export const PARTES = [
  'M46 15.6V44H31.1Z',
  'M54 15.6V44H68.9Z',
  'M27 52H46V92H6Z',
  'M54 52H71.8V69.8L74.2 72.2V92H94Z',
]
export const CRUZ = 'M46 15.6H54V44H68.9L73 52H52.8V92H46V52H27L31.1 44H46Z'
export const CORES_DAS_PARTES = ['#2f4aa0', '#d0802f', '#7a45a3', '#c8243c']

/* Estações: código, fundo, texto e destaque do cartão. */
const ESTACOES = [
  { c: 'TND', bg: '#0b1530', fg: '#f6f0e4', ac: '#e8a93c' },
  { c: 'PRT', bg: '#2f4aa0', fg: '#ffffff', ac: '#ffd27a' },
  { c: 'ALT', bg: '#3a2216', fg: '#f6efe6', ac: '#f0a640' },
  { c: 'LGS', bg: '#2c1640', fg: '#f3ecf8', ac: '#f2c25a' },
  { c: 'NVM', bg: '#c8243c', fg: '#ffffff', ac: '#ffe2a0' },
]
export const estiloDaEstacao = (n) => ESTACOES[n % 5] ?? ESTACOES[0]

/* Tom do menu sobre cada estação: destaque, texto do destaque e se o fundo é escuro. */
const TONS = [
  ['#e8a93c', '#1b1206', true],
  ['#2f4aa0', '#ffffff', false],
  ['#f0a640', '#1b1206', true],
  ['#f2c25a', '#1b1206', true],
  ['#c8243c', '#ffffff', false],
]
/** Atributos que o menu lê para mudar de cor conforme a seção que passa por baixo dele. */
export const tom = (ac, ct, escuro) => ({ 'data-ac': ac, 'data-ct': ct, 'data-dk': escuro ? '1' : undefined })
export const tomDaEstacao = (n) => TONS[n % 5] ?? TONS[0]
