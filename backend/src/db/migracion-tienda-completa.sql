-- Sean's Store · etapa 2, tanda del 07/12/2026.
-- Cuentas de clientes, envío con costo por zona, pedidos a medida con link de
-- pago, pagos registrados a mano, número de seguimiento y reseñas verificadas.
-- Se corre en el SQL Editor de Neon DESPUÉS de migracion-variantes.sql.
-- Se puede correr más de una vez: no duplica ni borra nada.

-- 1. Cuentas de clientes (05-DATOS.md › usuarios). El negocio sigue entrando
--    al panel con la tabla administradores; acá solo hay clientes.
CREATE TABLE IF NOT EXISTS usuarios (
  id            SERIAL PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  email         VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono      VARCHAR(20),
  creado_en     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Recuperar la contraseña: el token en claro solo viaja en el email; acá se
-- guarda su hash (SHA-256) y vence a la hora.
CREATE TABLE IF NOT EXISTS tokens_recuperacion (
  id         SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token_hash VARCHAR(64) UNIQUE NOT NULL,
  vence_en   TIMESTAMPTZ NOT NULL,
  usado      BOOLEAN NOT NULL DEFAULT FALSE
);

-- 2. Pedidos: cliente con cuenta, dirección completa, seguimiento del correo,
--    pedidos a medida y pagos registrados a mano desde el panel.
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS provincia VARCHAR(40);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS localidad VARCHAR(80);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS codigo_postal VARCHAR(10);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS envio_a_coordinar BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS numero_seguimiento VARCHAR(60);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS origen VARCHAR(10) NOT NULL DEFAULT 'tienda';
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS token_pago VARCHAR(64);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS medio_pago_manual VARCHAR(20);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS pagado_en TIMESTAMPTZ;

ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_origen_check;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_origen_check CHECK (origen IN ('tienda', 'a_medida'));

-- "manual": cobrado fuera de la página (efectivo, transferencia), lo registra el negocio.
ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_metodo_pago_check;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_metodo_pago_check
  CHECK (metodo_pago IN ('mercadopago', 'en_local', 'manual'));

ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_medio_pago_manual_check;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_medio_pago_manual_check
  CHECK (medio_pago_manual IS NULL OR medio_pago_manual IN ('efectivo', 'transferencia', 'mercadopago', 'otro'));

CREATE INDEX IF NOT EXISTS pedidos_usuario ON pedidos (usuario_id);

-- Los pedidos que ya estaban pagados toman su fecha de alta como fecha de pago
-- (la usa el balance).
UPDATE pedidos SET pagado_en = creado_en
WHERE pagado_en IS NULL AND estado NOT IN ('pendiente_pago', 'cancelado');

-- 3. Costo de envío por zona. El costo lo carga el negocio desde el panel:
--    vacío (NULL) = no se cobra online y se coordina por WhatsApp.
CREATE TABLE IF NOT EXISTS zonas_envio (
  clave  VARCHAR(40) PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  costo  NUMERIC(12,2) CHECK (costo IS NULL OR costo >= 0),
  orden  INTEGER NOT NULL DEFAULT 0
);

INSERT INTO zonas_envio (clave, nombre, orden) VALUES
  ('tinogasta', 'Tinogasta (CP 5340)', 0),
  ('catamarca', 'Catamarca', 1),
  ('buenos-aires', 'Buenos Aires', 2),
  ('caba', 'Ciudad Autónoma de Buenos Aires', 3),
  ('chaco', 'Chaco', 4),
  ('chubut', 'Chubut', 5),
  ('cordoba', 'Córdoba', 6),
  ('corrientes', 'Corrientes', 7),
  ('entre-rios', 'Entre Ríos', 8),
  ('formosa', 'Formosa', 9),
  ('jujuy', 'Jujuy', 10),
  ('la-pampa', 'La Pampa', 11),
  ('la-rioja', 'La Rioja', 12),
  ('mendoza', 'Mendoza', 13),
  ('misiones', 'Misiones', 14),
  ('neuquen', 'Neuquén', 15),
  ('rio-negro', 'Río Negro', 16),
  ('salta', 'Salta', 17),
  ('san-juan', 'San Juan', 18),
  ('san-luis', 'San Luis', 19),
  ('santa-cruz', 'Santa Cruz', 20),
  ('santa-fe', 'Santa Fe', 21),
  ('santiago-del-estero', 'Santiago del Estero', 22),
  ('tierra-del-fuego', 'Tierra del Fuego', 23),
  ('tucuman', 'Tucumán', 24)
ON CONFLICT (clave) DO NOTHING;

-- 4. Diseños de los pedidos a medida: los sube el negocio y el producto
--    puede no tener imagen todavía.
ALTER TABLE pedido_items ALTER COLUMN diseno_url DROP NOT NULL;

-- 5. Reseñas verificadas (RF27): solo de clientes con cuenta que recibieron el
--    producto. Se publican solas; el negocio puede ocultarlas, nunca editarlas.
CREATE TABLE IF NOT EXISTS resenas (
  id              SERIAL PRIMARY KEY,
  producto_id     INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  usuario_id      INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  pedido_id       INTEGER REFERENCES pedidos(id) ON DELETE SET NULL,
  nombre_mostrado VARCHAR(60) NOT NULL,
  estrellas       SMALLINT NOT NULL CHECK (estrellas BETWEEN 1 AND 5),
  comentario      TEXT,
  estado          VARCHAR(10) NOT NULL DEFAULT 'publicada' CHECK (estado IN ('publicada', 'oculta')),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (producto_id, usuario_id)
);

CREATE INDEX IF NOT EXISTS resenas_producto ON resenas (producto_id, estado);

-- Para revisar:
-- SELECT table_name FROM information_schema.tables
--   WHERE table_name IN ('usuarios', 'tokens_recuperacion', 'zonas_envio', 'resenas');
