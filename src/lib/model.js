/* ==========================================================================
 *  Modelo de lixiviacion por agitacion en tanques (cianuracion de oro)
 *
 *  Hipotesis:
 *   - Cada tanque es un reactor de mezcla completa (CSTR) en estado
 *     estacionario: lo que sale tiene la misma ley que el contenido.
 *   - Cinetica de primer orden respecto al oro lixiviable remanente:
 *         r = k * (a - a_res)      [g Au / t mineral / h]
 *   - a_res es el oro refractario, encapsulado o preg-robbed: no se disuelve
 *     por mucho tiempo que se le de.
 *   - Densidad de pulpa y flujo constantes a lo largo del circuito.
 * ========================================================================== */

export const DEFAULTS = {
  tpd: '500', head: '3.5', sg: '2.72', solids: '45',
  nTanks: '5', tauTotal: '24', fill: '88', hd: '1.0',
  k: '0.25', aRes: '0.25',
  adv: true,
  cn: '350', kCN: '80', cnRef: '300',
  o2: '8', kO2: '1.5', o2Ref: '8',
  d80: '75', d80Ref: '75', sizeExp: '0.8',
  specPower: '0.035',
  cnCons: '0.80', limeCons: '1.20',
  cnPrice: '2.60', limePrice: '0.18', kwhPrice: '0.090',
  auPrice: '3300', payable: '97', o2Util: '12', airRate: '0.025',
}

const num = (f, key, d) => {
  const v = parseFloat(f[key])
  return Number.isFinite(v) ? v : d
}
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi)

/* Factor tipo Langmuir normalizado a la condicion de referencia.
   A concentraciones altas satura: doblar el cianuro no dobla la velocidad. */
const langmuir = (c, K, cRef) => (c / (K + c)) / (cRef / (K + cRef))

/* -------------------------------------------------------------------------
 *  Simulacion completa del circuito
 * ---------------------------------------------------------------------- */
