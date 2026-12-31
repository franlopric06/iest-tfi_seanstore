import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const compras = vi.hoisted(() => ({
  obtenerPedidosAdmin: vi.fn(),
  obtenerPedidoAdmin: vi.fn(),
  cambiarEstadoPedido: vi.fn(),
  obtenerArrepentimientosAdmin: vi.fn(),
  registrarPagoManual: vi.fn(),
  obtenerEnlacePago: vi.fn(),
  cambiarEstadoArrepentimiento: vi.fn(),
}))
vi.mock('../src/services/compras.js', () => compras)

const { default: GestionPedidos } = await import('../src/components/admin/GestionPedidos.jsx')
const { default: DetallePedido } = await import('../src/pages/admin/DetallePedido.jsx')
const { default: GestionArrepentimientos } = await import('../src/components/admin/GestionArrepentimientos.jsx')

const fila = { id: 42, codigo: 'SS-0042', creado_en: '2026-12-07T15:30:00Z', nombre_cliente: 'Lucía', tipo_entrega: 'retiro', metodo_pago: 'mercadopago', total: '24000.00', estado: 'pagado' }
const detalle = {
  ...fila,
  email: 'lucia@ejemplo.com',
  telefono: '+5493837123456',
  mp_pago_id: '999',
  siguientes_estados: ['en_produccion', 'listo', 'cancelado'],
  items: [{ id: 1, nombre: 'Taza de cerámica', cantidad: 2, color: 'Negro', talle: null, nota: 'Centrado', diseno_url: 'https://x.public.blob.vercel-storage.com/disenos/a.png', precio_unitario: '12000.00' }],
}

const enRuta = (elemento, ruta = '/admin') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/admin" element={elemento} />
        <Route path="/admin/pedidos/:id" element={elemento} />
      </Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  compras.obtenerPedidosAdmin.mockReset().mockResolvedValue([fila])
  compras.obtenerPedidoAdmin.mockReset().mockResolvedValue(detalle)
  compras.cambiarEstadoPedido.mockReset()
})
afterEach(cleanup)

