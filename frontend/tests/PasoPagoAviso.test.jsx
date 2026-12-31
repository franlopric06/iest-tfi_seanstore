import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PasoPago from '../src/components/compra/PasoPago.jsx'

afterEach(cleanup)

describe('Compra · pagar al retirar', () => {
  it('al elegirlo avisa que los productos no quedan reservados hasta pagar', () => {
    render(<PasoPago metodo="en_local" tipoEntrega="retiro" alCambiar={vi.fn()} />)
    expect(screen.getByText(/no quedan reservados hasta que pagues/)).toBeInTheDocument()
  })

  it('con Mercado Pago no aparece el aviso', () => {
    render(<PasoPago metodo="mercadopago" tipoEntrega="retiro" alCambiar={vi.fn()} />)
    expect(screen.queryByText(/no quedan reservados/)).not.toBeInTheDocument()
  })
})
