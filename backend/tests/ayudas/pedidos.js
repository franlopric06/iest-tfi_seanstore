// Datos de prueba de la compra online (etapa 2).
export const DISENO = "https://abc123.public.blob.vercel-storage.com/disenos/foto-x1y2.png";

export const productosBase = () => [
  { id: 1, slug: "taza-ceramica", nombre: "Taza de cerámica", precio: "12000.00", stock: 10, talles: [], colores: ["Blanco", "Negro"], activo: true },
  { id: 2, slug: "remera", nombre: "Remera", precio: "16000.50", stock: 3, talles: ["S", "M"], colores: ["Blanco"], activo: true },
];

export const pedidoValido = (cambios = {}) => ({
  nombre: "Lucía Gómez",
  email: "Lucia@Ejemplo.com",
  telefono: "+54 9 3837 123456",
  tipo_entrega: "retiro",
  metodo_pago: "en_local",
  items: [{ slug: "taza-ceramica", cantidad: 2, color: "Negro", diseno_url: DISENO }],
  ...cambios,
});

// Responde a cada consulta según el texto del SQL, como una base chiquita.
// Devuelve la función simulada y la lista de consultas que se hicieron.
export const baseSimulada = ({ productos = productosBase(), pedido = null } = {}) => {
  const hechas = [];
  let siguienteItem = 1;
  const responder = async (sql, parametros = []) => {
    hechas.push({ sql, parametros });
    if (sql.includes("FROM productos") && sql.includes("FOR UPDATE")) {
      return { rows: productos.filter((p) => parametros[0].includes(p.slug)) };
    }
    if (sql.includes("nextval")) return { rows: [{ id: "42" }] };
    if (sql.includes("INSERT INTO pedidos")) {
      const [id, codigo, nombre, email, telefono, tipo, direccion, metodo, subtotal, estado] = parametros;
      return { rows: [{ id, codigo, nombre_cliente: nombre, email, telefono, tipo_entrega: tipo, direccion_envio: direccion, metodo_pago: metodo, subtotal, total: subtotal, estado }] };
    }
    if (sql.includes("INSERT INTO pedido_items")) {
      const [pedido_id, producto_id, nombre_producto, cantidad, talle, color, diseno_url, nota, precio_unitario] = parametros;
      return { rows: [{ id: siguienteItem++, pedido_id, producto_id, nombre_producto, cantidad, talle, color, diseno_url, nota, precio_unitario }] };
    }
    if (sql.includes("SELECT * FROM pedidos") || sql.includes("FROM pedidos WHERE codigo")) {
      return { rows: pedido ? [pedido] : [] };
    }
    if (sql.includes("UPDATE pedidos")) {
      const actualizado = { ...pedido, estado: sql.includes("'pagado'") ? "pagado" : parametros[0] };
      return { rows: [actualizado] };
    }
    if (sql.includes("FROM pedido_items WHERE pedido_id")) {
      return { rows: [{ nombre_producto: "Taza de cerámica", cantidad: 1, precio_unitario: "12000.00" }] };
    }
    return { rows: [] };
  };
  return { responder, hechas };
};
