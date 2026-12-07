-- Productos con diseño propio y stock por color y talle (etapa 2, 06/12/2026).
-- Ejecutar UNA vez en el SQL Editor de Neon, ANTES de publicar el código nuevo.
-- Se puede volver a correr sin problema: no duplica productos ni variantes.
--
-- Qué hace:
-- 1. Agrega "personalizable" a productos, crea producto_variantes (stock por
--    color y talle) y deja que un ítem de pedido no tenga diseño subido.
-- 2. Los 12 productos actuales pasan a ser los "personalizables" (el cliente
--    sube su diseño) y se renombran ("Botella" → "Botella personalizada").
--    Se quedan con las fotos de ejemplo "tu nombre", "tu frase", etc.
-- 3. Cada foto con un diseño ya hecho pasa a ser un producto aparte (25 en
--    total), con el mismo precio, categoría, colores y talles que su producto
--    base. La foto se mueve al producto nuevo.
-- 4. Crea el stock por color y talle con DATOS DE EJEMPLO: 10 unidades por
--    variante en los personalizables y 5 en los productos con diseño. Después
--    se corrige desde el panel.

-- ─── 1. Estructura ──────────────────────────────────────────────────────────
ALTER TABLE productos ADD COLUMN IF NOT EXISTS personalizable BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS producto_variantes (
  id          SERIAL PRIMARY KEY,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  color       VARCHAR(30) NOT NULL,
  talle       VARCHAR(10) NOT NULL DEFAULT '',  -- '' cuando el producto no tiene talles
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  UNIQUE (producto_id, color, talle)
);

ALTER TABLE pedido_items ALTER COLUMN diseno_url DROP NOT NULL;

-- ─── 2. Los productos actuales pasan a ser personalizables ─────────────────

UPDATE productos SET personalizable = TRUE, nombre = 'Taza de cerámica personalizada' WHERE slug = 'taza-ceramica' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Taza de polímero personalizada' WHERE slug = 'taza-polimero' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Termo personalizado' WHERE slug = 'termo' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Botella personalizada' WHERE slug = 'botella' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Remera personalizada' WHERE slug = 'remera' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Buzo personalizado' WHERE slug = 'buzo' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Campera personalizada' WHERE slug = 'campera' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Canilleras personalizadas' WHERE slug = 'canilleras' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Gorra personalizada' WHERE slug = 'gorra' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Llavero personalizado' WHERE slug = 'llavero' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Mousepad personalizado' WHERE slug = 'mousepad' AND personalizable = FALSE;
UPDATE productos SET personalizable = TRUE, nombre = 'Almohadón personalizado' WHERE slug = 'almohadon' AND personalizable = FALSE;

-- ─── 3. Un producto por cada diseño ya hecho ────────────────────────────────
-- El código sigue la numeración del panel (BOT-002, BOT-003…). Solo se crea si
-- la foto del diseño todavía está cargada en la base.

-- Taza Iglesia del Reloj
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'taza-iglesia-del-reloj', 'Taza Iglesia del Reloj', b.categoria_id, 'Diseño «Iglesia del Reloj» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'taza-ceramica'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/taza-ceramica-blanco-iglesia-reloj.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'taza-iglesia-del-reloj'), orden = 1
WHERE url = '/img/productos/taza-ceramica-blanco-iglesia-reloj.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'taza-iglesia-del-reloj');

-- Taza Iglesia de Adobe
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'taza-iglesia-de-adobe', 'Taza Iglesia de Adobe', b.categoria_id, 'Diseño «Iglesia de Adobe» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'taza-ceramica'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/taza-ceramica-negro-iglesia-adobe.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'taza-iglesia-de-adobe'), orden = 1
WHERE url = '/img/productos/taza-ceramica-negro-iglesia-adobe.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'taza-iglesia-de-adobe');

