/** Junta o que está no banco com o que ainda só está neste aparelho. Em cada encontro, vale o texto mais novo. */
export function juntarJornadas(banco, pendente) {
  if (!pendente) return banco || { e: {} }
  if (!banco) return pendente
  const e = { ...banco.e }
  for (const [id, x] of Object.entries(pendente.e || {})) {
    if (!e[id] || (x.t || 0) >= (e[id].t || 0)) e[id] = x
  }
  const junta = { ...banco, ...pendente, e }
  if (banco.l || pendente.l) junta.l = { ...banco.l, ...pendente.l }
  if (banco.r || pendente.r) junta.r = { ...banco.r, ...pendente.r }
  return junta
}
