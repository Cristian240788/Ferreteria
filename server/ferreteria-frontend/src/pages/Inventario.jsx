import React, { useEffect, useMemo, useState } from 'react';
import {
  Box, Typography, Alert, Card, CardContent, TextField, Button, Grid, Table, TableHead, TableRow, TableCell, TableBody, Chip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, TablePagination, Tooltip, InputAdornment
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import { productosService } from '../services/productosService';
import { inventarioService } from '../services/inventarioService';
import { tiposService } from '../services/tiposService';

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stockMap, setStockMap] = useState({}); // { productoId: stock }
  const [notice, setNotice] = useState('');
  // nuevo producto
  const [openNew, setOpenNew] = useState(false);
  const [tipos, setTipos] = useState([]);
  const [newData, setNewData] = useState({ SKU: '', Nombre: '', TipoID: '', PrecioBase: '', StockInicial: '' });

  // dialogo de ajuste (simplificado: solo agregar cantidad y actualizar precio)
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const [cantidadAgregar, setCantidadAgregar] = useState(1);
  const [nuevoPrecio, setNuevoPrecio] = useState('');

  // paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => { load(); }, []);
  useEffect(() => {
    let data = [...productos];
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(p => p.Nombre?.toLowerCase().includes(s) || p.SKU?.toLowerCase().includes(s));
    }
    setFiltered(data);
    setPage(0);
  }, [search, productos]);

  const load = async () => {
    try {
      setLoading(true); setError('');
      const prods = await productosService.getAll();
      setProductos(Array.isArray(prods) ? prods : []);
      setStockMap({});
      // cargar tipos activos
      try {
        const t = await tiposService.getAll();
        setTipos(Array.isArray(t) ? t.filter(x => x.Activo !== false) : []);
      } catch { /* ignore tipos error */ }
    } catch (e) {
      setError(e.message || 'Error al cargar inventario');
      setProductos([]);
    } finally { setLoading(false); }
  };

  // Cargar stock para productos visibles en página
  useEffect(() => {
    const currentPage = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    currentPage.forEach(async (p) => {
      if (stockMap[p.ProductoID] == null) {
        try { const r = await inventarioService.getResumenProducto(p.ProductoID); setStockMap(prev => ({ ...prev, [p.ProductoID]: r.stockTotal })); }
        catch { setStockMap(prev => ({ ...prev, [p.ProductoID]: 0 })); }
      }
    });
  }, [filtered, page, rowsPerPage]);

  const openDialog = (producto) => {
    setCurrent(producto);
    setCantidadAgregar(1);
    setNuevoPrecio(producto?.PrecioBase ?? '');
    setOpen(true);
  };
  const closeDialog = () => { setOpen(false); setCurrent(null); };

  const previewNuevoStock = useMemo(() => {
    if (!current) return null;
    const actual = stockMap[current.ProductoID] ?? 0;
    const cant = Number(cantidadAgregar || 0);
    return actual + cant;
  }, [current, cantidadAgregar, stockMap]);

  const confirmarAjuste = async () => {
    if (!current) return;
    try {
      setError('');
      // 1) Actualizar precio si cambió y es válido
      const priceNum = nuevoPrecio === '' ? null : Number(nuevoPrecio);
      if (priceNum != null && !Number.isNaN(priceNum) && priceNum >= 0 && priceNum !== Number(current.PrecioBase ?? 0)) {
        try {
          const full = await productosService.getById(current.ProductoID);
          const payloadUpdate = { ...full, PrecioBase: priceNum };
          await productosService.update(current.ProductoID, payloadUpdate);
          // reflejar en UI local
          setProductos(prev => prev.map(p => p.ProductoID === current.ProductoID ? { ...p, PrecioBase: priceNum } : p));
        } catch (e) {
          throw new Error('No se pudo actualizar el precio: ' + (e.message || '')); 
        }
      }
      // 2) Agregar stock si corresponde
      const qty = Math.max(0, Number(cantidadAgregar || 0));
      if (qty > 0) {
        await inventarioService.addMovimiento({ productoId: current.ProductoID, tipo: 'entrada', cantidad: qty, nota: undefined, tiendaId: 1 });
      }
      // 3) Refrescar stock del producto
      try {
        const r = await inventarioService.getResumenProducto(current.ProductoID);
        setStockMap(prev => ({ ...prev, [current.ProductoID]: r.stockTotal }));
      } catch {/* ignore */}
      setNotice('Actualización guardada');
      setTimeout(() => setNotice(''), 3000);
      closeDialog();
    } catch (e) {
  const msg = e?.response?.data?.error || e?.message;
  setError(msg || 'No se pudo guardar la actualización');
    }
  };

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const handleChangePage = (e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  // Nuevo producto
  const openNewDialog = () => { setNewData({ SKU: '', Nombre: '', TipoID: tipos[0]?.TipoID || '', PrecioBase: '', StockInicial: '' }); setOpenNew(true); };
  const closeNewDialog = () => setOpenNew(false);
  const saveNewProduct = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const payload = {
        SKU: newData.SKU.trim(),
        Nombre: newData.Nombre.trim(),
        TipoID: newData.TipoID ? Number(newData.TipoID) : null,
        PrecioBase: newData.PrecioBase ? Number(newData.PrecioBase) : 0,
        Activo: 1
      };
      if (!payload.SKU || !payload.Nombre || !payload.TipoID) {
        setError('Completa SKU, Nombre y Tipo.');
        return;
      }
  const creado = await productosService.create(payload);
      // stock inicial si aplica
      const cantidadInicial = Number(newData.StockInicial || 0);
      if (cantidadInicial > 0) {
        // detectar id del creado en distintas formas de respuesta o buscar por SKU
        let nuevoId = creado?.ProductoID ?? creado?.productoId ?? creado?.id ?? creado?.ID;
        if (!nuevoId) {
          try {
            const todos = await productosService.getAll();
            const found = (Array.isArray(todos) ? todos : []).find(x => String(x.SKU || '').trim().toLowerCase() === payload.SKU.toLowerCase());
            if (found?.ProductoID) nuevoId = found.ProductoID;
          } catch {/* ignore */}
        }
        if (nuevoId) {
          await inventarioService.addMovimiento({ productoId: nuevoId, tipo: 'entrada', cantidad: cantidadInicial, nota: 'Stock inicial', tiendaId: 1 });
        }
      }
      setNotice('Producto creado correctamente');
      setTimeout(() => setNotice(''), 3000);
      closeNewDialog();
      await load();
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message;
      setError(msg || 'No se pudo crear el producto');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, width: '100%', maxWidth: '1400px', mx: 'auto' }}>
      <Typography variant="h4" gutterBottom>� Inventario</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' } }}>
            <TextField fullWidth placeholder="Buscar (Nombre o SKU)" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button startIcon={<RefreshIcon />} onClick={load} variant="outlined">Refrescar</Button>
            <Box sx={{ flexGrow: 1 }} />
            <Button startIcon={<AddIcon />} variant="contained" onClick={openNewDialog}>Nuevo producto</Button>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>SKU</TableCell>
                  <TableCell>Producto</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell align="center">Stock actual</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.length ? paginated.map(p => (
                  <TableRow key={p.ProductoID}>
                    <TableCell>{p.SKU || '—'}</TableCell>
                    <TableCell>{p.Nombre}</TableCell>
                    <TableCell>{p.TipoNombre || p.TipoID || '—'}</TableCell>
                    <TableCell align="center">
                      <Chip size="small" color={(stockMap[p.ProductoID] || 0) === 0 ? 'error' : 'success'} label={stockMap[p.ProductoID] ?? '...'} />
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                        <Tooltip title="Ajuste de inventario">
                          <span>
                            <IconButton size="small" color="primary" onClick={() => openDialog(p)}>
                              <EditIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Eliminar registro de inventario">
                          <span>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={async () => {
                                if (!window.confirm(`¿Eliminar el registro de inventario de "${p.Nombre}" para Tienda 1?`)) return;
                                try {
                                  await inventarioService.deleteRegistro({ tiendaId: 1, productoId: p.ProductoID });
                                  setStockMap(prev => ({ ...prev, [p.ProductoID]: 0 }));
                                  setNotice('Registro de inventario eliminado');
                                  setTimeout(() => setNotice(''), 2500);
                                } catch (e) {
                                  const msg = e?.response?.data?.error || e?.message || 'No se pudo eliminar';
                                  setError(msg);
                                }
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={5} align="center" sx={{ py: 6 }}>No hay productos</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </CardContent>
      </Card>

      {/* Diálogo de ajuste simplificado */}
      <Dialog open={open} onClose={closeDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Ajuste de inventario</DialogTitle>
        <DialogContent>
          {current && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>{current.Nombre}</Typography>
                <Typography variant="caption" color="text.secondary">SKU: {current.SKU || '—'}</Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    inputProps={{ min: 0, step: 1 }}
                    label="Cantidad a agregar"
                    value={cantidadAgregar}
                    onChange={(e)=>setCantidadAgregar(e.target.value)}
                    sx={{
                      '& input[type=number]': { MozAppearance: 'textfield' },
                      '& input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 },
                      '& input[type=number]::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    type="number"
                    inputProps={{ min: 0, step: '0.01' }}
                    label="Nuevo precio base (GTQ)"
                    value={nuevoPrecio}
                    onChange={(e)=>setNuevoPrecio(e.target.value)}
                    sx={{
                      '& input[type=number]': { MozAppearance: 'textfield' },
                      '& input[type=number]::-webkit-outer-spin-button': { WebkitAppearance: 'none', margin: 0 },
                      '& input[type=number]::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 }
                    }}
                  />
                </Grid>
              </Grid>
              <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
                <Typography variant="body2" color="text.secondary">Stock actual: {stockMap[current.ProductoID] ?? '...'}</Typography>
                <Typography variant="body2"><strong>Nuevo stock:</strong> {previewNuevoStock ?? '...'}</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Cancelar</Button>
          <Button variant="contained" onClick={confirmarAjuste} disabled={!current}>Guardar</Button>
        </DialogActions>
      </Dialog>

      {/* Nuevo producto */}
      <Dialog open={openNew} onClose={closeNewDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Nuevo producto</DialogTitle>
        <Box component="form" onSubmit={saveNewProduct}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="SKU" value={newData.SKU} onChange={(e)=>setNewData({...newData, SKU: e.target.value})} required />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Nombre" value={newData.Nombre} onChange={(e)=>setNewData({...newData, Nombre: e.target.value})} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select fullWidth label="Tipo de herramienta" value={newData.TipoID} onChange={(e)=>setNewData({...newData, TipoID: e.target.value})} required>
                  {tipos.map(t => <MenuItem key={t.TipoID} value={t.TipoID}>{t.Nombre}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  inputProps={{ min: 0, step: '0.01' }}
                  label="Precio base (GTQ)"
                  value={newData.PrecioBase}
                  onChange={(e)=>setNewData({...newData, PrecioBase: e.target.value})}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  inputProps={{ min: 0, step: 1 }}
                  label="Stock inicial"
                  value={newData.StockInicial}
                  onChange={(e)=>setNewData({...newData, StockInicial: e.target.value})}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => {
                            const v = Math.max(0, Math.floor((parseInt(newData.StockInicial) || 0) - 1));
                            setNewData({ ...newData, StockInicial: String(v) });
                          }}>
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => {
                            const v = Math.max(0, Math.floor((parseInt(newData.StockInicial) || 0) + 1));
                            setNewData({ ...newData, StockInicial: String(v) });
                          }}>
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </InputAdornment>
                    )
                  }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeNewDialog}>Cancelar</Button>
            <Button variant="contained" type="submit">Crear</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default Inventario;
