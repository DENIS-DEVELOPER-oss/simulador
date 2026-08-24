import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LabelList,
} from 'recharts'
import { Card, Metric, Formula, ChartTip, P, MONO, fmt, axisStyle, axisLabel } from '../components/UI'

export default function TabReactivos({ S }) {
  const costos = [
    { name: 'Cianuro de sodio', value: S.costoCN, color: P.gold },
    { name: 'Cal', value: S.costoCal, color: P.oreSoft },
    { name: 'Energía de agitación', value: S.costoE, color: P.liquorSoft },
  ]

  const repartoOro = [{
    name: 'Oro de la alimentación',
    Recuperado: S.auOzDay,
    Lixiviable_perdido: Math.max(S.auCola - S.auRefract, 0),
    Refractario: Math.min(S.auRefract, S.auCola),
  }]

  return (
    <>
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Metric label="NaCN consumido" value={fmt(S.cnReal * 24, 1)} unit="kg/d" color={P.gold} big />
        <Metric label="Cal consumida" value={fmt(S.limeReal * 24, 1)} unit="kg/d" color={P.ore} big />
        <Metric label="Aire de diseño a soplantes" value={fmt(S.airFlow, 1)} unit="m³/min" color={P.liquor} />
        <Metric label="Energía de agitación" value={fmt(S.kWhPerT, 2)} unit="kWh/t" />
        <Metric label="NaCN estequiométrico" value={fmt(S.cnTeor * 24, 2)} unit="kg/d" color={P.muted} />
        <Metric label="Inventario de NaCN" value={fmt(S.cnInv, 0)} unit="kg en circuito" color={P.muted} />
        <Metric label="Aire mínimo por estequiometría" value={fmt(S.airMin, 3)} unit="m³/min" color={P.muted} />
        <Metric label="Agua en la pulpa" value={fmt(S.waterFlow, 1)} unit="m³/h" color={P.muted} />
      </div>

      <Card
        title="Por qué se gasta tanto más cianuro del que pide la química"
        sub="La reacción de Elsner necesita medio gramo de cianuro por gramo de oro. En planta se gastan cientos de veces más, porque el cianuro también se va con el cobre, los sulfuros, el hierro y la evaporación."
      >
        <Formula
          caption="Reacción de Elsner: disolución del oro en medio cianurado y alcalino"
          tex={String.raw`4\,\mathrm{Au}+8\,\mathrm{NaCN}+\mathrm{O_2}+2\,\mathrm{H_2O}\;\longrightarrow\;4\,\mathrm{Na[Au(CN)_2]}+4\,\mathrm{NaOH}`}
        />
        <div className="grid g2">
          <Metric label="Teórico según Elsner" value={fmt((S.cnTeor * 24) / S.tpd, 4)} unit="kg NaCN/t" color={P.muted} />
          <Metric label="Consumo real que usted cargó" value={fmt((S.cnReal * 24) / S.tpd, 3)} unit="kg NaCN/t" color={P.gold} />
        </div>
        <div className="note">
          <strong>Lo mismo pasa con el aire.</strong> La estequiometría pide apenas {fmt(S.airMin, 3)} m³/min,
          y la planta sopla {fmt(S.airFlow, 1)} m³/min. La diferencia se va en oxidar sulfuros y en sostener el
          oxígeno disuelto contra todo lo que se lo come. Por eso el aire se dosifica por volumen de tanque
          ({fmt(S.airRate, 3)} m³/min por m³) y no por la reacción de Elsner.
        </div>
        <div className="note">
          <strong>La cal no es opcional.</strong> Sirve para mantener el pH por encima de 10.5. Si el pH baja,
          el cianuro se convierte en ácido cianhídrico gaseoso: se pierde el reactivo y se genera un riesgo
          grave para la gente que opera la planta.
        </div>
      </Card>

      <Card
        title="A dónde va el oro que entra"
        sub="El oro perdido se parte en dos: el que era refractario desde el principio y no había forma de sacarlo, y el que sí era lixiviable pero salió por la cola porque le faltó tiempo. Solo el segundo se recupera con más tanques o más residencia."
      >
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={repartoOro} layout="vertical" margin={{ top: 8, right: 26, bottom: 30, left: 12 }}>
            <CartesianGrid stroke={P.ruleSoft} horizontal={false} />
            <XAxis type="number" tick={axisStyle} stroke={P.rule} tickLine={false}
                   label={axisLabel('onzas de oro por día')} />
            <YAxis type="category" dataKey="name" hide />
            <Tooltip content={<ChartTip xLabel="Reparto" />} cursor={{ fill: P.tint }} />
            <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 10 }} />
            <Bar dataKey="Recuperado" name="recuperado" stackId="a" fill={P.gold} radius={[5, 0, 0, 5]}>
              <LabelList dataKey="Recuperado" position="center" formatter={(v) => fmt(v, 1)}
                         style={{ fill: '#fff', fontSize: 11, fontFamily: MONO, fontWeight: 600 }} />
            </Bar>
            <Bar dataKey="Lixiviable_perdido" name="lixiviable que se escapó" stackId="a" fill={P.oreSoft} />
            <Bar dataKey="Refractario" name="refractario" stackId="a" fill={P.steel} radius={[0, 5, 5, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="grid g3" style={{ marginTop: 4 }}>
          <Metric label="Entra con la alimentación" value={fmt(S.auAlim, 1)} unit="oz/d" color={P.ore} />
          <Metric label="Se disuelve" value={fmt(S.auOzDay, 1)} unit="oz/d" color={P.gold} />
          <Metric label="Se va en la cola" value={fmt(S.auCola, 1)} unit="oz/d" color={P.steel} />
        </div>
      </Card>

      <Card
        title="Balance operativo del área de lixiviación"
        sub="Solo reactivos y agitación. No incluye molienda, adsorción en carbón, desorción, fundición, detoxificación ni manejo de relaves."
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
          <div style={{ flex: '1 1 260px', minWidth: 240 }}>
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={costos} dataKey="value" nameKey="name" innerRadius={54} outerRadius={90}
                     paddingAngle={2} stroke={P.surface} strokeWidth={2}>
                  {costos.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip content={<ChartTip xLabel="Costo" digits={0} />} />
                <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ flex: '1 1 320px', minWidth: 280, fontFamily: MONO, fontSize: 13.5 }}>
            {[
              ['Oro recuperado y pagable', S.ingreso, P.gold],
              ['Cianuro de sodio', -S.costoCN, P.muted],
              ['Cal', -S.costoCal, P.muted],
              ['Energía de agitación', -S.costoE, P.muted],
            ].map(([l, v, col]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: `1px solid ${P.ruleSoft}` }}>
                <span style={{ color: P.muted }}>{l}</span>
                <span style={{ color: col, fontVariantNumeric: 'tabular-nums' }}>{fmt(v, 0)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0 8px' }}>
              <span style={{ fontWeight: 600 }}>Margen del circuito</span>
              <span style={{ color: S.margen > 0 ? P.ok : P.ore, fontWeight: 600, fontSize: 17 }}>
                {fmt(S.margen, 0)} US$/d
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 0', borderTop: `1px solid ${P.ruleSoft}` }}>
              <span style={{ color: P.ore }}>Oro que se va en la cola</span>
              <span style={{ color: P.ore }}>{fmt(S.perdida, 0)} US$/d</span>
            </div>
          </div>
        </div>
      </Card>
    </>
  )
}
