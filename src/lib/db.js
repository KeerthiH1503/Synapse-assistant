
import mysql from 'mysql2/promise';

export async function query(sql, params) {
  // Use environment variables for database connection
  // Ensure you have these in your .env file
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    const [results] = await connection.execute(sql, params);
    return results;
  } finally {
    // Ensure the connection is closed after the query.
    await connection.end();
  }
}