-- Taza Iglesia de Andacollo
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'taza-iglesia-de-andacollo', 'Taza Iglesia de Andacollo', b.categoria_id, 'Diseño «Iglesia de Andacollo» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'taza-ceramica'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/taza-ceramica-beige-iglesia-andacollo.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'taza-iglesia-de-andacollo'), orden = 1
WHERE url = '/img/productos/taza-ceramica-beige-iglesia-andacollo.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'taza-iglesia-de-andacollo');

-- Taza Copa de vino
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'taza-copa-de-vino', 'Taza Copa de vino', b.categoria_id, 'Diseño «Copa de vino» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'taza-ceramica'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/taza-ceramica-verde-claro-copa-vino.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'taza-copa-de-vino'), orden = 1
WHERE url = '/img/productos/taza-ceramica-verde-claro-copa-vino.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'taza-copa-de-vino');

-- Termo Ecoparque Andalucás
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'termo-ecoparque-andalucas', 'Termo Ecoparque Andalucás', b.categoria_id, 'Diseño «Ecoparque Andalucás» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'termo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/termo-negro-ecoparque-andalucas.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'termo-ecoparque-andalucas'), orden = 1
WHERE url = '/img/productos/termo-negro-ecoparque-andalucas.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'termo-ecoparque-andalucas');

-- Termo Iglesia del Reloj
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'termo-iglesia-del-reloj', 'Termo Iglesia del Reloj', b.categoria_id, 'Diseño «Iglesia del Reloj» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'termo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/termo-blanco-iglesia-reloj.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'termo-iglesia-del-reloj'), orden = 1
WHERE url = '/img/productos/termo-blanco-iglesia-reloj.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'termo-iglesia-del-reloj');

-- Termo Iglesia de Andacollo
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'termo-iglesia-de-andacollo', 'Termo Iglesia de Andacollo', b.categoria_id, 'Diseño «Iglesia de Andacollo» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'termo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/termo-rosa-iglesia-andacollo.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'termo-iglesia-de-andacollo'), orden = 1
WHERE url = '/img/productos/termo-rosa-iglesia-andacollo.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'termo-iglesia-de-andacollo');

-- Termo Iglesia de Adobe
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'termo-iglesia-de-adobe', 'Termo Iglesia de Adobe', b.categoria_id, 'Diseño «Iglesia de Adobe» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'termo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/termo-verde-claro-iglesia-adobe.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'termo-iglesia-de-adobe'), orden = 1
WHERE url = '/img/productos/termo-verde-claro-iglesia-adobe.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'termo-iglesia-de-adobe');

-- Botella Más fuerte que ayer
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'botella-mas-fuerte-que-ayer', 'Botella Más fuerte que ayer', b.categoria_id, 'Diseño «Más fuerte que ayer» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'botella'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/botella-blanco-mas-fuerte-que-ayer.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'botella-mas-fuerte-que-ayer'), orden = 1
WHERE url = '/img/productos/botella-blanco-mas-fuerte-que-ayer.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'botella-mas-fuerte-que-ayer');

-- Botella Un paso más
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'botella-un-paso-mas', 'Botella Un paso más', b.categoria_id, 'Diseño «Un paso más» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'botella'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/botella-azul-un-paso-mas.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'botella-un-paso-mas'), orden = 1
WHERE url = '/img/productos/botella-azul-un-paso-mas.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'botella-un-paso-mas');

-- Botella No pares
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'botella-no-pares', 'Botella No pares', b.categoria_id, 'Diseño «No pares» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'botella'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/botella-negro-no-pares.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'botella-no-pares'), orden = 1
WHERE url = '/img/productos/botella-negro-no-pares.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'botella-no-pares');

-- Remera Letras de Tinogasta
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'remera-letras-de-tinogasta', 'Remera Letras de Tinogasta', b.categoria_id, 'Diseño «Letras de Tinogasta» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'remera'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/remera-blanco-letras-tinogasta.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'remera-letras-de-tinogasta'), orden = 1
WHERE url = '/img/productos/remera-blanco-letras-tinogasta.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'remera-letras-de-tinogasta');

