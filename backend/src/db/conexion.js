import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "",
  ssl: process.env.DATABASE_URL ? true : false,
});

export const consulta = (texto, parametros) => pool.query(texto, parametros);

// Corre varias consultas como una sola operación (etapa 2: crear un pedido,
// confirmar un pago). Si alguna falla, se deshace todo y no queda nada a medias.
// "trabajo" recibe una función con la misma forma que consulta(texto, parametros).
export const transaccion = async (trabajo) => {
  const cliente = await pool.connect();
  try {
    await cliente.query("BEGIN");
    const resultado = await trabajo((texto, parametros) => cliente.query(texto, parametros));
    await cliente.query("COMMIT");
    return resultado;
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  } finally {
    cliente.release();
  }
};
