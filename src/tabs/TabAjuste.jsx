import { useState } from 'react'
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { Card, Metric, Formula, ChartTip, P, MONO, fmt, axisStyle, axisLabel } from '../components/UI'
import { fitBatch, parseData } from '../lib/model'

const EJEMPLO = '0.5, 18.4\n1, 34.1\n2, 54.2\n4, 77.9\n6, 86.1\n8, 89.6\n12, 92.3\n24, 92.4'

export default function TabAjuste({ f, setF }) {
  const [texto, setTexto] = useState(EJEMPLO)
  const [fit, setFit] = useState(null)
  const [error, setError] = useState('')

  const ajustar = () => {
    const rows = parseData(texto)
    if (rows.length < 3) {
      setError('Se necesitan al menos tres puntos válidos, uno por línea, con el formato "tiempo, recuperación".')
      setFit(null)
      return
    }
    setError('')
    setFit(fitBatch(rows))
  }

  const aplicar = () => {
    if (!fit) return
    const head = parseFloat(f.head) || 3.5
    setF((p) => ({ ...p, k: fit.k.toFixed(4), aRes: (head * (1 - fit.Rinf / 100)).toFixed(3) }))
  }

  const serie = fit ? (() => {
    const tMax = Math.max(...fit.rows.map((r) => r.t)) * 1.2
    const out = []
    for (let i = 0; i <= 100; i++) {
      const t = (tMax * i) / 100
      out.push({ t: +t.toFixed(3), modelo: fit.Rinf * (1 - Math.exp(-fit.k * t)) })
    }
    fit.rows.forEach((r) => out.push({ t: r.t, dato: r.R, modelo: fit.Rinf * (1 - Math.exp(-fit.k * r.t)) }))
    return out.sort((a, b) => a.t - b.t)
  })() : []

  const residuos = fit ? fit.rows.map((r) => ({
    t: r.t,
    residuo: r.R - fit.Rinf * (1 - Math.exp(-fit.k * r.t)),
  })) : []

  return (
    <>
      <Card
        title="De la prueba de botella a la constante cinética"
        sub="Pegue aquí los resultados de su ensayo de laboratorio: una línea por punto, el tiempo en horas y la recuperación en por ciento, separados por coma. El programa busca los valores de k y de R∞ que mejor reproducen esos datos."
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          <div style={{ flex: '1 1 260px', minWidth: 250 }}>
            <textarea rows={9} value={texto} onChange={(e) => setTexto(e.target.value)}
                      spellCheck={false} aria-label="Datos de la prueba de botella" />
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn btn-primary" onClick={ajustar}>AJUSTAR</button>
              <button className="btn" onClick={aplicar} disabled={!fit}>USAR EN LA SIMULACIÓN</button>
              <button className="btn" onClick={() => { setTexto(EJEMPLO); setFit(null); setError('') }}>EJEMPLO</button>
            </div>
            {error && <p style={{ color: P.ore, fontSize: 13, marginTop: 10 }}>{error}</p>}
          </div>

          <div style={{ flex: '1 1 300px', minWidth: 280 }}>
            <Formula
              caption="Modelo que se ajusta"
              tex={String.raw`R(t)=R_\infty\left(1-e^{-k\,t}\right)`}
            />
            <p style={{ color: P.muted, fontSize: 13.5, margin: 0 }}>
              <strong style={{ color: P.ink }}>R∞</strong> es el techo del mineral, la recuperación a la que la
              curva se aplana por mucho que se prolongue el ensayo. Lo que queda por debajo es el oro refractario:
              <span style={{ fontFamily: MONO }}> a<sub>res</sub> = a<sub>0</sub>(1 − R∞/100)</span>.
              El botón <strong style={{ color: P.ink }}>usar en la simulación</strong> carga los dos valores al modelo.
            </p>
          </div>
        </div>
      </Card>

      {fit && (
        <>
          <div className="grid g4" style={{ marginBottom: 14 }}>
            <Metric label="Constante k ajustada" value={fmt(fit.k, 4)} unit="1/h" color={P.gold} big />
            <Metric label="Techo R∞" value={fmt(fit.Rinf, 2)} unit="%" color={P.gold} big />
            <Metric label="Coeficiente R²" value={fmt(fit.r2, 4)} unit=""
                    color={fit.r2 > 0.985 ? P.ok : fit.r2 > 0.95 ? P.goldMid : P.ore} />
            <Metric label="Puntos usados" value={fit.nPts} unit="datos" color={P.muted} />
          </div>

          <Card title="Modelo contra datos experimentales">
            <ResponsiveContainer width="100%" height={310}>
              <ComposedChart data={serie} margin={{ top: 8, right: 20, bottom: 26, left: 6 }}>
                <CartesianGrid stroke={P.ruleSoft} />
                <XAxis dataKey="t" type="number" tick={axisStyle} stroke={P.rule} tickLine={false}
                       domain={[0, 'dataMax']} label={axisLabel('tiempo de lixiviación, h')} />
                <YAxis domain={[0, 100]} tick={axisStyle} stroke={P.rule} tickLine={false}
                       label={axisLabel('recuperación, %', -90)} />
                <Tooltip content={<ChartTip xLabel="t" unit=" h" />} />
                <Legend wrapperStyle={{ fontFamily: MONO, fontSize: 11, paddingTop: 12 }} />
                <ReferenceLine y={fit.Rinf} stroke={P.ore} strokeDasharray="5 4"
                               label={{ value: `R∞ = ${fmt(fit.Rinf, 1)} %`, fill: P.ore, fontSize: 10, fontFamily: MONO, position: 'insideBottomRight' }} />
                <Line type="monotone" dataKey="modelo" name="modelo ajustado" stroke={P.gold} strokeWidth={2.8} dot={false} connectNulls />
                <Scatter dataKey="dato" name="prueba de botella" fill={P.liquor} shape="circle" />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>

          <Card
            title="Residuos"
            sub="La diferencia entre cada dato y el modelo. Si los puntos se reparten al azar arriba y abajo del cero, el modelo de primer orden describe bien el mineral. Si dibujan una curva, la cinética real tiene otra forma y conviene un modelo de dos etapas o de núcleo sin reaccionar."
          >
            <ResponsiveContainer width="100%" height={200}>
              <ComposedChart data={residuos} margin={{ top: 8, right: 20, bottom: 26, left: 6 }}>
                <CartesianGrid stroke={P.ruleSoft} />
                <XAxis dataKey="t" type="number" tick={axisStyle} stroke={P.rule} tickLine={false}
                       label={axisLabel('tiempo, h')} />
                <YAxis tick={axisStyle} stroke={P.rule} tickLine={false} label={axisLabel('dato − modelo, puntos', -90)} />
                <Tooltip content={<ChartTip xLabel="t" unit=" h" digits={3} />} />
                <ReferenceLine y={0} stroke={P.ink} strokeWidth={1.4} />
                <Scatter dataKey="residuo" name="residuo" fill={P.ore} />
              </ComposedChart>
            </ResponsiveContainer>
          </Card>
        </>
      )}
    </>
  )
}
