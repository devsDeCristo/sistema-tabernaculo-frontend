import { useLayoutEffect, useRef, useState } from 'react'
import capa1600 from '../assets/capa-ide-1600.webp'
import capa2576 from '../assets/capa-ide-2576.webp'
import selo from '../assets/selo.webp'
import { useApp } from '../contexto/AppContext.jsx'
import { useAntecipacao } from '../hooks/useAntecipacao.js'
import { dataCurta } from '../lib/datas.js'
import { tom } from '../lib/marca.js'
import { aberto, primeiraPassagem } from '../lib/trilha.js'

const PALAVRA = 'DISCIPULADO · '

/* Texto em volta do selo: repete a palavra quantas vezes couber e fecha o círculo sem emenda. */
function Anel() {
  const caminho = useRef(null)
  const texto = useRef(null)
  const [medida, setMedida] = useState({ vezes: 3 })
  useLayoutEffect(() => {
    let vivo = true
    const medir = () => {
      if (!vivo || !texto.current) return
      const volta = caminho.current.getTotalLength()
      const largura = texto.current.getComputedTextLength()
      setMedida({ vezes: largura > 1 ? Math.max(2, Math.round(volta / largura)) : 3, volta: volta.toFixed(2) })
    }
    medir()
    document.fonts?.ready.then(medir)
    return () => {
      vivo = false
    }
  }, [])
  return (
    <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path ref={caminho} id="sring" d="M100 100m-86 0a86 86 0 1 1 172 0a86 86 0 1 1-172 0" />
      </defs>
      <circle cx="100" cy="100" r="99" fill="#0b1530cc" />
      <text ref={texto} visibility="hidden">{PALAVRA}</text>
      <text>
        <textPath href="#sring" lengthAdjust="spacing" textLength={medida.volta}>
          {PALAVRA.repeat(medida.vezes)}
        </textPath>
      </text>
    </svg>
  )
}

const Info = ({ rotulo, className = 'f', children }) => (
  <div className={className}>
    <small>{rotulo}</small>
    <b>{children}</b>
  </div>
)

function ProximoEncontro() {
  const { carregado, aviso, lider, trilha } = useApp()
  const antecipar = useAntecipacao()
  const p = trilha.proximo
  if (!carregado) {
    return <Info rotulo={aviso ? 'Sua jornada' : 'Próximo encontro'}>{aviso ? 'Trilha indisponível' : 'Armando a tenda…'}</Info>
  }
  if (!p) return <Info rotulo="Sua jornada">{trilha.encontros.length ? 'Trilha concluída' : 'Em breve'}</Info>
  const pode = aberto(p) || lider
  const hora = trilha.horaDe(p)
  return (
    <>
      <Info rotulo={aberto(p) ? 'Próximo encontro' : 'Embarque em breve'}>{p.titulo}</Info>
      <Info rotulo="Embarque">
        {dataCurta(p.data)}
        {hora && ` · ${hora}`}
      </Info>
      <Info rotulo="Portão">{trilha.localDe(p)}</Info>
      <Info rotulo="Passagem" className="f hm">{primeiraPassagem(p)}</Info>
      <a className="go" href={pode ? `#encontro-${p.id}` : '#trilha'} aria-label={pode ? 'Abrir o encontro' : 'Ver a jornada'} onClick={antecipar}>
        <span className="ar">➤</span>
      </a>
    </>
  )
}

export default function Capa() {
  return (
    <header className="hero cover" id="inicio" {...tom('#c8243c', '#ffffff')}>
      <h1 className="vh">Tabernáculo: ide e faça discípulos</h1>
      <div className="cvw">
        <div className="cv">
          <img
            className="cvimg"
            src={capa1600}
            srcSet={`${capa1600} 1600w, ${capa2576} 2576w`}
            sizes="100vw"
            width="2576"
            height="1449"
            fetchPriority="high"
            alt="Gravura de Jesus com o braço erguido, em vermelho, sobre as palavras Ide e faça discípulos e o texto de Mateus 28:19"
          />
          <div className="seal">
            <Anel />
            <img src={selo} alt="Selo do Discipulado" width="320" height="320" />
          </div>
        </div>
      </div>
      <div className="cvt">
        <p>Discipulado · Um lugar santo que cabe no bolso</p>
        <b>Tabernáculo</b>
      </div>
      <div className="book" id="book">
        <ProximoEncontro />
      </div>
    </header>
  )
}