describe('Panel · pedidos (etapa 2 · RF36)', () => {
  it('la lista tiene la columna Descuento: lo descontado o una raya si no hubo', async () => {
    compras.obtenerPedidosAdmin.mockResolvedValue([{ ...fila, descuento: '12000.00' }, { ...fila, id: 43, codigo: 'SS-0043', descuento: '0' }])
    enRuta(<GestionPedidos />)
    expect(await screen.findByRole('columnheader', { name: 'Descuento' })).toBeInTheDocument()
    expect(screen.getByText('-$ 12.000')).toBeInTheDocument()
    expect(screen.getByText('Sin descuento')).toBeInTheDocument()
  })

  it('pagar al retirar: «Paga al retirar» primero, el pago después de «Listo» y sin bloque de cobro todavía', async () => {
    compras.obtenerPedidoAdmin.mockResolvedValue({ ...detalle, metodo_pago: 'en_local', estado: 'pendiente_pago', siguientes_estados: ['en_produccion', 'listo', 'cancelado'] })
    enRuta(<DetallePedido />, '/admin/pedidos/42')
    expect(await screen.findByText('Paga al retirar', { selector: 'span.inline-block' })).toBeInTheDocument()
    const pasos = within(screen.getByRole('list', { name: /pasos/i })).getAllByRole('listitem').map((li) => li.textContent)
    expect(pasos).toEqual(['Paga al retirar', 'En producción', 'Listo', 'Pagado', 'Entregado'])
    expect(screen.queryByText('Cobrar este pedido')).not.toBeInTheDocument()
  })

  it('pagar al retirar, ya listo: se registra el pago en efectivo con la ventana propia', async () => {
    const usuario = userEvent.setup()
    compras.registrarPagoManual.mockReset().mockResolvedValue({ estado: 'pagado' })
    compras.obtenerPedidoAdmin.mockResolvedValue({ ...detalle, metodo_pago: 'en_local', estado: 'listo', total: '45000.00', siguientes_estados: ['cancelado'] })
    enRuta(<DetallePedido />, '/admin/pedidos/42')
    expect(await screen.findByText('Cobrar este pedido')).toBeInTheDocument()
    expect(screen.getByText(/Cuando pase a retirar, registrá el pago/)).toBeInTheDocument()
    expect(screen.queryByText('Ver enlace de pago')).not.toBeInTheDocument()
    // Al principio no hay medio elegido y no deja registrar.
    expect(screen.getByRole('button', { name: 'Registrar pago' })).toBeDisabled()
    const campo = screen.getByRole('button', { name: /¿Cómo te pagó\? Elegí cómo te pagó/ })
    await usuario.click(campo)
    expect(screen.getByRole('option', { name: 'Efectivo' })).toHaveAttribute('aria-selected', 'false')
    await usuario.click(screen.getByRole('option', { name: 'Efectivo' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /¿Cómo te pagó\? Efectivo/ })).toHaveAttribute('aria-expanded', 'false')
    await usuario.click(screen.getByRole('button', { name: 'Registrar pago' }))
    const ventana = screen.getByRole('dialog', { name: '¿Registrar el pago?' })
    expect(within(ventana).getByText('$ 45.000')).toBeInTheDocument()
    expect(within(ventana).getByText('Efectivo')).toBeInTheDocument()
    await usuario.click(within(ventana).getByRole('button', { name: 'Sí, registrar' }))
    expect(compras.registrarPagoManual).toHaveBeenCalledWith(42, 'efectivo')
  })

  it('el detalle muestra el descuento de cada producto y el total descontado', async () => {
    compras.obtenerPedidoAdmin.mockResolvedValue({
      ...detalle,
      total: '36000.00',
      descuento: '12000.00',
      items: [{ ...detalle.items[0], cantidad: 4, precio_unitario: '9000.00', precio_lista: '12000.00', descuento: 25 }],
    })
    enRuta(<DetallePedido />, '/admin/pedidos/42')
    expect(await screen.findByText('Con $ 12.000 de descuento')).toBeInTheDocument()
    expect(screen.getByText('-25%')).toBeInTheDocument()
    expect(screen.getByText('antes $ 12.000').tagName).toBe('S')
    expect(screen.getByText(/\$ 9\.000 c\/u/)).toBeInTheDocument()
  })

  it('lista los pedidos con su estado y filtra por estado', async () => {
    const usuario = userEvent.setup()
    enRuta(<GestionPedidos />)
    expect(await screen.findByText('SS-0042')).toBeInTheDocument()
    expect(screen.getByText('Pagado', { selector: 'span' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver el pedido SS-0042' })).toHaveAttribute('href', '/admin/pedidos/42')

    await usuario.click(screen.getByRole('button', { name: /Filtrar/ }))
    await usuario.click(screen.getByRole('button', { name: 'En producción' }))
    expect(compras.obtenerPedidosAdmin).toHaveBeenLastCalledWith('en_produccion', '', '')
  })

  it('filtra por fecha con los campos Desde y Hasta y se pueden quitar', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-30T15:00:00Z'))
    const usuario = userEvent.setup()
    enRuta(<GestionPedidos />)
    await screen.findByText('SS-0042')
    await usuario.click(screen.getByRole('button', { name: /Filtrar/ }))
    await usuario.click(screen.getByRole('button', { name: /"Desde", ahora Cualquier día/ }))
    await usuario.click(screen.getByRole('button', { name: '10 de diciembre' }))
    expect(compras.obtenerPedidosAdmin).toHaveBeenLastCalledWith('', '2026-12-10', '')
    await usuario.click(screen.getByRole('button', { name: /"Hasta", ahora Cualquier día/ }))
    expect(screen.getByRole('button', { name: '9 de diciembre' })).toBeDisabled()
    await usuario.click(screen.getByRole('button', { name: '20 de diciembre' }))
    expect(compras.obtenerPedidosAdmin).toHaveBeenLastCalledWith('', '2026-12-10', '2026-12-20')
    await usuario.click(screen.getByRole('button', { name: 'Quitar fechas' }))
    expect(compras.obtenerPedidosAdmin).toHaveBeenLastCalledWith('', '', '')
    vi.useRealTimers()
  })

  it('el detalle muestra el diseño para descargar y cambia el estado', async () => {
    compras.cambiarEstadoPedido.mockResolvedValue({ ...detalle, estado: 'en_produccion', siguientes_estados: ['listo', 'cancelado'] })
    const usuario = userEvent.setup()
    enRuta(<DetallePedido />, '/admin/pedidos/42')

    expect(await screen.findByRole('heading', { level: 1, name: 'SS-0042' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Descargar el diseño de Taza de cerámica/ })).toHaveAttribute('href', detalle.items[0].diseno_url)
    expect(screen.getByText('Mercado Pago (pago 999)')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Pasar a «En producción»' }))
    expect(compras.cambiarEstadoPedido).toHaveBeenCalledWith(42, 'en_produccion', undefined)
    expect(await screen.findByText('Estado actualizado. Le avisamos al cliente por email.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Pasar a «En producción»' })).not.toBeInTheDocument()
  })

  it('al cancelar abre una ventana propia que pide el motivo', async () => {
    compras.cambiarEstadoPedido.mockResolvedValue({ ...detalle, estado: 'cancelado', motivo_cancelacion: 'Sin stock del color', siguientes_estados: [] })
    const usuario = userEvent.setup()
    enRuta(<DetallePedido />, '/admin/pedidos/42')
    await usuario.click(await screen.findByRole('button', { name: 'Pasar a «Cancelado»' }))
    const ventana = screen.getByRole('dialog', { name: '¿Cancelar el pedido SS-0042?' })
    // Sin motivo no cancela.
    await usuario.click(within(ventana).getByRole('button', { name: 'Cancelar pedido' }))
    expect(within(ventana).getByRole('alert')).toHaveTextContent('Escribí el motivo')
    expect(compras.cambiarEstadoPedido).not.toHaveBeenCalled()
    await usuario.type(within(ventana).getByLabelText('Motivo de la cancelación'), 'Sin stock del color')
    await usuario.click(within(ventana).getByRole('button', { name: 'Cancelar pedido' }))
    expect(compras.cambiarEstadoPedido).toHaveBeenCalledWith(42, 'cancelado', 'Sin stock del color')
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByText('Este pedido está cancelado.')).toBeInTheDocument()
    expect(screen.getByText('Sin stock del color')).toBeInTheDocument()
  })

  it('«Volver» cierra la ventana sin cancelar', async () => {
    const usuario = userEvent.setup()
    enRuta(<DetallePedido />, '/admin/pedidos/42')
    await usuario.click(await screen.findByRole('button', { name: 'Pasar a «Cancelado»' }))
    await usuario.click(screen.getByRole('button', { name: 'Volver' }))
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(compras.cambiarEstadoPedido).not.toHaveBeenCalled()
  })
})

describe('Panel · arrepentimientos (etapa 2 · RF33)', () => {
  it('muestra los pendientes y deja aceptarlos', async () => {
    compras.obtenerArrepentimientosAdmin.mockResolvedValue([
      { id: 7, codigo: 'ARR-0007', pedido_codigo: 'SS-0042', nombre: 'Lucía', email: 'lucia@ejemplo.com', motivo: null, estado: 'pendiente', creado_en: '2026-12-07T15:30:00Z' },
    ])
    compras.cambiarEstadoArrepentimiento.mockResolvedValue({ estado: 'aceptado', pedido_estado: 'devuelto' })
    const usuario = userEvent.setup()
    enRuta(<GestionArrepentimientos />)
    expect(await screen.findByText('ARR-0007')).toBeInTheDocument()
    expect(screen.getByText(/Sin motivo/)).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Aceptar' }))
    // Primero pide confirmación con la ventana propia.
    expect(compras.cambiarEstadoArrepentimiento).not.toHaveBeenCalled()
    await usuario.click(screen.getByRole('button', { name: 'Sí, aceptar' }))
    expect(compras.cambiarEstadoArrepentimiento).toHaveBeenCalledWith(7, 'aceptado')
    expect(await screen.findByText('Aceptado')).toBeInTheDocument()
    expect(screen.getByText('El pedido SS-0042 quedó como «Devuelto».')).toBeInTheDocument()
  })
})
