import { useCallback, useEffect, useState } from 'react'
import { borrarSesionCliente, EVENTO_CLIENTE, leerSesionCliente } from '../utils/sesionCliente.js'

// Sesión del cliente con cuenta. Se actualiza sola cuando ingresa o sale
// (también desde otra pestaña).
const useCuenta = () => {
  const [sesion, setSesion] = useState(leerSesionCliente)

  useEffect(() => {
    const actualizar = () => setSesion(leerSesionCliente())
    window.addEventListener(EVENTO_CLIENTE, actualizar)
    window.addEventListener('storage', actualizar)
    return () => {
      window.removeEventListener(EVENTO_CLIENTE, actualizar)
      window.removeEventListener('storage', actualizar)
    }
  }, [])

  const salir = useCallback(() => borrarSesionCliente(), [])

  return { usuario: sesion?.usuario ?? null, conectado: Boolean(sesion), salir }
}

export default useCuenta
