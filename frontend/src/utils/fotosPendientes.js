import { mensajeDeErrorFoto, problemaDeArchivo } from './archivoFoto.js'

// Fotos elegidas en el panel que todavía no se subieron.

let siguienteId = 0
const vistaPrevia = (archivo) => {
  try {
    return URL.createObjectURL(archivo)
  } catch {
    return ''
  }
}

// Separa las fotos que sirven de las que no (tipo o tamaño), con el motivo.
export const armarPendientes = (archivos, avisos) => {
  const validas = []
  const descartadas = []
  for (const archivo of archivos) {
    const problema = problemaDeArchivo(archivo, avisos)
    if (problema) descartadas.push({ nombre: archivo.name, problema })
    else validas.push({ id: `foto-${(siguienteId += 1)}`, archivo, vista: vistaPrevia(archivo), alt: '', generadaConIA: false })
  }
  return { validas, descartadas }
}

// Sube las fotos de a una, en orden (la primera queda como principal si el
// producto no tenía). Sin descripción, usa el nombre del producto.
// Devuelve las que no se pudieron subir, con el motivo, para avisar cuáles.
export const subirPendientes = async (pendientes, subir, nombreProducto, alAvanzar) => {
  const fallidas = []
  for (const [indice, foto] of pendientes.entries()) {
    alAvanzar?.(indice + 1)
    try {
      await subir({ archivo: foto.archivo, alt: foto.alt.trim() || nombreProducto, generadaConIA: foto.generadaConIA })
    } catch (error) {
      fallidas.push({ ...foto, error: mensajeDeErrorFoto(error, '') })
    }
  }
  return fallidas
}
