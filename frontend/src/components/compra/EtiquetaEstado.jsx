import nombreEstado from '../../utils/nombreEstado.js'

// Colores de la etiqueta según 06-DISENO-UI.md ("Estados del pedido").
const COLORES = {
  pendiente_pago: 'bg-amarillo text-violeta',
  pagado: 'bg-violeta text-white',
  en_produccion: 'bg-violeta text-white',
  listo: 'bg-violeta text-white',
  enviado: 'bg-exito text-white',
  entregado: 'bg-exito text-white',
  cancelado: 'bg-grafito text-white',
  devuelto: 'bg-error text-white',
}

const EtiquetaEstado = ({ estado, metodoPago }) => (
  <span className={`inline-block rounded-etiqueta px-3 py-1 text-xs font-extrabold ${COLORES[estado] ?? COLORES.cancelado}`}>
    {nombreEstado(estado, metodoPago)}
  </span>
)

export default EtiquetaEstado
