import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import EtiquetaEstado from '../src/components/compra/EtiquetaEstado.jsx'
import LineaTiempo from '../src/components/compra/LineaTiempo.jsx'
import nombreEstado from '../src/utils/nombreEstado.js'

afterEach(cleanup)

describe('Estado de un pedido para pagar en el local', () => {
  it('mientras no pagó dice «Paga al retirar»; con Mercado Pago, «Pendiente de pago»', () => {
    expect(nombreEstado('pendiente_pago', 'en_local')).toBe('Paga al retirar')
    expect(nombreEstado('pendiente_pago', 'mercadopago')).toBe('Pendiente de pago')
    expect(nombreEstado('pagado', 'en_local')).toBe('Pagado')
  })

  it('la etiqueta y la línea de tiempo del cliente lo muestran igual', () => {
    render(<EtiquetaEstado estado="pendiente_pago" metodoPago="en_local" />)
    render(<LineaTiempo estado="pendiente_pago" tipoEntrega="retiro" metodoPago="en_local" />)
    expect(screen.getAllByText('Paga al retirar')).toHaveLength(2)
    expect(screen.queryByText('Pendiente de pago')).not.toBeInTheDocument()
  })
})
