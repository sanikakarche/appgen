import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export { pool };

export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS apps (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      config JSONB NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS app_data (
      id SERIAL PRIMARY KEY,
      app_id INTEGER REFERENCES apps(id) ON DELETE CASCADE,
      collection VARCHAR(255) NOT NULL,
      data JSONB NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    ALTER TABLE app_data DROP CONSTRAINT IF EXISTS app_data_app_id_fkey;
    ALTER TABLE app_data ADD CONSTRAINT app_data_app_id_fkey
      FOREIGN KEY (app_id) REFERENCES apps(id) ON DELETE CASCADE;
  `);
  console.log('✅ Database initialized');
}