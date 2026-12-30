import { afterEach, describe, expect, it, vi } from 'vitest'
import { activarVibracion, VIBRACION_MS } from '../src/utils/vibrarAlTocar.js'

let quitar = () => {}
afterEach(() => {
  quitar()
  document.body.innerHTML = ''
})

const montar = (html, vibrar = vi.fn()) => {
  document.body.innerHTML = html
  quitar = activarVibracion({ documento: document, navegador: { vibrate: vibrar } })
  return vibrar
}

describe('Vibración al tocar', () => {
  it('vibra 40 ms al tocar un botón, un enlace o lo que tenga adentro', () => {
    const vibrar = montar('<button id="b"><span id="dentro">Comprar</span></button><a id="a" href="/x">Ir</a>')
    document.getElementById('dentro').click()
    document.getElementById('a').addEventListener('click', (e) => e.preventDefault())
    document.getElementById('a').click()
    expect(VIBRACION_MS).toBe(40)
    expect(vibrar).toHaveBeenCalledTimes(2)
    expect(vibrar).toHaveBeenCalledWith(40)
  })

  it('vibra con casillas, opciones y pestañas', () => {
    const vibrar = montar('<input id="c" type="checkbox"><div id="t" role="tab">Pedidos</div>')
    document.getElementById('c').click()
    document.getElementById('t').click()
    expect(vibrar).toHaveBeenCalledTimes(2)
  })

  it('no vibra con texto común ni con un botón deshabilitado', () => {
    const vibrar = montar('<p id="p">Hola</p><button id="d" disabled>No</button>')
    document.getElementById('p').click()
    document.getElementById('d').click()
    expect(vibrar).not.toHaveBeenCalled()
  })

  it('en un celular sin vibración (iPhone) no hace nada y no rompe', () => {
    document.body.innerHTML = '<button id="b">Ok</button>'
    quitar = activarVibracion({ documento: document, navegador: {} })
    expect(() => document.getElementById('b').click()).not.toThrow()
  })
})
