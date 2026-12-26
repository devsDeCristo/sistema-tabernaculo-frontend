import { Fragment } from 'react'
import boasNovas from '../assets/arte-boas-novas.webp'
import ceia from '../assets/arte-ceia.webp'
import escada from '../assets/arte-escada-clara.webp'
import logoGiz from '../assets/logo-giz.webp'
import { tom } from '../lib/marca.js'

/* Nesta parte o texto aparece direto, sem entrada animada: as páginas se cobrem ao rolar. */
const PAGINAS = [
  {
    id: 'o-que-e',
    classe: 'p1',
    tom: ['#c8243c', '#ffffff'],
    titulo: 'O que é o discipulado?',
    arte: (
      <figure className="art ceia">
        <img src={ceia} width="1500" height="839" loading="lazy" alt="Gravura da Santa Ceia: Jesus, de vermelho, à mesa com os discípulos" />
        <figcaption>Arte: @TheCrossCrusader</figcaption>
      </figure>
    ),
    abertura:
      'Nas Escrituras, o Tabernáculo nunca foi um monumento frio ou imóvel; era a Tenda do Encontro, o lugar vivo onde Deus escolheu armar morada no meio do Seu povo enquanto caminhavam pelo deserto.',
    textos: [
      <>
        Séculos depois, o Evangelho nos lembra que Jesus{' '}
        <em className="v">“se fez carne e habitou (tabernaculou) entre nós” (João 1:14)</em>. O discipulado nasce desse
        mesmo movimento. Mais do que um curso ou um compromisso na agenda, é o ritmo natural de caminhar com Cristo e com
        o outro.
      </>,
      'É armar a tenda no meio da rotina, partilhar o pão, dividir as perguntas difíceis e descobrir a presença de Deus nos dias comuns, tornando-nos, juntos, cada vez mais parecidos com o Mestre.',
    ],
  },
  {
    id: 'por-que-discipular',
    classe: 'p2',
    tom: ['#e8a93c', '#1b1206', true],
    titulo: 'Por que discipular?',
    arte: (
      <figure className="art esc">
        <img src={escada} width="900" height="1088" loading="lazy" alt="Gravura de uma escada de pedra que sobe entre montanhas até o sol nascente" />
      </figure>
    ),
    abertura:
      'Porque a fé nunca foi pensada para ser vivida em solidão. No deserto, o Tabernáculo ficava bem no centro do acampamento, lembrando a todos que ninguém precisava atravessar a jornada sozinho.',
    textos: [
      <>
        Quando Jesus nos confiou o chamado <em className="v">“Ide e fazei discípulos” (Mateus 28:19)</em>, Ele não nos
        entregou um fardo, mas um convite para levarmos essa presença adiante. Discipulamos porque fomos primeiro
        alcançados por um amor grande demais para ficar guardado.
      </>,
      'É no encontro com o outro que a Palavra ganha rosto, que o cansaço encontra abrigo e que o fogo do altar se mantém aceso, passando de vida em vida, iluminando o caminho.',
    ],
  },
  {
    id: 'para-quem',
    classe: 'p3',
    tom: ['#2f4aa0', '#ffffff'],
    titulo: 'Para quem é o discipulado?',
    arte: (
      <figure className="art bici">
        <img src={boasNovas} width="1100" height="1439" loading="lazy" alt="Desenho de Jesus de bicicleta, erguendo um jornal com o título As Boas Novas" />
      </figure>
    ),
    abertura: 'É para todo peregrino que está na estrada.',
    textos: [
      'Para quem acabou de dar o primeiro passo na fé e ainda observa o caminho com curiosidade, e também para quem caminha há anos e sabe que sempre há um lugar mais profundo na presença de Deus. É para os que têm sede, os que carregam dúvidas e os que desejam aprofundar suas raízes.',
      <>
        Não é preciso ter todas as respostas nem uma vida perfeitamente organizada para entrar. As portas da tenda estão
        abertas para todo aquele que ouve o convite gentil de Jesus, <em className="v">“Vem, e segue-me”</em>, e decide
        não fazer essa travessia sozinho.
      </>,
    ],
  },
]

export default function PorQue() {
  return (
    <div id="por-que">
      <section className="pq p0" {...tom('#c8243c', '#ffffff')}>
        <div className="wrap">
          <img className="giz" src={logoGiz} width="760" height="700" alt="Logo do Tabernáculo desenhada em giz" />
          <h1>A Tenda no Caminho</h1>
          <p className="sb">A Beleza do Discipulado</p>
        </div>
      </section>
      {PAGINAS.map((p) => (
        <Fragment key={p.id}>
          {/* A âncora fica fora da seção, que é fixa ao rolar e não serve de destino. */}
          <i className="anc" id={p.id} {...tom(p.tom[0], undefined, p.tom[2])} />
          <section className={`pq ${p.classe}`} {...tom(...p.tom)}>
            <div className="wrap pqg">
              <div className="lf">
                <h2>{p.titulo}</h2>
                {p.arte}
              </div>
              <div>
                <p className="ld">{p.abertura}</p>
                {p.textos.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            </div>
          </section>
        </Fragment>
      ))}
      <i className="anc" id="bem-vindo" {...tom('#f0a640', undefined, true)} />
      <section className="pq p4" {...tom('#f0a640', '#1b1206', true)}>
        <div className="wrap">
          <h2>Bem-vindo ao Tabernáculo.</h2>
          <p>O lugar está preparado; dê o próximo passo e descubra a alegria de crescer em Cristo, juntos.</p>
        </div>
      </section>
    </div>
  )
}
