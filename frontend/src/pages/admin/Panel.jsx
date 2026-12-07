import { useRef, useState } from 'react'
import GestionProductos from '../../components/admin/GestionProductos.jsx'
import EditorTaller from '../../components/admin/EditorTaller.jsx'
import GestionPedidos from '../../components/admin/GestionPedidos.jsx'
import GestionArrepentimientos from '../../components/admin/GestionArrepentimientos.jsx'
import GestionClientes from '../../components/admin/GestionClientes.jsx'
import GestionResenas from '../../components/admin/GestionResenas.jsx'
import GestionEnvios from '../../components/admin/GestionEnvios.jsx'
import BalanceVentas from '../../components/admin/BalanceVentas.jsx'
import textosCompra from '../../data/textosCompra.js'
import textosPanelTienda from '../../data/textosPanelTienda.js'
import MetaPagina from '../../components/comunes/MetaPagina.jsx'
import textos from '../../data/textos.js'

const Panel = () => {
  const [pestanaActiva, setPestanaActiva] = useState('pedidos')
  const botonesPestanas = useRef([])
  const pestañas = [
    { id: 'pedidos', texto: textosCompra.panel.pedidos.titulo },
    { id: 'balance', texto: textosPanelTienda.pestanas.balance },
    { id: 'productos', texto: textos.panel.pestañas.productos },
    { id: 'clientes', texto: textosPanelTienda.pestanas.clientes },
    { id: 'resenas', texto: textosPanelTienda.pestanas.resenas },
    { id: 'envios', texto: textosPanelTienda.pestanas.envios },
    { id: 'taller', texto: textos.panel.pestañas.taller },
    { id: 'arrepentimientos', texto: textosCompra.panel.arrepentimientos.titulo },
  ]

  const moverPestana = (evento, indiceActual) => {
    let indiceSiguiente
    if (evento.key === 'ArrowRight') {
      indiceSiguiente = (indiceActual + 1) % pestañas.length
    } else if (evento.key === 'ArrowLeft') {
      indiceSiguiente = (indiceActual - 1 + pestañas.length) % pestañas.length
    } else {
      return
    }

    evento.preventDefault()
    const siguiente = pestañas[indiceSiguiente]
    setPestanaActiva(siguiente.id)
    botonesPestanas.current[indiceSiguiente]?.focus()
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-8">
      <MetaPagina
        titulo={`${textos.panel.titulo} · Sean's Store`}
        descripcion={textos.panel.descripcion}
        indexar={false}
      />
      <h1 className="mb-6 font-titulos text-2xl text-violeta md:text-3xl">
        {textos.panel.titulo}
      </h1>
      <div className="rounded-marca bg-white p-4 shadow-tarjeta md:p-6">
        <div
          role="tablist"
          aria-label={textos.panel.pestañas.etiqueta}
          className="flex flex-wrap gap-2 border-b border-gris-claro"
        >
          {pestañas.map((pestaña, indice) => {
            const seleccionada = pestanaActiva === pestaña.id
            return (
              <button
                key={pestaña.id}
                ref={(boton) => {
                  botonesPestanas.current[indice] = boton
                }}
                id={`tab-${pestaña.id}`}
                type="button"
                role="tab"
                aria-selected={seleccionada}
                aria-controls={`panel-${pestaña.id}`}
                tabIndex={seleccionada ? 0 : -1}
                onClick={() => setPestanaActiva(pestaña.id)}
                onKeyDown={(evento) => moverPestana(evento, indice)}
                className={`min-h-11 rounded-t-marca border-b-2 px-4 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
                  seleccionada
                    ? 'border-violeta text-violeta'
                    : 'border-transparent text-grafito'
                }`}
              >
                {pestaña.texto}
              </button>
            );
          })}
        </div>
        {pestañas.map((pestaña) => (
          <div
            key={pestaña.id}
            id={`panel-${pestaña.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${pestaña.id}`}
            tabIndex={0}
            hidden={pestanaActiva !== pestaña.id}
          >
            {pestaña.id === 'pedidos' && pestanaActiva === 'pedidos' && <GestionPedidos />}
            {pestaña.id === 'productos' && <GestionProductos />}
            {pestaña.id === 'arrepentimientos' && pestanaActiva === 'arrepentimientos' && <GestionArrepentimientos />}
            {pestaña.id === 'taller' && <EditorTaller />}
            {pestaña.id === 'balance' && pestanaActiva === 'balance' && <BalanceVentas />}
            {pestaña.id === 'clientes' && pestanaActiva === 'clientes' && <GestionClientes />}
            {pestaña.id === 'resenas' && pestanaActiva === 'resenas' && <GestionResenas />}
            {pestaña.id === 'envios' && pestanaActiva === 'envios' && <GestionEnvios />}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Panel
