import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todas las órdenes de compra
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT oc.*, 
             t.Nombre as TiendaNombre, 
             p.Nombre as ProveedorNombre
      FROM OrdenesCompra oc
      INNER JOIN Tiendas t ON oc.TiendaID = t.TiendaID
      INNER JOIN Proveedores p ON oc.ProveedorID = p.ProveedorID
      ORDER BY oc.Fecha DESC
    `);
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener orden de compra por ID con detalles
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    
    // Obtener la orden de compra
    const { recordset: orden } = await pool.request()
      .input('OCID', sql.Int, id)
      .query(`
        SELECT oc.*, 
               t.Nombre as TiendaNombre, 
               p.Nombre as ProveedorNombre
        FROM OrdenesCompra oc
        INNER JOIN Tiendas t ON oc.TiendaID = t.TiendaID
        INNER JOIN Proveedores p ON oc.ProveedorID = p.ProveedorID
        WHERE oc.OCID = @OCID
      `);
    
    if (orden.length === 0) {
      return res.status(404).json({ error: 'Orden de compra no encontrada' });
    }
    
    // Obtener los detalles de la orden
    const { recordset: detalles } = await pool.request()
      .input('OCID', sql.Int, id)
      .query(`
        SELECT ocd.*, 
               pr.Nombre as ProductoNombre, 
               pr.SKU as ProductoSKU
        FROM OC_Detalle ocd
        INNER JOIN Productos pr ON ocd.ProductoID = pr.ProductoID
        WHERE ocd.OCID = @OCID
        ORDER BY pr.Nombre
      `);
    
    res.json({
      orden: orden[0],
      detalles: detalles
    });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nueva orden de compra
router.post('/', async (req, res) => {
  const { TiendaID, ProveedorID, Detalles = [], Estado = 'Pendiente' } = req.body;
  
  if (!TiendaID || !ProveedorID || Detalles.length === 0) {
    return res.status(400).json({ error: 'TiendaID, ProveedorID y Detalles son requeridos' });
  }
  
  const pool = await sql.connect(sqlConfig);
  const transaction = new sql.Transaction(pool);
  
  try {
    await transaction.begin();
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    // Calcular totales
    let subtotal = 0;
    for (const detalle of Detalles) {
      const costo = Number(detalle.CostoUnitario || 0);
      const cantidad = Number(detalle.Cantidad || 0);
      subtotal += costo * cantidad;
    }
    const impuestos = +(subtotal * 0.12).toFixed(2); // IVA 12%
    const total = +(subtotal + impuestos).toFixed(2);
    
    // Insertar orden de compra
    const ordenResult = await new sql.Request(transaction)
      .input('TiendaID', sql.Int, TiendaID)
      .input('ProveedorID', sql.Int, ProveedorID)
      .input('Fecha', sql.VarChar(20), fechaActual)
      .input('Subtotal', sql.Decimal(18,2), subtotal)
      .input('Impuestos', sql.Decimal(18,2), impuestos)
      .input('Total', sql.Decimal(18,2), total)
      .input('Estado', sql.VarChar(20), Estado)
      .query(`INSERT INTO OrdenesCompra (TiendaID, ProveedorID, Fecha, Subtotal, Impuestos, Total, Estado)
              OUTPUT INSERTED.OCID
              VALUES (@TiendaID, @ProveedorID, @Fecha, @Subtotal, @Impuestos, @Total, @Estado)`);
    
    const OCID = ordenResult.recordset[0].OCID;
    
    // Insertar detalles
    for (const detalle of Detalles) {
      await new sql.Request(transaction)
        .input('OCID', sql.Int, OCID)
        .input('ProductoID', sql.Int, detalle.ProductoID)
        .input('Cantidad', sql.Decimal(18,3), detalle.Cantidad)
        .input('CostoUnitario', sql.Decimal(18,4), detalle.CostoUnitario)
        .input('Fecha', sql.VarChar(20), fechaActual)
        .query(`INSERT INTO OC_Detalle (OCID, ProductoID, Cantidad, CostoUnitario, Fecha)
                VALUES (@OCID, @ProductoID, @Cantidad, @CostoUnitario, @Fecha)`);
    }
    
    await transaction.commit();
    res.status(201).json({ ok: true, OCID, total });
  } catch (e) {
    try { await transaction.rollback(); } catch {}
    res.status(500).json({ error: e.message });
  }
});

// PUT - Actualizar orden de compra
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { TiendaID, ProveedorID, Subtotal, Impuestos, Total, Estado } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('OCID', sql.Int, id)
      .input('TiendaID', sql.Int, TiendaID)
      .input('ProveedorID', sql.Int, ProveedorID)
      .input('Subtotal', sql.Decimal(18,2), Subtotal)
      .input('Impuestos', sql.Decimal(18,2), Impuestos)
      .input('Total', sql.Decimal(18,2), Total)
      .input('Estado', sql.VarChar(20), Estado)
      .query(`UPDATE OrdenesCompra SET 
              TiendaID = @TiendaID, 
              ProveedorID = @ProveedorID, 
              Subtotal = @Subtotal, 
              Impuestos = @Impuestos, 
              Total = @Total, 
              Estado = @Estado
              WHERE OCID = @OCID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Orden de compra no encontrada' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar orden de compra
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const pool = await sql.connect(sqlConfig);
  const transaction = new sql.Transaction(pool);
  
  try {
    await transaction.begin();
    
    // Eliminar detalles primero
    await new sql.Request(transaction)
      .input('OCID', sql.Int, id)
      .query('DELETE FROM OC_Detalle WHERE OCID = @OCID');
    
    // Eliminar orden
    const result = await new sql.Request(transaction)
      .input('OCID', sql.Int, id)
      .query('DELETE FROM OrdenesCompra WHERE OCID = @OCID');
    
    if (result.rowsAffected[0] === 0) {
      await transaction.rollback();
      return res.status(404).json({ error: 'Orden de compra no encontrada' });
    }
    
    await transaction.commit();
    res.json({ ok: true });
  } catch (e) {
    try { await transaction.rollback(); } catch {}
    res.status(500).json({ error: e.message });
  }
});

export default router;