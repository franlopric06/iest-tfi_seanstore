import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import TarjetaProducto from '../src/components/tienda/TarjetaProducto.jsx'
import formatearPrecio from '../src/utils/formatearPrecio.js'

const producto = {
  codigo: 'TAZ-001',
  slug: 'taza-ceramica',
  nombre: 'Taza de cerámica',
  categoria: { slug: 'tazas-termos', nombre: 'Tazas y termos' },
  talles: ['Talle único'],
  colores: ['Blanco'],
  descripcion: 'Taza para sublimación con tu diseño.',
  precio: '12000.00',
  stock: 5,
  personalizable: true,
  foto: { url: '/img/productos/taza-ceramica.webp', alt: 'Taza de cerámica lista para personalizar', generada_con_ia: true },
}

const armar = (mostrar) =>
  render(
    <MemoryRouter>
      <TarjetaProducto producto={mostrar ?? producto} />
    </MemoryRouter>,
  )

afterEach(cleanup)

const conVarias = {
  ...producto,
  fotos: [
    { url: '/img/productos/taza-ceramica.webp', alt: 'Taza de frente', generada_con_ia: true },
    { url: '/img/productos/taza-lado.webp', alt: 'Taza de costado', generada_con_ia: false },
    { url: '/img/productos/taza-mano.webp', alt: 'Taza en la mano', generada_con_ia: false },
  ],
}

describe('TarjetaProducto · pasada de tinta', () => {
  it('las rayas quedan dentro de la foto (recortadas) hasta pasar el mouse', () => {
    armar()
    const rayas = document.querySelector('.-skew-x-12')
    expect(rayas.parentElement).toHaveClass('overflow-hidden')
  })
})

describe('TarjetaProducto · con descuento', () => {
  it('muestra el porcentaje sobre la foto, el precio de antes tachado, el de ahora y hasta cuándo', () => {
    armar({ ...producto, precio: '9600.00', precio_anterior: '12000.00', descuento: 20, descuento_hasta: '2027-01-06' })
    expect(screen.getByText('-20%')).toBeInTheDocument()
    expect(screen.getByText('$ 12.000').closest('s')).not.toBeNull()
    expect(screen.getByText('$ 9.600')).toBeInTheDocument()
    expect(screen.getByText('Hasta el 06/01')).toBeInTheDocument()
    expect(screen.getByText('Antes')).toBeInTheDocument()
    // Solo palabras, sin recuadro (no tienen que parecer botones).
    expect(screen.getByText('Antes').className).not.toMatch(/bg-|rounded/)
    expect(screen.getByText('Ahora').className).not.toMatch(/bg-|rounded/)
    expect(screen.getByText('Ahora')).toBeInTheDocument()
  })

  it('sin descuento no muestra precio tachado ni porcentaje', () => {
    armar()
    expect(screen.queryByText('Antes')).not.toBeInTheDocument()
    expect(screen.queryByText('Ahora')).not.toBeInTheDocument()
    expect(screen.queryByText(/^-\d+%$/)).not.toBeInTheDocument()
    expect(document.querySelector('s')).toBeNull()
  })
})

