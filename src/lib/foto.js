const LADO = 208

/** Corta a foto em um quadrado pequeno, no próprio aparelho, e devolve um JPEG em texto (data URL). */
export async function reduzirFoto(arquivo) {
  const url = URL.createObjectURL(arquivo)
  try {
    const im = new Image()
    im.src = url
    await im.decode()
    const l = Math.min(im.naturalWidth, im.naturalHeight)
    const tela = document.createElement('canvas')
    tela.width = tela.height = LADO
    const g = tela.getContext('2d')
    g.fillStyle = '#fff'
    g.fillRect(0, 0, LADO, LADO)
    g.drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, 0, 0, LADO, LADO)
    return tela.toDataURL('image/jpeg', 0.82)
  } finally {
    URL.revokeObjectURL(url)
  }
}
