import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, Cell, LabelList,
} from 'recharts'
import { Card, Metric, ChartTip, P, MONO, fmt, axisStyle, axisLabel } from '../components/UI'
import { recCascade, tornado } from '../lib/model'

export default function TabSensibilidad({ S, f }) {
  const porTanques = useMemo(() => {
    const out = []
    for (let n = 1; n <= 8; n++) {
      const rec = recCascade(S.head, S.aRes, S.kEff, S.tauT, n)
      out.push({
        N: n,
        rec,
        ganancia: n === 1 ? 0 : rec - recCascade(S.head, S.aRes, S.kEff, S.tauT, n - 1),
      })
    }
    return out
  }, [S])

  const porTiempo = useMemo(() => {
    const out = []
    for (let t = 2; t <= 48; t += 1) {
      const rec = recCascade(S.head, S.aRes, S.kEff, t, S.N)
      const oz = (S.tph * S.head * (rec / 100) * 24) / 31.1035
      out.push({
        t,
        rec,
        ingreso: (oz * S.auPrice * 0.97) / 1000,
        volumen: S.pulpQ * t / S.fill,
      })
    }
    return out
  }, [S])

  const torn = useMemo(() => tornado(f), [f])

  return (
    <>
      <Card
        title="¿Cuántos tanques?"
        sub={`Manteniendo fijas las ${fmt(S.tauT, 1)} horas totales, se reparte el mismo volumen entre más equipos. La barra dorada es su configuración actual. Note que el salto de 1 a 2 tanques es enorme y el de 6 a 7 es casi imperceptible.`}
      >
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={porTanques} margin={{ top: 22, right: 20, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} vertical={false} />
            <XAxis dataKey="N" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('tanques en serie')} />
            <YAxis domain={[0, 100]} tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('recuperación, %', -90)} />
            <Tooltip content={<ChartTip xLabel="Tanques" />} cursor={{ fill: P.tint }} />
            <ReferenceLine y={S.recBatch} stroke={P.ink} strokeDasharray="5 4"
                           label={{ value: 'prueba de botella', fill: P.ink, fontSize: 10, fontFamily: MONO, position: 'insideTopRight' }} />
            <Bar dataKey="rec" name="recuperación (%)" radius={[5, 5, 0, 0]}>
              <LabelList dataKey="rec" position="top" formatter={(v) => fmt(v, 1)}
                         style={{ fill: P.muted, fontSize: 10.5, fontFamily: MONO }} />
              {porTanques.map((d) => (
                <Cell key={d.N} fill={d.N === S.N ? P.gold : P.goldSoft} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <div className="table-wrap" style={{ marginTop: 12 }}>
          <table>
            <thead>
              <tr>
                <th className="name">Tanques</th>
                <th>Recuperación (%)</th>
                <th>Ganancia vs. anterior (pts)</th>
                <th>Volumen por tanque (m³)</th>
              </tr>
            </thead>
            <tbody>
              {porTanques.map((d) => (
                <tr key={d.N} style={d.N === S.N ? { background: P.goldPale } : undefined}>
                  <td className="name">{d.N}</td>
                  <td style={{ color: P.gold, fontWeight: 600 }}>{fmt(d.rec, 2)}</td>
                  <td style={{ color: d.ganancia > 1 ? P.ok : P.faint }}>{d.N === 1 ? '—' : `+${fmt(d.ganancia, 2)}`}</td>
                  <td style={{ color: P.muted }}>{fmt((S.pulpQ * S.tauT) / d.N / S.fill, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        title="¿Cuánto tiempo de residencia?"
        sub="El volumen que hay que comprar crece en línea recta con el tiempo, pero la recuperación se aplana. El punto donde las dos curvas dejan de acompañarse es el que decide el tamaño de los tanques."
      >
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={porTiempo} margin={{ top: 8, right: 22, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} />
            <XAxis dataKey="t" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('tiempo total de residencia, h')} />
            <YAxis yAxisId="l" domain={[0, 100]} tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('recuperación, %', -90)} />
            <YAxis yAxisId="r" orientation="right" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('volumen instalado, m³', 90)} />
            <Tooltip content={<ChartTip xLabel="t" unit=" h" />} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
            <ReferenceLine yAxisId="l" x={S.tauT} stroke={P.gold} strokeWidth={1.6} strokeDasharray="4 4"
                           label={{ value: 'diseño actual', fill: P.gold, fontSize: 10, fontFamily: MONO, position: 'top' }} />
            <Line yAxisId="l" type="monotone" dataKey="rec" name="recuperación (%)" stroke={P.gold} strokeWidth={3} dot={false} />
            <Line yAxisId="r" type="monotone" dataKey="volumen" name="volumen instalado (m³)" stroke={P.steel} strokeWidth={2} dot={false} />
            <Line yAxisId="r" type="monotone" dataKey="ingreso" name="ingreso (kUS$/d)" stroke={P.liquor} strokeWidth={2} strokeDasharray="5 3" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card
        title="Qué mueve la aguja"
        sub="Cada barra muestra cuánto cambia la recuperación si esa variable sube o baja un 20 %. Las de arriba son las que de verdad importan; las de abajo se pueden estimar con holgura sin arruinar el diseño."
      >
        <ResponsiveContainer width="100%" height={40 + torn.length * 38}>
          <BarChart data={torn} layout="vertical" margin={{ top: 8, right: 26, bottom: 26, left: 130 }} stackOffset="sign">
            <CartesianGrid stroke={P.ruleSoft} horizontal={false} />
            <XAxis type="number" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('cambio en la recuperación, puntos')} />
            <YAxis type="category" dataKey="label" tick={{ ...axisStyle, fontSize: 10.5 }} stroke={P.rule}
                   tickLine={false} width={126} />
            <Tooltip content={<ChartTip xLabel="Variable" />} cursor={{ fill: P.tint }} />
            <ReferenceLine x={0} stroke={P.ink} strokeWidth={1.4} />
            <Bar dataKey="baja" name="−20 %" fill={P.oreSoft} radius={[3, 0, 0, 3]} barSize={18} stackId="a" />
            <Bar dataKey="alta" name="+20 %" fill={P.liquorSoft} radius={[0, 3, 3, 0]} barSize={18} stackId="a" />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
          </BarChart>
        </ResponsiveContainer>

        <div className="grid g3" style={{ marginTop: 12 }}>
          <Metric label="Variable más influyente" value={torn.length ? torn[torn.length - 1].label : '—'} unit="" color={P.gold} />
          <Metric label="Su rango" value={fmt(torn.length ? torn[torn.length - 1].amplitud : 0, 2)} unit="puntos" color={P.ore} />
          <Metric label="Recuperación base" value={fmt(S.rec, 2)} unit="%" />
        </div>
      </Card>
    </>
  )
}
