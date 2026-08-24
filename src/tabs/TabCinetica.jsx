import { useMemo } from 'react'
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { Card, Metric, Formula, ChartTip, P, MONO, fmt, axisStyle, axisLabel } from '../components/UI'
import { recCascade, recBatch, rtdCurve, shortCircuit, startup } from '../lib/model'

const FAMILIA = [1, 2, 3, 5, 8]
const COLORES = [P.ore, P.oreSoft, P.steel, P.liquorSoft, P.liquor]

export default function TabCinetica({ S }) {
  const curvas = useMemo(() => {
    const tMax = S.tauT * 1.6
    const pts = []
    for (let i = 0; i <= 80; i++) {
      const t = (tMax * i) / 80
      const row = { t: +t.toFixed(2), Batch: recBatch(S.head, S.aRes, S.kEff, t) }
      FAMILIA.forEach((n) => { row[`N${n}`] = recCascade(S.head, S.aRes, S.kEff, t, n) })
      row.Actual = recCascade(S.head, S.aRes, S.kEff, t, S.N)
      pts.push(row)
    }
    return pts
  }, [S])

  const rtd = useMemo(() => rtdCurve(S.N), [S.N])
  const corto = useMemo(() => shortCircuit(S.N), [S.N])
  const arranque = useMemo(() => startup(S, S.tauT * 3.5), [S])

  return (
    <>
      <Card
        title="Batch contra cascada: el costo de mezclar"
        sub="La curva punteada es lo que da una prueba de botella en laboratorio. Las curvas de color son circuitos reales con 1, 2, 3, 5 y 8 tanques. Ningún circuito continuo alcanza a la prueba de botella al mismo tiempo, porque en un tanque agitado siempre hay pulpa que entra y sale casi de inmediato sin haber reaccionado lo suficiente."
      >
        <ResponsiveContainer width="100%" height={330}>
          <LineChart data={curvas} margin={{ top: 8, right: 20, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} />
            <XAxis dataKey="t" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('tiempo total de residencia, h')} />
            <YAxis domain={[0, 100]} tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('recuperación, %', -90)} />
            <Tooltip content={<ChartTip xLabel="t" unit=" h" />} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
            <ReferenceLine y={S.recMax} stroke={P.ore} strokeDasharray="5 4"
                           label={{ value: `techo ${fmt(S.recMax, 1)} %`, fill: P.ore, fontSize: 10, fontFamily: MONO, position: 'insideTopRight' }} />
            <ReferenceLine x={S.tauT} stroke={P.gold} strokeDasharray="3 3"
                           label={{ value: 'diseño', fill: P.gold, fontSize: 10, fontFamily: MONO, position: 'top' }} />
            <Line type="monotone" dataKey="Batch" name="prueba de botella" stroke={P.ink}
                  strokeWidth={2.2} strokeDasharray="6 4" dot={false} />
            {FAMILIA.map((n, i) => (
              <Line key={n} type="monotone" dataKey={`N${n}`} name={`${n} tanque${n > 1 ? 's' : ''}`}
                    stroke={COLORES[i]} strokeWidth={1.6} dot={false} opacity={0.85} />
            ))}
            <Line type="monotone" dataKey="Actual" name="su circuito" stroke={P.gold}
                  strokeWidth={3.4} dot={false} />
          </LineChart>
        </ResponsiveContainer>

        <div className="grid g4" style={{ marginTop: 14 }}>
          <Metric label="Recuperación del circuito" value={fmt(S.rec, 1)} unit="%" color={P.gold} />
          <Metric label="Prueba de botella" value={fmt(S.recBatch, 1)} unit="%" color={P.ink} />
          <Metric label="Brecha por mezclado" value={fmt(S.recBatch - S.rec, 2)} unit="puntos" color={P.ore} />
          <Metric label="Techo del mineral" value={fmt(S.recMax, 1)} unit="%" color={P.muted} />
        </div>

        <Formula
          caption="Las dos curvas"
          tex={String.raw`\underbrace{R=\frac{a_0-a_{res}}{a_0}\left(1-e^{-kt}\right)}_{\text{batch}}
          \qquad\qquad
          \underbrace{R=\frac{a_0-a_{res}}{a_0}\left[1-\left(1+\tfrac{kt}{N}\right)^{-N}\right]}_{\text{cascada de }N\text{ tanques}}`}
        />
        <p style={{ color: P.muted, fontSize: 13.5, maxWidth: '78ch' }}>
          Cuando <em>N</em> crece, <span style={{ fontFamily: MONO }}>(1 + kt/N)<sup>−N</sup></span> tiende a
          <span style={{ fontFamily: MONO }}> e<sup>−kt</sup></span>: con muchos tanques pequeños el circuito se
          comporta como la prueba de botella. Ese es todo el argumento a favor de poner varios tanques en serie
          en lugar de uno solo enorme.
        </p>
      </Card>

      <Card
        title="Distribución de tiempos de residencia"
        sub="Si tiñera la pulpa de entrada con un trazador, esto es lo que saldría por la descarga. El eje horizontal está en veces el tiempo medio: 1.0 es el tiempo de diseño."
      >
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={rtd} margin={{ top: 8, right: 20, bottom: 26, left: 6 }}>
            <defs>
              <linearGradient id="rtdN" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={P.gold} stopOpacity={0.35} />
                <stop offset="100%" stopColor={P.gold} stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id="rtd1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={P.ore} stopOpacity={0.22} />
                <stop offset="100%" stopColor={P.ore} stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={P.ruleSoft} />
            <XAxis dataKey="theta" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('tiempo ÷ tiempo medio de residencia')} />
            <YAxis tick={axisStyle} stroke={P.rule} tickLine={false} label={axisLabel('E(θ)', -90)} />
            <Tooltip content={<ChartTip xLabel="θ" digits={3} />} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
            <ReferenceLine x={1} stroke={P.ink} strokeDasharray="4 4"
                           label={{ value: 'tiempo de diseño', fill: P.ink, fontSize: 10, fontFamily: MONO, position: 'top' }} />
            <Area type="monotone" dataKey="un_tanque" name="1 solo tanque" stroke={P.ore} fill="url(#rtd1)" strokeWidth={1.8} />
            <Area type="monotone" dataKey="n_tanques" name={`${S.N} tanques en serie`} stroke={P.gold} fill="url(#rtdN)" strokeWidth={2.6} />
          </AreaChart>
        </ResponsiveContainer>

        <div className="note">
          <strong>Cómo se lee.</strong> Con un solo tanque la curva arranca por lo alto en θ = 0: hay pulpa que
          entra y sale casi enseguida, sin lixiviar. Con {S.N} tanques la campana se corre hacia el centro y se
          angosta, es decir todas las partículas pasan un tiempo parecido dentro del circuito.
          Aun así, <strong>{fmt(corto, 0)} %</strong> de la pulpa sale antes del tiempo de diseño.
          Con un solo tanque ese número sería 63 %.
        </div>

        <Formula
          caption="Curva de salida de N tanques iguales en serie"
          tex={String.raw`E(\theta)=\frac{N^{N}\,\theta^{\,N-1}}{(N-1)!}\;e^{-N\theta},
          \qquad \theta=\frac{t}{\tau_{total}}`}
        />
      </Card>

      <Card
        title="Arranque del circuito"
        sub="Qué pasa desde que se pone la pulpa en marcha con los tanques llenos de mineral sin lixiviar. Cada línea es un tanque; el primero se estabiliza rápido y el último es el que más tarda."
      >
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={arranque} margin={{ top: 8, right: 20, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} />
            <XAxis dataKey="t" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('horas desde el arranque')} />
            <YAxis tick={axisStyle} stroke={P.rule} tickLine={false} label={axisLabel('ley del sólido, g/t', -90)} />
            <Tooltip content={<ChartTip xLabel="t" unit=" h" digits={3} />} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
            {S.stages.map((s, i) => (
              <Line key={s.tanque} type="monotone" dataKey={s.etiqueta} name={s.etiqueta} dot={false}
                    stroke={`hsl(${38 + i * 26}, ${62 - i * 4}%, ${38 + i * 6}%)`} strokeWidth={2} />
            ))}
            <ReferenceLine y={S.aRes} stroke={P.ore} strokeDasharray="4 4" />
          </LineChart>
        </ResponsiveContainer>
        <Formula
          caption="Ecuación dinámica de cada tanque, integrada con Runge-Kutta de 4º orden"
          tex={String.raw`\frac{da_i}{dt}=\underbrace{\frac{a_{i-1}-a_i}{\tau}}_{\text{lo que entra y sale}}-\underbrace{k\,(a_i-a_{res})}_{\text{lo que se disuelve}}`}
        />
        <p style={{ color: P.muted, fontSize: 13.5, maxWidth: '78ch' }}>
          El circuito tarda del orden de tres a cuatro tiempos de residencia en llegar a régimen, es decir
          unas <strong>{fmt(S.tauT * 3.5, 0)} horas</strong> con la configuración actual. Durante ese lapso la cola
          sale más rica que lo de diseño: conviene no juzgar la planta por la primera guardia.
        </p>
      </Card>
    </>
  )
}
