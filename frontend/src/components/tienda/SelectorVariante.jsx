import textos from '../../data/textos'
import textosCompra from '../../data/textosCompra.js'

// Un color o talle sin stock en ninguna combinación queda tachado y no se
// puede elegir (etapa 2, stock por color y talle).
function Chip({ nombre, elegido, conStock = true, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={elegido}
      disabled={!conStock}
      aria-label={conStock ? undefined : textosCompra.producto.sinStockOpcion.replace('{opcion}', nombre)}
      className={`min-h-11 rounded-marca border px-3 text-sm font-titulos focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta disabled:cursor-not-allowed disabled:border-gris-claro disabled:bg-gris-claro disabled:text-grafito disabled:line-through ${
        elegido ? 'border-magenta bg-magenta text-white' : 'border-gris-claro bg-white text-violeta'
      }`}
    >
      {nombre}
    </button>
  )
}

export function SelectorVariante({
  colores = [],
  talles = [],
  color,
  talle,
  cantidad,
  alElegirColor,
  alElegirTalle,
  alCambiarCantidad,
  maximo = 50,
  colorConStock = () => true,
  talleConStock = () => true,
}) {
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="font-titulos text-violeta">{textos.whatsapp.seccionColor}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {colores.map((nombre) => (
            <Chip key={nombre} nombre={nombre} elegido={nombre === color} conStock={colorConStock(nombre)} onClick={() => alElegirColor(nombre)} />
          ))}
        </div>
      </fieldset>

      {talles.length > 0 && (
        <fieldset>
          <legend className="font-titulos text-violeta">{textos.whatsapp.seccionTalle}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {talles.map((nombre) => (
              <Chip key={nombre} nombre={nombre} elegido={nombre === talle} conStock={talleConStock(nombre)} onClick={() => alElegirTalle(nombre)} />
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-3">
        <label htmlFor="cantidad" className="font-titulos text-violeta">
          {textos.whatsapp.seccionCantidad}
        </label>
        <input
          id="cantidad"
          type="number"
          min="1"
          max={maximo}
          defaultValue={cantidad}
          key={cantidad}
          onBlur={(e) => {
            // Si escriben más de lo que hay, el campo vuelve al máximo posible.
            const valor = Math.min(maximo, Math.max(1, Math.trunc(Number(e.target.value) || 1)))
            e.target.value = String(valor)
            alCambiarCantidad(valor)
          }}
          className="min-h-11 w-20 rounded-marca border border-gris-claro px-3 text-violeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
        />
      </div>
    </div>
  )
}
