import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todos los empleados
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT e.*, t.Nombre as TiendaNombre
      FROM Empleados e
      LEFT JOIN Tiendas t ON e.TiendaID = t.TiendaID
      ORDER BY e.Apellido, e.Nombre
    `);
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener empleado por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('EmpleadoID', sql.Int, id)
      .query(`
        SELECT e.*, t.Nombre as TiendaNombre
        FROM Empleados e
        LEFT JOIN Tiendas t ON e.TiendaID = t.TiendaID
        WHERE e.EmpleadoID = @EmpleadoID
      `);
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nuevo empleado
router.post('/', async (req, res) => {
  const { Nombre, Apellido, DPI, Telefono, Correo, Puesto, FechaIngreso, TiendaID, Activo = 1 } = req.body;
  
  if (!Nombre || !Apellido || !DPI) {
    return res.status(400).json({ error: 'Nombre, Apellido y DPI son requeridos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('Nombre', sql.VarChar(150), Nombre)
      .input('Apellido', sql.VarChar(150), Apellido)
      .input('DPI', sql.VarChar(13), DPI)
      .input('Telefono', sql.VarChar(30), Telefono || null)
      .input('Correo', sql.VarChar(120), Correo || null)
      .input('Puesto', sql.VarChar(80), Puesto || null)
      .input('FechaIngreso', sql.VarChar(20), FechaIngreso || fechaActual)
      .input('TiendaID', sql.Int, TiendaID || null)
      .input('Activo', sql.Bit, Activo)
      .query(`INSERT INTO Empleados (Nombre, Apellido, DPI, Telefono, Correo, Puesto, FechaIngreso, TiendaID, Activo)
              VALUES (@Nombre, @Apellido, @DPI, @Telefono, @Correo, @Puesto, @FechaIngreso, @TiendaID, @Activo)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT - Actualizar empleado
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { Nombre, Apellido, DPI, Telefono, Correo, Puesto, FechaIngreso, TiendaID, Activo } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('EmpleadoID', sql.Int, id)
      .input('Nombre', sql.VarChar(150), Nombre)
      .input('Apellido', sql.VarChar(150), Apellido)
      .input('DPI', sql.VarChar(13), DPI)
      .input('Telefono', sql.VarChar(30), Telefono || null)
      .input('Correo', sql.VarChar(120), Correo || null)
      .input('Puesto', sql.VarChar(80), Puesto || null)
      .input('FechaIngreso', sql.VarChar(20), FechaIngreso)
      .input('TiendaID', sql.Int, TiendaID || null)
      .input('Activo', sql.Bit, Activo)
      .query(`UPDATE Empleados SET 
              Nombre = @Nombre, 
              Apellido = @Apellido, 
              DPI = @DPI, 
              Telefono = @Telefono, 
              Correo = @Correo, 
              Puesto = @Puesto, 
              FechaIngreso = @FechaIngreso, 
              TiendaID = @TiendaID, 
              Activo = @Activo
              WHERE EmpleadoID = @EmpleadoID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar empleado (soft delete)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('EmpleadoID', sql.Int, id)
      .query('UPDATE Empleados SET Activo = 0 WHERE EmpleadoID = @EmpleadoID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

export default router;