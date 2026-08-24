# Simulador de lixiviación por agitación en tanques

Simulador interactivo de un circuito de cianuración de oro modelado como una **cascada de reactores de mezcla completa (CSTR) en serie**, con cinética de primer orden hacia una ley residual refractaria.

Pensado para cursos de metalurgia extractiva y para prediseño rápido de circuitos: permite dimensionar tanques, estimar recuperación, ver el efecto del número de equipos y del tiempo de residencia, calcular reactivos y ajustar la constante cinética a partir de una prueba de botella real.

---

## Qué incluye

| Pestaña | Contenido |
|---|---|
| **Cascada** | Esquema animado del circuito, perfil de ley y recuperación por tanque, aporte de cada equipo, tabla de resultados |
| **Cinética** | Batch contra cascada para 1, 2, 3, 5 y 8 tanques; distribución de tiempos de residencia; simulación dinámica del arranque |
| **Sensibilidad** | Barrido del número de tanques, del tiempo de residencia y diagrama tornado de ±20 % |
| **Reactivos y costos** | Consumo de NaCN, cal y aire; reparto del oro entre recuperado, lixiviable perdido y refractario; balance operativo |
| **Ajuste de datos** | Ajuste por mínimos cuadrados de una prueba de botella a `R = R∞(1 − e^(−kt))`, con residuos y R² |
| **Teoría y fórmulas** | Deducción completa del modelo, dimensionamiento, agitación y límites de la herramienta |

---

## El modelo

Cinética de primer orden respecto al oro lixiviable remanente:

```
-da/dt = k (a − a_res)
```

Balance de oro en estado estacionario sobre el tanque *i*, con `M = F·τ` la masa de sólidos retenida:

```
F·a(i−1) = F·a(i) + k (a(i) − a_res) · F·τ

        a(i−1) + k·τ·a_res
a(i) = ────────────────────
            1 + k·τ
```

Aplicado a `N` tanques iguales con `τ = τ_total / N`:

```
                a_0 − a_res
a_N = a_res + ─────────────────
              (1 + k·τ_total/N)^N
```

Cuando `N → ∞` el resultado tiende a la exponencial de la prueba de botella. Esa brecha es la que el simulador hace visible.

**Estequiometría de Elsner** para reactivos:

```
4 Au + 8 NaCN + O₂ + 2 H₂O → 4 Na[Au(CN)₂] + 4 NaOH
```

de donde salen 0.4977 g de NaCN y 0.0406 g de O₂ por gramo de oro disuelto.

### Verificaciones incorporadas

El modelo cierra balance de masa, la forma iterativa coincide con la fórmula cerrada, la curva RTD integra a la unidad y la simulación dinámica de arranque converge al estado estacionario calculado por la vía algebraica.

---

## Cómo correrlo

Requiere Node.js 18 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # compila a dist/
npm run preview  # sirve la compilación
```

## Publicar en GitHub Pages

El repositorio trae un workflow en `.github/workflows/deploy.yml`. Después de subir el código:

1. En el repositorio, abra **Settings → Pages**.
2. En **Source**, elija **GitHub Actions**.
3. Haga push a `main`. El sitio queda publicado solo.

`vite.config.js` usa `base: './'`, así que funciona bajo cualquier nombre de repositorio sin tocar nada.

---

## Estructura

```
src/
  lib/model.js          modelo de proceso, RTD, dinámica, tornado, ajuste
  components/
    UI.jsx              controles, métricas, fórmulas KaTeX, paleta
    TankCascade.jsx     esquema SVG animado de los tanques
  tabs/                 una pestaña por vista
  index.css             tema claro
```

Toda la física está en `src/lib/model.js`, separada de la interfaz. Si quiere cambiar el modelo cinético o agregar adsorción en carbón, ese es el único archivo que hay que tocar.

---

## Límites que conviene tener presentes

- Supone una sola constante cinética para todo el mineral. Un mineral con oro grueso y fino a la vez necesita dos poblaciones.
- No modela preg-robbing ni adsorción en carbón activado; un circuito CIL real lixivia y adsorbe simultáneamente.
- El consumo de cianuro es un dato de entrada, no se calcula desde la mineralogía.
- Supone mezcla perfecta y tanques iguales. En planta hay zonas muertas que empeoran el resultado.

**Valide `k` y `a_res` con pruebas de laboratorio sobre su propio mineral antes de dimensionar cualquier equipo.**

## Seguridad

El cianuro es letal y libera ácido cianhídrico gaseoso si el pH cae por debajo de 10.5. Cualquier trabajo real con cianuro exige control continuo de pH, ventilación, detectores, antídoto disponible, personal entrenado y un plan de detoxificación de relaves. Este simulador es una herramienta de cálculo y no sustituye ninguna de esas medidas.

## Licencia

MIT.
