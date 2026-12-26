/* localStorage e sessionStorage podem falhar (modo privado, espaço cheio): nada aqui lança erro. */
const criar = (area) => ({
  ler(k) {
    try {
      return window[area].getItem(k)
    } catch {
      return null
    }
  },
  gravar(k, v) {
    try {
      window[area].setItem(k, v)
      return true
    } catch {
      return false
    }
  },
  apagar(k) {
    try {
      window[area].removeItem(k)
    } catch {
      /* nada a apagar */
    }
  },
  lerJson(k) {
    try {
      return JSON.parse(this.ler(k) || 'null')
    } catch {
      return null
    }
  },
  gravarJson(k, v) {
    return this.gravar(k, JSON.stringify(v))
  },
})

export const local = criar('localStorage')
export const sessao = criar('sessionStorage')
