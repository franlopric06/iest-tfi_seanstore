import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BadgeCheck } from 'lucide-react'
import Estrellas from './Estrellas.jsx'
import FormularioResena from './FormularioResena.jsx'
import useCuenta from '../../hooks/useCuenta.js'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerEstadoResena, obtenerResenas } from '../../services/cuentas.js'
import { formatearFecha } from '../../utils/fechas.js'
import textosCuenta from '../../data/textosCuenta.js'

const t = textosCuenta.resenas

// Qué ve el cliente para opinar: ingresar, esperar a recibirlo o el formulario.
const ZonaOpinar = ({ slug, alPublicar }) => {
  const { conectado } = useCuenta()
  const ubicacion = useLocation()
  const estado = useObtenerDatos(
    () => (conectado ? obtenerEstadoResena(slug) : Promise.resolve(null)),
    [slug, conectado],
  )

  if (!conectado) {
    const volver = encodeURIComponent(`${ubicacion.pathname}#opiniones`)
    return (
      <p className="text-sm text-grafito">
        {t.paraOpinar}{' '}
        <Link to={`/ingresar?volver=${volver}`} className="font-bold text-magenta underline-offset-4 hover:underline">{t.ingresar}</Link>
      </p>
    )
  }
  if (estado.cargando || estado.error || !estado.datos) return null
  if (estado.datos.puede) return <FormularioResena slug={slug} alPublicar={alPublicar} />
  return <p className="text-sm text-grafito">{estado.datos.motivo === 'ya_reseno' ? t.yaOpinaste : t.sinCompra}</p>
}

// Sección "Opiniones de clientes" del detalle (RF27-RF29).
const ResenasProducto = ({ slug }) => {
  const { datos, reintentar } = useObtenerDatos(() => obtenerResenas(slug), [slug])
  const [gracias, setGracias] = useState(false)
  const resenas = datos?.resenas ?? []
  const { hash } = useLocation()

  // Si llega desde "Dejar mi opinión" (/producto/slug#opiniones), baja hasta acá.
  const cargadas = Boolean(datos)
  useEffect(() => {
    if (cargadas && hash === '#opiniones') document.getElementById('opiniones')?.scrollIntoView()
  }, [cargadas, hash])

  const alPublicar = () => {
    setGracias(true)
    reintentar()
  }

  return (
    <section id="opiniones" aria-labelledby="titulo-opiniones" className="mx-auto max-w-5xl scroll-mt-24 px-5 pb-16">
      <div className="rounded-marca bg-white p-5 shadow-tarjeta md:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="titulo-opiniones" className="text-xl">{t.titulo}</h2>
          {datos?.cantidad > 0 && (
            <p className="flex items-center gap-2 text-sm">
              <Estrellas valor={datos.promedio} tamano={20} />
              <strong>{t.promedio.replace('{promedio}', String(datos.promedio).replace('.', ','))}</strong>
              <span className="text-grafito">· {datos.cantidad === 1 ? t.una : t.cantidad.replace('{cantidad}', datos.cantidad)}</span>
            </p>
          )}
        </div>
        <p className="mt-1 text-xs text-grafito">{t.aviso}</p>
        {resenas.length === 0 ? (
          <p className="mt-4 text-sm text-grafito">{t.sinResenas}</p>
        ) : (
          <ul className="mt-4 grid gap-4 md:grid-cols-2">
            {resenas.map((resena) => (
              <li key={resena.id} className="rounded-marca border border-gris-claro p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Estrellas valor={resena.estrellas} />
                  <span className="text-xs text-grafito">{formatearFecha(resena.creado_en)}</span>
                </div>
                {resena.comentario && <p className="mt-2 text-sm">{resena.comentario}</p>}
                <p className="mt-2 flex items-center gap-1 text-xs font-bold text-violeta">
                  {resena.nombre_mostrado}
                  <span className="inline-flex items-center gap-1 font-normal text-exito">
                    · <BadgeCheck aria-hidden="true" size={14} /> {t.verificada}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 border-t border-gris-claro pt-4">
          {gracias ? <p role="status" className="text-sm font-bold text-exito">{t.gracias}</p> : <ZonaOpinar slug={slug} alPublicar={alPublicar} />}
        </div>
      </div>
    </section>
  )
}

export default ResenasProducto
