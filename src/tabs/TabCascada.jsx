import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, Cell, BarChart,
} from 'recharts'
import TankCascade from '../components/TankCascade'
import { Card, Metric, Formula, ChartTip, P, MONO, fmt, axisStyle, axisLabel } from '../components/UI'

export default function TabCascada({ S }) {
  const perfil = [
    { etiqueta: 'Cabeza', ley: S.head, rec: 0, aporte: 0 },
    ...S.stages.map((s) => ({ etiqueta: s.etiqueta, ley: s.ley, rec: s.rec, aporte: s.aporte })),
  ]

  return (
    <>
      <Card
        title="Esquema del circuito"
        sub="La pulpa entra por el primer tanque y rebosa de uno al siguiente. En cada paso el cianuro disuelve parte del oro, así que la ley del sólido baja y la columna dorada se acorta. La línea punteada marca el oro refractario: por debajo de ella no se llega nunca."
      >
        <TankCascade S={S} />
      </Card>

      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Metric label="Recuperación global" value={fmt(S.rec, 1)} unit="%" color={P.gold} big />
        <Metric label="Ley de cola" value={fmt(S.tail, 2)} unit="g/t" color={P.ore} big />
        <Metric label="Oro disuelto" value={fmt(S.auOzDay, 1)} unit="oz/d" color={P.gold} />
        <Metric label="Au en solución" value={fmt(S.auSol, 2)} unit="mg/L" color={P.liquor} />
        <Metric label="Volumen por tanque" value={fmt(S.Vnom, 1)} unit="m³" />
        <Metric label="Diámetro × altura" value={`${fmt(S.D, 2)} × ${fmt(S.H, 2)}`} unit="m" />
        <Metric label="Volumen instalado" value={fmt(S.Vnom * S.N, 0)} unit="m³" />
        <Metric label="Potencia de agitación" value={fmt(S.kW, 1)} unit="kW" />
      </div>

      <Card
        title="Perfil de ley y recuperación"
        sub="Las barras son el oro que todavía viaja en el sólido; la línea es la recuperación acumulada. Fíjese en que las barras caen mucho en los primeros tanques y casi nada al final: ahí está la razón de que agregar el sexto o séptimo tanque rinda tan poco."
      >
        <ResponsiveContainer width="100%" height={300}>
          <ComposedChart data={perfil} margin={{ top: 8, right: 18, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} vertical={false} />
            <XAxis dataKey="etiqueta" tick={axisStyle} stroke={P.rule} tickLine={false} />
            <YAxis yAxisId="l" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('ley del sólido, g Au/t', -90)} />
            <YAxis yAxisId="r" orientation="right" domain={[0, 100]} tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('recuperación, %', 90)} />
            <Tooltip content={<ChartTip xLabel="Punto" />} cursor={{ fill: P.tint }} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11.5, paddingTop: 14 }} />
            <ReferenceLine yAxisId="l" y={S.aRes} stroke={P.ore} strokeDasharray="5 4"
                           label={{ value: 'oro refractario', fill: P.ore, fontSize: 10, fontFamily: MONO, position: 'insideBottomRight' }} />
            <Bar yAxisId="l" dataKey="ley" name="ley del sólido (g/t)" radius={[4, 4, 0, 0]} barSize={38}>
              {perfil.map((d, i) => (
                <Cell key={i} fill={i === 0 ? P.oreSoft : P.goldSoft} stroke={i === 0 ? P.ore : P.goldMid} />
              ))}
            </Bar>
            <Line yAxisId="r" type="monotone" dataKey="rec" name="recuperación acumulada (%)"
                  stroke={P.liquor} strokeWidth={2.6} dot={{ r: 4, fill: P.surface, stroke: P.liquor, strokeWidth: 2 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </Card>

      <Card
        title="Aporte de cada tanque"
        sub="Cuántos puntos de recuperación pone cada equipo. Es el gráfico que conviene mirar antes de decidir si el circuito necesita un tanque más."
      >
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={S.stages} margin={{ top: 8, right: 18, bottom: 26, left: 6 }}>
            <CartesianGrid stroke={P.ruleSoft} vertical={false} />
            <XAxis dataKey="etiqueta" tick={axisStyle} stroke={P.rule} tickLine={false} />
            <YAxis tick={axisStyle} stroke={P.rule} tickLine={false} label={axisLabel('puntos de recuperación', -90)} />
            <Tooltip content={<ChartTip xLabel="Tanque" />} cursor={{ fill: P.tint }} />
            <Bar dataKey="aporte" name="aporte (puntos)" radius={[4, 4, 0, 0]} barSize={44}>
              {S.stages.map((s, i) => (
                <Cell key={i} fill={s.aporte > 5 ? P.gold : s.aporte > 1.5 ? P.goldMid : P.goldSoft} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card title="Resultados tanque por tanque">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="name">Tanque</th>
                <th>t acum. (h)</th>
                <th>Ley entrada (g/t)</th>
                <th>Ley salida (g/t)</th>
                <th>Rec. acum. (%)</th>
                <th>Aporte (pts)</th>
                <th>Au disuelto (g/h)</th>
                <th>kτ</th>
              </tr>
            </thead>
            <tbody>
              {S.stages.map((s) => (
                <tr key={s.tanque}>
                  <td className="name">{s.etiqueta}</td>
                  <td>{fmt(s.t, 2)}</td>
                  <td style={{ color: P.muted }}>{fmt(s.leyIn, 3)}</td>
                  <td style={{ color: P.gold, fontWeight: 600 }}>{fmt(s.ley, 3)}</td>
                  <td style={{ color: P.ok }}>{fmt(s.rec, 2)}</td>
                  <td>{fmt(s.aporte, 2)}</td>
                  <td style={{ color: P.liquor }}>{fmt(s.auDis, 1)}</td>
                  <td style={{ color: P.faint }}>{fmt(s.damkohler, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Formula
          caption="De dónde sale cada fila"
          tex={String.raw`a_i=\frac{a_{i-1}+k\,\tau\,a_{res}}{1+k\,\tau}
          \qquad R_i=\frac{a_0-a_i}{a_0}\times100\%`}
        />
        <p style={{ color: P.muted, fontSize: 13.5, maxWidth: '78ch' }}>
          El número <strong>kτ</strong> (Damköhler) dice cuánto avanza la reacción dentro de un tanque.
          Si vale mucho menos que 1, el tanque casi no hace nada; alrededor de 1 o más, trabaja de verdad.
          En este circuito vale <strong>{fmt(S.stages[0]?.damkohler, 2)}</strong> por tanque.
        </p>
      </Card>
    </>
  )
}
