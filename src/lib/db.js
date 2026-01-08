
import mysql from 'mysql2/promise';

// Create a connection pool. This is more efficient than creating a new connection
// for every query, especially in a serverless environment.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Export a query function that uses the pool
export async function query(sql, params) {
  const [results] = await pool.execute(sql, params);
  return results;
}