export function simulate(f) {
  const tpd = Math.max(num(f, 'tpd', 500), 0.01)
  const head = Math.max(num(f, 'head', 3.5), 0.001)
  const sg = clamp(num(f, 'sg', 2.72), 1.2, 6)
  const w = clamp(num(f, 'solids', 45), 5, 80) / 100
  const N = clamp(Math.round(num(f, 'nTanks', 5)), 1, 10)
  const tauT = Math.max(num(f, 'tauTotal', 24), 0.1)
  const fill = clamp(num(f, 'fill', 88), 40, 100) / 100
  const hd = clamp(num(f, 'hd', 1), 0.4, 3)

  /* --- balance de pulpa ------------------------------------------------ */
  const tph = tpd / 24                       // t/h de solido seco
  const waterFlow = (tph * (1 - w)) / w      // m3/h (1 t de agua = 1 m3)
  const solidVol = tph / sg                  // m3/h de solido
  const pulpQ = solidVol + waterFlow         // m3/h de pulpa
  const pulpSG = (tph + waterFlow) / pulpQ   // t/m3

  /* --- geometria ------------------------------------------------------- */
  const Vwork = pulpQ * tauT                 // volumen util total
  const Vtank = Vwork / N
  const Vnom = Vtank / fill                  // volumen nominal del tanque
  const D = Math.cbrt((4 * Vnom) / (Math.PI * hd))
  const H = D * hd
  const tau = tauT / N                       // residencia por tanque

  /* --- constante cinetica efectiva ------------------------------------- */
  const adv = !!f.adv
  const fCN = adv ? langmuir(Math.max(num(f, 'cn', 350), 0), Math.max(num(f, 'kCN', 80), 1), Math.max(num(f, 'cnRef', 300), 1)) : 1
  const fO2 = adv ? langmuir(Math.max(num(f, 'o2', 8), 0), Math.max(num(f, 'kO2', 1.5), 0.01), Math.max(num(f, 'o2Ref', 8), 0.01)) : 1
  const fSz = adv ? Math.pow(Math.max(num(f, 'd80Ref', 75), 1) / Math.max(num(f, 'd80', 75), 1), num(f, 'sizeExp', 0.8)) : 1
  const k0 = Math.max(num(f, 'k', 0.25), 0.0001)
  const kEff = k0 * fCN * fO2 * fSz

  const aRes = clamp(num(f, 'aRes', 0.25), 0, head * 0.995)
  const recMax = ((head - aRes) / head) * 100

  /* --- cascada de N tanques -------------------------------------------- */
  const stages = []
  let a = head
  for (let i = 1; i <= N; i++) {
    const aIn = a
    a = (aIn + kEff * tau * aRes) / (1 + kEff * tau)
    stages.push({
      tanque: i,
      etiqueta: `T${i}`,
      t: +(tau * i).toFixed(3),
      ley: a,
      leyIn: aIn,
      rec: ((head - a) / head) * 100,
      aporte: ((aIn - a) / head) * 100,
      frac: a / head,
      auDis: tph * (aIn - a),                // g/h disueltos en este tanque
      damkohler: kEff * tau,
    })
  }
  const tail = a
  const rec = ((head - tail) / head) * 100

  /* --- referencia batch / flujo piston --------------------------------- */
  const tailBatch = aRes + (head - aRes) * Math.exp(-kEff * tauT)
  const recBatch = ((head - tailBatch) / head) * 100

  /* --- oro y solucion --------------------------------------------------- */
  const auDisG = tph * (head - tail)                 // g/h
  const auOzDay = (auDisG * 24) / 31.1035
  const auSol = auDisG / Math.max(waterFlow, 1e-9)   // g/m3 = mg/L = ppm
  const auAlim = (tph * head * 24) / 31.1035
  const auCola = (tph * tail * 24) / 31.1035
  const auRefract = (tph * aRes * 24) / 31.1035

  /* --- reactivos (estequiometria de Elsner) ---------------------------- */
  // 4 Au + 8 NaCN + O2 + 2 H2O -> 4 Na[Au(CN)2] + 4 NaOH
  const cnTeor = (auDisG * 0.4977) / 1000            // kg NaCN/h
  const cnReal = Math.max(num(f, 'cnCons', 0.8), 0) * tph
  const limeReal = Math.max(num(f, 'limeCons', 1.2), 0) * tph
  const cnInv = (Math.max(num(f, 'cn', 350), 0) * waterFlow * tauT) / 1000
  const o2Teor = (auDisG * 0.0406) / 1000            // kg O2/h estequiometrico
  const util = clamp(num(f, 'o2Util', 12), 1, 100) / 100
  // aire minimo para cubrir la estequiometria, con la eficiencia de transferencia dada
  const airMin = o2Teor / (0.232 * 1.2 * util) / 60 // m3/min
  // aire de diseño: en planta se sopla mucho mas, para sostener el oxigeno disuelto
  // frente a los sulfuros y otros consumidores. Se dosifica por volumen de tanque.
  const airRate = Math.max(num(f, 'airRate', 0.025), 0)  // m3 aire / min / m3 de tanque
  const airFlow = airRate * Vnom * N

  /* --- energia ---------------------------------------------------------- */
  const sp = Math.max(num(f, 'specPower', 0.035), 0)
  const kW = sp * Vnom * N
  const kWhPerT = (kW * 24) / tpd

  /* --- economia --------------------------------------------------------- */
  const auPrice = Math.max(num(f, 'auPrice', 3300), 0)
  const pay = clamp(num(f, 'payable', 97), 0, 100) / 100
  const ingreso = auOzDay * auPrice * pay
  const costoCN = cnReal * 24 * Math.max(num(f, 'cnPrice', 2.6), 0)
  const costoCal = limeReal * 24 * Math.max(num(f, 'limePrice', 0.18), 0)
  const costoE = kW * 24 * Math.max(num(f, 'kwhPrice', 0.09), 0)
  const costoOp = costoCN + costoCal + costoE
  const margen = ingreso - costoOp
  const perdida = auCola * auPrice * pay

  return {
    tpd, head, sg, w, N, tauT, tau, fill, hd,
    tph, waterFlow, solidVol, pulpQ, pulpSG,
    Vwork, Vtank, Vnom, D, H,
    k0, kEff, fCN, fO2, fSz, aRes, recMax, adv,
    stages, tail, rec, tailBatch, recBatch,
    auDisG, auOzDay, auSol, auAlim, auCola, auRefract,
    cnTeor, cnReal, limeReal, cnInv, o2Teor, airFlow, airMin, airRate,
    kW, kWhPerT,
    auPrice, ingreso, costoCN, costoCal, costoE, costoOp, margen, perdida,
  }
}

/* Recuperacion de una cascada de N tanques iguales al tiempo total T.
   a_N = a_res + (a_0 - a_res) / (1 + kT/N)^N                              */
export function recCascade(head, aRes, k, T, N) {
  if (T <= 0) return 0
  const a = aRes + (head - aRes) / Math.pow(1 + (k * T) / N, N)
  return ((head - a) / head) * 100
}

/* Recuperacion en batch (equivale a flujo piston): exponencial simple */
export function recBatch(head, aRes, k, T) {
  const a = aRes + (head - aRes) * Math.exp(-k * T)
  return ((head - a) / head) * 100
}

/* -------------------------------------------------------------------------
 *  Distribucion de tiempos de residencia de N tanques en serie
 *  E(theta) = N^N * theta^(N-1) * e^(-N*theta) / (N-1)!    con theta = t/tau_T
 * ---------------------------------------------------------------------- */
const factorial = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r }

export function rtdCurve(N, points = 120, thetaMax = 3) {
  const out = []
  for (let i = 0; i <= points; i++) {
    const th = (thetaMax * i) / points
    const E = (n) => (Math.pow(n, n) * Math.pow(th, n - 1) * Math.exp(-n * th)) / factorial(n - 1)
    out.push({ theta: +th.toFixed(3), un_tanque: E(1), n_tanques: E(N) })
  }
  return out
}

