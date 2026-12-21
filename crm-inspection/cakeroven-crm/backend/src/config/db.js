const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE || 5),
  queueLimit: 0,
  timezone: "Z",
  charset: "utf8mb4",
});

async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return {
    rows,
    rowCount: Array.isArray(rows) ? rows.length : Number(rows.affectedRows || 0),
  };
}

async function withClient(fn) {
  const client = await pool.getConnection();
  try {
    await client.beginTransaction();
    const result = await fn({
      query: async (sql, params = []) => {
        const [rows] = await client.query(sql, params);
        return {
          rows,
          rowCount: Array.isArray(rows) ? rows.length : Number(rows.affectedRows || 0),
        };
      },
    });
    await client.commit();
    return result;
  } catch (error) {
    await client.rollback();
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { pool, query, withClient };
