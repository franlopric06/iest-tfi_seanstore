import { describe, expect, it } from 'vitest'
import { hayQueVaciar } from '../src/utils/duenoCarrito.js'

describe('De quién es el carrito', () => {
  it('se vacía al cerrar sesión, al cambiar de cuenta o al entrar el administrador', () => {
    expect(hayQueVaciar('cliente-3', 'invitado')).toBe(true)
    expect(hayQueVaciar('cliente-3', 'cliente-8')).toBe(true)
    expect(hayQueVaciar('cliente-3', 'admin')).toBe(true)
    expect(hayQueVaciar('invitado', 'admin')).toBe(true)
    expect(hayQueVaciar('admin', 'invitado')).toBe(true)
  })

  it('se conserva si un invitado ingresa a su cuenta o si no cambió nada', () => {
    expect(hayQueVaciar('invitado', 'cliente-3')).toBe(false)
    expect(hayQueVaciar('cliente-3', 'cliente-3')).toBe(false)
  })
})
