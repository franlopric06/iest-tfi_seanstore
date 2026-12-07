import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import RutaProtegida from './components/admin/RutaProtegida.jsx'
import Cargando from './components/comunes/Cargando.jsx'
import Header from './components/layout/Header.jsx'
import SubirAlCambiarRuta from './components/layout/SubirAlCambiarRuta.jsx'
import Footer from './components/layout/Footer.jsx'
import BotonesFlotantes from './components/layout/BotonesFlotantes.jsx'
import ProveedorCarrito from './context/ProveedorCarrito.jsx'
import Inicio from './pages/tienda/Inicio.jsx'
import useSesion from './hooks/useSesion.js'
import textos from './data/textos.js'

const Catalogo = lazy(() => import('./pages/tienda/Catalogo.jsx'))
const DetalleProducto = lazy(() => import('./pages/tienda/DetalleProducto.jsx'))
const Carrito = lazy(() => import('./pages/tienda/Carrito.jsx'))
const Checkout = lazy(() => import('./pages/tienda/Checkout.jsx'))
const ResultadoPago = lazy(() => import('./pages/tienda/ResultadoPago.jsx'))
const Seguimiento = lazy(() => import('./pages/tienda/Seguimiento.jsx'))
const Arrepentimiento = lazy(() => import('./pages/tienda/Arrepentimiento.jsx'))
const Contacto = lazy(() => import('./pages/tienda/Contacto.jsx'))
const Legal = lazy(() => import('./pages/tienda/Legal.jsx'))
const PagarPedido = lazy(() => import('./pages/tienda/PagarPedido.jsx'))
const Acceso = lazy(() => import('./pages/cuenta/Acceso.jsx'))
const Recuperar = lazy(() => import('./pages/cuenta/Recuperar.jsx'))
const Restablecer = lazy(() => import('./pages/cuenta/Restablecer.jsx'))
const MiCuenta = lazy(() => import('./pages/cuenta/MiCuenta.jsx'))
const NoEncontrada = lazy(() => import('./pages/tienda/NoEncontrada.jsx'))
const Panel = lazy(() => import('./pages/admin/Panel.jsx'))
const EditarProducto = lazy(() => import('./pages/admin/EditarProducto.jsx'))
const DetallePedido = lazy(() => import('./pages/admin/DetallePedido.jsx'))
const NuevoPedidoMedida = lazy(() => import('./pages/admin/NuevoPedidoMedida.jsx'))

function App() {
  const { sesion } = useSesion()

  return (
    <BrowserRouter>
      <ProveedorCarrito>
        <SubirAlCambiarRuta />
        <Header />
        <main>
          <Suspense fallback={<Cargando etiqueta={textos.cargandoPagina} cantidad={4} />}>
            <Routes>
              <Route path="/" element={<Inicio />} />
              <Route path="/catalogo" element={<Catalogo />} />
              <Route path="/catalogo/:slug" element={<Catalogo />} />
              <Route path="/producto/:slug" element={<DetalleProducto />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/pago/resultado" element={<ResultadoPago />} />
              <Route path="/seguimiento" element={<Seguimiento />} />
              <Route path="/arrepentimiento" element={<Arrepentimiento />} />
              <Route path="/contacto" element={<Contacto />} />
              <Route path="/terminos" element={<Legal pagina="terminos" />} />
              <Route path="/privacidad" element={<Legal pagina="privacidad" />} />
              <Route path="/cambios-y-devoluciones" element={<Legal pagina="cambios" />} />
              <Route path="/pagar/:codigo" element={<PagarPedido />} />
              <Route path="/ingresar" element={<Acceso modo="ingresar" />} />
              <Route path="/crear-cuenta" element={<Acceso modo="crear" />} />
              <Route path="/recuperar" element={<Recuperar />} />
              <Route path="/restablecer" element={<Restablecer />} />
              <Route path="/mi-cuenta" element={<MiCuenta />} />
              {/* El negocio entra por el mismo "Ingresar" de la tienda; esta
                  dirección vieja sigue funcionando y lleva ahí. */}
              <Route
                path="/admin/ingresar"
                element={<Navigate to={sesion ? '/admin' : '/ingresar'} replace />}
              />
              <Route element={<RutaProtegida />}>
                <Route path="/admin" element={<Panel />} />
                <Route path="/admin/productos/:id" element={<EditarProducto />} />
                <Route path="/admin/pedidos/nuevo" element={<NuevoPedidoMedida />} />
                <Route path="/admin/pedidos/:id" element={<DetallePedido />} />
              </Route>
              <Route path="*" element={<NoEncontrada />} />
            </Routes>
          </Suspense>
        </main>
        <BotonesFlotantes />
        <Footer />
      </ProveedorCarrito>
    </BrowserRouter>
  )
}

export default App
