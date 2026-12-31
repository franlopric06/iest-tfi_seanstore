import { useState } from 'react'
import { Link } from 'react-router-dom'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import EtiquetaEstado from '../compra/EtiquetaEstado.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerPedidosAdmin } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import MenuFiltros from '../comunes/MenuFiltros.jsx'
import CamposFecha from './CamposFecha.jsx'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'
import { Plus } from 'lucide-react'
import { BOTON_PRIMARIO } from '../../utils/clasesTienda.js'

const t = textosCompra.panel.pedidos
const fecha = (valor) =>
  new Date(valor).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

// Pestaña Pedidos del panel (RF36): los pagados sin producir quedan arriba
// (el orden lo da la API) y se puede filtrar por estado y por fecha.
const GestionPedidos = () => {
  const [estado, setEstado] = useState('')
  const [fechas, setFechas] = useState({ desde: '', hasta: '' })
  const { cargando, datos: pedidos, error, reintentar } = useObtenerDatos(
    () => obtenerPedidosAdmin(estado, fechas.desde, fechas.hasta),
    [estado, fechas.desde, fechas.hasta]
  )
  const conFechas = Boolean(fechas.desde || fechas.hasta)

  return (
    <div className="grid gap-4 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
      <MenuFiltros
        alinear="izquierda"
        activos={(estado ? 1 : 0) + (conFechas ? 1 : 0)}
        secciones={[
          {
            id: 'estado',
            titulo: t.filtro,
            valor: estado,
            alCambiar: setEstado,
            opciones: [
              { valor: '', texto: t.todos },
              ...Object.entries(textosCompra.estados).map(([valor, texto]) => ({ valor, texto })),
            ],
          },
        ]}
      >
        <div className="grid gap-2">
          <p className="text-sm font-bold text-grafito">{textosPanelTienda.balance.calendario.fechaPedido}</p>
          <CamposFecha desde={fechas.desde} hasta={fechas.hasta} alCambiar={setFechas} alQuitar={() => setFechas({ desde: '', hasta: '' })} />
        </div>
      </MenuFiltros>
      <Link to="/admin/pedidos/nuevo" className={BOTON_PRIMARIO}>
        <Plus aria-hidden="true" size={18} />
        {textosPanelTienda.pedidos.nuevo}
      </Link>
      </div>
      {cargando ? (
        <Cargando etiqueta={t.cargando} cantidad={3} />
      ) : error ? (
        <MensajeError alReintentar={reintentar} />
      ) : pedidos?.length === 0 ? (
        <p className="py-6 text-grafito">{t.vacio}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[50rem] text-left text-sm">
            <thead>
              <tr className="border-b border-gris-claro">
                {[t.codigo, t.fecha, t.cliente, t.entrega, t.pago, t.total, t.descuento, t.estado, ''].map((titulo, indice) => (
                  <th key={indice} scope="col" className="py-2 pr-3">{titulo}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pedidos.map((pedido) => (
                <tr key={pedido.id} className="border-b border-gris-claro">
                  <td className="py-2 pr-3 font-titulos">
                    {pedido.codigo}
                    {pedido.origen === 'a_medida' && (
                      <span className="ml-2 whitespace-nowrap rounded-etiqueta bg-amarillo px-2 py-0.5 font-sans text-xs font-extrabold text-violeta">
                        {textosPanelTienda.pedidos.aMedida}
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-3">{fecha(pedido.creado_en)}</td>
                  <td className="py-2 pr-3">{pedido.nombre_cliente}</td>
                  <td className="py-2 pr-3">{t[pedido.tipo_entrega]}</td>
                  <td className="py-2 pr-3">{t[pedido.metodo_pago]}</td>
                  <td className="py-2 pr-3">{formatearPrecio(pedido.total)}</td>
                  <td className="py-2 pr-3">
                    {Number(pedido.descuento) > 0 ? (
                      <span className="whitespace-nowrap font-bold text-exito">-{formatearPrecio(pedido.descuento)}</span>
                    ) : (
                      <span className="text-grafito/70">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">{t.sinDescuento}</span>
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-3"><EtiquetaEstado estado={pedido.estado} metodoPago={pedido.metodo_pago} /></td>
                  <td className="py-2">
                    <Link
                      to={`/admin/pedidos/${pedido.id}`}
                      aria-label={t.verAccesible.replace('{codigo}', pedido.codigo)}
                      className="inline-flex min-h-11 items-center rounded-marca px-3 font-bold text-magenta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
                    >
                      {t.ver}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default GestionPedidos
