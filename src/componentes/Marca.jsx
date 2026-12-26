import { CORES_DAS_PARTES, CRUZ, PARTES, estiloDaEstacao } from '../lib/marca.js'

export function Marca({ cor = '#0b1530', className }) {
  return (
    <svg className={className} viewBox="0 4 100 96" aria-hidden="true">
      <g fill={cor} stroke={cor} strokeWidth="2.4" strokeLinejoin="round">
        {PARTES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}

export function Insignia({ n, ganha = true, className, style }) {
  const k = n % 5
  const t = estiloDaEstacao(n)
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 120 120"
      role="img"
      aria-label={`Insígnia ${t.c}${ganha ? '' : ', ainda não conquistada'}`}
    >
      <circle cx="60" cy="60" r="57" fill={ganha ? t.bg : 'none'} stroke={ganha ? t.ac : '#ffffff40'} strokeWidth="3" />
      <circle cx="60" cy="60" r="49" fill="none" stroke={ganha ? t.ac : '#ffffff26'} strokeWidth="1.5" strokeDasharray="3 4" />
      <g opacity={ganha ? undefined : '.28'}>
        <g transform="translate(30 20) scale(.6)" strokeWidth="2.4" strokeLinejoin="round">
          {k === 4 && <path d={CRUZ} fill={t.ac} stroke="none" />}
          {PARTES.map((d, i) => {
            const cor = i === k ? t.ac : t.fg
            return <path key={d} d={d} fill={cor} stroke={cor} opacity={k === 4 || i === k ? 1 : 0.2} />
          })}
        </g>
        <text x="60" y="99" textAnchor="middle" fontFamily="Inter Tight,Inter,sans-serif" fontWeight="800" fontSize="10" letterSpacing="2.5" fill={t.ac}>
          {t.c}
        </text>
      </g>
    </svg>
  )
}

/** Uma parte colorida da tenda. */
export function ParteDaTenda({ i, opacity }) {
  const cor = CORES_DAS_PARTES[i]
  return <path className={`pc pc${i}`} d={PARTES[i]} fill={cor} stroke={cor} strokeWidth="2.4" strokeLinejoin="round" opacity={opacity} />
}
