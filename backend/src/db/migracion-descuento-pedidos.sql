-- Sean's Store · 31/12/2026.
-- Cada producto de un pedido guarda el precio normal y el descuento que tenía
-- al momento de la compra, para ver en Pedidos y en el Balance cuánto se
-- descontó. Los pedidos anteriores quedan sin descuento (precio_lista vacío).
-- Se corre en el SQL Editor de Neon. Se puede correr más de una vez.
ALTER TABLE pedido_items ADD COLUMN IF NOT EXISTS precio_lista NUMERIC(12,2);
ALTER TABLE pedido_items ADD COLUMN IF NOT EXISTS descuento SMALLINT NOT NULL DEFAULT 0;
