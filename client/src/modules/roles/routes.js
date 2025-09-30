import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todos los roles
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query('SELECT * FROM Roles ORDER BY Nombre');
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener rol por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('RolID', sql.Int, id)
      .query('SELECT * FROM Roles WHERE RolID = @RolID');
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Rol no encontrado' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nuevo rol
router.post('/', async (req, res) => {
  const { Nombre, Descripcion, Activo = 1 } = req.body;
  
  if (!Nombre) {
    return res.status(400).json({ error: 'Nombre es requerido' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('Nombre', sql.VarChar(40), Nombre)
      .input('Descripcion', sql.VarChar(150), Descripcion || null)
      .input('Activo', sql.Bit, Activo)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO Roles (Nombre, Descripcion, Activo, FechaAlta)
              VALUES (@Nombre, @Descripcion, @Activo, @FechaAlta)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT - Actualizar rol
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { Nombre, Descripcion, Activo } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('RolID', sql.Int, id)
      .input('Nombre', sql.VarChar(40), Nombre)
      .input('Descripcion', sql.VarChar(150), Descripcion || null)
      .input('Activo', sql.Bit, Activo)
      .query(`UPDATE Roles SET 
              Nombre = @Nombre, 
              Descripcion = @Descripcion, 
              Activo = @Activo
              WHERE RolID = @RolID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Rol no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar rol (soft delete)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('RolID', sql.Int, id)
      .query('UPDATE Roles SET Activo = 0 WHERE RolID = @RolID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Rol no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

export default router;