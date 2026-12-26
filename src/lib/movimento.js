const consulta = matchMedia('(prefers-reduced-motion: reduce)')

export const movimentoReduzido = () => consulta.matches
/** Verdadeiro quando a pessoa pausou as animações ou pediu menos movimento no aparelho. */
export const parado = () => document.documentElement.classList.contains('paused') || movimentoReduzido()

export const vibrar = (padrao) => {
  try {
    navigator.vibrate?.(padrao)
  } catch {
    /* sem vibração neste aparelho */
  }
}

/** Reinicia uma animação de CSS presa a uma classe. */
export const reanimar = (el, classe) => {
  if (!el) return
  el.classList.remove(classe)
  void el.offsetWidth
  el.classList.add(classe)
}

/** A entrada completa aparece uma vez por semana; nas outras visitas, vale a versão curta. */
export function marcarVisita() {
  try {
    const k = 'tab-entrada'
    if (Date.now() - (Number(localStorage.getItem(k)) || 0) < 6 * 864e5) document.documentElement.classList.add('volta')
    else localStorage.setItem(k, String(Date.now()))
  } catch {
    /* sem armazenamento: mostra a entrada completa */
  }
}
