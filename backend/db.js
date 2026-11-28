const fs = require('node:fs');
const path = require('node:path');
const sql = require('mssql');
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
let pool;
async function connect() {
  if (pool?.connected) return pool;
  for (const key of ['DB_SERVER','DB_DATABASE','DB_USER','DB_PASSWORD']) {
    if (!process.env[key]) throw new Error(`Falta configurar ${key} en backend/.env`);
  }
  pool = await new sql.ConnectionPool({
    server: process.env.DB_SERVER, database: process.env.DB_DATABASE,
    user: process.env.DB_USER, password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT || 1433),
    options: { encrypt: true, trustServerCertificate: false, useUTC: true },
    connectionTimeout: 60000, requestTimeout: 30000,
    pool: { max: 5, min: 0, idleTimeoutMillis: 30000 }
  }).connect();
  pool.on('error', e => console.error('Error del pool SQL:', e.code || 'SQL'));
  return pool;
}
async function close() { if (pool) { await pool.close(); pool = undefined; } }
module.exports = { sql, connect, close };
