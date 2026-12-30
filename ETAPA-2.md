# Sean's Store: segunda etapa

La primera etapa (`ETAPA-1.md`) fue la entrega del TFI: catálogo, pedido por WhatsApp, asistente y panel. Esta etapa empieza en diciembre de 2026, ya fuera de lo educativo: la tienda se completa para que Sean's Store la use de verdad y para mostrarla funcionando en la expo de la carrera (11/12/2026).

1. **Leé `docs/` para entender el proyecto**, pero construí solo lo que dice este archivo.
2. **Si algo de `docs/` choca con este archivo, manda este archivo.** Lo de `ETAPA-1.md` sigue valiendo para todo lo que esta etapa no cambia.

## Qué entra en esta etapa

| Funcionalidad | RF de `docs/02-REQUERIMIENTOS.md` | Estado |
| --- | --- | --- |
| Buscador y orden del catálogo | RF03 | Hecho |
| Guía de talles en el detalle | RF05 | Hecho; falta que el negocio cargue las medidas |
| Productos con diseño del catálogo: cada diseño es un producto con su tarjeta, precio y stock, y se compra directo | RF04, RF11 | Hecho (cambio del 07/12) |
| Productos personalizables: el cliente sube su imagen y compra online | RF06 | Hecho |
| Consulta por WhatsApp ("¿No tenés diseño?" / "¿Lo querés con otro diseño?") | RF07 | Hecho (la consulta no se guarda en la base todavía) |
| Stock por color y talle, con talles agotados tachados y "Quedan N" | RF16, RF34 | Hecho (cambio del 07/12) |
| Formulario de Mercado Pago con los colores de la tienda | RF14 | Hecho (cambio del 07/12) |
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
| Cuentas de clientes: crear cuenta, ingresar (con el ojito), recuperar la contraseña por email y "Mis pedidos" | RF20–RF23 | Hecho (tanda del 07/12) |
| Mensaje de pago protegido y sellos de confianza en el pago | RNF | Hecho (tanda del 07/12) |
| Pedidos a medida desde el panel con enlace de pago, y pagos cobrados aparte | RF36 | Hecho (tanda del 07/12) |
| Envío con costo por provincia (Tinogasta aparte) cargado desde el panel | RF13 | Hecho (tanda del 07/12); Correo Argentino cuando haya credenciales |
| Número de seguimiento del correo | RF18 | Hecho (tanda del 07/12) |
| Reseñas verificadas con estrellas | RF27–RF29, RF39 | Hecho (tanda del 07/12) |
| Clientes registrados y balance de ventas en el panel | RF40 | Hecho (tanda del 07/12) |
| Aplicación instalable (PWA): ícono en el celular y la compu, abre sin barra del navegador y carga rápido | RNF | Hecho (30/12, pedido de Fran) |
| Arrepentimientos en el panel | RF37 (solo arrepentimientos) | Hecho |

## Qué queda para después de la expo

Favoritos (RF10), testimonios, barra de promociones y medios de pago editables (RF30, RF31, RF38), galería de trabajos (RF08), equipos y egresados (RF09), consultas "no tengo diseño" guardadas (RF37), métricas (RF40) y visitas (RF41). También el pase automático a `cancelado` de los pedidos sin pagar después de 48 horas.

## Decisiones de esta etapa

