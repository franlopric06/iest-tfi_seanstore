import Campo from '../comunes/Campo.jsx'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout

const PasoDatos = ({ datos, errores, alCambiar }) => {
  const cambiar = (campo) => (evento) => alCambiar({ ...datos, [campo]: evento.target.value })
  return (
    <div className="grid gap-4">
      <Campo id="nombre" etiqueta={t.nombre} autoComplete="name" maxLength={100} value={datos.nombre} onChange={cambiar('nombre')} error={errores.nombre} />
      <Campo id="email" etiqueta={t.email} type="email" autoComplete="email" maxLength={120} ayuda={t.emailAyuda} value={datos.email} onChange={cambiar('email')} error={errores.email} />
      <Campo id="telefono" etiqueta={t.telefono} type="tel" autoComplete="tel" maxLength={25} value={datos.telefono} onChange={cambiar('telefono')} error={errores.telefono} />
    </div>
  )
}

export default PasoDatos
