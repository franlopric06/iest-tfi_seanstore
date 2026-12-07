// Guías de talles por tipo de prenda (RF05). Las medidas las tiene que pasar
// Sean's Store según las prendas que usa. Mientras una guía esté en null, el
// botón "Ver guía de talles" no aparece en ese producto (no se inventan medidas).
//
// Formato de cada guía:
//   remera: {
//     nombre: 'Remera',
//     columnas: ['Talle', 'Ancho', 'Largo'],
//     filas: [['S', 48, 68], ['M', 50, 70], ...],
//   }

const guiasTalles = {
  remera: null,
  buzo: null,
  campera: null,
  canillera: null,
}

export default guiasTalles
