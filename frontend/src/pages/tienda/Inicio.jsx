import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import MensajeError from '../../components/comunes/MensajeError.jsx'
import AsiDeFacil from '../../components/tienda/AsiDeFacil.jsx'
import CintaProductos from '../../components/tienda/CintaProductos.jsx'
import FranjaCategorias from '../../components/tienda/FranjaCategorias.jsx'
import HeroSublimado from '../../components/tienda/HeroSublimado.jsx'
import NuestroTaller from '../../components/inicio/NuestroTaller.jsx'
import LosMasPedidos from '../../components/tienda/LosMasPedidos.jsx'
import NoTenesDiseno from '../../components/tienda/NoTenesDiseno.jsx'
import SeccionOfertas from '../../components/tienda/SeccionOfertas.jsx'
import useObtenerDatos from '../../hooks/useObtenerDatos.js'
import { obtenerProductos } from '../../services/api.js'
import textos from '../../data/textos.js'

const Inicio = () => {
  const { datos: destacados, error, reintentar } = useObtenerDatos(() =>
    obtenerProductos({ destacados: true })
  )

  return (
    <>
      <MetaPagina titulo={textos.inicio.seo.titulo} descripcion={textos.inicio.seo.descripcion} />
      <HeroSublimado />
      <FranjaCategorias />
      <SeccionOfertas />
      <CintaProductos />
      {error ? (
        <MensajeError alReintentar={reintentar} />
      ) : (
        Array.isArray(destacados) &&
        destacados.length > 0 && <LosMasPedidos destacados={destacados} />
      )}
      <AsiDeFacil />
      <NuestroTaller />
      <NoTenesDiseno />
    </>
  )
}

export default Inicio
