import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import SubirDiseno from './SubirDiseno.jsx'
import Campo from '../comunes/Campo.jsx'
import useCarrito from '../../hooks/useCarrito.js'
import textosCompra from '../../data/textosCompra.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'

const t = textosCompra

// Agrega el producto al carrito. Un producto personalizable pide subir el
// diseño y deja una nota; un producto con diseño del catálogo se agrega directo.
const AgregarAlCarrito = ({ producto, seleccion, faltaVariante, conDiseno }) => {
  const { agregar } = useCarrito()
  const [diseno, setDiseno] = useState(null)
  const [nota, setNota] = useState('')
  const [agregado, setAgregado] = useState(false)

  const faltaDiseno = conDiseno && !diseno
  const deshabilitado = faltaDiseno || faltaVariante || seleccion.sinStockElegido

  const alAgregar = () => {
    agregar({
      slug: producto.slug,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      foto: producto.fotos?.[0] ?? producto.foto ?? null,
      stock: Number(seleccion.stockElegido ?? producto.stock),
      talle: seleccion.talle,
      color: seleccion.color,
      cantidad: seleccion.cantidad,
      disenoUrl: conDiseno ? diseno.url : null,
      disenoNombre: conDiseno ? diseno.nombre : null,
      nota: conDiseno ? nota.trim() : '',
    })
    setAgregado(true)
  }

  return (
    <div className="grid gap-4">
      {conDiseno && (
        <>
          <SubirDiseno
            diseno={diseno}
            alSubir={(nuevo) => {
              setDiseno(nuevo)
              setAgregado(false)
            }}
          />
          <Campo
            id="nota-diseno"
            etiqueta={t.diseno.nota}
            ayuda={t.diseno.notaAyuda}
            multilinea
            maxLength={500}
            value={nota}
            onChange={(evento) => setNota(evento.target.value)}
          />
        </>
      )}
      <div className="grid justify-items-start gap-2">
        <button type="button" onClick={alAgregar} disabled={deshabilitado} className={BOTON_PRIMARIO}>
          <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          {t.carrito.agregar}
        </button>
        {faltaDiseno && <p className="text-sm text-grafito">{t.carrito.faltaDiseno}</p>}
        <p role="status" className="text-sm font-bold text-exito">
          {agregado && (
            <>
              {t.carrito.agregado}{' '}
              <Link to="/carrito" className="text-magenta underline">
                {t.carrito.verCarrito}
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  )
}

export default AgregarAlCarrito
