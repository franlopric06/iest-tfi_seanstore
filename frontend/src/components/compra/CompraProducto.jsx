import { useState } from 'react'
import { BotonWhatsApp } from '../tienda/BotonWhatsApp.jsx'
import { SelectorVariante } from '../tienda/SelectorVariante.jsx'
import OpcionDiseno from './OpcionDiseno.jsx'
import AgregarAlCarrito from './AgregarAlCarrito.jsx'
import Campo from '../comunes/Campo.jsx'
import { useSeleccionPedido } from '../../hooks/useSeleccionPedido.js'
import { armarMensajePedido } from '../../utils/whatsapp.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.diseno

// Reemplaza al pedido solo por WhatsApp de la etapa 1 (RF06, RF07): con diseño
// se compra online; sin diseño (o sin stock o sin precio) se consulta por WhatsApp.
const CompraProducto = ({ producto }) => {
  const seleccion = useSeleccionPedido(producto)
  const [opcion, setOpcion] = useState(null)
  const [idea, setIdea] = useState('')

  const sinStock = Number(producto.stock) === 0
  const sinPrecio = producto.precio === null || producto.precio === undefined
  const soloWhatsApp = sinStock || sinPrecio
  const faltaVariante = seleccion.faltaColor || seleccion.faltaTalle
  const mensaje = `${armarMensajePedido(producto, seleccion)}\n${t.lineaIdea.replace('{idea}', idea.trim() || t.ideaVacia)}`

  return (
    <div className="grid gap-5">
      <SelectorVariante
        colores={producto.colores}
        talles={producto.talles}
        color={seleccion.color}
        talle={seleccion.talle}
        cantidad={seleccion.cantidad}
        alElegirColor={seleccion.elegirColor}
        alElegirTalle={seleccion.elegirTalle}
        alCambiarCantidad={seleccion.cambiarCantidad}
      />

      {!soloWhatsApp && <OpcionDiseno opcion={opcion} alElegir={setOpcion} />}

      {!soloWhatsApp && opcion === 'tengo' && (
        <AgregarAlCarrito producto={producto} seleccion={seleccion} faltaVariante={faltaVariante} />
      )}

      {(soloWhatsApp || opcion === 'no') && (
        <div className="grid gap-4">
          <Campo
            id="idea-diseno"
            etiqueta={t.idea}
            ayuda={t.ideaAyuda}
            multilinea
            maxLength={500}
            value={idea}
            onChange={(evento) => setIdea(evento.target.value)}
          />
          <div className="justify-self-start">
            <BotonWhatsApp mensaje={mensaje} sinStock={sinStock} deshabilitado={faltaVariante} />
          </div>
        </div>
      )}

      {(seleccion.avisoColor || seleccion.avisoTalle) && (
        <div className="grid gap-1">
          {seleccion.avisoColor && <p className="text-sm text-grafito">{seleccion.avisoColor}</p>}
          {seleccion.avisoTalle && <p className="text-sm text-grafito">{seleccion.avisoTalle}</p>}
        </div>
      )}
    </div>
  )
}

export default CompraProducto
