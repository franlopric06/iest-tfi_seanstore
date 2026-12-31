import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { procesarPago } from '../../services/compras.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout
let iniciado = false

// Colores y formas de Sean's Store para el formulario de Mercado Pago, así el
// pago se ve como parte de la tienda (mismos tokens que index.css).
const ESTILO_BRICK = {
  theme: 'default',
  customVariables: {
    baseColor: '#E5007D',
    baseColorFirstVariant: '#2B1B4D',
    baseColorSecondVariant: '#2B1B4D',
    textPrimaryColor: '#2B1B4D',
    textSecondaryColor: '#5A5566',
    buttonTextColor: '#FFFFFF',
    formBackgroundColor: '#FFFFFF',
    inputBackgroundColor: '#FFFFFF',
    outlinePrimaryColor: '#ECEAF0',
    outlineSecondaryColor: '#5A5566',
    errorColor: '#C62828',
    successColor: '#2E7D32',
    inputFocusedBoxShadow: '0 0 0 2px #E5007D',
    inputErrorFocusedBoxShadow: '0 0 0 2px #C62828',
    borderRadiusSmall: '6px',
    borderRadiusMedium: '10px',
    borderRadiusLarge: '10px',
    fontWeightSemiBold: '700',
    formPadding: '16px',
  },
}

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

  // La librería vuelve a crear el formulario de Mercado Pago entero cada vez
  // que cambia la configuración o una función (las compara por referencia).
  // Por eso todo queda fijo con useMemo/useCallback: si no, al mostrar un
  // mensaje se recargaba el formulario y se perdía el medio de pago elegido.
  const alTerminarRef = useRef(alTerminar)
  useEffect(() => {
    alTerminarRef.current = alTerminar
  }, [alTerminar])

  const inicializacion = useMemo(
    () => ({
      amount: Number(pedido.total),
      preferenceId: pedido.preferencia_id ?? undefined,
      payer: { email: pedido.email },
    }),
    [pedido.total, pedido.preferencia_id, pedido.email]
  )

  const personalizacion = useMemo(
    () => ({
      visual: { style: ESTILO_BRICK },
      paymentMethods: {
        creditCard: 'all',
        debitCard: 'all',
        // Prepagas (por ejemplo, la tarjeta de Mercado Pago): sin esto, el
        // formulario las rechaza con payment_method_not_in_allowed_types.
        prepaidCard: 'all',
        ...(pedido.preferencia_id ? { mercadoPago: 'all' } : {}),
      },
    }),
    [pedido.preferencia_id]
  )

  const alEnviar = useCallback(
    async ({ selectedPaymentMethod, formData }) => {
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
        alTerminarRef.current(resultado)
      } catch (errorPago) {
        setMensaje(errorPago.message)
        throw errorPago
      }
    },
    [pedido.codigo, pedido.email]
  )

  // Los avisos "non_critical" (un campo incompleto, una tarjeta que no se
  // acepta) los muestra el propio formulario: solo se anotan en la consola.
  // Un error "critical" significa que el formulario no pudo funcionar.
  const alFallar = useCallback((errorBrick) => {
    console.error('[Pago Mercado Pago]', errorBrick?.type, errorBrick?.cause, errorBrick?.message)
    if (errorBrick?.type === 'critical') setMensaje(t.pagoNoDisponible)
  }, [])

  if (!clave || error) {
    return <p className="rounded-marca bg-gris-claro p-4 text-sm font-bold">{error ?? t.pagoNoDisponible}</p>
  }
  if (!sdk) return <p role="status" className="text-sm text-grafito">{t.cargandoPago}</p>

  const { Payment } = sdk
  return (
    <div className="grid gap-3">
      <Payment initialization={inicializacion} customization={personalizacion} onSubmit={alEnviar} onError={alFallar} />
      <p role="status" className="text-sm font-bold">
        {mensaje}
      </p>
    </div>
  )
}

export default PagoMercadoPago
