import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todos los proveedores
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query('SELECT * FROM Proveedores ORDER BY Nombre');
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener proveedor por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('ProveedorID', sql.Int, id)
      .query('SELECT * FROM Proveedores WHERE ProveedorID = @ProveedorID');
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nuevo proveedor
router.post('/', async (req, res) => {
  const { Nombre, NIT, Telefono, Email, Direccion, Activo = 1 } = req.body;
  
  if (!Nombre) {
    return res.status(400).json({ error: 'Nombre es requerido' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('Nombre', sql.VarChar(150), Nombre)
      .input('NIT', sql.VarChar(30), NIT || null)
      .input('Telefono', sql.VarChar(30), Telefono || null)
      .input('Email', sql.VarChar(120), Email || null)
      .input('Direccion', sql.VarChar(250), Direccion || null)
      .input('Activo', sql.Bit, Activo)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO Proveedores (Nombre, NIT, Telefono, Email, Direccion, Activo, FechaAlta)
              VALUES (@Nombre, @NIT, @Telefono, @Email, @Direccion, @Activo, @FechaAlta)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT - Actualizar proveedor
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { Nombre, NIT, Telefono, Email, Direccion, Activo } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('ProveedorID', sql.Int, id)
      .input('Nombre', sql.VarChar(150), Nombre)
      .input('NIT', sql.VarChar(30), NIT || null)
      .input('Telefono', sql.VarChar(30), Telefono || null)
      .input('Email', sql.VarChar(120), Email || null)
      .input('Direccion', sql.VarChar(250), Direccion || null)
      .input('Activo', sql.Bit, Activo)
      .query(`UPDATE Proveedores SET 
              Nombre = @Nombre, 
              NIT = @NIT, 
              Telefono = @Telefono, 
              Email = @Email, 
              Direccion = @Direccion, 
              Activo = @Activo
              WHERE ProveedorID = @ProveedorID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar proveedor (soft delete)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('ProveedorID', sql.Int, id)
      .query('UPDATE Proveedores SET Activo = 0 WHERE ProveedorID = @ProveedorID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

export default router;