import katex from 'katex'

/* Paleta espejo de las variables CSS, para pasarla a Recharts */
export const P = {
  ink: '#12212B', muted: '#566C7A', faint: '#8698A4',
  rule: '#CFDAE2', ruleSoft: '#E5ECF1', tint: '#EDF2F6', surface: '#FFFFFF',
  gold: '#B0801A', goldMid: '#D9A83C', goldSoft: '#F0CE79', goldPale: '#FBF3DE',
  liquor: '#10736C', liquorSoft: '#63B8B0', liquorPale: '#DFF1EF',
  ore: '#98501F', oreSoft: '#C98A5E', orePale: '#F8E9DF',
  ok: '#2C7A52', steel: '#7C93A2',
}

export const MONO = "'IBM Plex Mono', ui-monospace, Menlo, monospace"

export const fmt = (v, d = 2) =>
  Number.isFinite(v)
    ? v.toLocaleString('es-PE', { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—'

/* ------------------------------- controles ------------------------------ */
export function Field({ label, unit, value, onChange, step = 'any', hint }) {
  return (
    <label className="field">
      <span className="field-top">
        <span className="field-label">{label}</span>
        <span className="field-unit">{unit}</span>
      </span>
      <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="hint">{hint}</span>}
    </label>
  )
}

export function Group({ title, right, children }) {
  return (
    <section className="group">
      <div className="group-head">
        <h3>{title}</h3>
        {right}
      </div>
      {children}
    </section>
  )
}

export function Metric({ label, value, unit, color = P.ink, big = false }) {
  return (
    <div className={`metric${big ? ' big' : ''}`} style={{ borderLeftColor: color }}>
      <span className="lbl">{label}</span>
      <div>
        <span className="val" style={{ color, fontSize: big ? 25 : 19 }}>{value}</span>
        <span className="unit">{unit}</span>
      </div>
    </div>
  )
}

export function Card({ title, sub, children }) {
  return (
    <div className="card">
      {title && <h2 className="card-title">{title}</h2>}
      {sub && <p className="card-sub">{sub}</p>}
      {children}
    </div>
  )
}

/* -------------------------------- formulas ------------------------------ */
export function Formula({ tex, caption, inline = false }) {
  const html = katex.renderToString(tex, { displayMode: !inline, throwOnError: false })
  if (inline) return <span dangerouslySetInnerHTML={{ __html: html }} />
  return (
    <div className="formula">
      {caption && <div className="formula-cap">{caption}</div>}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

/* ------------------------------- tooltip -------------------------------- */
export function ChartTip({ active, payload, label, xLabel = 'x', unit = '', digits = 2 }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div style={{
      background: P.surface, border: `1px solid ${P.rule}`, borderRadius: 7,
      padding: '9px 12px', fontFamily: MONO, fontSize: 12,
      boxShadow: '0 4px 16px rgba(18,33,43,.12)',
    }}>
      <div style={{ color: P.faint, marginBottom: 5 }}>{xLabel}: {label}{unit}</div>
      {payload.filter((p) => p.value != null).map((p, i) => (
        <div key={i} style={{ color: p.color || p.fill, fontWeight: 500 }}>
          {p.name}: {fmt(p.value, digits)}
        </div>
      ))}
    </div>
  )
}

export const axisStyle = { fill: P.muted, fontSize: 11, fontFamily: MONO }
export const axisLabel = (value, angle = 0) => ({
  value, angle,
  position: angle === 0 ? 'insideBottom' : angle < 0 ? 'insideLeft' : 'insideRight',
  offset: angle === 0 ? -14 : 10,
  style: { fill: P.faint, fontSize: 11, fontFamily: MONO, textAnchor: 'middle' },
})

export function Legend2({ items }) {
  return (
    <div className="legend">
      {items.map(([color, text]) => (
        <span key={text}>
          <i className="swatch" style={{ background: color }} />{text}
        </span>
      ))}
    </div>
  )
}
