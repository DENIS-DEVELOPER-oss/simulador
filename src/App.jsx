import { useMemo, useState } from 'react'
import { DEFAULTS, simulate } from './lib/model'
import { Field, Group, P, fmt } from './components/UI'
import TabCascada from './tabs/TabCascada'
import TabCinetica from './tabs/TabCinetica'
import TabSensibilidad from './tabs/TabSensibilidad'
import TabReactivos from './tabs/TabReactivos'
import TabAjuste from './tabs/TabAjuste'
import TabTeoria from './tabs/TabTeoria'

const TABS = [
  ['cascada', 'Cascada'],
  ['cinetica', 'Cinética'],
  ['sensibilidad', 'Sensibilidad'],
  ['reactivos', 'Reactivos y costos'],
  ['ajuste', 'Ajuste de datos'],
  ['teoria', 'Teoría y fórmulas'],
]

export default function App() {
  const [f, setF] = useState(DEFAULTS)
  const [tab, setTab] = useState('cascada')

  const set = (key) => (v) => setF((p) => ({ ...p, [key]: v }))
  const S = useMemo(() => simulate(f), [f])

  return (
    <>
      <header className="header">
        <div>
          <div className="eyebrow">Idea 7 · Planta de oro</div>
          <h1>Lixiviación por agitación en tanques</h1>
        </div>
        <div className="readouts">
          <div className="readout">
            <div className="lbl">Recuperación</div>
            <div className="val" style={{ color: P.gold }}>
              {fmt(S.rec, 1)}<span className="unit">%</span>
            </div>
          </div>
          <div className="readout">
            <div className="lbl">Ley de cola</div>
            <div className="val" style={{ color: P.ore }}>
              {fmt(S.tail, 2)}<span className="unit">g/t</span>
            </div>
          </div>
          <div className="readout">
            <div className="lbl">Oro disuelto</div>
            <div className="val" style={{ color: P.liquor }}>
              {fmt(S.auOzDay, 1)}<span className="unit">oz/d</span>
            </div>
          </div>
        </div>
      </header>

      <div className="shell">
        <aside className="sidebar">
          <Group title="Alimentación">
            <Field label="Tratamiento" unit="t/d" value={f.tpd} onChange={set('tpd')} />
            <Field label="Ley de cabeza" unit="g Au/t" value={f.head} onChange={set('head')} />
            <Field label="Gravedad específica" unit="—" value={f.sg} onChange={set('sg')} />
            <Field label="Sólidos en la pulpa" unit="% peso" value={f.solids} onChange={set('solids')}
                   hint={`${fmt(S.pulpQ, 1)} m³/h de pulpa · ${fmt(S.pulpSG, 3)} t/m³`} />
          </Group>

          <Group title="Circuito">
            <Field label="Número de tanques" unit="1 a 10" value={f.nTanks} onChange={set('nTanks')} step="1" />
            <Field label="Residencia total" unit="horas" value={f.tauTotal} onChange={set('tauTotal')}
                   hint={`${fmt(S.tau, 2)} h en cada tanque`} />
            <Field label="Nivel de llenado" unit="%" value={f.fill} onChange={set('fill')} />
            <Field label="Relación altura/diámetro" unit="—" value={f.hd} onChange={set('hd')}
                   hint={`${fmt(S.D, 2)} m × ${fmt(S.H, 2)} m`} />
            <Field label="Potencia específica" unit="kW/m³" value={f.specPower} onChange={set('specPower')} />
            <Field label="Aireación específica" unit="m³/min por m³" value={f.airRate} onChange={set('airRate')}
                   hint={`${fmt(S.airFlow, 1)} m³/min de aire en total`} />
          </Group>

          <Group title="Cinética del mineral">
            <Field label="Constante k" unit="1/h" value={f.k} onChange={set('k')}
                   hint={`k efectiva ${fmt(S.kEff, 4)} 1/h`} />
            <Field label="Oro refractario" unit="g/t" value={f.aRes} onChange={set('aRes')}
                   hint={`techo de recuperación ${fmt(S.recMax, 1)} %`} />
          </Group>

          <Group
            title="Condiciones de operación"
            right={
              <button className={`toggle ${f.adv ? 'on' : ''}`} onClick={() => setF((p) => ({ ...p, adv: !p.adv }))}>
                {f.adv ? 'ACTIVO' : 'APAGADO'}
              </button>
            }
          >
            <p className="hint" style={{ marginBottom: 10, lineHeight: 1.6 }}>
              Corrige k por cianuro libre, oxígeno disuelto y finura de molienda respecto a la condición
              en que se midió la constante.
            </p>
            <div className={f.adv ? '' : 'disabled-block'}>
              <Field label="Cianuro libre" unit="ppm" value={f.cn} onChange={set('cn')} hint={`factor ${fmt(S.fCN, 3)}`} />
              <Field label="Oxígeno disuelto" unit="mg/L" value={f.o2} onChange={set('o2')} hint={`factor ${fmt(S.fO2, 3)}`} />
              <Field label="d80 de molienda" unit="µm" value={f.d80} onChange={set('d80')} hint={`factor ${fmt(S.fSz, 3)}`} />
              <details>
                <summary>Constantes del modelo</summary>
                <Field label="Semisaturación de CN" unit="ppm" value={f.kCN} onChange={set('kCN')} />
                <Field label="CN de referencia" unit="ppm" value={f.cnRef} onChange={set('cnRef')} />
                <Field label="Semisaturación de O₂" unit="mg/L" value={f.kO2} onChange={set('kO2')} />
                <Field label="O₂ de referencia" unit="mg/L" value={f.o2Ref} onChange={set('o2Ref')} />
                <Field label="d80 de referencia" unit="µm" value={f.d80Ref} onChange={set('d80Ref')} />
                <Field label="Exponente de tamaño" unit="—" value={f.sizeExp} onChange={set('sizeExp')} />
                <Field label="Eficiencia de transferencia de O₂" unit="%" value={f.o2Util} onChange={set('o2Util')} />
              </details>
            </div>
          </Group>

          <Group title="Consumos y precios">
            <Field label="Cianuro de sodio" unit="kg/t" value={f.cnCons} onChange={set('cnCons')} />
            <Field label="Cal" unit="kg/t" value={f.limeCons} onChange={set('limeCons')} />
            <Field label="Precio del NaCN" unit="US$/kg" value={f.cnPrice} onChange={set('cnPrice')} />
            <Field label="Precio de la cal" unit="US$/kg" value={f.limePrice} onChange={set('limePrice')} />
            <Field label="Energía eléctrica" unit="US$/kWh" value={f.kwhPrice} onChange={set('kwhPrice')} />
            <Field label="Precio del oro" unit="US$/oz" value={f.auPrice} onChange={set('auPrice')} />
            <Field label="Oro pagable" unit="%" value={f.payable} onChange={set('payable')} />
          </Group>

          <button className="btn btn-wide" onClick={() => setF(DEFAULTS)}>RESTABLECER VALORES</button>
        </aside>

        <main className="main">
          <nav className="tabs">
            {TABS.map(([id, label]) => (
              <button key={id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </nav>

          {tab === 'cascada' && <TabCascada S={S} />}
          {tab === 'cinetica' && <TabCinetica S={S} />}
          {tab === 'sensibilidad' && <TabSensibilidad S={S} f={f} />}
          {tab === 'reactivos' && <TabReactivos S={S} />}
          {tab === 'ajuste' && <TabAjuste f={f} setF={setF} />}
          {tab === 'teoria' && <TabTeoria S={S} />}

          <footer className="footer">
            Modelo de N reactores de mezcla completa en serie con cinética de primer orden hacia una ley residual.
            Balance por tanque: a(i−1) = a(i) + k·τ·(a(i) − a_res). Estequiometría de Elsner para cianuro y oxígeno.
            Herramienta de estudio y prediseño: valide k y a_res con pruebas de laboratorio sobre su propio mineral
            antes de dimensionar equipo. El cianuro es un reactivo letal; su manejo exige control de pH, ventilación,
            personal entrenado y un plan de detoxificación de relaves.
          </footer>
        </main>
      </div>
    </>
  )
}
