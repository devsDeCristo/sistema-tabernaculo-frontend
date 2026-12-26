import { PARTES } from '../lib/marca.js'
import { ParteDaTenda } from './Marca.jsx'

const Tenda = () => (
  <svg className="ic" viewBox="0 4 100 96" aria-hidden="true">
    <path className="glowx" d="M46 15.6H54V44H68.9L73 52H52.8V91.8Q52.8 93.2 51.4 93.2H48.5Q47.1 93.2 47.1 91.8V88H46V52H27L31.1 44H46Z" fill="#e8a93c" fillOpacity=".7" />
    <g strokeWidth="2.4" strokeLinejoin="round">
      {PARTES.map((d, i) => (
        <ParteDaTenda key={d} i={i} />
      ))}
    </g>
  </svg>
)

const Porta = () => (
  <svg className="ic" viewBox="38 18 84 114" aria-hidden="true">
    <path d="M40 130V60a40 40 0 0 1 80 0v70Z" fill="currentColor" opacity=".12" />
    <path className="sway" d="M52 130V64a28 28 0 0 1 10-21v87Z" fill="#2f4aa0" />
    <path className="sway sway2" d="M66 130V40a28 28 0 0 1 28 0v90Z" fill="#6b3a8c" />
    <path className="sway" d="M98 130V43a28 28 0 0 1 10 21v66Z" fill="#c8243c" />
  </svg>
)

const AltarEPia = () => (
  <svg className="ic" viewBox="0 0 160 140" aria-hidden="true">
    <path className="fl" d="M54 66c-8-12-2-24 4-34 6 10 12 22 4 34Z" fill="#f0a640" />
    <rect x="28" y="68" width="58" height="58" fill="#c98a4a" />
    <path d="M28 68h10v-9H28zM76 68h10v-9H76z" fill="#c98a4a" />
    <path d="M28 84h58" stroke="#7a4a22" strokeWidth="4" />
    <ellipse cx="124" cy="112" rx="26" ry="9" fill="#c98a4a" />
    <ellipse className="rip" cx="124" cy="104" rx="20" ry="6" fill="none" stroke="#9fd3ff" strokeWidth="2" />
    <ellipse className="rip rip2" cx="124" cy="104" rx="20" ry="6" fill="none" stroke="#9fd3ff" strokeWidth="2" />
    <path d="M114 112v14h20v-14" fill="#8a5527" />
  </svg>
)

const Candelabro = () => (
  <svg className="ic cdl" viewBox="0 0 160 140" aria-hidden="true">
    <defs>
      <radialGradient id="cdg">
        <stop offset="0" stopColor="#ffd27a" stopOpacity=".9" />
        <stop offset=".45" stopColor="#ffb84a" stopOpacity=".35" />
        <stop offset="1" stopColor="#ffb84a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g fill="none" stroke="#f2c25a" strokeWidth="5" strokeLinecap="round">
      <path d="M80 40v84M56 124h48" />
      <path d="M80 96c-14 0-20-10-20-26v-30M80 96c14 0 20-10 20-26v-30M80 106c-26 0-36-16-36-38v-28M80 106c26 0 36-16 36-38v-28M80 114c-38 0-50-22-50-46v-28M80 114c38 0 50-22 50-46v-28" />
    </g>
    {[30, 44, 60, 80, 100, 116, 130].map((x, i) => (
      <g key={x} style={{ '--l': `${Math.abs(i - 3) * 0.35}s`, '--f': `${(0.9 + ((i * 37) % 5) * 0.13).toFixed(2)}s` }}>
        <circle className="hl" cx={x + 1} cy="27" r="17" fill="url(#cdg)" opacity=".5" />
        <g className="lz">
          <path className="fx" d={`M${x} 36c-5-8 0-15 0-21 3 6 7 13 0 21Z`} fill="#ffd27a" />
        </g>
      </g>
    ))}
  </svg>
)

const Nuvem = () => (
  <svg className="ic" viewBox="0 0 160 140" aria-hidden="true">
    <g className="drift" fill="currentColor">
      <circle cx="66" cy="40" r="16" />
      <circle cx="90" cy="32" r="22" />
      <rect x="48" y="40" width="68" height="18" rx="9" />
    </g>
    <path d="M80 64v24" stroke="currentColor" strokeWidth="3" strokeDasharray="3 6" opacity=".6" />
    <path d="M80 92 112 128H48Z" fill="#c8243c" />
    <path d="M77 106h6v22h-6zM71 112h18v5H71z" fill="#ffe2a0" />
  </svg>
)

const ICONES = [Tenda, Porta, AltarEPia, Candelabro, Nuvem]

export default function IconeEstacao({ n }) {
  const Icone = ICONES[n % 5]
  return <Icone />
}
