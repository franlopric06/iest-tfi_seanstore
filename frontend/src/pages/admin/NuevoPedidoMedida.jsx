import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import Campo from '../../components/comunes/Campo.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import ItemPedidoMedida from '../../components/admin/ItemPedidoMedida.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerProductosAdmin } from '../../services/api.js'
import { crearPedidoMedida } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { ITEM_VACIO, cuerpoPedidoMedida, subtotalItems } from '../../utils/pedidoMedida.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO, opcionGrande } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.medida

const Tarjeta = ({ titulo, children }) => (
  <section className="grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
    <h2 className="text-lg">{titulo}</h2>
    {children}
  </section>
)

// /admin/pedidos/nuevo: pedido a medida después de charlar con el cliente por
// WhatsApp. Al crearlo, el cliente recibe el enlace para verlo y pagarlo.
const NuevoPedidoMedida = () => {
  const productos = useObtenerDatos(obtenerProductosAdmin)
  const [cliente, setCliente] = useState({ nombre: '', email: '', telefono: '' })
  const [entrega, setEntrega] = useState({ tipo: 'retiro', direccion: '', localidad: '', provincia: '', codigoPostal: '', costo: '' })
  const [items, setItems] = useState([{ ...ITEM_VACIO }])
  const [enviarEmail, setEnviarEmail] = useState(true)
  const [error, setError] = useState(null)
  const [creado, setCreado] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const lista = (productos.datos ?? []).filter((producto) => producto.activo !== false)
  const subtotal = subtotalItems(items)
  const total = subtotal + (entrega.tipo === 'envio' ? Number(entrega.costo) || 0 : 0)
  const campoCliente = (campo) => (evento) => setCliente({ ...cliente, [campo]: evento.target.value })
  const campoEntrega = (campo) => (evento) => setEntrega({ ...entrega, [campo]: evento.target.value })

  const enviar = async (evento) => {
    evento.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      setCreado(await crearPedidoMedida(cuerpoPedidoMedida({ cliente, entrega, items, enviarEmail })))
    } catch (errorPedido) {
      setError(errorPedido.message)
    } finally {
      setEnviando(false)
    }
  }

  if (creado) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-8">
        <div className="grid gap-4 rounded-marca bg-white p-6 shadow-tarjeta">
          <h1 className="text-2xl">{t.creado.replace('{codigo}', creado.codigo)}</h1>
          <p className="break-all rounded-marca bg-gris-claro/60 p-3 text-sm">{creado.enlace}</p>
          <p className="text-sm text-grafito">
            {creado.email_enviado ? textosPanelTienda.detalle.emailEnviado : textosPanelTienda.detalle.emailNoEnviado}
          </p>
          <Link to={`/admin/pedidos/${creado.id}`} className={`${BOTON_PRIMARIO} justify-self-start`}>{t.verPedido}</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-4xl px-5 py-8">
      <MetaPagina titulo={`${t.titulo} · Panel`} descripcion={t.bajada} indexar={false} />
      <Link to="/admin" className="mb-4 inline-flex min-h-11 items-center font-bold text-magenta underline-offset-4 hover:underline">← {textosPanelTienda.medida.cancelar}</Link>
      <h1 className="text-2xl md:text-3xl">{t.titulo}</h1>
      <p className="mb-6 mt-1 text-grafito">{t.bajada}</p>
      <form onSubmit={enviar} className="grid gap-5">
        <Tarjeta titulo={t.cliente}>
          <div className="grid items-start gap-4 md:grid-cols-3">
            <Campo id="medida-nombre" etiqueta={t.nombre} required maxLength={100} value={cliente.nombre} onChange={campoCliente('nombre')} />
            <Campo id="medida-email" etiqueta={t.email} ayuda={t.emailAyuda} type="email" required maxLength={120} value={cliente.email} onChange={campoCliente('email')} />
            <Campo id="medida-telefono" etiqueta={t.telefono} type="tel" required maxLength={25} value={cliente.telefono} onChange={campoCliente('telefono')} />
          </div>
        </Tarjeta>
        <Tarjeta titulo={t.productos}>
          {productos.cargando && <p className="text-sm text-grafito">{t.cargandoProductos}</p>}
          {items.map((item, indice) => (
            <ItemPedidoMedida
              key={indice}
              numero={indice + 1}
              item={item}
              productos={lista}
              puedeQuitar={items.length > 1}
              alCambiar={(nuevo) => setItems(items.map((actual, i) => (i === indice ? nuevo : actual)))}
              alQuitar={() => setItems(items.filter((_, i) => i !== indice))}
            />
          ))}
          {items.length < 10 && (
            <button type="button" onClick={() => setItems([...items, { ...ITEM_VACIO }])} className={`${BOTON_SECUNDARIO} justify-self-start`}>
              <Plus aria-hidden="true" size={18} />{t.agregarProducto}
            </button>
          )}
        </Tarjeta>
        <Tarjeta titulo={t.entrega}>
          <div className="grid gap-3 sm:grid-cols-2">
            {['retiro', 'envio'].map((tipo) => (
              <button key={tipo} type="button" aria-pressed={entrega.tipo === tipo} onClick={() => setEntrega({ ...entrega, tipo })} className={opcionGrande(entrega.tipo === tipo)}>
                <span className="font-titulos">{t[tipo]}</span>
              </button>
            ))}
          </div>
          {entrega.tipo === 'envio' && (
            <div className="grid items-start gap-4 md:grid-cols-2">
              <Campo id="medida-direccion" etiqueta={t.direccion} required maxLength={300} value={entrega.direccion} onChange={campoEntrega('direccion')} />
              <Campo id="medida-localidad" etiqueta={t.localidad} required maxLength={80} value={entrega.localidad} onChange={campoEntrega('localidad')} />
              <Campo id="medida-provincia" etiqueta={t.provincia} required maxLength={40} value={entrega.provincia} onChange={campoEntrega('provincia')} />
              <Campo id="medida-cp" etiqueta={t.codigoPostal} maxLength={10} value={entrega.codigoPostal} onChange={campoEntrega('codigoPostal')} />
              <Campo id="medida-costo" etiqueta={t.costoEnvio} type="number" min="0" step="0.01" value={entrega.costo} onChange={campoEntrega('costo')} />
            </div>
          )}
        </Tarjeta>
        <div className="grid gap-4 rounded-marca bg-white p-5 shadow-tarjeta">
          <p className="flex justify-between font-titulos text-xl"><span>{t.total}</span><span>{formatearPrecio(total)}</span></p>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={enviarEmail} onChange={(evento) => setEnviarEmail(evento.target.checked)} className="size-5 accent-violeta" />
            {t.enviarEmail}
          </label>
          {error && <p role="alert" className="text-sm font-bold text-error">{error}</p>}
          <button type="submit" disabled={enviando} className={`${BOTON_PRIMARIO} justify-self-start`}>
            {enviando ? t.creando : t.crear}
          </button>
        </div>
      </form>
    </section>
  )
}

export default NuevoPedidoMedida
