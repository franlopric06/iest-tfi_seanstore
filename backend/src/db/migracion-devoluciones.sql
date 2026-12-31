-- Sean's Store · 30/12/2026.
-- Estado "devuelto" (arrepentimiento aceptado con el pedido ya entregado) y
-- motivo de cancelación o devolución en cada pedido.
-- Se corre en el SQL Editor de Neon DESPUÉS de migracion-tienda-completa.sql.
-- Se puede correr más de una vez: no duplica ni borra nada.

-- 1. Agrega "devuelto" a los estados permitidos.
ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_estado_check;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_estado_check CHECK (estado IN
  ('pendiente_pago', 'pagado', 'en_produccion', 'listo', 'enviado', 'entregado', 'cancelado', 'devuelto'));

-- 2. Por qué se canceló o se devolvió (lo ve el cliente en el email).
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS motivo_cancelacion VARCHAR(300);
