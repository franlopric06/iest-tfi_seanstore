import { afterEach, describe, expect, it, vi } from 'vitest'
import { registrarServiceWorker } from '../src/utils/registrarServiceWorker.js'

// Navegador falso: solo lo que usa registrarServiceWorker.
const navegadorCon = (registrar) => ({ serviceWorker: { register: registrar } })

afterEach(() => vi.restoreAllMocks())

describe('Aplicación instalable (PWA)', () => {
  it('en la página publicada registra el service worker de la raíz', async () => {
    const registrar = vi.fn().mockResolvedValue({})
    const registrado = await registrarServiceWorker({ produccion: true, navegador: navegadorCon(registrar) })
    expect(registrar).toHaveBeenCalledWith('/sw.js', { scope: '/' })
    expect(registrado).toBe(true)
  })

  it('mientras se programa no lo registra, para no ver cambios viejos', async () => {
    const registrar = vi.fn()
    const registrado = await registrarServiceWorker({ produccion: false, navegador: navegadorCon(registrar) })
    expect(registrar).not.toHaveBeenCalled()
    expect(registrado).toBe(false)
  })

  it('en un navegador sin service workers la tienda funciona igual', async () => {
    const registrado = await registrarServiceWorker({ produccion: true, navegador: {} })
    expect(registrado).toBe(false)
  })

  it('si el registro falla, no rompe la página', async () => {
    const registrar = vi.fn().mockRejectedValue(new Error('sin permiso'))
    const registrado = await registrarServiceWorker({ produccion: true, navegador: navegadorCon(registrar) })
    expect(registrado).toBe(false)
  })
})
