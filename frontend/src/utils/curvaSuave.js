// Arma el "d" de un path SVG que pasa por todos los puntos con una curva
// suave que nunca se pasa de los valores (no inventa picos ni valores
// negativos entre dos puntos). Es la interpolación monótona de Fritsch-Carlson.
const curvaSuave = (xs, ys) => {
  const n = xs.length
  if (n === 0) return ''
  if (n === 1) return `M${xs[0]} ${ys[0]}`
  const pendientes = []
  for (let i = 0; i < n - 1; i += 1) pendientes.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]))
  const tangentes = [pendientes[0]]
  for (let i = 1; i < n - 1; i += 1) {
    tangentes.push(pendientes[i - 1] * pendientes[i] <= 0 ? 0 : (pendientes[i - 1] + pendientes[i]) / 2)
  }
  tangentes.push(pendientes[n - 2])
  for (let i = 0; i < n - 1; i += 1) {
    if (pendientes[i] === 0) {
      tangentes[i] = 0
      tangentes[i + 1] = 0
      continue
    }
    const a = tangentes[i] / pendientes[i]
    const b = tangentes[i + 1] / pendientes[i]
    const largo = a * a + b * b
    if (largo > 9) {
      const ajuste = 3 / Math.sqrt(largo)
      tangentes[i] = ajuste * a * pendientes[i]
      tangentes[i + 1] = ajuste * b * pendientes[i]
    }
  }
  let d = `M${xs[0]} ${ys[0]}`
  for (let i = 0; i < n - 1; i += 1) {
    const tercio = (xs[i + 1] - xs[i]) / 3
    d += `C${xs[i] + tercio} ${ys[i] + tangentes[i] * tercio} ${xs[i + 1] - tercio} ${ys[i + 1] - tangentes[i + 1] * tercio} ${xs[i + 1]} ${ys[i + 1]}`
  }
  return d
}

export default curvaSuave
