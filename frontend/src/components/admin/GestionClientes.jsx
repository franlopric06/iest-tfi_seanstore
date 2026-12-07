import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerClientesAdmin } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { formatearFecha } from '../../utils/fechas.js'
import { CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.clientes

const sinTildes = (texto) => String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Pestaña Clientes: quién se registró, cuántas compras hizo y cuánto gastó.
const GestionClientes = () => {
  const { cargando, datos, error, reintentar } = useObtenerDatos(obtenerClientesAdmin)
  const [buscar, setBuscar] = useState('')

  if (cargando) return <Cargando etiqueta={t.cargando} cantidad={3} />
  if (error) return <MensajeError alReintentar={reintentar} />

  const filtro = sinTildes(buscar.trim())
  const clientes = datos.filter((cliente) => !filtro || sinTildes(`${cliente.nombre} ${cliente.email}`).includes(filtro))

  return (
    <div className="grid gap-4 pt-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg">{t.titulo}</h2>
          <p className="text-sm text-grafito">{t.bajada} {t.cantidad.replace('{cantidad}', datos.length)}</p>
        </div>
        <div className="grid w-full max-w-xs gap-1">
          <label htmlFor="buscar-clientes" className="text-sm font-bold">{t.buscar}</label>
          <input id="buscar-clientes" type="search" value={buscar} onChange={(evento) => setBuscar(evento.target.value)} className={CAMPO} />
        </div>
      </div>
      {clientes.length === 0 ? (
        <p className="py-6 text-grafito">{t.vacio}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-gris-claro">
                {[t.nombre, t.email, t.telefono, t.alta, t.pedidos, t.gastado].map((titulo) => (
                  <th key={titulo} scope="col" className="py-2 pr-3">{titulo}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id} className="border-b border-gris-claro">
                  <td className="py-2 pr-3 font-bold">{cliente.nombre}</td>
                  <td className="py-2 pr-3"><a href={`mailto:${cliente.email}`} className="text-magenta underline">{cliente.email}</a></td>
                  <td className="py-2 pr-3">
                    {cliente.telefono ? (
                      <a
                        href={`https://wa.me/${cliente.telefono.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t.escribir.replace('{nombre}', cliente.nombre)}
                        className="inline-flex min-h-11 items-center gap-1 text-whatsapp-texto underline"
                      >
                        <MessageCircle aria-hidden="true" size={14} />{cliente.telefono}
                      </a>
                    ) : '—'}
                  </td>
                  <td className="py-2 pr-3">{formatearFecha(cliente.creado_en)}</td>
                  <td className="py-2 pr-3">{cliente.pedidos}</td>
                  <td className="py-2 pr-3">{formatearPrecio(cliente.total_gastado)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default GestionClientes
