import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'

const cuentas = vi.hoisted(() => ({ crearCuenta: vi.fn(), ingresarCliente: vi.fn() }))
vi.mock('../src/services/cuentas.js', () => cuentas)

const { default: Acceso } = await import('../src/pages/cuenta/Acceso.jsx')
const { guardarSesionCliente } = await import('../src/utils/sesionCliente.js')

const montar = (ruta = '/ingresar') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/ingresar" element={<Acceso modo="ingresar" />} />
        <Route path="/crear-cuenta" element={<Acceso modo="crear" />} />
        <Route path="/mi-cuenta" element={<h1>Mi cuenta de prueba</h1>} />
        <Route path="/checkout" element={<h1>Checkout de prueba</h1>} />
        <Route path="/admin" element={<h1>Panel de prueba</h1>} />
      </Routes>
    </MemoryRouter>,
  )

// Token de mentira que vence en una hora (solo lo lee el navegador).
const tokenFalso = () => `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.y`

beforeEach(() => {
  cuentas.crearCuenta.mockReset().mockResolvedValue({})
  cuentas.ingresarCliente.mockReset().mockResolvedValue({})
})
afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

describe('Cuentas de clientes (etapa 2)', () => {
  it('el ojito muestra y oculta la contraseña', async () => {
    const usuario = userEvent.setup()
    montar()
    const campo = screen.getByLabelText('Contraseña')
    expect(campo).toHaveAttribute('type', 'password')
    await usuario.click(screen.getByRole('button', { name: 'Mostrar contraseña' }))
    expect(campo).toHaveAttribute('type', 'text')
    await usuario.click(screen.getByRole('button', { name: 'Ocultar contraseña' }))
    expect(campo).toHaveAttribute('type', 'password')
  })

  it('ingresa y vuelve a donde estaba (solo rutas de la tienda)', async () => {
    const usuario = userEvent.setup()
    montar('/ingresar?volver=/checkout')
    await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'una clave larga')
    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(cuentas.ingresarCliente).toHaveBeenCalledWith('lucia@ejemplo.com', 'una clave larga')
    expect(await screen.findByRole('heading', { name: 'Checkout de prueba' })).toBeInTheDocument()
  })

  it('con los datos del negocio lleva al panel', async () => {
    cuentas.ingresarCliente.mockResolvedValue({ admin: true })
    const usuario = userEvent.setup()
    montar()
    await usuario.type(screen.getByLabelText('Email'), 'admin@seanstore.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'clave del panel')
    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('heading', { name: 'Panel de prueba' })).toBeInTheDocument()
  })

  it('no sigue un "volver" a otro sitio', async () => {
    const usuario = userEvent.setup()
    montar('/ingresar?volver=//sitio-malo.com')
    await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'una clave larga')
    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('heading', { name: 'Mi cuenta de prueba' })).toBeInTheDocument()
  })

  it('al crear la cuenta revisa la contraseña y que coincidan', async () => {
    const usuario = userEvent.setup()
    montar('/crear-cuenta')
    await usuario.type(screen.getByLabelText('Nombre y apellido'), 'Lucía Gómez')
    await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'corta')
    await usuario.click(screen.getByRole('button', { name: 'Crear mi cuenta' }))
    expect(screen.getByText('La contraseña tiene que tener al menos 8 caracteres')).toBeInTheDocument()

    await usuario.clear(screen.getByLabelText('Contraseña'))
    await usuario.type(screen.getByLabelText('Contraseña'), 'una clave larga')
    await usuario.type(screen.getByLabelText('Repetí la contraseña'), 'otra clave')
    await usuario.click(screen.getByRole('button', { name: 'Crear mi cuenta' }))
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(cuentas.crearCuenta).not.toHaveBeenCalled()
  })

  it('muestra el error del servidor con palabras claras', async () => {
    cuentas.ingresarCliente.mockRejectedValue(Object.assign(new Error('x'), { status: 401 }))
    const usuario = userEvent.setup()
    montar()
    await usuario.type(screen.getByLabelText('Email'), 'lucia@ejemplo.com')
    await usuario.type(screen.getByLabelText('Contraseña'), 'mala')
    await usuario.click(screen.getByRole('button', { name: 'Ingresar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email o contraseña incorrectos.')
  })

  it('con la sesión iniciada, /ingresar lleva a Mi cuenta', async () => {
    guardarSesionCliente({ token: tokenFalso(), usuario: { id: 1, nombre: 'Lucía', email: 'l@e.com' } })
    montar()
    expect(await screen.findByRole('heading', { name: 'Mi cuenta de prueba' })).toBeInTheDocument()
  })
})
