import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todas las asignaciones usuario-rol
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT ur.*, 
             u.Usuario, 
             e.Nombre as EmpleadoNombre, 
             e.Apellido as EmpleadoApellido,
             r.Nombre as RolNombre, 
             r.Descripcion as RolDescripcion
      FROM UsuarioRol ur
      INNER JOIN Usuarios u ON ur.UsuarioID = u.UsuarioID
      INNER JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
      INNER JOIN Roles r ON ur.RolID = r.RolID
      ORDER BY e.Apellido, e.Nombre, r.Nombre
    `);
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener asignaciones por usuario
router.get('/usuario/:usuarioId', async (req, res) => {
  const usuarioId = parseInt(req.params.usuarioId, 10);
  if (!Number.isInteger(usuarioId)) return res.status(400).json({ error: 'UsuarioID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('UsuarioID', sql.Int, usuarioId)
      .query(`
        SELECT ur.*, r.Nombre as RolNombre, r.Descripcion as RolDescripcion
        FROM UsuarioRol ur
        INNER JOIN Roles r ON ur.RolID = r.RolID
        WHERE ur.UsuarioID = @UsuarioID
        ORDER BY r.Nombre
      `);
    
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener usuarios por rol
router.get('/rol/:rolId', async (req, res) => {
  const rolId = parseInt(req.params.rolId, 10);
  if (!Number.isInteger(rolId)) return res.status(400).json({ error: 'RolID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('RolID', sql.Int, rolId)
      .query(`
        SELECT ur.*, 
               u.Usuario, 
               e.Nombre as EmpleadoNombre, 
               e.Apellido as EmpleadoApellido
        FROM UsuarioRol ur
        INNER JOIN Usuarios u ON ur.UsuarioID = u.UsuarioID
        INNER JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
        WHERE ur.RolID = @RolID
        ORDER BY e.Apellido, e.Nombre
      `);
    
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener asignación específica por Usuario y Rol
router.get('/:usuarioId/:rolId', async (req, res) => {
  const usuarioId = parseInt(req.params.usuarioId, 10);
  const rolId = parseInt(req.params.rolId, 10);
  
  if (!Number.isInteger(usuarioId) || !Number.isInteger(rolId)) {
    return res.status(400).json({ error: 'UsuarioID y RolID inválidos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('UsuarioID', sql.Int, usuarioId)
      .input('RolID', sql.Int, rolId)
      .query(`
        SELECT ur.*, 
               u.Usuario, 
               e.Nombre as EmpleadoNombre, 
               e.Apellido as EmpleadoApellido,
               r.Nombre as RolNombre, 
               r.Descripcion as RolDescripcion
        FROM UsuarioRol ur
        INNER JOIN Usuarios u ON ur.UsuarioID = u.UsuarioID
        INNER JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
        INNER JOIN Roles r ON ur.RolID = r.RolID
        WHERE ur.UsuarioID = @UsuarioID AND ur.RolID = @RolID
      `);
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Asignación no encontrada' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Asignar rol a usuario
router.post('/', async (req, res) => {
  const { UsuarioID, RolID } = req.body;
  
  if (!UsuarioID || !RolID) {
    return res.status(400).json({ error: 'UsuarioID y RolID son requeridos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('UsuarioID', sql.Int, UsuarioID)
      .input('RolID', sql.Int, RolID)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO UsuarioRol (UsuarioID, RolID, FechaAlta)
              VALUES (@UsuarioID, @RolID, @FechaAlta)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    if (e.message.includes('PRIMARY KEY')) {
      res.status(400).json({ error: 'El usuario ya tiene asignado este rol' });
    } else {
      res.status(500).json({ error: e.message });
    }
  }
});

// DELETE - Remover rol de usuario
router.delete('/:usuarioId/:rolId', async (req, res) => {
  const usuarioId = parseInt(req.params.usuarioId, 10);
  const rolId = parseInt(req.params.rolId, 10);
  
  if (!Number.isInteger(usuarioId) || !Number.isInteger(rolId)) {
    return res.status(400).json({ error: 'UsuarioID y RolID inválidos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('UsuarioID', sql.Int, usuarioId)
      .input('RolID', sql.Int, rolId)
      .query('DELETE FROM UsuarioRol WHERE UsuarioID = @UsuarioID AND RolID = @RolID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Asignación no encontrada' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Asignar múltiples roles a un usuario
router.post('/usuario/:usuarioId/roles', async (req, res) => {
  const usuarioId = parseInt(req.params.usuarioId, 10);
  const { roles } = req.body; // Array de RolIDs
  
  if (!Number.isInteger(usuarioId) || !Array.isArray(roles)) {
    return res.status(400).json({ error: 'UsuarioID válido y array de roles requeridos' });
  }
  
  const pool = await sql.connect(sqlConfig);
  const transaction = new sql.Transaction(pool);
  
  try {
    await transaction.begin();
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    // Eliminar roles existentes del usuario
    await new sql.Request(transaction)
      .input('UsuarioID', sql.Int, usuarioId)
      .query('DELETE FROM UsuarioRol WHERE UsuarioID = @UsuarioID');
    
    // Asignar nuevos roles
    for (const rolId of roles) {
      await new sql.Request(transaction)
        .input('UsuarioID', sql.Int, usuarioId)
        .input('RolID', sql.Int, rolId)
        .input('FechaAlta', sql.VarChar(20), fechaActual)
        .query('INSERT INTO UsuarioRol (UsuarioID, RolID, FechaAlta) VALUES (@UsuarioID, @RolID, @FechaAlta)');
    }
    
    await transaction.commit();
    res.json({ ok: true });
  } catch (e) {
    try { await transaction.rollback(); } catch {}
    res.status(500).json({ error: e.message });
  }
});

export default router;