import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// Obtener todo el inventario
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT i.*, p.Nombre AS ProductoNombre, p.SKU, t.Nombre AS TiendaNombre
      FROM Inventario i
      JOIN Productos p ON p.ProductoID = i.ProductoID
      JOIN Tiendas t ON t.TiendaID = i.TiendaID
      ORDER BY t.Nombre, p.Nombre
    `);
    res.json(recordset);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Listado por tienda
router.get('/tienda/:tiendaId', async (req, res) => {
  const tiendaId = parseInt(req.params.tiendaId, 10);
  if (!Number.isInteger(tiendaId)) return res.status(400).json({ error: 'tiendaId inválido' });
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('TiendaID', sql.Int, tiendaId)
      .query(`SELECT i.*, p.Nombre AS ProductoNombre, p.SKU, t.Nombre AS TiendaNombre
              FROM Inventario i
              JOIN Productos p ON p.ProductoID = i.ProductoID
              JOIN Tiendas t ON t.TiendaID = i.TiendaID
              WHERE i.TiendaID = @TiendaID
              ORDER BY p.Nombre`);
    res.json(recordset);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Obtener inventario específico por tienda y producto
router.get('/tienda/:tiendaId/producto/:productoId', async (req, res) => {
  const tiendaId = parseInt(req.params.tiendaId, 10);
  const productoId = parseInt(req.params.productoId, 10);
  if (!Number.isInteger(tiendaId) || !Number.isInteger(productoId)) {
    return res.status(400).json({ error: 'IDs inválidos' });
  }
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('TiendaID', sql.Int, tiendaId)
      .input('ProductoID', sql.Int, productoId)
      .query(`SELECT i.*, p.Nombre AS ProductoNombre, p.SKU, t.Nombre AS TiendaNombre
              FROM Inventario i
              JOIN Productos p ON p.ProductoID = i.ProductoID
              JOIN Tiendas t ON t.TiendaID = i.TiendaID
              WHERE i.TiendaID = @TiendaID AND i.ProductoID = @ProductoID`);
    if (recordset.length === 0) return res.status(404).json({ error: 'Inventario no encontrado' });
    res.json(recordset[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Ajuste de stock
router.post('/ajuste', async (req, res) => {
  const { TiendaID, ProductoID, Delta } = req.body; // Delta puede ser positivo/negativo
  if (!TiendaID || !ProductoID || typeof Delta !== 'number') {
    return res.status(400).json({ error: 'TiendaID, ProductoID, Delta requeridos' });
  }
  try {
    const pool = await sql.connect(sqlConfig);
    await pool.request()
      .input('TiendaID', sql.Int, TiendaID)
      .input('ProductoID', sql.Int, ProductoID)
      .input('Delta', sql.Decimal(18,3), Delta)
      .input('Fecha', sql.VarChar(20), new Date().toISOString().substring(0, 19))
      .query(`MERGE Inventario AS target
              USING (SELECT @TiendaID AS TiendaID, @ProductoID AS ProductoID) AS src
              ON (target.TiendaID = src.TiendaID AND target.ProductoID = src.ProductoID)
              WHEN MATCHED THEN UPDATE SET Stock = target.Stock + @Delta, FechaActualizacion = @Fecha
              WHEN NOT MATCHED THEN INSERT (TiendaID, ProductoID, Stock, FechaActualizacion)
              VALUES (@TiendaID, @ProductoID, @Delta, @Fecha);`);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST - Crear nuevo registro de inventario
router.post('/', async (req, res) => {
  const { TiendaID, ProductoID, Stock = 0 } = req.body;
  
  if (!TiendaID || !ProductoID) {
    return res.status(400).json({ error: 'TiendaID y ProductoID son requeridos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('TiendaID', sql.Int, TiendaID)
      .input('ProductoID', sql.Int, ProductoID)
      .input('Stock', sql.Decimal(18,3), Stock)
      .input('FechaActualizacion', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO Inventario (TiendaID, ProductoID, Stock, FechaActualizacion)
              VALUES (@TiendaID, @ProductoID, @Stock, @FechaActualizacion)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    if (e.message.includes('PRIMARY KEY')) {
      res.status(400).json({ error: 'Ya existe inventario para este producto en esta tienda' });
    } else {
      res.status(500).json({ error: e.message });
    }
  }
});

// PUT - Actualizar inventario por tienda y producto
router.put('/tienda/:tiendaId/producto/:productoId', async (req, res) => {
  const tiendaId = parseInt(req.params.tiendaId, 10);
  const productoId = parseInt(req.params.productoId, 10);
  
  if (!Number.isInteger(tiendaId) || !Number.isInteger(productoId)) {
    return res.status(400).json({ error: 'IDs inválidos' });
  }
  
  const { Stock } = req.body;
  
  if (typeof Stock !== 'number') {
    return res.status(400).json({ error: 'Stock debe ser un número' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    const result = await pool.request()
      .input('TiendaID', sql.Int, tiendaId)
      .input('ProductoID', sql.Int, productoId)
      .input('Stock', sql.Decimal(18,3), Stock)
      .input('FechaActualizacion', sql.VarChar(20), fechaActual)
      .query(`UPDATE Inventario SET 
              Stock = @Stock, 
              FechaActualizacion = @FechaActualizacion
              WHERE TiendaID = @TiendaID AND ProductoID = @ProductoID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Inventario no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar registro de inventario
router.delete('/tienda/:tiendaId/producto/:productoId', async (req, res) => {
  const tiendaId = parseInt(req.params.tiendaId, 10);
  const productoId = parseInt(req.params.productoId, 10);
  
  if (!Number.isInteger(tiendaId) || !Number.isInteger(productoId)) {
    return res.status(400).json({ error: 'IDs inválidos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('TiendaID', sql.Int, tiendaId)
      .input('ProductoID', sql.Int, productoId)
      .query('DELETE FROM Inventario WHERE TiendaID = @TiendaID AND ProductoID = @ProductoID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Inventario no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// Establecer stock específico
router.put('/establecer', async (req, res) => {
  const { TiendaID, ProductoID, Stock } = req.body;
  if (!TiendaID || !ProductoID || typeof Stock !== 'number') {
    return res.status(400).json({ error: 'TiendaID, ProductoID, Stock requeridos' });
  }
  try {
    const pool = await sql.connect(sqlConfig);
    await pool.request()
      .input('TiendaID', sql.Int, TiendaID)
      .input('ProductoID', sql.Int, ProductoID)
      .input('Stock', sql.Decimal(18,3), Stock)
      .input('Fecha', sql.VarChar(20), new Date().toISOString().substring(0, 19))
      .query(`MERGE Inventario AS target
              USING (SELECT @TiendaID AS TiendaID, @ProductoID AS ProductoID) AS src
              ON (target.TiendaID = src.TiendaID AND target.ProductoID = src.ProductoID)
              WHEN MATCHED THEN UPDATE SET Stock = @Stock, FechaActualizacion = @Fecha
              WHEN NOT MATCHED THEN INSERT (TiendaID, ProductoID, Stock, FechaActualizacion)
              VALUES (@TiendaID, @ProductoID, @Stock, @Fecha);`);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
