import { useState } from 'react'
import { Search } from 'lucide-react'
import textosCompra from '../../data/textosCompra.js'
import { CAMPO } from '../../utils/clasesTienda.js'

const t = textosCompra.catalogo

// Buscador por nombre y orden del catálogo (RF03). La búsqueda se aplica al
// enviar (Enter o la lupa) para no pedir a la API con cada letra.
const BuscadorOrden = ({ busqueda, orden, alBuscar, alOrdenar }) => {
  const [texto, setTexto] = useState(busqueda)

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <form
        role="search"
        onSubmit={(evento) => {
          evento.preventDefault()
          alBuscar(texto.trim())
        }}
        className="grid gap-1"
      >
        <label htmlFor="buscar-productos" className="font-bold">{t.buscar}</label>
        <div className="flex gap-2">
          <input
            id="buscar-productos"
            type="search"
            maxLength={60}
            placeholder={t.buscarAyuda}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            className={CAMPO}
          />
          <button
            type="submit"
            aria-label={t.buscar}
            className="grid size-11 shrink-0 place-items-center rounded-marca bg-violeta text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
          >
            <Search aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
      </form>
      <div className="grid gap-1">
        <label htmlFor="ordenar-productos" className="font-bold">{t.ordenar}</label>
        <select
          id="ordenar-productos"
          value={orden}
          onChange={(evento) => alOrdenar(evento.target.value)}
          className={`${CAMPO} sm:w-48`}
        >
          {t.ordenes.map((opcion) => (
            <option key={opcion.valor} value={opcion.valor}>{opcion.texto}</option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default BuscadorOrden
