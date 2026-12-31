-- Sean's Store · 31/12/2026.
-- Descuentos en productos y sección de ofertas de la portada.
-- Se corre en el SQL Editor de Neon. Se puede correr más de una vez.

-- 1. Descuento de cada producto: porcentaje y fecha de fin (opcional).
--    El precio normal se guarda en precio_anterior mientras dura el descuento.
ALTER TABLE productos ADD COLUMN IF NOT EXISTS descuento SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS descuento_hasta DATE;

-- 2. Sección de ofertas (una sola): título, texto y si se ve en la tienda.
CREATE TABLE IF NOT EXISTS seccion_ofertas (
  id      SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  titulo  VARCHAR(60) NOT NULL DEFAULT 'Ofertas',
  bajada  VARCHAR(120),
  visible BOOLEAN NOT NULL DEFAULT FALSE
);
INSERT INTO seccion_ofertas (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 3. Productos de la sección, en el orden en que se muestran.
CREATE TABLE IF NOT EXISTS seccion_ofertas_productos (
  producto_id INTEGER PRIMARY KEY REFERENCES productos(id) ON DELETE CASCADE,
  orden       INTEGER NOT NULL
);