describe('TarjetaProducto · varias fotos', () => {
  it('muestra todas las fotos, el contador y las flechas fuera del enlace', () => {
    armar(conVarias)
    expect(screen.getAllByRole('img')).toHaveLength(3)
    expect(screen.getByLabelText('Foto 1 de 3')).toBeInTheDocument()
    const anterior = screen.getByRole('button', { name: 'Foto anterior de Taza de cerámica' })
    expect(anterior).toBeDisabled()
    expect(anterior.closest('a')).toBeNull()
  })

  it('con la flecha pasa a la siguiente y al deslizar se actualiza el contador', () => {
    armar(conVarias)
    fireEvent.click(screen.getByRole('button', { name: 'Foto siguiente de Taza de cerámica' }))
    expect(screen.getByLabelText('Foto 2 de 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Foto anterior de Taza de cerámica' })).toBeEnabled()

    // Deslizar con el dedo hasta la tercera (la tira mide 200 px de ancho).
    const tira = screen.getByRole('img', { name: 'Taza en la mano' }).closest('.snap-x')
    Object.defineProperty(tira, 'clientWidth', { value: 200, configurable: true })
    tira.scrollLeft = 400
    fireEvent.scroll(tira)
    expect(screen.getByLabelText('Foto 3 de 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Foto siguiente de Taza de cerámica' })).toBeDisabled()
  })

  it('con una sola foto no muestra contador ni flechas', () => {
    armar()
    expect(screen.queryByLabelText(/Foto 1 de/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('TarjetaProducto · tarjeta de producto', () => {
  it('etapa 2 · un producto con diseño del catálogo no dice "Personalizable"', () => {
    armar({ ...producto, personalizable: false })
    expect(screen.queryByText('Personalizable')).not.toBeInTheDocument()
  })

  it('R5 · muestra la foto principal, "Personalizable", el nombre y enlaza al detalle', () => {
    armar()

    const imagen = screen.getByRole('img', { name: producto.foto.alt })
    expect(imagen).toHaveAttribute('src', producto.foto.url)
    expect(imagen).toHaveAttribute('loading', 'lazy')
    expect(imagen).toHaveAttribute('decoding', 'async')
    expect(imagen).toHaveAttribute('width', '1024')
    expect(imagen).toHaveAttribute('height', '1024')
    expect(screen.getByText('Personalizable')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /taza de cerámica/i })).toHaveAttribute('href', '/producto/taza-ceramica')
  })

  it('R5 · muestra el precio con el formato $ 12.000 aunque llegue como texto de la API', () => {
    armar()

    expect(screen.getByText('$ 12.000')).toBeInTheDocument()
  })

  it('R5 · en celular la tarjeta es angosta: dato con p-3, precio text-lg y etiqueta menor, y en compu queda como ahora', () => {
    armar()

    expect(screen.getByText('Personalizable')).toHaveClass(
      'px-2',
      'py-0.5',
      'md:px-3',
      'md:py-1',
    )
    expect(screen.getByText('$ 12.000')).toHaveClass('text-lg', 'md:text-2xl')
    expect(screen.getByText('$ 12.000').closest('div')).toHaveClass('p-3', 'md:p-4')
  })

  it('R18 · con stock 0 muestra la etiqueta "Sin stock"', () => {
    armar({ ...producto, stock: 0 })

    expect(screen.getByText('Sin stock')).toBeInTheDocument()
  })

  it('R18 · con stock mayor a 0 no muestra "Sin stock"', () => {
    armar()

    expect(screen.queryByText('Sin stock')).not.toBeInTheDocument()
  })
})

describe('TarjetaProducto · sin fotos (R13)', () => {
  it('R13 · sin foto muestra un recuadro con el nombre del producto', () => {
    armar({ ...producto, foto: null })

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByTestId('sin-foto-tarjeta')).toHaveTextContent(producto.nombre)
  })
})

describe('TarjetaProducto · leyenda generado con IA (R12)', () => {
  it('R12 · con generada_con_ia true muestra la leyenda sobre la foto', () => {
    armar({ ...producto, foto: { ...producto.foto, generada_con_ia: true } })

    expect(screen.getByText('«Generado con IA»')).toBeInTheDocument()
  })

  it('R12 · con generada_con_ia false no muestra la leyenda', () => {
    armar({ ...producto, foto: { ...producto.foto, generada_con_ia: false } })

    expect(screen.queryByText('«Generado con IA»')).not.toBeInTheDocument()
  })
})

describe('formatearPrecio · precio en formato argentino', () => {
  it('convierte el texto "12000.00" que manda la API en $ 12.000', () => {
    expect(formatearPrecio('12000.00')).toBe('$ 12.000')
  })

  it('formatea 12000 numérico como $ 12.000', () => {
    expect(formatearPrecio(12000)).toBe('$ 12.000')
  })

  it('formatea $ 7.500', () => {
    expect(formatearPrecio(7500)).toBe('$ 7.500')
  })

  it('formatea $ 359,50 con los centavos', () => {
    expect(formatearPrecio(359.5)).toBe('$ 359,50')
  })

  it('sin precio devuelve null', () => {
    expect(formatearPrecio(null)).toBeNull()
  })
})
