import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// Obtener todos los productos
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(
      `SELECT p.*, t.Nombre AS TipoNombre
       FROM Productos p
       LEFT JOIN TiposHerramienta t ON p.TipoID = t.TipoID
       WHERE p.Activo = 1
       ORDER BY p.Nombre`
    );
    res.json(recordset);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Obtener producto por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('ProductoID', sql.Int, id)
      .query(`SELECT p.*, t.Nombre AS TipoNombre
              FROM Productos p
              LEFT JOIN TiposHerramienta t ON p.TipoID = t.TipoID
              WHERE p.ProductoID = @ProductoID`);
    if (recordset.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(recordset[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Crear nuevo producto
router.post('/', async (req, res) => {
  const { SKU, Nombre, TipoID, PrecioBase, Activo = 1 } = req.body;
  if (!SKU || !Nombre) return res.status(400).json({ error: 'SKU y Nombre requeridos' });
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    const result = await pool.request()
      .input('SKU', sql.VarChar(60), SKU)
      .input('Nombre', sql.VarChar(200), Nombre)
      .input('TipoID', sql.Int, TipoID || null)
      .input('PrecioBase', sql.Decimal(18,2), PrecioBase || 0)
      .input('Activo', sql.Bit, Activo)
      .input('FechaAlta', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO Productos (SKU, Nombre, TipoID, PrecioBase, Activo, FechaAlta)
              OUTPUT INSERTED.ProductoID
              VALUES (@SKU, @Nombre, @TipoID, @PrecioBase, @Activo, @FechaAlta)`);
    res.status(201).json({ ok: true, id: result.recordset[0].ProductoID });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Actualizar producto
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  const { SKU, Nombre, TipoID, PrecioBase, Activo } = req.body;
  if (!SKU || !Nombre) return res.status(400).json({ error: 'SKU y Nombre requeridos' });
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('ProductoID', sql.Int, id)
      .input('SKU', sql.VarChar(60), SKU)
      .input('Nombre', sql.VarChar(200), Nombre)
      .input('TipoID', sql.Int, TipoID || null)
      .input('PrecioBase', sql.Decimal(18,2), PrecioBase || 0)
      .input('Activo', sql.Bit, Activo !== undefined ? Activo : 1)
      .query(`UPDATE Productos SET 
              SKU = @SKU, 
              Nombre = @Nombre, 
              TipoID = @TipoID, 
              PrecioBase = @PrecioBase, 
              Activo = @Activo
              WHERE ProductoID = @ProductoID`);
    if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Eliminar producto (hard delete) con eliminación de dependencias básicas
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  let tx;
  try {
    const pool = await sql.connect(sqlConfig);
    tx = new sql.Transaction(pool);
    await tx.begin();
    const request = new sql.Request(tx);

    // Eliminar dependencias que referencian al producto
    await request.input('ProductoID', sql.Int, id).query('DELETE FROM Inventario WHERE ProductoID = @ProductoID');
    await request.query('DELETE FROM OC_Detalle WHERE ProductoID = @ProductoID');
    await request.query('DELETE FROM VentasDetalle WHERE ProductoID = @ProductoID');

    // Eliminar el producto
    const result = await request.query('DELETE FROM Productos WHERE ProductoID = @ProductoID');

    await tx.commit();

    if (result.rowsAffected[0] === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ ok: true });
  } catch (e) {
    if (tx) {
      try { await tx.rollback(); } catch {}
    }
    res.status(500).json({ error: e.message });
  }
});

export default router;
