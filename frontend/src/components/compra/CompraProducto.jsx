import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { BotonWhatsApp } from '../tienda/BotonWhatsApp.jsx'
import { SelectorVariante } from '../tienda/SelectorVariante.jsx'
import AgregarAlCarrito from './AgregarAlCarrito.jsx'
import Campo from '../comunes/Campo.jsx'
import { useSeleccionPedido } from '../../hooks/useSeleccionPedido.js'
import { armarMensajePedido } from '../../utils/whatsapp.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.diseno
const tp = textosCompra.producto

// Compra en el detalle (etapa 2). Dos tipos de producto:
// - con diseño del catálogo: se elige color/talle y se agrega directo al carrito;
// - personalizable: además hay que subir el diseño.
// En los dos queda la consulta por WhatsApp (sin diseño, otro diseño, sin stock).
const CompraProducto = ({ producto }) => {
  const seleccion = useSeleccionPedido(producto)
  const [consultaAbierta, setConsultaAbierta] = useState(false)
  const [idea, setIdea] = useState('')

  const personalizable = Boolean(producto.personalizable)
  const sinStock = Number(producto.stock) === 0
  const sinPrecio = producto.precio === null || producto.precio === undefined
  const soloWhatsApp = sinStock || sinPrecio
  const faltaVariante = seleccion.faltaColor || seleccion.faltaTalle
  const mensaje = `${armarMensajePedido(producto, seleccion)}\n${t.lineaIdea.replace('{idea}', idea.trim() || t.ideaVacia)}`
  const mostrarConsulta = soloWhatsApp || consultaAbierta
  const quedanPocas = !seleccion.sinStockElegido && seleccion.stockElegido !== null && seleccion.stockElegido <= 5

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
        maximo={seleccion.maximo}
        colorConStock={seleccion.colorConStock}
        talleConStock={seleccion.talleConStock}
      />

      {(seleccion.avisoColor || seleccion.avisoTalle) && (
        <div className="grid gap-1">
          {seleccion.avisoColor && <p className="text-sm text-grafito">{seleccion.avisoColor}</p>}
          {seleccion.avisoTalle && <p className="text-sm text-grafito">{seleccion.avisoTalle}</p>}
        </div>
      )}

      {!soloWhatsApp && seleccion.sinStockElegido && (
        <p role="status" className="text-sm font-bold text-error">{tp.sinStockVariante}</p>
      )}
      {!soloWhatsApp && quedanPocas && (
        <p className="text-sm font-bold text-violeta">
          {tp.quedan.replace('{cantidad}', seleccion.stockElegido)}
        </p>
      )}

      {!soloWhatsApp && (
        <AgregarAlCarrito
          producto={producto}
          seleccion={seleccion}
          faltaVariante={faltaVariante}
          conDiseno={personalizable}
        />
      )}

      {!soloWhatsApp && (
        <button
          type="button"
          onClick={() => setConsultaAbierta((abierta) => !abierta)}
          aria-expanded={consultaAbierta}
          aria-controls="consulta-whatsapp"
          className="flex min-h-11 items-center gap-2 justify-self-start text-left text-sm font-titulos text-violeta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
        >
          {consultaAbierta ? tp.cerrarConsulta : personalizable ? tp.consultaPersonalizable : tp.consultaDiseno}
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 transition-transform ${consultaAbierta ? 'rotate-180' : ''}`}
          />
        </button>
      )}

      {mostrarConsulta && (
        <div id="consulta-whatsapp" className="grid gap-4 rounded-marca border border-gris-claro bg-white p-4">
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
    </div>
  )
}

export default CompraProducto
