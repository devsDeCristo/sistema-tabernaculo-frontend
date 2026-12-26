import { criarFonteLocal } from './fonteLocal.js'

/* Único lugar que sabe de onde vêm os dados. Para ligar um banco de verdade, crie um arquivo como
   fonteLocal.js, com o mesmo formato, e devolva-o aqui. O README descreve esse formato. */
export async function abrirFonte() {
  // Publicado como artifact do Claude, o app usa o banco e a conta de lá.
  if (window.claude?.use) {
    const [db, usuario] = await Promise.all([window.claude.use('db'), window.claude.use('user')])
    return { db, usuario }
  }
  return criarFonteLocal()
}
