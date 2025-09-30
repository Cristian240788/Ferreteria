import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// Obtener todos los tipos
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query('SELECT * FROM TiposHerramienta WHERE Activo = 1 ORDER BY Nombre');
    res.json(recordset);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Obtener tipo por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('TipoID', sql.Int, id)
      .query('SELECT * FROM TiposHerramienta WHERE TipoID = @TipoID');
    if (recordset.length === 0) return res.status(404).json({ error: 'Tipo no encontrado' });
    res.json(recordset[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Crear nuevo tipo
router.post('/', async (req, res) => {
  const { Nombre, Activo = 1 } = req.body;
  if (!Nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    const result = await pool.request()
      .input('Nombre', sql.VarChar(100), Nombre)
      .input('Activo', sql.Bit, Activo)
      .input('Fecha', sql.VarChar(20), fechaActual)
      .query('INSERT INTO TiposHerramienta (Nombre, Activo, FechaCreacion) OUTPUT INSERTED.TipoID VALUES (@Nombre, @Activo, @Fecha)');
    res.status(201).json({ ok: true, id: result.recordset[0].TipoID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Actualizar tipo
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  const { Nombre, Activo } = req.body;
  if (!Nombre) return res.status(400).json({ error: 'Nombre requerido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('TipoID', sql.Int, id)
      .input('Nombre', sql.VarChar(100), Nombre)
      .input('Activo', sql.Bit, Activo !== undefined ? Activo : 1)
      .query('UPDATE TiposHerramienta SET Nombre = @Nombre, Activo = @Activo WHERE TipoID = @TipoID');
    if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Tipo no encontrado' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Eliminar tipo (delete real)
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  let transaction;
  try {
    const pool = await sql.connect(sqlConfig);
    transaction = new sql.Transaction(pool);
    await transaction.begin();

    const request = new sql.Request(transaction);
    // Liberar FK en Productos (TipoID es NULLABLE en el esquema)
    await request
      .input('TipoID', sql.Int, id)
      .query('UPDATE Productos SET TipoID = NULL WHERE TipoID = @TipoID');

    // Eliminar el tipo
    const delResult = await request
      .input('TipoID', sql.Int, id)
      .query('DELETE FROM TiposHerramienta WHERE TipoID = @TipoID');

    if (delResult.rowsAffected[0] === 0) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Tipo no encontrado' });
    }

    await transaction.commit();
    res.json({ ok: true });
  } catch (e) {
    if (transaction) {
      try { await transaction.rollback(); } catch {}
    }
    res.status(500).json({ error: e.message });
  }
});

export default router;
