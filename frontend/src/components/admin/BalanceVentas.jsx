import { useState } from 'react'
import Cargando from '../comunes/Cargando.jsx'
import MensajeError from '../comunes/MensajeError.jsx'
import GraficoIngresos from './GraficoIngresos.jsx'
import CamposFecha from './CamposFecha.jsx'
import CifrasBalance from './CifrasBalance.jsx'
import MensajeComparacion from './MensajeComparacion.jsx'
import MenuFiltros from '../comunes/MenuFiltros.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerBalance } from '../../services/compras.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import { rangoRapido, serieComparada } from '../../utils/balance.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'

const t = textosPanelTienda.balance

// "2026-12-07" → "07/12/2026" (sin pasar por Date, así no cambia de día por la hora).
const fechaCorta = (dia) => dia.split('-').reverse().join('/')

const nombreMedio = (fila) =>
  fila.metodo_pago === 'manual'
    ? `${textosPanelTienda.medios[fila.medio] ?? fila.medio} (${textosPanelTienda.pedidos.manual.toLowerCase()})`
    : t.medios[fila.medio] ?? fila.medio

const Resultado = ({ balance }) => {
  const anterior = balance.anterior ?? { ingresos: 0, por_dia: [] }
  const serie = serieComparada(balance.por_dia, anterior.por_dia, balance.desde, balance.hasta, anterior.desde)
  return (
    <div className="grid grid-cols-1 gap-5">
      {balance.pedidos === 0 ? (
        <p className="rounded-marca bg-gris-claro/50 p-4 text-grafito">{t.sinVentas}</p>
      ) : (
        <>
          <div className="grid gap-3 border-t-4 border-magenta pt-3">
            <MensajeComparacion ingresos={balance.ingresos} anterior={anterior.ingresos} serie={serie} />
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

  // El filtro va debajo de las cifras, arriba del mensaje y del gráfico.
  const filtro = (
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
        <CamposFecha desde={rango.desde} hasta={rango.hasta} alCambiar={setRango} />
      </MenuFiltros>
      <p className="rounded-etiqueta bg-exito/15 px-3 py-1 text-sm font-bold text-exito">
        {t.rangoElegido.replace('{desde}', fechaCorta(rango.desde)).replace('{hasta}', fechaCorta(rango.hasta))}
      </p>
    </div>
  )

  // El filtro queda siempre en el mismo lugar (debajo de las cifras), así
  // no se cierra ni salta mientras se cargan las fechas nuevas.
  return (
    <div className="grid grid-cols-1 gap-5 pt-4">
      {datos && !error ? <CifrasBalance balance={datos} /> : null}
      {filtro}
      {cargando ? <Cargando etiqueta={t.cargando} cantidad={2} /> : error ? <MensajeError alReintentar={reintentar} /> : <Resultado balance={datos} />}
    </div>
  )
}

export default BalanceVentas
