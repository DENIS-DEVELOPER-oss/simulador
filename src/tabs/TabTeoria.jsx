import { Card, Formula, P, MONO, fmt } from '../components/UI'

export default function TabTeoria({ S }) {
  return (
    <div className="prose">
      <Card title="1 · Qué es la lixiviación por agitación">
        <p>
          Es el método estándar para recuperar oro de minerales con leyes bajas cuando la partícula de oro es
          demasiado fina para separarla por gravedad. El mineral molido se mezcla con agua hasta formar una pulpa,
          se le agrega cianuro de sodio y cal, y se mantiene en agitación dentro de tanques mientras se inyecta
          aire. El oro pasa del sólido a la solución como un complejo estable, el <em>dicianoaurato</em>, y de ahí
          se recupera con carbón activado o con polvo de zinc.
        </p>
        <p>
          Se usan varios tanques en serie en vez de uno solo grande. La razón es la que se ve en la pestaña
          <strong> Cinética</strong>: en un tanque de mezcla completa, parte de la pulpa que entra sale casi
          enseguida sin haber tenido tiempo de reaccionar. Poniendo tanques en cadena esa fuga se corta.
        </p>
        <Formula
          caption="Reacción de Elsner"
          tex={String.raw`4\,\mathrm{Au}+8\,\mathrm{NaCN}+\mathrm{O_2}+2\,\mathrm{H_2O}\;\longrightarrow\;4\,\mathrm{Na[Au(CN)_2]}+4\,\mathrm{NaOH}`}
        />
        <p>
          De ahí salen los dos consumos mínimos: <strong>0.4977 g de NaCN</strong> y <strong>0.0406 g de O₂</strong>
          por cada gramo de oro disuelto. El consumo real de cianuro en planta es cientos de veces mayor porque
          lo capturan el cobre, los sulfuros y el hierro del propio mineral.
        </p>
      </Card>

      <Card title="2 · La velocidad de disolución">
        <p>
          El modelo más usado para prediseño supone que la velocidad es proporcional al oro lixiviable que todavía
          queda en el sólido. Se escribe así:
        </p>
        <Formula
          caption="Cinética de primer orden hacia una ley residual"
          tex={String.raw`-\frac{da}{dt}=k\,(a-a_{res})`}
        />
        <p>
          donde <span style={{ fontFamily: MONO }}>a</span> es la ley del sólido en g Au/t,
          <span style={{ fontFamily: MONO }}> k</span> la constante cinética en h⁻¹ y
          <span style={{ fontFamily: MONO }}> a<sub>res</sub></span> el oro refractario: el que está encapsulado en
          sulfuros o secuestrado por materia carbonosa y no se disuelve por más tiempo que se le dé.
          Integrando en un ensayo de laboratorio, donde no entra ni sale pulpa:
        </p>
        <Formula
          caption="Curva de la prueba de botella"
          tex={String.raw`a(t)=a_{res}+(a_0-a_{res})\,e^{-kt}
          \qquad\Longrightarrow\qquad
          R(t)=R_\infty\left(1-e^{-kt}\right)`}
        />
        <div className="note">
          <strong>k no es una propiedad universal del oro.</strong> Depende del mineral, de la molienda, del
          cianuro libre, del oxígeno disuelto y del pH. Hay que medirla con el mineral propio. La pestaña
          <strong> Ajuste de datos</strong> hace exactamente eso.
        </div>
      </Card>

      <Card title="3 · El balance de un tanque agitado">
        <p>
          En un tanque de mezcla completa la pulpa se homogeniza tan rápido que lo que sale por la descarga tiene
          la misma ley que el contenido. Planteando el balance de oro en estado estacionario sobre el tanque
          <span style={{ fontFamily: MONO }}> i</span>, con un flujo de sólidos
          <span style={{ fontFamily: MONO }}> F</span> en t/h y una masa retenida
          <span style={{ fontFamily: MONO }}> M = F·τ</span>:
        </p>
        <Formula
          caption="Entra = sale + lo que se disuelve"
          tex={String.raw`F\,a_{i-1}=F\,a_i+k\,(a_i-a_{res})\,\underbrace{F\,\tau}_{M}`}
        />
        <Formula
          caption="Despejando la ley de salida"
          tex={String.raw`a_i=\frac{a_{i-1}+k\,\tau\,a_{res}}{1+k\,\tau}`}
        />
        <p>
          Aplicando esa expresión tanque tras tanque, con
          <span style={{ fontFamily: MONO }}> τ = τ<sub>total</sub>/N</span>, se llega a la fórmula cerrada del
          circuito completo:
        </p>
        <Formula
          caption="Cascada de N tanques iguales"
          tex={String.raw`a_N=a_{res}+\frac{a_0-a_{res}}{\left(1+\dfrac{k\,\tau_{total}}{N}\right)^{N}}
          \qquad
          R=\frac{a_0-a_N}{a_0}\times100\%`}
        />
        <p>
          Cuando <span style={{ fontFamily: MONO }}>N → ∞</span> el denominador tiende a
          <span style={{ fontFamily: MONO }}> e<sup>k·τ</sup></span> y se recupera la curva de la prueba de botella.
          Con el circuito actual, de {S.N} {S.N === 1 ? 'tanque' : 'tanques'}, la diferencia entre ambas es de
          <strong> {fmt(S.recBatch - S.rec, 2)} puntos</strong> de recuperación.
        </p>
      </Card>

      <Card title="4 · Dimensionamiento de los tanques">
        <p>
          Todo arranca del caudal de pulpa. Por cada tonelada de sólido seco hay
          <span style={{ fontFamily: MONO }}> 1/ρ<sub>s</sub></span> metros cúbicos de sólido y
          <span style={{ fontFamily: MONO }}> (1−w)/w</span> metros cúbicos de agua, con
          <span style={{ fontFamily: MONO }}> w</span> la fracción de sólidos en peso:
        </p>
        <Formula
          caption="Caudal volumétrico de pulpa y volumen requerido"
          tex={String.raw`Q=\dot m_s\left(\frac{1}{\rho_s}+\frac{1-w}{w}\right)
          \qquad
          V_{\text{útil}}=Q\,\tau_{total}
          \qquad
          V_{\text{tanque}}=\frac{V_{\text{útil}}}{N\;\cdot\;\text{llenado}}`}
        />
        <Formula
          caption="Geometría cilíndrica con relación altura/diámetro fija"
          tex={String.raw`V=\frac{\pi}{4}D^{2}H,\quad H=r\,D
          \;\Longrightarrow\;
          D=\sqrt[3]{\frac{4V}{\pi r}}`}
        />
        <p>
          En su caso: {fmt(S.pulpQ, 1)} m³/h de pulpa, {fmt(S.Vnom, 1)} m³ por tanque,
          {' '}{fmt(S.D, 2)} m de diámetro por {fmt(S.H, 2)} m de altura.
        </p>
        <div className="note">
          <strong>Sobre la relación H/D.</strong> Cerca de 1 es lo habitual en lixiviación: mantiene los sólidos
          en suspensión con menos potencia. Valores altos, de 2 o 3, se usan cuando hay que ganar tiempo de contacto
          con el aire y se acepta gastar más energía por metro cúbico.
        </div>
      </Card>

      <Card title="5 · Agitación y aireación">
        <p>
          El agitador tiene que cumplir dos cosas a la vez: mantener toda la carga de sólidos en suspensión
          (condición de <em>just suspended</em>, sin que se acumule arena en el fondo) y dispersar el aire que
          alimenta la reacción. Para prediseño se usa la potencia específica, entre 0.02 y 0.05 kW por metro
          cúbico según la granulometría y la densidad de pulpa.
        </p>
        <Formula
          caption="Potencia del impulsor en régimen turbulento"
          tex={String.raw`P=N_p\,\rho\,n^{3}\,D_i^{5}`}
        />
        <p>
          con <span style={{ fontFamily: MONO }}>N<sub>p</sub></span> el número de potencia del impulsor,
          <span style={{ fontFamily: MONO }}> ρ</span> la densidad de la pulpa,
          <span style={{ fontFamily: MONO }}> n</span> las revoluciones por segundo y
          <span style={{ fontFamily: MONO }}> D<sub>i</sub></span> el diámetro del impulsor. La densidad de pulpa
          de este circuito es de {fmt(S.pulpSG, 3)} t/m³.
        </p>
        <p>
          El aire cumple el papel del oxígeno en la ecuación de Elsner. La demanda estequiométrica es mínima, pero
          la eficiencia de transferencia desde la burbuja al líquido es baja, típicamente entre el 5 y el 20 %,
          y esa es la razón de que el caudal de aire termine siendo tan alto.
        </p>
      </Card>

      <Card title="6 · Límites de este modelo">
        <ul>
          <li>Supone <strong>una sola constante cinética</strong> para todo el mineral. Un mineral con oro grueso y oro fino a la vez se describe mejor con dos poblaciones y dos valores de k.</li>
          <li>No modela el <strong>preg-robbing</strong>, la readsorción del oro ya disuelto sobre materia carbonosa del propio mineral.</li>
          <li>No modela la <strong>adsorción en carbón activado</strong>. Un circuito CIL real lixivia y adsorbe al mismo tiempo, lo que desplaza el equilibrio y acelera la disolución.</li>
          <li>Trata el consumo de cianuro como un dato de entrada, no como algo que se calcula a partir de la mineralogía.</li>
          <li>Supone tanques de igual volumen y mezcla perfecta. En planta hay zonas muertas y cortocircuitos que empeoran el resultado real.</li>
        </ul>
        <div className="note">
          <strong>Cómo usar esto con responsabilidad.</strong> Sirve para entender el comportamiento del circuito,
          comparar alternativas y hacer un prediseño. No sustituye pruebas metalúrgicas sobre el mineral propio ni
          la ingeniería de detalle. Antes de comprar un solo tanque, valide k y a<sub>res</sub> en laboratorio,
          preferiblemente con muestras de varias zonas del yacimiento.
        </div>
        <p style={{ marginTop: 16, fontSize: 13 }}>
          <strong>Seguridad.</strong> El cianuro es letal y libera ácido cianhídrico si el pH cae. Cualquier trabajo
          con cianuro exige control continuo de pH, ventilación, detectores, antídoto disponible, personal
          entrenado y un plan de detoxificación de relaves. Este simulador no reemplaza ninguna de esas cosas.
        </p>
      </Card>
    </div>
  )
}
