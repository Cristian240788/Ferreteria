// Cargar variables desde .env si existe
import 'dotenv/config';
// Permitimos 5173 (por defecto) y 5174 (cuando Vite cambia de puerto) para CORS dinámico
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
export const EXTRA_FRONTEND_URL = process.env.EXTRA_FRONTEND_URL || 'http://localhost:5174';

export const DB_HOST = process.env.DB_HOST || 'dbtickets.ch2woi2k6hq4.us-east-2.rds.amazonaws.com';
export const DB_PORT = process.env.DB_PORT || 1433;
export const DB_DATABASE = process.env.DB_DATABASE || 'FerreteriaPOS';
export const DB_USER = process.env.DB_USER || 'admin';
export const DB_PASSWORD = process.env.DB_PASSWORD || 'admin1234.';

export const PORT = process.env.PORT || 4000;

export const sqlConfig = {
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_DATABASE,
  server: DB_HOST,
  port: parseInt(DB_PORT, 10),
  options: {
    encrypt: true,
    trustServerCertificate: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};
