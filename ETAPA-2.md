# Sean's Store: segunda etapa

La primera etapa (`ETAPA-1.md`) fue la entrega del TFI: catálogo, pedido por WhatsApp, asistente y panel. Esta etapa empieza en diciembre de 2026, ya fuera de lo educativo: la tienda se completa para que Sean's Store la use de verdad y para mostrarla funcionando en la expo de la carrera (11/12/2026).

1. **Leé `docs/` para entender el proyecto**, pero construí solo lo que dice este archivo.
2. **Si algo de `docs/` choca con este archivo, manda este archivo.** Lo de `ETAPA-1.md` sigue valiendo para todo lo que esta etapa no cambia.

## Qué entra en esta etapa

| Funcionalidad | RF de `docs/02-REQUERIMIENTOS.md` | Estado |
| --- | --- | --- |
| Buscador y orden del catálogo | RF03 | Hecho |
| Guía de talles en el detalle | RF05 | Hecho; falta que el negocio cargue las medidas |
| "Tengo mi diseño": subir la imagen y comprar online | RF06 | Hecho |
| "No tengo diseño": consulta por WhatsApp con la idea | RF07 | Hecho (la consulta no se guarda en la base todavía) |
| Carrito | RF11 | Hecho |
| Checkout en 3 pasos, como invitado | RF12 | Hecho |
| Retiro en el local o envío a domicilio | RF13 | Hecho |
| Pago con Mercado Pago dentro de la página (Payment Brick) | RF14 | Hecho |
| Pagar al retirar en el local | RF15 | Hecho |
| Stock revisado antes de pagar y descontado al confirmar | RF16 | Hecho |
| Código de pedido y email de confirmación | RF17 | Hecho |
| Seguimiento con código y email | RF18 | Hecho |
| Email en cada cambio de estado | RF19 | Hecho |
| Contacto | RF26 | Hecho; dirección y horarios se muestran cuando estén cargados |
| Páginas legales | RF32 | Hecho (texto base, conviene que lo revise un profesional) |
| Botón de arrepentimiento | RF33 | Hecho |
| Pedidos en el panel | RF36 | Hecho |
| Arrepentimientos en el panel | RF37 (solo arrepentimientos) | Hecho |

## Qué queda para después de la expo

Cuentas de clientes, recuperar contraseña y "Mis pedidos" (RF20–RF23), favoritos (RF10), reseñas y testimonios (RF27–RF29, RF39), barra de promociones y medios de pago editables (RF30, RF31, RF38), galería de trabajos (RF08), equipos y egresados (RF09), consultas "no tengo diseño" guardadas (RF37), métricas (RF40) y visitas (RF41). También el pase automático a `cancelado` de los pedidos sin pagar después de 48 horas.

## Decisiones de esta etapa

- **Compra como invitado.** Todavía no hay cuentas de clientes, así que `pedidos` no tiene `usuario_id`; se agrega cuando lleguen las cuentas.
- **Diseños de hasta 4 MB** (no 5 MB como dice `06-DISENO-UI.md`): Vercel no deja pasar pedidos de más de 4,5 MB por una función. Se guardan en Vercel Blob, en la carpeta `disenos/`, igual que las fotos del panel (no se usa Cloudinary).
- **"Pagar al retirar" queda como `pagado` al crearse** (como dice `05-DATOS.md`) y descuenta el stock en ese momento. Los pedidos con Mercado Pago quedan en `pendiente_pago` y no tocan el stock hasta que el pago se aprueba.
- **El pedido pasa a `pagado` solo cuando el servidor confirma el pago con Mercado Pago** y el monto coincide con el total guardado: al cobrar (`/api/pagos/procesar`) o cuando llega el aviso (`/api/pagos/webhook`), lo que pase primero. Si el aviso llega dos veces, la segunda no hace nada.
- **`pedido_items` guarda el nombre del producto** del momento de la compra, para que el pedido se lea bien aunque después cambie el producto.
- **Datos del negocio sin inventar.** Dirección, horarios, titular, CUIT y medidas de talles están en `frontend/src/data/negocio.js` y `frontend/src/data/guiasTalles.js` en `null`: esas partes no aparecen hasta que el negocio las pase.
- **Mientras los datos sigan siendo de ejemplo**, el aviso "Sitio de demostración" queda en el pie y Mercado Pago se usa con credenciales de prueba.

## Archivos nuevos principales

- Backend: `db/esquema-compras.sql`, `services/pedidos.js`, `services/mercadopago.js`, `services/email.js`, `services/plantillasEmail.js`, `controllers/pedidos.controller.js`, `pagos.controller.js`, `disenos.controller.js`, `arrepentimiento.controller.js`, `admin.pedidos.controller.js`, `routes/compras.routes.js`, `routes/admin.pedidos.routes.js`.
- Frontend: `components/compra/`, `context/`, `pages/tienda/` (Carrito, Checkout, ResultadoPago, Seguimiento, Arrepentimiento, Contacto, Legal), `pages/admin/DetallePedido.jsx`, `data/textosCompra.js`, `data/negocio.js`, `data/legales.js`, `data/guiasTalles.js`, `services/compras.js`.
- Cómo conectar todo (base, Mercado Pago, Brevo y variables): `CONEXIONES-ETAPA-2.md`.
