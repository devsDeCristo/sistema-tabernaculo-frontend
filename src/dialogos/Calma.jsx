import { useEffect, useRef, useState } from 'react'
import { Janela } from '../componentes/Basicos.jsx'
import { useApp } from '../contexto/AppContext.jsx'
import { diaPorExtenso, diasAte, hoje } from '../lib/datas.js'
import { parado } from '../lib/movimento.js'
import { plural } from '../lib/trilha.js'

const Ampulheta = () => (
  <svg className="ampu" viewBox="0 0 64 80" aria-hidden="true">
    <path d="M12 6h40M12 74h40" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M17 9c0 16 11 21 11 31S17 55 17 71h30c0-16-11-21-11-31S47 25 47 9Z" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
    <path d="M22 22h20c-2 6-7 10-10 15-3-5-8-9-10-15Z" fill="#e8a93c" />
    <path d="M21 68c1-8 7-12 11-14 4 2 10 6 11 14Z" fill="#e8a93c" />
    <path className="fio" d="M32 38v16" stroke="#e8a93c" strokeWidth="3" strokeLinecap="round" strokeDasharray="3 4" />
  </svg>
)

const PACIENCIA = 'Esse dedo tem muita fé. Agora falta a paciência, que também é fruto do Espírito.'
const frasesDoSelo = (faltam) => [
  `Jacó trabalhou 14 anos por Raquel. Para o selo, ${faltam === 1 ? 'falta' : 'faltam'} só ${plural(faltam, 'encontro')}.`,
  'Querer o diploma antes da aula? Até Salomão levantaria a sobrancelha.',
  'O selo não vai fugir. Ele está trancado, lembra?',
  'Tocar com mais força não conta como encontro. A gente conferiu.',
  PACIENCIA,
]
const frasesDoEncontro = (dia) => [
  dia
    ? `O povo esperou 40 anos no deserto. Você só precisa esperar até ${dia}.`
    : 'O povo esperou 40 anos no deserto. Você consegue esperar o discipulador liberar.',
  'Tocar com mais força não adianta o calendário. A gente testou.',
  'O portão ainda está fechado, e a tripulação já está olhando para você.',
  'Nem Noé conseguiu abrir a porta da arca antes da hora.',
  PACIENCIA,
]

// Em que frase cada item parou: a sequência continua na próxima vez.
const ultima = {}

/* Já viu todas as frases: dez segundos de espera, que não liberam nada. */
function Contagem({ resta }) {
  const [segundos, setSegundos] = useState(10)
  const numero = useRef(null)
  useEffect(() => {
    const fim = Date.now() + 1e4
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((fim - Date.now()) / 1000))
      setSegundos(s)
      if (!s) clearInterval(t)
    }, 100)
    return () => clearInterval(t)
  }, [])
  useEffect(() => {
    if (segundos === 10 || parado()) return
    numero.current?.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,1.4,.4,1)' })
  }, [segundos])
  const acabou = segundos === 0
  const final = `Mas foram 10 segundos a menos. ${resta}`
  useEffect(() => {
    if (acabou) numero.current.closest('dialog').classList.add('fimc')
  }, [acabou])
  return (
    <>
      <div className="cont">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="54" />
          <circle className="anel" cx="60" cy="60" r="54" pathLength="100" />
        </svg>
        <b role="timer" ref={numero}>{segundos}</b>
      </div>
      <h2 id="cl-t">{acabou ? 'Continua trancado.' : 'Tá bom, vamos esperar juntos.'}</h2>
      <p className="gr1">{acabou ? final : 'Respire fundo e conte comigo. Vai que abre…'}</p>
      <button className="btn p" autoFocus onClick={(ev) => ev.currentTarget.closest('dialog').close()}>
        {acabou ? 'Tá bom, eu espero' : 'Desisto, eu espero'}
      </button>
      <span className="vh" role="status">{acabou ? `Continua trancado. ${final}` : ''}</span>
    </>
  )
}

/** Insistiu no que ainda está bloqueado? Eclesiastes 3:1 e um comentário. `chave` é o encontro ou "selo". */
export default function Calma({ chave, vez, aoFechar }) {
  const { trilha } = useApp()
  const selo = chave === 'selo'
  const e = trilha.encontros.find((x) => x.id === chave)
  const faltam = trilha.encontros.length - trilha.feitos
  const dia = e?.data && e.modo !== 'fechado' && e.data > hoje() ? diaPorExtenso(e.data) : ''
  const frases = selo ? frasesDoSelo(faltam) : frasesDoEncontro(dia)

  const [i] = useState(() => {
    // `vez` impede que a mesma abertura conte duas vezes.
    if (ultima[chave]?.vez !== vez) ultima[chave] = { vez, i: ((ultima[chave]?.i ?? -1) + 1) % (frases.length + 1) }
    return ultima[chave].i
  })
  const [origem] = useState(() => document.activeElement)
  const fechar = () => {
    aoFechar()
    origem?.focus?.({ preventScroll: true })
  }

  let quando = 'Este encontro abre quando o discipulador liberar.'
  if (selo) quando = `O selo libera quando você concluir ${faltam === 1 ? 'o último encontro' : `os ${faltam} encontros que faltam`}.`
  else if (dia) quando = `Este encontro abre ${/^(sáb|dom)/.test(dia) ? 'no' : 'na'} ${dia}.`

  let resta = 'Agora só falta o discipulador liberar.'
  if (selo) resta = `Agora só ${faltam === 1 ? 'falta' : 'faltam'} ${plural(faltam, 'encontro')}.`
  else if (dia) resta = `Agora só ${diasAte(e.data) === 1 ? 'falta' : 'faltam'} ${plural(diasAte(e.data), 'dia')}.`

  return (
    <Janela id="calma" titulo="cl-t" aoFechar={fechar}>
      {i === frases.length ? (
        <Contagem resta={resta} />
      ) : (
        <>
          <Ampulheta />
          <h2 id="cl-t">Calma!</h2>
          <blockquote>
            “Tudo tem a sua ocasião própria, e todo propósito debaixo do céu tem o seu tempo.”<cite>Eclesiastes 3:1</cite>
          </blockquote>
          <p className="gr1">{frases[i]}</p>
          {/* A primeira frase já diz quando abre. */}
          {i === 0 && (selo || dia) ? <br /> : <p className="mut">{quando}</p>}
          <button className="btn p" autoFocus onClick={(ev) => ev.currentTarget.closest('dialog').close()}>
            Tá bom, eu espero
          </button>
        </>
      )}
    </Janela>
  )
}
