import { describe, expect, it, vi } from 'vitest'
import { armarPendientes, subirPendientes } from '../src/utils/fotosPendientes.js'

const avisos = { faltaArchivo: 'falta', archivoTipo: 'tipo', archivoGrande: 'grande' }
const archivo = (nombre, type = 'image/png', size = 1000) => new File([new Uint8Array(size)], nombre, { type })

describe('Fotos pendientes del panel', () => {
  it('separa las fotos que sirven de las que no, con el motivo', () => {
    const { validas, descartadas } = armarPendientes(
      [archivo('a.png'), archivo('b.gif', 'image/gif'), archivo('c.jpg', 'image/jpeg', 3 * 1024 * 1024)],
      avisos
    )
    expect(validas).toHaveLength(1)
    expect(validas[0]).toMatchObject({ alt: '', generadaConIA: false })
    expect(descartadas).toEqual([{ nombre: 'b.gif', problema: 'tipo' }, { nombre: 'c.jpg', problema: 'grande' }])
  })

  it('sube de a una, usa el nombre del producto si falta la descripción y devuelve las que fallaron', async () => {
    const { validas } = armarPendientes([archivo('a.png'), archivo('b.png'), archivo('c.png')], avisos)
    validas[0].alt = 'Taza de frente'
    validas[2].generadaConIA = true
    const subir = vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('no')).mockResolvedValueOnce({})
    const avance = vi.fn()
    const fallidas = await subirPendientes(validas, subir, 'Taza', avance)
    expect(subir.mock.calls.map(([foto]) => [foto.alt, foto.generadaConIA])).toEqual([['Taza de frente', false], ['Taza', false], ['Taza', true]])
    expect(fallidas.map((foto) => foto.archivo.name)).toEqual(['b.png'])
    expect(avance.mock.calls.map(([numero]) => numero)).toEqual([1, 2, 3])
  })
})
