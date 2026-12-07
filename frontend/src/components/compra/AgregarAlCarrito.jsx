import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import SubirDiseno from './SubirDiseno.jsx'
import Campo from '../comunes/Campo.jsx'
import useCarrito from '../../hooks/useCarrito.js'
import textosCompra from '../../data/textosCompra.js'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'

const t = textosCompra

// Camino "Tengo mi diseño": subir la imagen, una nota opcional y agregar al carrito.
const AgregarAlCarrito = ({ producto, seleccion, faltaVariante }) => {
  const { agregar } = useCarrito()
  const [diseno, setDiseno] = useState(null)
  const [nota, setNota] = useState('')
  const [agregado, setAgregado] = useState(false)

  const alAgregar = () => {
    agregar({
      slug: producto.slug,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      foto: producto.fotos?.[0] ?? producto.foto ?? null,
      stock: Number(producto.stock),
      talle: seleccion.talle,
      color: seleccion.color,
      cantidad: seleccion.cantidad,
      disenoUrl: diseno.url,
      disenoNombre: diseno.nombre,
      nota: nota.trim(),
    })
    setAgregado(true)
  }

  return (
    <div className="grid gap-4">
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
      <div className="grid justify-items-start gap-2">
        <button type="button" onClick={alAgregar} disabled={!diseno || faltaVariante} className={BOTON_PRIMARIO}>
          <ShoppingBag aria-hidden="true" className="h-5 w-5" />
          {t.carrito.agregar}
        </button>
        {!diseno && <p className="text-sm text-grafito">{t.carrito.faltaDiseno}</p>}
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
