// Límite simple de pedidos por IP para las rutas públicas que escriben en la
// base o suben archivos (diseños, pedidos, arrepentimiento). Igual que
// limiteIngreso, el conteo vive en cada instancia de Vercel: frena abusos
// básicos, no ataques grandes.
export function crearLimitePorIp({ maximo, ventanaMs, ahora = () => Date.now() }) {
  const pedidosPorIp = new Map();

  return (req, res, next) => {
    const instante = ahora();
    const registro = pedidosPorIp.get(req.ip);

    if (!registro || instante - registro.inicio >= ventanaMs) {
      pedidosPorIp.set(req.ip, { cantidad: 1, inicio: instante });
      next();
      return;
    }

    if (registro.cantidad >= maximo) {
      res.status(429).json({ error: "Hiciste muchos pedidos seguidos. Probá de nuevo en unos minutos." });
      return;
    }

    registro.cantidad += 1;
    next();
  };
}
