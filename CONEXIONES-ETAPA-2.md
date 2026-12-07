# Conexiones de la etapa 2

Pasos para que la compra online funcione publicada. Se hacen una sola vez, en este orden. Ninguna clave se escribe en el código ni en el chat: van en `.env` (local) y en las variables de Vercel.

## 1. Copiar los archivos y probar en local

1. Copiá el contenido del zip sobre la carpeta del proyecto, reemplazando.
2. Borrá `frontend/src/components/tienda/PedidoWhatsApp.jsx` (lo reemplaza `components/compra/CompraProducto.jsx`).
3. En `frontend`, corré `npm install` (se agregó `@mercadopago/sdk-react`).
4. Corré `npm test` en `frontend` y en `backend`: tienen que estar en verde.

## 2. Base de datos (Neon)

En el SQL Editor de Neon, ejecutá `backend/src/db/esquema-compras.sql`. Crea `pedidos`, `pedido_items` y `arrepentimientos`. Se puede volver a correr sin problema.

Para revisar que estén: la consulta del final del archivo tiene que mostrar las tres tablas.

**Después (cambio del 07/12):** ejecutá `backend/src/db/migracion-variantes.sql`, también en el SQL Editor de Neon, **antes de subir el código nuevo**. Agrega el stock por color y talle, renombra las 12 bases a "… personalizada" y crea los 25 productos con diseño del catálogo. Si lo corrés dos veces no duplica nada. Para revisar, corré la consulta que está comentada al final del archivo: tiene que listar 37 productos.

**Y después (tanda del 07/12):** ejecutá `backend/src/db/migracion-tienda-completa.sql`, también antes de subir el código. Crea las cuentas de clientes, las zonas de envío, las reseñas y los campos nuevos de los pedidos. Se puede correr dos veces sin problema.

Después de publicar: en el panel, pestaña **Envíos**, cargá el costo de envío de cada zona que quieras cobrar online. Las que quedan vacías se coordinan por WhatsApp. El panel ahora se abre desde `/admin/ingresar` (el botón "Ingresar" de arriba es para los clientes).

## 3. Mercado Pago (credenciales de prueba)

1. Entrá a Mercado Pago Developers con la cuenta que vayas a usar y abrí **Tus integraciones**.
2. Creá una aplicación para pagos online con **Checkout Bricks** (o usá la de Flowness si es la misma cuenta y te sirve para probar).
3. En **Credenciales de prueba** vas a ver la **Public Key** y el **Access Token**.
   - Public Key → frontend: `VITE_MP_PUBLIC_KEY`
   - Access Token → backend: `MP_ACCESS_TOKEN`
4. En **Webhooks** de la misma aplicación, cargá la dirección `https://sean-store-api.vercel.app/api/pagos/webhook` con el evento **Pagos**. Copiá la **clave secreta** que te da y guardala en `MP_WEBHOOK_SECRET`.

Para pagar en las pruebas se usan las tarjetas de prueba que publica Mercado Pago (buscá "tarjetas de prueba" en su documentación). El nombre del titular decide el resultado: `APRO` aprueba y `OTHE` rechaza.

## 4. Emails (Brevo)

Igual que en Flowness: en Brevo creá una clave de API y validá el email remitente.

- `BREVO_API_KEY`: la clave de API.
- `EMAIL_REMITENTE`: el email validado en Brevo.

Si estas dos no están, la tienda funciona igual pero no manda emails (queda un aviso en los registros de Vercel).

## 5. Variables en Vercel

**Proyecto de la API** (`sean-store-api`), en Settings → Environment Variables:

| Variable | Valor |
| --- | --- |
| `API_URL` | `https://sean-store-api.vercel.app` |
| `MP_ACCESS_TOKEN` | Access Token de prueba |
| `MP_WEBHOOK_SECRET` | Clave secreta del webhook |
| `BREVO_API_KEY` | Clave de Brevo |
| `EMAIL_REMITENTE` | Email validado en Brevo |

`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` y el Blob ya están cargados desde la etapa 1. Los diseños de los clientes se guardan en el mismo Blob, en la carpeta `disenos/`.

**Proyecto de la tienda** (`sean-store`):

| Variable | Valor |
| --- | --- |
| `VITE_MP_PUBLIC_KEY` | Public Key de prueba |

Después de cargar las variables, hacé **Redeploy** de los dos proyectos (las `VITE_` se leen al construir la tienda).

En local, las mismas variables van en `backend/.env` y `frontend/.env` (ver los `.env.ejemplo`).

## 6. Prueba completa

1. Entrá a un producto, elegí **Tengo mi diseño**, subí una imagen y agregalo al carrito.
2. En el carrito, **Ir a pagar** → completá tus datos → **Retiro en el local** → **Pagar al retirar**. Tiene que aparecer el código `SS-…`, llegar el email y verse el pedido en el panel, pestaña **Pedidos**, con el stock descontado.
3. Repetí con **Pagar con Mercado Pago** y una tarjeta de prueba con titular `APRO`. El pedido tiene que quedar **Pagado**.
4. En el panel, pasá un pedido a **En producción** y después a **Listo**: tienen que llegar los emails.
5. Probá **Seguí tu pedido** con el código y el email, y el **Botón de arrepentimiento** del pie.

## 7. Antes de usarla de verdad

- Cargar los datos reales del negocio en `frontend/src/data/negocio.js` (dirección, horarios, email, titular y CUIT) y las medidas en `frontend/src/data/guiasTalles.js`.
- Cargar precios y stock reales desde el panel.
- Cambiar las credenciales de prueba de Mercado Pago por las de producción de la cuenta del negocio.
- Sacar el aviso "Sitio de demostración" del pie (`textos.footer.aviso`).
- Que un profesional revise las páginas legales.