- **Compra como invitado.** Todavía no hay cuentas de clientes, así que `pedidos` no tiene `usuario_id`; se agrega cuando lleguen las cuentas.
- **Diseños de hasta 4 MB** (no 5 MB como dice `06-DISENO-UI.md`): Vercel no deja pasar pedidos de más de 4,5 MB por una función. Se guardan en Vercel Blob, en la carpeta `disenos/`, igual que las fotos del panel (no se usa Cloudinary).
- **"Pagar al retirar" queda como `pagado` al crearse** (como dice `05-DATOS.md`) y descuenta el stock en ese momento. Los pedidos con Mercado Pago quedan en `pendiente_pago` y no tocan el stock hasta que el pago se aprueba.
- **El pedido pasa a `pagado` solo cuando el servidor confirma el pago con Mercado Pago** y el monto coincide con el total guardado: al cobrar (`/api/pagos/procesar`) o cuando llega el aviso (`/api/pagos/webhook`), lo que pase primero. Si el aviso llega dos veces, la segunda no hace nada.
- **`pedido_items` guarda el nombre del producto** del momento de la compra, para que el pedido se lea bien aunque después cambie el producto.
- **Datos del negocio sin inventar.** Dirección, horarios, titular, CUIT y medidas de talles están en `frontend/src/data/negocio.js` y `frontend/src/data/guiasTalles.js` en `null`: esas partes no aparecen hasta que el negocio las pase.
- **Dos tipos de producto (07/12, pedido de Fran después de verla publicada).** `productos.personalizable` separa los productos donde el cliente sube su diseño (las 12 bases, ahora "… personalizada") de los productos con diseño del catálogo (25, armados con las fotos de diseños que ya había). Estos últimos se agregan al carrito sin subir nada: `pedido_items.diseno_url` puede quedar vacío y el panel muestra "Diseño del catálogo".
- **Stock por color y talle (07/12).** Tabla `producto_variantes (producto_id, color, talle, stock)`; `talle = ''` cuando el producto no tiene talles. `productos.stock` es siempre la suma de sus variantes (lo usan el catálogo y el cartel "Sin stock"). Un producto sin variantes cargadas sigue usando su stock general. Se carga en el panel, en la pantalla del producto ("Stock por color y talle"); con variantes, el campo Stock y la edición rápida quedan de solo lectura. La venta descuenta la variante exacta y cancelar la devuelve. La carga inicial (10 por variante en los personalizables y 5 en los de diseño) es de ejemplo: el negocio la corrige desde el panel.
- **Brick con la marca.** `PagoMercadoPago.jsx` pasa `customization.visual.style.customVariables` (magenta, violeta, grafito, bordes de 10 px). Los campos de la tarjeta los dibuja Mercado Pago dentro de su propio marco y no toman la tipografía de la tienda.
- **Cuentas de clientes (07/12).** Tabla `usuarios` aparte de `administradores`. Se puede comprar con cuenta o sin cuenta: el email se pide siempre, así que el invitado igual recibe la confirmación y sigue su pedido con el código. Con la sesión iniciada el pedido queda ligado (`pedidos.usuario_id`) y aparece en "Mis pedidos"; no se ligan pedidos viejos por email porque el email no se verifica. El token del cliente lleva `rol: "cliente"` y el panel lo rechaza; el del panel ahora lleva `rol: "admin"`. Contraseña de 8 caracteres como mínimo. El panel pasó a entrar por `/admin/ingresar`; `/ingresar` es de los clientes.
- **Envío por zona (07/12).** Tabla `zonas_envio` con las 24 provincias más "Tinogasta (CP 5340)", con el costo vacío hasta que el negocio lo cargue en Panel › Envíos (no se inventaron costos). Zona sin costo = se compra igual y el envío queda "a coordinar". El servidor calcula el costo y lo suma al total y a la preferencia de Mercado Pago. Correo Argentino (API MiCorreo) necesita credenciales que el negocio pide por formulario: se conecta en `services/envios.js` cuando las tengan.
- **Pedidos a medida y pagos aparte (07/12).** El negocio arma el pedido (`origen = 'a_medida'`) con el precio acordado y el cliente lo ve y paga en `/pagar/SS-XXXX?t=...` (token aleatorio de 48 caracteres). El mismo enlace sirve para un pedido de la tienda que quedó sin pagar. Si pagó en mano o por transferencia, "Registrar pago" lo pasa a pagado con `metodo_pago = 'manual'` y el medio, descuenta stock y manda la confirmación.
- **Reseñas (07/12).** Solo de clientes con cuenta y un pedido entregado de ese producto, una por producto. Se publican solas; el panel puede ocultarlas, nunca editarlas. Se muestran como "Nombre I." con el sello "Compra verificada".
- **Balance (07/12).** Cuenta los pedidos cobrados por la fecha de cobro (`pagado_en`, en hora de Argentina): ingresos, cantidad, ticket promedio, por día, por medio de pago, productos más vendidos y lo que espera pago.
- **Mientras los datos sigan siendo de ejemplo**, el aviso "Sitio de demostración" queda en el pie y Mercado Pago se usa con credenciales de prueba.

## Archivos nuevos principales

- Backend (07/12): `db/migracion-tienda-completa.sql`, `middleware/requiereCliente.js`, `controllers/cuentas`, `resenas`, `enlacePago`, `admin.medida`, `admin.tienda`, `admin.balance`, `services/envios.js`, `services/pedidosMedida.js`, `validaciones/cuenta.js`, `validaciones/pedidoMedida.js` y sus rutas.
- Frontend (07/12): `pages/cuenta/` (Acceso, Recuperar, Restablecer, MiCuenta), `pages/tienda/PagarPedido.jsx`, `pages/admin/NuevoPedidoMedida.jsx`, `components/cuenta/`, `components/resenas/`, `components/confianza/`, `components/admin/` (BalanceVentas, GraficoIngresos, GestionClientes, GestionResenas, GestionEnvios, CobrarPedido, NumeroSeguimiento, ItemPedidoMedida), `data/textosCuenta.js`, `data/textosPanelTienda.js`, `services/cuentas.js`, `utils/sesionCliente.js`, `utils/envio.js`, `utils/balance.js`.
- Backend: `db/esquema-compras.sql`, `db/migracion-variantes.sql`, `services/stock.js`, `controllers/admin.variantes.controller.js`, `services/pedidos.js`, `services/mercadopago.js`, `services/email.js`, `services/plantillasEmail.js`, `controllers/pedidos.controller.js`, `pagos.controller.js`, `disenos.controller.js`, `arrepentimiento.controller.js`, `admin.pedidos.controller.js`, `routes/compras.routes.js`, `routes/admin.pedidos.routes.js`.
- Frontend: `components/compra/`, `context/`, `pages/tienda/` (Carrito, Checkout, ResultadoPago, Seguimiento, Arrepentimiento, Contacto, Legal), `pages/admin/DetallePedido.jsx`, `data/textosCompra.js`, `data/negocio.js`, `data/legales.js`, `data/guiasTalles.js`, `services/compras.js`, `components/admin/StockVariantes.jsx`, `utils/variantes.js`, `utils/stockVariantes.js`.
- Cómo conectar todo (base, Mercado Pago, Brevo y variables): `CONEXIONES-ETAPA-2.md`.
