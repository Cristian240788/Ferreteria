import express from 'express';
import cors from 'cors';
import sql from 'mssql';
import { FRONTEND_URL, EXTRA_FRONTEND_URL, PORT, sqlConfig } from './config.js';

import productosRoutes from './modules/productos/routes.js';
import tiposRoutes from './modules/tipos/routes.js';
import tiendasRoutes from './modules/tiendas/routes.js';
import inventarioRoutes from './modules/inventario/routes.js';
import empleadosRoutes from './modules/empleados/routes.js';
import rolesRoutes from './modules/roles/routes.js';
import usuariosRoutes from './modules/usuarios/routes.js';
import usuarioRolRoutes from './modules/usuariorol/routes.js';
import proveedoresRoutes from './modules/proveedores/routes.js';
import ordenesCompraRoutes from './modules/ordenescompra/routes.js';
import ocDetalleRoutes from './modules/ocdetalle/routes.js';

const app = express();
// DEBUG: mostrar configuración de conexión para verificar variables de entorno
console.log('DB connecting to', sqlConfig.server, ':', sqlConfig.port, 'Database:', sqlConfig.database, 'User:', sqlConfig.user);
app.use(express.json());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // permitir herramientas locales como curl/postman
    const allowed = [FRONTEND_URL, EXTRA_FRONTEND_URL];
    if (allowed.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS: ' + origin));
  }
}));

app.get('/ping', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request().query('SELECT GETDATE() as now');
    res.json({ pong: result.recordset[0].now });
  } catch (e) {
    res.status(500).json({ error: 'DB connection failed', details: e.message });
  }
});

// Diagnóstico de conexión: devuelve BD actual y login
app.get('/db-info', async (_req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const info = await pool
      .request()
      .query("SELECT DB_NAME() AS databaseName, SUSER_SNAME() AS loginName, @@VERSION AS sqlVersion");
    res.json(info.recordset[0]);
  } catch (e) {
    res.status(500).json({ error: 'DB connection failed', details: e.message });
  }
});

app.use('/api/tipos', tiposRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/tiendas', tiendasRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/empleados', empleadosRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/usuariorol', usuarioRolRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/ordenescompra', ordenesCompraRoutes);
app.use('/api/ocdetalle', ocDetalleRoutes);

app.listen(PORT, () => {
  console.log(`Ferreteria POS API running on port ${PORT}`);
});
