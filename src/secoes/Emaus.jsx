import emaus from '../assets/arte-emaus.webp'
import emaus736 from '../assets/arte-emaus-736.webp'
import autor from '../assets/arte-emaus-autor.webp'
import Revela from '../componentes/Revela.jsx'
import { tom } from '../lib/marca.js'

export default function Emaus() {
  return (
    <section className="emaus" id="emaus" aria-label="No caminho de Emaús" {...tom('#f0a640', '#1b1206', true)}>
      <img
        className="emi"
        src={emaus}
        srcSet={`${emaus736} 736w, ${emaus} 1472w`}
        sizes="(max-width:820px) 100vw, 50vw"
        width="1472"
        height="1840"
        loading="lazy"
        alt="Pintura dos dois discípulos no caminho de Emaús. Entre eles, a silhueta de Jesus é formada pelo texto de Lucas 24 em português."
      />
      <div className="emt">
        <Revela as="blockquote">
          “O mesmo Jesus <span className="nb">aproximou-se</span> deles e <span className="nb">acompanhava-os.”</span>
        </Revela>
        <Revela as="p" atraso={120}>Lucas 24:15</Revela>
      </div>
      <div className="emc">
        Arte original <img src={autor} width="200" height="240" alt="símbolo do autor" />
      </div>
    </section>
  )
}
