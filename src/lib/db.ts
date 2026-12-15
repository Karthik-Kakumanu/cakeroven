import mysql, { type Pool } from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var cakeRovenDbPool: Pool | undefined;
}

function createPool() {
  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;

  if (!user || !password || !database) {
    throw new Error("Database is not configured. Set DB_USER, DB_PASSWORD, and DB_NAME.");
  }

  return mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 5),
    queueLimit: 0,
    enableKeepAlive: true,
  });
}

export function getDbPool() {
  // Reuse one pool for the lifetime of the Node.js process in every
  // environment. Creating a pool per request exhausts Hostinger's MySQL
  // connection limit and causes intermittent 500/503 responses.
  global.cakeRovenDbPool ??= createPool();
  return global.cakeRovenDbPool;
}
