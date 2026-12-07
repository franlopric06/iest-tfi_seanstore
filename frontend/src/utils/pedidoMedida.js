// Funciones puras del formulario "Nuevo pedido a medida" del panel.

export const ITEM_VACIO = { productoId: '', cantidad: '1', precio: '', color: '', talle: '', nota: '', diseno: null }

export const subtotalItems = (items) =>
  items.reduce((suma, item) => {
    const cantidad = Number(item.cantidad)
    const precio = Number(item.precio)
    return Number.isFinite(cantidad) && Number.isFinite(precio) ? suma + Math.round(precio * 100) * cantidad : suma
  }, 0) / 100

// Arma el cuerpo que espera POST /api/admin/pedidos/a-medida.
export const cuerpoPedidoMedida = ({ cliente, entrega, items, enviarEmail }) => ({
  nombre: cliente.nombre.trim(),
  email: cliente.email.trim(),
  telefono: cliente.telefono.trim(),
  tipo_entrega: entrega.tipo,
  ...(entrega.tipo === 'envio'
    ? {
        direccion_envio: entrega.direccion.trim(),
        localidad: entrega.localidad.trim(),
        provincia: entrega.provincia.trim(),
        codigo_postal: entrega.codigoPostal.trim() || null,
        costo_envio: Number(entrega.costo) || 0,
      }
    : {}),
  items: items.map((item) => ({
    producto_id: Number(item.productoId),
    cantidad: Number(item.cantidad),
    precio_unitario: Number(item.precio),
    color: item.color || null,
    talle: item.talle || null,
    nota: item.nota.trim() || null,
    diseno_url: item.diseno?.url ?? null,
  })),
  enviar_email: enviarEmail,
})
