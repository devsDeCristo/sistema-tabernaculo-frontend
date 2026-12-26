/* Músicas e vídeos do encontro: midias = [{ k: 'm' | 'v', u: link, t: título, r: recado }].
   Os campos antigos (musica e video) continuam valendo. */
export const linkSeguro = (u) => (/^https:\/\//i.test(u || '') ? u : '')

export function midiasDe(e) {
  const l = (Array.isArray(e.midias) ? e.midias : [])
    .filter((x) => linkSeguro(x?.u))
    .map((x) => ({ k: x.k === 'v' ? 'v' : 'm', u: x.u, t: x.t || '', r: x.r || '' }))
  for (const [k, u] of [['m', e.musica], ['v', e.video]]) {
    if (linkSeguro(u) && !l.some((x) => x.u === u)) l.push({ k, u, t: '', r: '' })
  }
  return [...l.filter((x) => x.k === 'm'), ...l.filter((x) => x.k === 'v')]
}

export function nomeDaMidia({ k, u }) {
  if (k === 'm') {
    if (!/spotify/.test(u)) return 'Link para ouvir'
    if (/\/(track|intl-[a-z]+\/track)\//.test(u)) return 'Música no Spotify'
    if (/\/album\//.test(u)) return 'Álbum no Spotify'
    if (/\/(episode|show)\//.test(u)) return 'Podcast no Spotify'
    return /\/playlist\//.test(u) ? 'Playlist no Spotify' : 'Para ouvir no Spotify'
  }
  if (!/youtu/.test(u)) return 'Link para assistir'
  return /\/playlist\?/.test(u) ? 'Playlist no YouTube' : 'Vídeo no YouTube'
}

const tipoPeloSite = (u, k) => {
  const h = new URL(u).hostname
  if (/(^|\.)(spotify\.com|spotify\.link)$/.test(h)) return 'm'
  return /(^|\.)(youtube\.com|youtu\.be)$/.test(h) ? 'v' : k
}

/** Confere as linhas do formulário. Devolve { erro, linha } ou os campos prontos para salvar. */
export function validarMidias(linhas) {
  const lista = []
  for (const [linha, x] of linhas.entries()) {
    let u = x.u.trim()
    const t = x.t.trim()
    const r = x.r.trim()
    if (!u && !t && !r) continue
    if (/^http:\/\//i.test(u)) u = 'https://' + u.slice(7)
    else if (u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && /^[^\s/]+\.[^\s/]+/.test(u)) u = 'https://' + u
    if (!linkSeguro(u) || !URL.canParse(u)) {
      return { linha, erro: u ? 'Confira este link: ele precisa começar com https://' : 'Falta o link deste item.' }
    }
    if (!lista.some((o) => o.u === u)) lista.push({ k: tipoPeloSite(u, x.k), u, t, r })
  }
  return {
    midias: lista,
    musica: lista.find((x) => x.k === 'm')?.u || '',
    video: lista.find((x) => x.k === 'v')?.u || '',
  }
}
