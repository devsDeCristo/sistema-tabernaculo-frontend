/** As telas ficam no hash do endereço; os outros hashes são seções da página inicial. */
export function lerRota() {
  const h = location.hash.slice(1)
  if (h.startsWith('encontro-')) return { tela: 'enc', id: h.slice(9) }
  if (h === 'turma') return { tela: 'turma' }
  if (h === 'entrar') return { tela: 'login' }
  if (h === 'registros') return { tela: 'registros' }
  if (h === 'diploma') return { tela: 'diploma' }
  return { tela: 'home', id: h }
}

export const irPara = (href) => {
  const h = href.replace(/^#/, '')
  if (location.hash.slice(1) === h) document.getElementById(h)?.scrollIntoView()
  else location.hash = h
}
