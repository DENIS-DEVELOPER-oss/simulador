import { P, MONO, fmt, Legend2 } from './UI'

/* mezcla lineal entre dos colores hexadecimales */
function mix(a, b, t) {
  const h = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16))
  const [r1, g1, b1] = h(a), [r2, g2, b2] = h(b)
  const c = (u, v) => Math.round(u + (v - u) * Math.min(1, Math.max(0, t)))
  return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`
}

const TW = 104   // ancho del tanque
const GAP = 38   // separacion
const TOP = 52   // borde superior del tanque
const TH = 152   // altura del tanque
const BOT = TOP + TH

export default function TankCascade({ S }) {
  const W = 40 + S.N * TW + (S.N - 1) * GAP + 66
  const H = BOT + 84
  const floorFrac = S.aRes / S.head

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ minWidth: Math.min(W, 700), display: 'block' }}
             role="img" aria-label={`Cascada de ${S.N} tanques agitados en serie`}>
          <defs>
            <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="26%" stopColor="#F7FAFC" />
              <stop offset="100%" stopColor="#E4EBF0" />
            </linearGradient>
            <linearGradient id="goldbar" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#B0801A" />
              <stop offset="100%" stopColor="#F0CE79" />
            </linearGradient>
            <linearGradient id="motor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8CA2AF" />
              <stop offset="100%" stopColor="#5E7583" />
            </linearGradient>
            <filter id="soft" x="-20%" y="-20%" width="140%" height="150%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#12212B" floodOpacity="0.13" />
            </filter>
          </defs>

          {/* --------- linea de alimentacion --------- */}
          <g>
            <line x1="8" y1={TOP + 14} x2="40" y2={TOP + 14} stroke={P.ore} strokeWidth="3.5" strokeLinecap="round" />
            <polygon points={`40,${TOP + 14} 32,${TOP + 9.5} 32,${TOP + 18.5}`} fill={P.ore} />
            <text x="8" y={TOP - 6} fill={P.ore} fontFamily={MONO} fontSize="10.5" fontWeight="600">
              PULPA DE MOLIENDA
            </text>
            <text x="8" y={TOP + 34} fill={P.faint} fontFamily={MONO} fontSize="9.5">
              {fmt(S.pulpQ, 0)} m³/h
            </text>
            <text x="8" y={TOP + 46} fill={P.faint} fontFamily={MONO} fontSize="9.5">
              {fmt(S.head, 2)} g/t
            </text>
          </g>

          {S.stages.map((s, i) => {
            const x = 40 + i * (TW + GAP)
            const cx = x + TW / 2
            const pulpTop = TOP + 20
            const pulpH = BOT - 6 - pulpTop
            const pulpColor = mix('#C98A5E', '#B9C7CE', 1 - s.frac)   // ocre -> gris lavado
            const gaugeH = Math.max(1.5, s.frac * (pulpH - 8))
            const gx = x + TW - 26

            return (
              <g key={i}>
                {/* faldon y patas */}
                <rect x={x + 10} y={BOT} width={TW - 20} height="9" fill="#DCE4EA" stroke={P.rule} />
                {/* cuerpo */}
                <rect x={x} y={TOP} width={TW} height={TH} rx="4" fill="url(#steel)"
                      stroke={P.steel} strokeWidth="1.6" filter="url(#soft)" />

                {/* pulpa */}
                <clipPath id={`clip${i}`}>
                  <rect x={x + 2} y={pulpTop} width={TW - 4} height={pulpH} rx="2" />
                </clipPath>
                <g clipPath={`url(#clip${i})`}>
                  <rect x={x + 2} y={pulpTop} width={TW - 4} height={pulpH} fill={pulpColor} opacity="0.62" />
                  {/* superficie ondulada en movimiento */}
                  <path d={`M ${x + 2} ${pulpTop + 5}
                            q ${TW / 6} -6 ${TW / 3} 0
                            q ${TW / 6} 6 ${TW / 3} 0
                            q ${TW / 6} -6 ${TW / 3} 0
                            L ${x + TW - 2} ${pulpTop} L ${x + 2} ${pulpTop} Z`}
                        fill={P.surface} opacity="0.85" />
                  <path d={`M ${x + 2} ${pulpTop + 5}
                            q ${TW / 6} -6 ${TW / 3} 0
                            q ${TW / 6} 6 ${TW / 3} 0
                            q ${TW / 6} -6 ${TW / 3} 0`}
                        fill="none" stroke={mix('#98501F', '#7C93A2', 1 - s.frac)} strokeWidth="1.2" opacity="0.7" />
                  {/* burbujas de aire */}
                  {[0, 1, 2, 3, 4].map((b) => (
                    <circle key={b} className="bubble"
                            cx={x + 20 + ((b * 17) % (TW - 46))}
                            cy={BOT - 14}
                            r={2.4 - (b % 3) * 0.5}
                            fill={P.liquorSoft} opacity="0.75"
                            style={{ animationDelay: `${(b * 0.52 + i * 0.2).toFixed(2)}s` }} />
                  ))}
                </g>

                {/* indicador de oro remanente en el solido */}
                <rect x={gx} y={pulpTop + 4} width="14" height={pulpH - 8} rx="2"
                      fill={P.surface} stroke={P.rule} strokeWidth="1" />
                <rect x={gx + 1.5} y={pulpTop + 4 + (pulpH - 8) - gaugeH} width="11" height={gaugeH} rx="1.5"
                      fill="url(#goldbar)" />
                <line x1={gx - 4} y1={pulpTop + 4 + (pulpH - 8) * (1 - floorFrac)}
                      x2={gx + 18} y2={pulpTop + 4 + (pulpH - 8) * (1 - floorFrac)}
                      stroke={P.ore} strokeWidth="1.4" strokeDasharray="3 2.5" />

                {/* agitador: motor, reductor, eje, impulsores */}
                <rect x={cx - 15} y={TOP - 32} width="30" height="17" rx="3" fill="url(#motor)" />
                <rect x={cx - 10} y={TOP - 15} width="20" height="9" rx="2" fill="#6E8492" />
                <line x1={cx} y1={TOP - 6} x2={cx} y2={BOT - 22} stroke="#6E8492" strokeWidth="3" />
                {[BOT - 26, BOT - 66].map((iy, j) => (
                  <g key={j}>
                    <path d={`M ${cx - 22} ${iy + 4} L ${cx - 3} ${iy - 3} L ${cx - 3} ${iy + 2} Z`} fill="#6E8492" />
                    <path d={`M ${cx + 22} ${iy - 4} L ${cx + 3} ${iy + 3} L ${cx + 3} ${iy - 2} Z`} fill="#6E8492" />
                  </g>
                ))}
                {/* sparger de aire */}
                <line x1={x + 14} y1={BOT - 12} x2={x + TW - 32} y2={BOT - 12}
                      stroke={P.liquor} strokeWidth="2" opacity="0.8" />
                <line x1={x + 14} y1={BOT - 12} x2={x + 14} y2={BOT + 6} stroke={P.liquor} strokeWidth="2" opacity="0.8" />

                {/* placa de identificacion */}
                <rect x={cx - 17} y={TOP + 4} width="34" height="14" rx="3" fill={P.surface} stroke={P.rule} />
                <text x={cx} y={TOP + 14.5} textAnchor="middle" fill={P.ink}
                      fontFamily={MONO} fontSize="10.5" fontWeight="600">{s.etiqueta}</text>

                {/* lecturas bajo el tanque */}
                <text x={cx} y={BOT + 28} textAnchor="middle" fill={P.gold}
                      fontFamily={MONO} fontSize="14.5" fontWeight="600">{fmt(s.ley, 2)}</text>
                <text x={cx} y={BOT + 40} textAnchor="middle" fill={P.faint} fontFamily={MONO} fontSize="9">g Au/t</text>
                <text x={cx} y={BOT + 56} textAnchor="middle" fill={P.ok}
                      fontFamily={MONO} fontSize="11.5" fontWeight="600">{fmt(s.rec, 1)} %</text>
                <text x={cx} y={BOT + 68} textAnchor="middle" fill={P.faint} fontFamily={MONO} fontSize="9">acumulado</text>

                {/* rebose al siguiente tanque */}
                {i < S.N - 1 && (
                  <g>
                    <rect x={x + TW} y={TOP + 26} width={GAP} height="7" rx="3" fill="#E4EBF0" stroke={P.steel} strokeWidth="1" />
                    <polygon points={`${x + TW + GAP},${TOP + 29.5} ${x + TW + GAP - 9},${TOP + 24} ${x + TW + GAP - 9},${TOP + 35}`}
                             fill={P.liquorSoft} />
                  </g>
                )}
              </g>
            )
          })}

          {/* descarga */}
          <g>
            <line x1={40 + S.N * TW + (S.N - 1) * GAP} y1={TOP + 29.5} x2={W - 16} y2={TOP + 29.5}
                  stroke={P.liquor} strokeWidth="3.5" strokeLinecap="round" />
            <polygon points={`${W - 8},${TOP + 29.5} ${W - 18},${TOP + 24} ${W - 18},${TOP + 35}`} fill={P.liquor} />
            <text x={W - 8} y={TOP - 6} textAnchor="end" fill={P.liquor} fontFamily={MONO} fontSize="10.5" fontWeight="600">
              A CIL / CCD
            </text>
            <text x={W - 8} y={TOP + 52} textAnchor="end" fill={P.faint} fontFamily={MONO} fontSize="9.5">
              cola {fmt(S.tail, 2)} g/t
            </text>
          </g>
        </svg>
      </div>

      <Legend2 items={[
        [P.goldSoft, 'columna dorada: oro que aún queda en el sólido'],
        [P.ore, 'línea punteada: oro refractario, el piso que no se puede bajar'],
        ['#C98A5E', 'color de la pulpa: mineral rico → mineral agotado'],
        [P.liquorSoft, 'aire inyectado por el sparger'],
      ]} />
    </div>
  )
}
