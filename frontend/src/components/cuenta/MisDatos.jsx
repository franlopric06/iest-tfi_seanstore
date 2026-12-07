import { useState } from 'react'
import Campo from '../comunes/Campo.jsx'
import { actualizarMisDatos } from '../../services/cuentas.js'
import { BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.cuenta
const ta = textosCuenta.acceso

// Nombre y teléfono del cliente (el email no se cambia).
const MisDatos = ({ usuario }) => {
  const [nombre, setNombre] = useState(usuario.nombre)
  const [telefono, setTelefono] = useState(usuario.telefono ?? '')
  const [estado, setEstado] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const guardar = async (evento) => {
    evento.preventDefault()
    setGuardando(true)
    setEstado(null)
    try {
      await actualizarMisDatos({ nombre: nombre.trim(), telefono: telefono.trim() || null })
      setEstado({ error: false, texto: t.guardado })
    } catch (error) {
      setEstado({ error: true, texto: error.message })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className="grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
      <h2 className="text-lg">{t.datos}</h2>
      <Campo id="cuenta-nombre" etiqueta={ta.nombre} autoComplete="name" maxLength={100} value={nombre} onChange={(evento) => setNombre(evento.target.value)} />
      <Campo id="cuenta-email" etiqueta={ta.email} value={usuario.email} readOnly ayuda={t.emailFijo} />
      <Campo id="cuenta-telefono" etiqueta={ta.telefono} type="tel" autoComplete="tel" maxLength={25} value={telefono} onChange={(evento) => setTelefono(evento.target.value)} />
      {estado && (
        <p role={estado.error ? 'alert' : 'status'} className={`text-sm font-bold ${estado.error ? 'text-error' : 'text-exito'}`}>{estado.texto}</p>
      )}
      <button type="submit" disabled={guardando} className={`${BOTON_SECUNDARIO} justify-self-start`}>
        {guardando ? t.guardando : t.guardar}
      </button>
    </form>
  )
}

export default MisDatos
