import { Router } from 'express';
import sql from 'mssql';
import { sqlConfig } from '../../config.js';

const router = Router();

// GET - Obtener todos los detalles de órdenes de compra
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request().query(`
      SELECT ocd.*, 
             oc.Estado as OrdenEstado,
             t.Nombre as TiendaNombre,
             prov.Nombre as ProveedorNombre,
             prod.Nombre as ProductoNombre, 
             prod.SKU as ProductoSKU
      FROM OC_Detalle ocd
      INNER JOIN OrdenesCompra oc ON ocd.OCID = oc.OCID
      INNER JOIN Tiendas t ON oc.TiendaID = t.TiendaID
      INNER JOIN Proveedores prov ON oc.ProveedorID = prov.ProveedorID
      INNER JOIN Productos prod ON ocd.ProductoID = prod.ProductoID
      ORDER BY ocd.Fecha DESC
    `);
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener detalles por orden de compra
router.get('/orden/:ocid', async (req, res) => {
  const ocid = parseInt(req.params.ocid, 10);
  if (!Number.isInteger(ocid)) return res.status(400).json({ error: 'OCID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('OCID', sql.Int, ocid)
      .query(`
        SELECT ocd.*, 
               prod.Nombre as ProductoNombre, 
               prod.SKU as ProductoSKU
        FROM OC_Detalle ocd
        INNER JOIN Productos prod ON ocd.ProductoID = prod.ProductoID
        WHERE ocd.OCID = @OCID
        ORDER BY prod.Nombre
      `);
    
    res.json(recordset);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// GET - Obtener detalle por ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const { recordset } = await pool.request()
      .input('OCDID', sql.Int, id)
      .query(`
        SELECT ocd.*, 
               oc.Estado as OrdenEstado,
               t.Nombre as TiendaNombre,
               prov.Nombre as ProveedorNombre,
               prod.Nombre as ProductoNombre, 
               prod.SKU as ProductoSKU
        FROM OC_Detalle ocd
        INNER JOIN OrdenesCompra oc ON ocd.OCID = oc.OCID
        INNER JOIN Tiendas t ON oc.TiendaID = t.TiendaID
        INNER JOIN Proveedores prov ON oc.ProveedorID = prov.ProveedorID
        INNER JOIN Productos prod ON ocd.ProductoID = prod.ProductoID
        WHERE ocd.OCDID = @OCDID
      `);
    
    if (recordset.length === 0) {
      return res.status(404).json({ error: 'Detalle de orden no encontrado' });
    }
    
    res.json(recordset[0]);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// POST - Crear nuevo detalle de orden de compra
router.post('/', async (req, res) => {
  const { OCID, ProductoID, Cantidad, CostoUnitario } = req.body;
  
  if (!OCID || !ProductoID || !Cantidad || !CostoUnitario) {
    return res.status(400).json({ error: 'OCID, ProductoID, Cantidad y CostoUnitario son requeridos' });
  }
  
  try {
    const pool = await sql.connect(sqlConfig);
    const fechaActual = new Date().toISOString().substring(0, 19);
    
    await pool.request()
      .input('OCID', sql.Int, OCID)
      .input('ProductoID', sql.Int, ProductoID)
      .input('Cantidad', sql.Decimal(18,3), Cantidad)
      .input('CostoUnitario', sql.Decimal(18,4), CostoUnitario)
      .input('Fecha', sql.VarChar(20), fechaActual)
      .query(`INSERT INTO OC_Detalle (OCID, ProductoID, Cantidad, CostoUnitario, Fecha)
              VALUES (@OCID, @ProductoID, @Cantidad, @CostoUnitario, @Fecha)`);
    
    res.status(201).json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// PUT - Actualizar detalle de orden de compra
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  const { OCID, ProductoID, Cantidad, CostoUnitario } = req.body;
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('OCDID', sql.Int, id)
      .input('OCID', sql.Int, OCID)
      .input('ProductoID', sql.Int, ProductoID)
      .input('Cantidad', sql.Decimal(18,3), Cantidad)
      .input('CostoUnitario', sql.Decimal(18,4), CostoUnitario)
      .query(`UPDATE OC_Detalle SET 
              OCID = @OCID, 
              ProductoID = @ProductoID, 
              Cantidad = @Cantidad, 
              CostoUnitario = @CostoUnitario
              WHERE OCDID = @OCDID`);
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Detalle de orden no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

// DELETE - Eliminar detalle de orden de compra
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request()
      .input('OCDID', sql.Int, id)
      .query('DELETE FROM OC_Detalle WHERE OCDID = @OCDID');
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Detalle de orden no encontrado' });
    }
    
    res.json({ ok: true });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
});

export default router;