/* Fraccion de pulpa que sale antes de theta = 1 (cortocircuito) */
export function shortCircuit(N) {
  // F(1) = 1 - e^-N * sum_{i=0}^{N-1} N^i / i!
  let s = 0
  for (let i = 0; i < N; i++) s += Math.pow(N, i) / factorial(i)
  return (1 - Math.exp(-N) * s) * 100
}

/* -------------------------------------------------------------------------
 *  Arranque del circuito: integracion de las ecuaciones dinamicas
 *  da_i/dt = (a_{i-1} - a_i)/tau - k (a_i - a_res)
 *  Condicion inicial: todos los tanques llenos con pulpa fresca sin lixiviar.
 * ---------------------------------------------------------------------- */
export function startup(S, horas, steps = 400) {
  const { N, tau, kEff, aRes, head } = S
  const dt = horas / steps
  let a = new Array(N).fill(head)
  const out = [{ t: 0, ...Object.fromEntries(a.map((v, i) => [`T${i + 1}`, v])) }]
  const deriv = (arr) => arr.map((ai, i) => (( i === 0 ? head : arr[i - 1]) - ai) / tau - kEff * (ai - aRes))
  for (let s = 1; s <= steps; s++) {
    // Runge-Kutta 4
    const k1 = deriv(a)
    const k2 = deriv(a.map((v, i) => v + (dt / 2) * k1[i]))
    const k3 = deriv(a.map((v, i) => v + (dt / 2) * k2[i]))
    const k4 = deriv(a.map((v, i) => v + dt * k3[i]))
    a = a.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]))
    out.push({ t: +(s * dt).toFixed(3), ...Object.fromEntries(a.map((v, i) => [`T${i + 1}`, v])) })
  }
  return out
}

/* -------------------------------------------------------------------------
 *  Sensibilidad tipo tornado: +-20 % sobre cada variable
 * ---------------------------------------------------------------------- */
const VARIABLES = [
  ['k', 'Constante cinética k'],
  ['tauTotal', 'Tiempo de residencia'],
  ['nTanks', 'Número de tanques'],
  ['d80', 'Finura de molienda d80'],
  ['cn', 'Cianuro libre'],
  ['o2', 'Oxígeno disuelto'],
  ['head', 'Ley de cabeza'],
  ['aRes', 'Oro refractario'],
]

export function tornado(f, delta = 0.2) {
  const base = simulate(f).rec
  return VARIABLES.map(([key, label]) => {
    const v = parseFloat(f[key])
    if (!Number.isFinite(v)) return null
    const lo = simulate({ ...f, [key]: String(v * (1 - delta)) }).rec - base
    const hi = simulate({ ...f, [key]: String(v * (1 + delta)) }).rec - base
    return {
      label,
      baja: Math.min(lo, hi),
      alta: Math.max(lo, hi),
      amplitud: Math.abs(hi - lo),
    }
  }).filter(Boolean).sort((a, b) => a.amplitud - b.amplitud)
}

/* -------------------------------------------------------------------------
 *  Ajuste de una prueba de botella:  R = Rinf * (1 - e^(-k t))
 *  Barrido grueso en Rinf y en log(k), luego refinamiento local.
 * ---------------------------------------------------------------------- */
export function fitBatch(rows) {
  if (!rows || rows.length < 3) return null
  const maxR = Math.max(...rows.map((r) => r.R))
  const sse = (Rinf, k) => rows.reduce((s, r) => {
    const e = Rinf * (1 - Math.exp(-k * r.t)) - r.R
    return s + e * e
  }, 0)

  let best = { sse: Infinity, Rinf: maxR, k: 0.1 }
  for (let Rinf = Math.max(maxR, 1); Rinf <= 100.001; Rinf += 0.5) {
    for (let lk = -2.6; lk <= 1.4; lk += 0.02) {
      const k = Math.pow(10, lk)
      const s = sse(Rinf, k)
      if (s < best.sse) best = { sse: s, Rinf, k }
    }
  }
  // refinamiento
  for (let Rinf = best.Rinf - 0.6; Rinf <= Math.min(best.Rinf + 0.6, 100); Rinf += 0.05) {
    for (let k = best.k * 0.7; k <= best.k * 1.3; k += best.k * 0.005) {
      const s = sse(Rinf, k)
      if (s < best.sse) best = { sse: s, Rinf, k }
    }
  }
  const mean = rows.reduce((s, r) => s + r.R, 0) / rows.length
  const sst = rows.reduce((s, r) => s + (r.R - mean) ** 2, 0)
  return { ...best, r2: sst > 0 ? 1 - best.sse / sst : 1, nPts: rows.length, rows }
}

export function parseData(text) {
  return text.split('\n')
    .map((l) => l.split(/[,;\t\s]+/).map((x) => parseFloat(x.trim())))
    .filter((p) => p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]))
    .map((p) => ({ t: p[0], R: p[1] }))
    .sort((a, b) => a.t - b.t)
}
