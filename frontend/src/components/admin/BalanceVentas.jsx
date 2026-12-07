import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import GraficoIngresos from './GraficoIngresos.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerBalance } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { rangoRapido, serieIngresos } from '../../utils/balance.js'
import { CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance

const Cifra = ({ titulo, valor, detalle, destacada = false }) => (
  <div className={`rounded-marca p-4 ${destacada ? 'bg-violeta text-white' : 'border border-gris-claro bg-white'}`}>
    <p className={`text-sm ${destacada ? 'text-white/80' : 'text-grafito'}`}>{titulo}</p>
    <p className={`font-titulos text-2xl ${destacada ? 'text-white' : 'text-violeta'}`}>{valor}</p>
    {detalle && <p className={`text-xs ${destacada ? 'text-white/80' : 'text-grafito'}`}>{detalle}</p>}
  </div>
)

const nombreMedio = (fila) =>
  fila.metodo_pago === 'manual'
    ? `${textosPanelTienda.medios[fila.medio] ?? fila.medio} (${textosPanelTienda.pedidos.manual.toLowerCase()})`
    : t.medios[fila.medio] ?? fila.medio

const Resultado = ({ balance }) => {
  const serie = serieIngresos(balance.por_dia, balance.desde, balance.hasta)
  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Cifra titulo={t.ingresos} valor={formatearPrecio(balance.ingresos)} detalle={balance.envios > 0 ? `${t.envios}: ${formatearPrecio(balance.envios)}` : null} destacada />
        <Cifra titulo={t.pedidos} valor={balance.pedidos} />
        <Cifra titulo={t.ticket} valor={formatearPrecio(balance.ticket_promedio)} />
        <Cifra
          titulo={t.pendientes}
          valor={formatearPrecio(balance.pendientes.importe)}
          detalle={t.pendientesDetalle.replace('{cantidad}', balance.pendientes.pedidos).replace('{importe}', formatearPrecio(balance.pendientes.importe))}
        />
      </div>
      {balance.pedidos === 0 ? (
        <p className="rounded-marca bg-gris-claro/50 p-4 text-grafito">{t.sinVentas}</p>
      ) : (
        <>
          <div className="rounded-marca border border-gris-claro bg-white p-4">
            <GraficoIngresos serie={serie} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-marca border border-gris-claro bg-white p-4">
              <h3 className="mb-2 text-base">{t.productos}</h3>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gris-claro">
                    <th scope="col" className="py-1">{t.producto}</th>
                    <th scope="col" className="py-1 text-right">{t.unidadesCorto}</th>
                    <th scope="col" className="py-1 text-right">{t.ingresosCorto}</th>
                  </tr>
                </thead>
                <tbody>
                  {balance.productos.map((producto) => (
                    <tr key={producto.producto_id} className="border-b border-gris-claro">
                      <td className="py-1 pr-2">{producto.nombre}</td>
                      <td className="py-1 text-right">{producto.unidades}</td>
                      <td className="py-1 text-right">{formatearPrecio(producto.ingresos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-marca border border-gris-claro bg-white p-4">
              <h3 className="mb-2 text-base">{t.porMedio}</h3>
              <ul className="grid gap-3 text-sm">
                {balance.por_medio.map((fila) => (
                  <li key={`${fila.metodo_pago}-${fila.medio}`} className="grid gap-1">
                    <span className="flex justify-between gap-2"><span>{nombreMedio(fila)} · {fila.pedidos}</span><strong>{formatearPrecio(fila.ingresos)}</strong></span>
                    <span aria-hidden="true" className="h-2 rounded-full bg-gris-claro">
                      <span className="block h-2 rounded-full bg-magenta" style={{ width: `${(fila.ingresos / balance.ingresos) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// Pestaña Balance (RF40): cuánto se vendió en un rango de fechas.
const BalanceVentas = () => {
  const [rango, setRango] = useState(() => rangoRapido('mes'))
  const { cargando, datos, error, reintentar } = useObtenerDatos(() => obtenerBalance(rango.desde, rango.hasta), [rango.desde, rango.hasta])

  return (
    <div className="grid gap-4 pt-4">
      <div>
        <h2 className="text-lg">{t.titulo}</h2>
        <p className="text-sm text-grafito">{t.bajada}</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {Object.entries(t.rapidos).map(([clave, texto]) => (
          <button key={clave} type="button" onClick={() => setRango(rangoRapido(clave))} className="min-h-11 rounded-marca border border-gris-claro px-3 text-sm font-bold text-violeta hover:border-violeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta">
            {texto}
          </button>
        ))}
        <div className="grid gap-1">
          <label htmlFor="balance-desde" className="text-sm font-bold">{t.desde}</label>
          <input id="balance-desde" type="date" value={rango.desde} max={rango.hasta} onChange={(evento) => evento.target.value && setRango({ ...rango, desde: evento.target.value })} className={CAMPO} />
        </div>
        <div className="grid gap-1">
          <label htmlFor="balance-hasta" className="text-sm font-bold">{t.hasta}</label>
          <input id="balance-hasta" type="date" value={rango.hasta} min={rango.desde} onChange={(evento) => evento.target.value && setRango({ ...rango, hasta: evento.target.value })} className={CAMPO} />
        </div>
      </div>
      {cargando ? <Cargando etiqueta={t.cargando} cantidad={2} /> : error ? <MensajeError alReintentar={reintentar} /> : <Resultado balance={datos} />}
    </div>
  )
}

export default BalanceVentas
