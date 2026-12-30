import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import GraficoIngresos from './GraficoIngresos.jsx'
import MenuFiltros from '../comunes/MenuFiltros.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerBalance } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { rangoRapido, serieIngresos } from '../../utils/balance.js'
import { CAMPO } from '../../utils/clasesTienda.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance

// "2026-12-07" → "07/12/2026" (sin pasar por Date, así no cambia de día por la hora).
const fechaCorta = (dia) => dia.split('-').reverse().join('/')

// Cada cifra con su color de la marca. Sobre el amarillo el texto va violeta.
const COLORES_CIFRA = {
  violeta: 'bg-violeta text-white',
  magenta: 'bg-magenta text-white',
  exito: 'bg-exito text-white',
  amarillo: 'bg-amarillo text-violeta',
}

const Cifra = ({ titulo, valor, detalle, color }) => (
  <div className={`rounded-marca p-4 ${COLORES_CIFRA[color]}`}>
    <p className="text-sm font-bold opacity-85">{titulo}</p>
    <p className="break-words font-titulos text-xl md:text-2xl">{valor}</p>
    {detalle && <p className="text-xs opacity-85">{detalle}</p>}
  </div>
)

const nombreMedio = (fila) =>
  fila.metodo_pago === 'manual'
    ? `${textosPanelTienda.medios[fila.medio] ?? fila.medio} (${textosPanelTienda.pedidos.manual.toLowerCase()})`
    : t.medios[fila.medio] ?? fila.medio

const Resultado = ({ balance }) => {
  const serie = serieIngresos(balance.por_dia, balance.desde, balance.hasta)
  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cifra titulo={t.ingresos} valor={formatearPrecio(balance.ingresos)} detalle={balance.envios > 0 ? `${t.envios}: ${formatearPrecio(balance.envios)}` : null} color="violeta" />
        <Cifra titulo={t.pedidos} valor={balance.pedidos} color="magenta" />
        <Cifra titulo={t.ticket} valor={formatearPrecio(balance.ticket_promedio)} color="exito" />
        <Cifra
          color="amarillo"
          titulo={t.pendientes}
          valor={formatearPrecio(balance.pendientes.importe)}
          detalle={t.pendientesDetalle.replace('{cantidad}', balance.pendientes.pedidos).replace('{importe}', formatearPrecio(balance.pendientes.importe))}
        />
      </div>
      {balance.pedidos === 0 ? (
        <p className="rounded-marca bg-gris-claro/50 p-4 text-grafito">{t.sinVentas}</p>
      ) : (
        <>
          <div className="border-t-4 border-magenta pt-3">
            <GraficoIngresos serie={serie} />
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="border-t-4 border-violeta pt-3">
              <h3 className="mb-2 text-base">{t.productos}</h3>
              <table className="w-full table-fixed break-words text-left text-sm">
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
            <div className="border-t-4 border-exito pt-3">
              <h3 className="mb-2 text-base">{t.porMedio}</h3>
              <ul className="grid gap-3 text-sm">
                {balance.por_medio.map((fila) => (
                  <li key={`${fila.metodo_pago}-${fila.medio}`} className="grid gap-1">
                    <span className="flex min-w-0 flex-wrap justify-between gap-x-2"><span className="min-w-0">{nombreMedio(fila)} · {fila.pedidos}</span><strong>{formatearPrecio(fila.ingresos)}</strong></span>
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
  // Cuál de los períodos rápidos coincide con las fechas elegidas (si alguno).
  const periodoElegido =
    Object.keys(t.rapidos).find((clave) => {
      const rapido = rangoRapido(clave)
      return rapido.desde === rango.desde && rapido.hasta === rango.hasta
    }) ?? ''
  const { cargando, datos, error, reintentar } = useObtenerDatos(() => obtenerBalance(rango.desde, rango.hasta), [rango.desde, rango.hasta])

  return (
    <div className="grid grid-cols-1 gap-4 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <MenuFiltros
          alinear="izquierda"
          secciones={[
            {
              id: 'periodo',
              titulo: t.periodo,
              valor: periodoElegido,
              alCambiar: (clave) => setRango(rangoRapido(clave)),
              opciones: Object.entries(t.rapidos).map(([valor, texto]) => ({ valor, texto })),
            },
          ]}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1">
              <label htmlFor="balance-desde" className="text-sm font-bold text-grafito">{t.desde}</label>
              <input id="balance-desde" type="date" value={rango.desde} max={rango.hasta} onChange={(evento) => evento.target.value && setRango({ ...rango, desde: evento.target.value })} className={`${CAMPO} px-2 text-sm`} />
            </div>
            <div className="grid gap-1">
              <label htmlFor="balance-hasta" className="text-sm font-bold text-grafito">{t.hasta}</label>
              <input id="balance-hasta" type="date" value={rango.hasta} min={rango.desde} onChange={(evento) => evento.target.value && setRango({ ...rango, hasta: evento.target.value })} className={`${CAMPO} px-2 text-sm`} />
            </div>
          </div>
        </MenuFiltros>
        <p className="rounded-full bg-exito/15 px-3 py-1 text-sm font-bold text-exito">
          {t.rangoElegido.replace('{desde}', fechaCorta(rango.desde)).replace('{hasta}', fechaCorta(rango.hasta))}
        </p>
      </div>
      {cargando ? <Cargando etiqueta={t.cargando} cantidad={2} /> : error ? <MensajeError alReintentar={reintentar} /> : <Resultado balance={datos} />}
    </div>
  )
}

export default BalanceVentas
