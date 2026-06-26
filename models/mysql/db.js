import mysql from 'mysql2/promise'

export const pool = await mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'multimedia_db',
  port: process.env.DB_PORT || 3306,
  charset: 'utf8mb4'
})