-- Remera Cartel de la plaza
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'remera-cartel-de-la-plaza', 'Remera Cartel de la plaza', b.categoria_id, 'Diseño «Cartel de la plaza» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'remera'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/remera-negro-cartel-plaza.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'remera-cartel-de-la-plaza'), orden = 1
WHERE url = '/img/productos/remera-negro-cartel-plaza.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'remera-cartel-de-la-plaza');

-- Buzo Cartel de la plaza
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'buzo-cartel-de-la-plaza', 'Buzo Cartel de la plaza', b.categoria_id, 'Diseño «Cartel de la plaza» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'buzo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/buzo-blanco-cartel-plaza.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'buzo-cartel-de-la-plaza'), orden = 1
WHERE url = '/img/productos/buzo-blanco-cartel-plaza.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'buzo-cartel-de-la-plaza');

-- Buzo Iglesia de Adobe
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'buzo-iglesia-de-adobe', 'Buzo Iglesia de Adobe', b.categoria_id, 'Diseño «Iglesia de Adobe» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'buzo'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/buzo-negro-iglesia-adobe.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'buzo-iglesia-de-adobe'), orden = 1
WHERE url = '/img/productos/buzo-negro-iglesia-adobe.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'buzo-iglesia-de-adobe');

-- Campera Ruta del Adobe
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'campera-ruta-del-adobe', 'Campera Ruta del Adobe', b.categoria_id, 'Diseño «Ruta del Adobe» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'campera'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/campera-blanco-ruta-del-adobe.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'campera-ruta-del-adobe'), orden = 1
WHERE url = '/img/productos/campera-blanco-ruta-del-adobe.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'campera-ruta-del-adobe');

-- Campera Iglesia del Reloj
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'campera-iglesia-del-reloj', 'Campera Iglesia del Reloj', b.categoria_id, 'Diseño «Iglesia del Reloj» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'campera'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/campera-negro-iglesia-reloj.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'campera-iglesia-del-reloj'), orden = 1
WHERE url = '/img/productos/campera-negro-iglesia-reloj.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'campera-iglesia-del-reloj');

-- Canilleras Diseño deportivo
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'canilleras-diseno-deportivo', 'Canilleras Diseño deportivo', b.categoria_id, 'Diseño «Diseño deportivo» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'canilleras'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/canilleras-negro-diseno-deportivo.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'canilleras-diseno-deportivo'), orden = 1
WHERE url = '/img/productos/canilleras-negro-diseno-deportivo.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'canilleras-diseno-deportivo');

-- Canilleras Argentina Malvinas
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'canilleras-argentina-malvinas', 'Canilleras Argentina Malvinas', b.categoria_id, 'Diseño «Argentina Malvinas» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'canilleras'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/canilleras-negro-argentina-malvinas.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'canilleras-argentina-malvinas'), orden = 1
WHERE url = '/img/productos/canilleras-negro-argentina-malvinas.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'canilleras-argentina-malvinas');

-- Gorra Cartel de la plaza
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'gorra-cartel-de-la-plaza', 'Gorra Cartel de la plaza', b.categoria_id, 'Diseño «Cartel de la plaza» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'gorra'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/gorra-blanco-cartel-plaza.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'gorra-cartel-de-la-plaza'), orden = 1
WHERE url = '/img/productos/gorra-blanco-cartel-plaza.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'gorra-cartel-de-la-plaza');

-- Gorra Iglesia de Adobe
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'gorra-iglesia-de-adobe', 'Gorra Iglesia de Adobe', b.categoria_id, 'Diseño «Iglesia de Adobe» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'gorra'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/gorra-negro-iglesia-adobe.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'gorra-iglesia-de-adobe'), orden = 1
WHERE url = '/img/productos/gorra-negro-iglesia-adobe.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'gorra-iglesia-de-adobe');

-- Llavero Yo amo Tinogasta
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'llavero-yo-amo-tinogasta', 'Llavero Yo amo Tinogasta', b.categoria_id, 'Diseño «Yo amo Tinogasta» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'llavero'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/llavero-transparente-yo-amo-tinogasta.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'llavero-yo-amo-tinogasta'), orden = 1
WHERE url = '/img/productos/llavero-transparente-yo-amo-tinogasta.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'llavero-yo-amo-tinogasta');

