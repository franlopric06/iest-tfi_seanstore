import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PasosCheckout from '../../components/compra/PasosCheckout.jsx'
import PasoDatos from '../../components/compra/PasoDatos.jsx'
import PasoEntrega from '../../components/compra/PasoEntrega.jsx'
import PasoPago from '../../components/compra/PasoPago.jsx'
import PagoMercadoPago from '../../components/compra/PagoMercadoPago.jsx'
import ResumenPedido from '../../components/compra/ResumenPedido.jsx'
import EstadoVacio from '../../components/comunes/EstadoVacio.jsx'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import useCarrito from '../../hooks/useCarrito.js'
import useCuenta from '../../hooks/useCuenta.js'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerZonasEnvio } from '../../services/cuentas.js'
import { costoEnvio } from '../../utils/envio.js'
import { crearPedido } from '../../services/compras.js'
import { itemsParaPedido } from '../../utils/carrito.js'
import { guardarUltimoPedido } from '../../utils/ultimoPedido.js'
import { validarDatos, validarEntrega } from '../../utils/validarCheckout.js'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from '../../utils/clasesTienda.js'
import textosCompra from '../../data/textosCompra.js'

const t = textosCompra.checkout

// Arriba de "Tus datos": invita a ingresar o avisa con qué cuenta compra.
const AvisoCuenta = ({ usuario }) =>
  usuario ? (
    <p className="rounded-marca bg-exito/10 p-3 text-sm text-exito">{t.conCuenta.replace('{email}', usuario.email)}</p>
  ) : (
    <p className="rounded-marca bg-gris-claro/60 p-3 text-sm">
      {t.cuentaPregunta}{' '}
      <Link to="/ingresar?volver=/checkout" className="font-bold text-magenta underline-offset-4 hover:underline">{t.cuentaIngresar}</Link>{' '}
      {t.cuentaBeneficio}
    </p>
  )

// Checkout en 3 pasos (RF12): tus datos → entrega → pago, con el resumen
// siempre a la vista. El pedido se crea en el servidor al confirmar; si es con
// Mercado Pago, recién ahí aparece el Brick para pagar.
const Checkout = () => {
  const navegar = useNavigate()
  const { items, subtotal, vaciar } = useCarrito()
  const { usuario } = useCuenta()
  const zonas = useObtenerDatos(obtenerZonasEnvio)
  const [paso, setPaso] = useState(1)
  // Con cuenta, los datos se completan solos (se pueden cambiar igual).
  const [datos, setDatos] = useState({
    nombre: usuario?.nombre ?? '',
    email: usuario?.email ?? '',
    telefono: usuario?.telefono ?? '',
  })
  const [entrega, setEntrega] = useState({ tipo: 'retiro', direccion: '', provincia: '', localidad: '', codigoPostal: '' })
  const [metodo, setMetodo] = useState(null)
  const [errores, setErrores] = useState({})
  const [pedido, setPedido] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [errorGeneral, setErrorGeneral] = useState(null)
  const titulo = useRef(null)

  // Al cambiar de paso, el foco va al título para que el lector de pantalla lo anuncie.
  useEffect(() => {
    if (paso > 1) titulo.current?.focus()
  }, [paso])

  // Si cambia a envío, "pagar en el local" deja de valer.
  const cambiarEntrega = (nueva) => {
    setEntrega(nueva)
    if (nueva.tipo === 'envio' && metodo === 'en_local') setMetodo(null)
  }

  const terminar = (codigo) => {
    vaciar()
    navegar(`/pago/resultado?codigo=${encodeURIComponent(codigo)}`)
  }

  const avanzar = () => {
    const encontrados = paso === 1 ? validarDatos(datos) : validarEntrega(entrega)
    setErrores(encontrados)
    if (Object.keys(encontrados).length === 0) setPaso(paso + 1)
  }

  const confirmar = async () => {
    if (!metodo) {
      setErrorGeneral(t.errores.metodo)
      return
    }
    setEnviando(true)
    setErrorGeneral(null)
    try {
      const creado = await crearPedido({
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        tipo_entrega: entrega.tipo,
        direccion_envio: entrega.tipo === 'envio' ? entrega.direccion : null,
        ...(entrega.tipo === 'envio'
          ? { provincia: entrega.provincia, localidad: entrega.localidad, codigo_postal: entrega.codigoPostal }
          : {}),
        metodo_pago: metodo,
        items: itemsParaPedido(items),
      })
      guardarUltimoPedido(creado)
      if (creado.metodo_pago === 'en_local') {
        terminar(creado.codigo)
        return
      }
      setPedido(creado)
    } catch (error) {
      setErrorGeneral(error.message)
    } finally {
      setEnviando(false)
    }
  }

  if (items.length === 0 && !pedido) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-8">
        <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
        <h1 className="mb-4 text-2xl md:text-3xl">{t.titulo}</h1>
        <EstadoVacio frase={textosCompra.carrito.vacio} enlace={textosCompra.carrito.vacioEnlace} />
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <MetaPagina titulo={t.seo.titulo} descripcion={t.seo.descripcion} indexar={false} />
      <h1 ref={titulo} tabIndex={-1} className="mb-4 text-2xl outline-none md:text-3xl">
        {t.titulo}
      </h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="rounded-marca bg-white p-5 shadow-tarjeta">
          <PasosCheckout paso={paso} />
          {pedido ? (
            <div className="grid gap-4">
              <p className="font-bold">{t.pedidoCreado.replace('{codigo}', pedido.codigo)}</p>
              <PagoMercadoPago pedido={pedido} alTerminar={(resultado) => terminar(resultado.codigo)} />
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(evento) => {
                evento.preventDefault()
                if (paso < 3) avanzar()
                else confirmar()
              }}
              className="grid gap-5"
            >
              {paso === 1 && (
                <>
                  <AvisoCuenta usuario={usuario} />
                  <PasoDatos datos={datos} errores={errores} alCambiar={setDatos} />
                </>
              )}
              {paso === 2 && <PasoEntrega entrega={entrega} errores={errores} zonas={zonas.datos} alCambiar={cambiarEntrega} />}
              {paso === 3 && <PasoPago metodo={metodo} tipoEntrega={entrega.tipo} alCambiar={setMetodo} />}
              {errorGeneral && (
                <p role="alert" className="text-sm font-bold text-error">
                  {errorGeneral}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {paso > 1 && (
                  <button type="button" onClick={() => setPaso(paso - 1)} className={BOTON_SECUNDARIO}>
                    {t.volver}
                  </button>
                )}
                <button type="submit" disabled={enviando} className={BOTON_PRIMARIO}>
                  {paso < 3 ? t.continuar : enviando ? t.confirmando : t.confirmar}
                </button>
              </div>
            </form>
          )}
        </div>
        <ResumenPedido
          items={items}
          subtotal={pedido ? Number(pedido.subtotal ?? subtotal) : subtotal}
          tipoEntrega={entrega.tipo}
          envio={
            pedido
              ? { costo: Number(pedido.costo_envio ?? 0), aCoordinar: Boolean(pedido.envio_a_coordinar) }
              : costoEnvio(zonas.datos, entrega.provincia, entrega.codigoPostal)
          }
        />
      </div>
    </section>
  )
}

export default Checkout
