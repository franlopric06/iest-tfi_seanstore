-- Compras online (etapa 2): pedidos, sus ítems y los pedidos de arrepentimiento.
-- Ejecutar una sola vez en el SQL Editor de Neon, ANTES de publicar el código nuevo.
-- Se puede volver a correr sin problema (IF NOT EXISTS).
-- Basado en docs/05-DATOS.md. Diferencias: no hay tabla usuarios todavía (las
-- cuentas de clientes llegan después), así que pedidos no tiene usuario_id, y
-- pedido_items guarda el nombre del producto al momento de la compra.

CREATE TABLE IF NOT EXISTS pedidos (
  id              SERIAL PRIMARY KEY,
  codigo          VARCHAR(10) UNIQUE NOT NULL,
  nombre_cliente  VARCHAR(100) NOT NULL,
  email           VARCHAR(120) NOT NULL,
  telefono        VARCHAR(20) NOT NULL,
  tipo_entrega    VARCHAR(10) NOT NULL CHECK (tipo_entrega IN ('retiro', 'envio')),
  direccion_envio TEXT,
  metodo_pago     VARCHAR(20) NOT NULL CHECK (metodo_pago IN ('mercadopago', 'en_local')),
  subtotal        NUMERIC(12,2) NOT NULL DEFAULT 0,
  costo_envio     NUMERIC(12,2) NOT NULL DEFAULT 0,
  total           NUMERIC(12,2) NOT NULL DEFAULT 0,
  estado          VARCHAR(20) NOT NULL DEFAULT 'pendiente_pago' CHECK (estado IN
                  ('pendiente_pago', 'pagado', 'en_produccion', 'listo', 'enviado', 'entregado', 'cancelado', 'devuelto')),
  motivo_cancelacion VARCHAR(300),
  mp_pago_id      VARCHAR(100) UNIQUE,
  entregado_en    TIMESTAMPTZ,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id              SERIAL PRIMARY KEY,
  pedido_id       INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id     INTEGER NOT NULL REFERENCES productos(id),
  nombre_producto VARCHAR(120) NOT NULL,
  cantidad        INTEGER NOT NULL CHECK (cantidad BETWEEN 1 AND 500),
  talle           VARCHAR(10),
  color           VARCHAR(30),
  diseno_url      VARCHAR(500) NOT NULL,
  nota            TEXT,
  precio_unitario NUMERIC(12,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS pedido_items_pedido ON pedido_items (pedido_id);
CREATE INDEX IF NOT EXISTS pedidos_estado ON pedidos (estado);

CREATE TABLE IF NOT EXISTS arrepentimientos (
  id            SERIAL PRIMARY KEY,
  codigo        VARCHAR(10) UNIQUE NOT NULL,
  pedido_codigo VARCHAR(10) NOT NULL,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(120) NOT NULL,
  motivo        TEXT,
  estado        VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aceptado', 'rechazado')),
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Para revisar: SELECT table_name FROM information_schema.tables
--   WHERE table_name IN ('pedidos', 'pedido_items', 'arrepentimientos');
