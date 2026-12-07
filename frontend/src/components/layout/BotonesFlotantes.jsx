import { useLocation } from 'react-router-dom'
import Asistente from '../atencion/Asistente.jsx'
import BotonWhatsAppFlotante from '../atencion/BotonWhatsAppFlotante.jsx'

// Los botones flotantes no aparecen en el checkout ni en el panel (DESIGN.md,
// sección 12): ahí tapaban el Brick de pago y las tablas.
const OCULTOS_EN = ['/checkout', '/admin', '/ingresar']

const BotonesFlotantes = () => {
  const { pathname } = useLocation()
  if (OCULTOS_EN.some((ruta) => pathname.startsWith(ruta))) return null
  return (
    <>
      <BotonWhatsAppFlotante />
      <Asistente />
    </>
  )
}

export default BotonesFlotantes
