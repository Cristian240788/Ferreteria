import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todos los usuarios con información del empleado
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT u.*, e.Nombre, e.Apellido, e.DPI, e.Correo, e.Puesto
      FROM Usuarios u
      INNER JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
      ORDER BY e.Apellido, e.Nombre
    `);
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener usuario por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('UsuarioID', sql.Int, id)
      .query(`
        SELECT u.*, e.Nombre, e.Apellido, e.DPI, e.Correo, e.Puesto
        FROM Usuarios u
        INNER JOIN Empleados e ON u.EmpleadoID = e.EmpleadoID
        WHERE u.UsuarioID = @UsuarioID
      `);
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener roles de un usuario
router.get('/:id/roles', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('UsuarioID', sql.Int, id)
      .query(`
        SELECT r.*, ur.FechaAlta as FechaAsignacion
        FROM UsuarioRol ur
        INNER JOIN Roles r ON ur.RolID = r.RolID
        WHERE ur.UsuarioID = @UsuarioID AND r.Activo = 1
        ORDER BY r.Nombre
      `);
    
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nuevo usuario
router.post('/', async (req, res) => {
  const { EmpleadoID, Usuario, HashClave, Salt, Activo = 1 } = req.body;
  
  if (!EmpleadoID || !Usuario) {
    return res.status(400).json({ error: 'EmpleadoID y Usuario son requeridos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('EmpleadoID', sql.Int, EmpleadoID)
      .input('Usuario', sql.VarChar(60), Usuario)
      .input('HashClave', sql.VarBinary(32), HashClave || null)
      .input('Salt', sql.NVarChar(36), Salt || null)
      .input('Activo', sql.Bit, Activo)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO Usuarios (EmpleadoID, Usuario, HashClave, Salt, Activo, FechaAlta)
              VALUES (@EmpleadoID, @Usuario, @HashClave, @Salt, @Activo, @FechaAlta)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT - Actualizar usuario
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { EmpleadoID, Usuario, HashClave, Salt, Activo } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('UsuarioID', sql.Int, id)
      .input('EmpleadoID', sql.Int, EmpleadoID)
      .input('Usuario', sql.VarChar(60), Usuario)
      .input('HashClave', sql.VarBinary(32), HashClave || null)
      .input('Salt', sql.NVarChar(36), Salt || null)
      .input('Activo', sql.Bit, Activo)
      .query(`UPDATE Usuarios SET 
              EmpleadoID = @EmpleadoID, 
              Usuario = @Usuario, 
              HashClave = @HashClave, 
              Salt = @Salt, 
              Activo = @Activo
              WHERE UsuarioID = @UsuarioID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar usuario (soft delete)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('UsuarioID', sql.Int, id)
      .query('UPDATE Usuarios SET Activo = 0 WHERE UsuarioID = @UsuarioID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

export default router;