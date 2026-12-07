import { useEffect, useState } from 'react'
import { procesarPago } from '../../services/compras.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout
let iniciado = false

// Payment Brick de Mercado Pago (RF14): los datos de la tarjeta van directo a
// Mercado Pago y acá solo llega un token, que se manda a nuestra API para
// cobrar el total guardado en la base. El SDK se carga recién en este paso.
const PagoMercadoPago = ({ pedido, alTerminar }) => {
  const clave = import.meta.env.VITE_MP_PUBLIC_KEY
  const [sdk, setSdk] = useState(null)
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState(null)

  useEffect(() => {
    if (!clave) return undefined
    let enPantalla = true
    import('@mercadopago/sdk-react')
      .then((modulo) => {
        if (!iniciado) {
          modulo.initMercadoPago(clave, { locale: 'es-AR' })
          iniciado = true
        }
        if (enPantalla) setSdk(modulo)
      })
      .catch(() => enPantalla && setError(t.pagoNoDisponible))
    return () => {
      enPantalla = false
    }
  }, [clave])

  if (!clave || error) {
    return <p className="rounded-marca bg-gris-claro p-4 text-sm font-bold">{error ?? t.pagoNoDisponible}</p>
  }
  if (!sdk) return <p role="status" className="text-sm text-grafito">{t.cargandoPago}</p>

  const { Payment } = sdk
  const alEnviar = async ({ selectedPaymentMethod, formData }) => {
    // "Pagar con Mercado Pago" (dinero en cuenta): el Brick lleva al cliente al
    // sitio de Mercado Pago con la preferencia y después vuelve a /pago/resultado.
    if (selectedPaymentMethod === 'wallet_purchase') return
    setMensaje(t.procesando)
    try {
      const resultado = await procesarPago(pedido.codigo, pedido.email, formData)
      if (resultado.estado === 'rejected') {
        setMensaje(resultado.mensaje)
        throw new Error(resultado.mensaje)
      }
      alTerminar(resultado)
    } catch (errorPago) {
      setMensaje(errorPago.message)
      throw errorPago
    }
  }

  return (
    <div className="grid gap-3">
      <Payment
        initialization={{
          amount: Number(pedido.total),
          preferenceId: pedido.preferencia_id ?? undefined,
          payer: { email: pedido.email },
        }}
        customization={{
          paymentMethods: {
            creditCard: 'all',
            debitCard: 'all',
            ...(pedido.preferencia_id ? { mercadoPago: 'all' } : {}),
          },
        }}
        onSubmit={alEnviar}
        onError={() => setMensaje(t.pagoNoDisponible)}
      />
      <p role="status" className="text-sm font-bold">
        {mensaje}
      </p>
    </div>
  )
}

export default PagoMercadoPago