-- Llavero Iglesia del Reloj
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'llavero-iglesia-del-reloj', 'Llavero Iglesia del Reloj', b.categoria_id, 'Diseño «Iglesia del Reloj» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'llavero'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/llavero-blanco-iglesia-reloj.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'llavero-iglesia-del-reloj'), orden = 1
WHERE url = '/img/productos/llavero-blanco-iglesia-reloj.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'llavero-iglesia-del-reloj');

-- Mousepad Ecoparque Andalucás
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'mousepad-ecoparque-andalucas', 'Mousepad Ecoparque Andalucás', b.categoria_id, 'Diseño «Ecoparque Andalucás» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'mousepad'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/mousepad-blanco-ecoparque-andalucas.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'mousepad-ecoparque-andalucas'), orden = 1
WHERE url = '/img/productos/mousepad-blanco-ecoparque-andalucas.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'mousepad-ecoparque-andalucas');

-- Mousepad Letras de Tinogasta
INSERT INTO productos (codigo, slug, nombre, categoria_id, descripcion, precio, talles, colores, guia_talles, destacado, activo, personalizable)
SELECT
  split_part(b.codigo, '-', 1) || '-' || LPAD((
    SELECT COALESCE(MAX(NULLIF(substring(o.codigo FROM '[0-9]+$'), '')::int), 0) + 1
    FROM productos o WHERE o.codigo LIKE split_part(b.codigo, '-', 1) || '-%')::text, 3, '0'),
  'mousepad-letras-de-tinogasta', 'Mousepad Letras de Tinogasta', b.categoria_id, 'Diseño «Letras de Tinogasta» de Sean''s Store, estampado por sublimación en nuestro taller de Tinogasta.',
  b.precio, b.talles, b.colores, b.guia_talles, FALSE, TRUE, FALSE
FROM productos b
WHERE b.slug = 'mousepad'
  AND EXISTS (SELECT 1 FROM producto_fotos f WHERE f.url = '/img/productos/mousepad-blanco-letras-tinogasta.webp')
ON CONFLICT (slug) DO NOTHING;
UPDATE producto_fotos SET producto_id = (SELECT id FROM productos WHERE slug = 'mousepad-letras-de-tinogasta'), orden = 1
WHERE url = '/img/productos/mousepad-blanco-letras-tinogasta.webp' AND EXISTS (SELECT 1 FROM productos WHERE slug = 'mousepad-letras-de-tinogasta');

-- Las fotos que quedaron en cada producto se renumeran 1, 2, 3… (la 1 es la principal).
UPDATE producto_fotos f SET orden = r.nuevo
FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY producto_id ORDER BY orden, id) AS nuevo FROM producto_fotos) r
WHERE f.id = r.id AND f.orden <> r.nuevo;

-- ─── 4. Stock de ejemplo por color y talle ─────────────────────────────────
INSERT INTO producto_variantes (producto_id, color, talle, stock)
SELECT p.id, c.color, t.talle, CASE WHEN p.personalizable THEN 10 ELSE 5 END
FROM productos p
CROSS JOIN LATERAL unnest(p.colores) AS c(color)
CROSS JOIN LATERAL unnest(CASE WHEN cardinality(p.talles) = 0 THEN ARRAY[''] ELSE p.talles END) AS t(talle)
ON CONFLICT (producto_id, color, talle) DO NOTHING;

-- El stock total de cada producto es la suma de sus variantes.
UPDATE productos p SET stock = s.total
FROM (SELECT producto_id, SUM(stock)::int AS total FROM producto_variantes GROUP BY producto_id) s
WHERE p.id = s.producto_id;

-- Para revisar:
-- SELECT p.codigo, p.nombre, p.personalizable, p.precio, p.stock,
--        (SELECT COUNT(*) FROM producto_fotos f WHERE f.producto_id = p.id) AS fotos
-- FROM productos p ORDER BY p.categoria_id, p.personalizable DESC, p.nombre;
