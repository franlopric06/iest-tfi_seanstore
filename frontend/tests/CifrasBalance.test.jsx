import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import CifrasBalance from '../src/components/admin/CifrasBalance.jsx'

afterEach(cleanup)

const balance = { ingresos: 36000, envios: 0, descuentos: 0, pedidos: 2, ticket_promedio: 18000, pendientes: { pedidos: 0, importe: 0 } }

describe('Balance · cifras', () => {
  it('debajo de Ingresos muestra cuánto se descontó en esas fechas', () => {
    render(<CifrasBalance balance={{ ...balance, descuentos: 12000, envios: 2000 }} />)
    expect(screen.getByText('De eso, envíos: $ 2.000 · Descuentos: -$ 12.000')).toBeInTheDocument()
  })

  it('sin descuentos ni envíos no muestra esa línea', () => {
    render(<CifrasBalance balance={balance} />)
    expect(screen.queryByText(/Descuentos:/)).not.toBeInTheDocument()
  })
})
