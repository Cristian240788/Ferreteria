import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// Obtener todas las tiendas
router.get('/', async (_req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query('SELECT * FROM Tiendas WHERE Activo = 1 ORDER BY Nombre');
    res.json(recordset);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Obtener tienda por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('TiendaID', sql.Int, id)
      .query('SELECT * FROM Tiendas WHERE TiendaID = @TiendaID');
    if (recordset.length === 0) return res.status(404).json({ error: 'Tienda no encontrada' });
    res.json(recordset[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Crear nueva tienda
router.post('/', async (req, res) => {
  const { Nombre, Direccion, Activo = 1 } = req.body;
  if (!Nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    const result = await pool.request()
      .input('Nombre', sql.VarChar(100), Nombre)
      .input('Direccion', sql.VarChar(250), Direccion || '')
      .input('Activo', sql.Bit, Activo)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query('INSERT INTO Tiendas (Nombre, Direccion, Activo, FechaAlta) OUTPUT INSERTED.TiendaID VALUES (@Nombre, @Direccion, @Activo, @FechaAlta)');
    res.status(201).json({ ok: true, id: result.recordset[0].TiendaID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Actualizar tienda
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  const { Nombre, Direccion, Activo } = req.body;
  if (!Nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('TiendaID', sql.Int, id)
      .input('Nombre', sql.VarChar(100), Nombre)
      .input('Direccion', sql.VarChar(250), Direccion || '')
      .input('Activo', sql.Bit, Activo !== undefined ? Activo : 1)
      .query('UPDATE Tiendas SET Nombre = @Nombre, Direccion = @Direccion, Activo = @Activo WHERE TiendaID = @TiendaID');
    if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Tienda no encontrada' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Eliminar tienda (soft delete)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('TiendaID', sql.Int, id)
      .query('UPDATE Tiendas SET Activo = 0 WHERE TiendaID = @TiendaID');
    if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Tienda no encontrada' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
