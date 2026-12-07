import Campo from '../comunes/Campo.jsx'
import { CAMPO } from '../../utils/clasesTienda.js'
import { costoEnvio, provinciasDe } from '../../utils/envio.js'
import formatearPrecio from '../../utils/formatearPrecio.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout

// Dirección completa del envío y el costo según la zona (etapa 2).
const DireccionEnvio = ({ entrega, errores, zonas, alCambiar }) => {
  const cambiar = (campo) => (evento) => alCambiar({ ...entrega, [campo]: evento.target.value })
  const envio = costoEnvio(zonas, entrega.provincia, entrega.codigoPostal)

  return (
    <div className="grid gap-4">
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <div className="grid gap-1">
          <label htmlFor="provincia" className="font-bold">{t.provincia}</label>
          <select
            id="provincia"
            autoComplete="address-level1"
            value={entrega.provincia}
            onChange={cambiar('provincia')}
            disabled={!zonas}
            aria-invalid={errores.provincia ? 'true' : undefined}
            aria-describedby={errores.provincia ? 'provincia-error' : undefined}
            className={CAMPO}
          >
            <option value="">{zonas ? t.elegirProvincia : t.cargandoZonas}</option>
            {provinciasDe(zonas).map((zona) => (
              <option key={zona.clave} value={zona.clave}>{zona.nombre}</option>
            ))}
          </select>
          {errores.provincia && <p id="provincia-error" className="text-sm font-bold text-error">{errores.provincia}</p>}
        </div>
        <Campo id="localidad" etiqueta={t.localidad} autoComplete="address-level2" maxLength={80} value={entrega.localidad} onChange={cambiar('localidad')} error={errores.localidad} />
        <Campo id="codigo-postal" etiqueta={t.codigoPostal} ayuda={t.codigoPostalAyuda} autoComplete="postal-code" inputMode="text" maxLength={10} value={entrega.codigoPostal} onChange={cambiar('codigoPostal')} error={errores.codigoPostal} />
        <Campo id="direccion" etiqueta={t.direccion} ayuda={t.direccionAyuda} autoComplete="street-address" maxLength={300} value={entrega.direccion} onChange={cambiar('direccion')} error={errores.direccion} />
      </div>
      {envio && (
        <p role="status" className={`rounded-marca p-3 text-sm font-bold ${envio.aCoordinar ? 'bg-amarillo/20 text-violeta' : 'bg-exito/10 text-exito'}`}>
          {envio.aCoordinar ? t.envioCoordinar : t.costoEnvio.replace('{costo}', formatearPrecio(envio.costo))}
        </p>
      )}
    </div>
  )
}

export default DireccionEnvio
