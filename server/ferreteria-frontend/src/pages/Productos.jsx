import React, { useEffect, useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Box,
  Alert,
  Skeleton,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  Typography,
  Button,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  TablePagination,
  Tooltip
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { productosService } from '../services/productosService';
import { inventarioService } from '../services/inventarioService';
import { formatCurrencyGTQ } from '../utils/currency';
import { useCart } from '../context/CartContext';

// Página de Productos: botón "Agregar" por producto, con diálogo para cantidad
const Productos = () => {
  const [productos, setProductos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');

  const [stockMap, setStockMap] = useState({}); // { productoId: stockTotal }

  // Compra
  const [buyOpen, setBuyOpen] = useState(false);
  const [buyItem, setBuyItem] = useState(null);
  const [buyQty, setBuyQty] = useState(1);
  const ivaRate = 0.12; // IVA Guatemala 12%
  const { dispatch: cartDispatch } = useCart();

  // Paginación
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
      setLoading(true);
      setError('');
      const data = await productosService.getAll();
      setProductos(Array.isArray(data) ? data : []);
      setStockMap({});
    } catch (e) {
      setError(e.message || 'Error al cargar productos');
      setProductos([]);
    } finally { setLoading(false); }
  };

  // Cargar stock para productos visibles en página actual
  useEffect(() => {
    const current = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    current.forEach(async (p) => {
      if (stockMap[p.ProductoID] == null) {
        try {
          const r = await inventarioService.getResumenProducto(p.ProductoID);
          setStockMap(prev => ({ ...prev, [p.ProductoID]: r.stockTotal }));
        } catch {
          setStockMap(prev => ({ ...prev, [p.ProductoID]: 0 }));
        }
      }
    });
  }, [filtered, page, rowsPerPage]);

  // Pequeña re-intento si todo se ve en 0/null (mejora UX con fallback local)
  useEffect(() => {
    const current = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    if (!current.length) return;
    const allZeroOrNull = current.every(p => (stockMap[p.ProductoID] == null || stockMap[p.ProductoID] === 0));
    if (!allZeroOrNull) return;
    const timer = setTimeout(async () => {
      for (const p of current) {
        try {
          const r = await inventarioService.getResumenProducto(p.ProductoID);
          setStockMap(prev => ({ ...prev, [p.ProductoID]: r.stockTotal }));
        } catch { /* ignore */ }
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [filtered, page, rowsPerPage, stockMap]);

  // Comprar flujo
  const openBuy = (item) => {
    setBuyItem(item);
    setBuyQty(1);
    setBuyOpen(true);
  };
  const closeBuy = () => { setBuyOpen(false); setBuyItem(null); };
  const subtotal = buyItem ? (Number(buyItem.PrecioBase || 0) * Number(buyQty || 0)) : 0;
  const iva = subtotal * ivaRate;
  const total = subtotal + iva;
  const addToCart = () => {
    if (!buyItem) return;
    const available = stockMap[buyItem.ProductoID];
    if (available != null && available <= 0) {
      setNotice('Sin existencias para este producto.');
      closeBuy();
      setTimeout(() => setNotice(''), 2500);
      return;
    }
    const clampedQty = available != null ? Math.min(Number(buyQty || 1), available) : Number(buyQty || 1);
    cartDispatch({
      type: 'add',
      payload: {
        productoId: buyItem.ProductoID,
        nombre: buyItem.Nombre,
        sku: buyItem.SKU,
        precioUnitario: Number(buyItem.PrecioBase || 0),
        qty: clampedQty
      }
    });
    setNotice(`Agregado al carrito: ${clampedQty} x "${buyItem?.Nombre}"`);
    closeBuy();
  };

  const handleChangePage = (_e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  const LoadingSkeleton = () => (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Skeleton variant="text" width={260} height={48} />
          <Skeleton variant="rectangular" height={38} sx={{ mt: 2 }} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Skeleton variant="rectangular" height={400} />
        </CardContent>
      </Card>
    </Container>
  );

  if (loading) return <LoadingSkeleton />;

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2, mb: 2 }}>
            <Typography variant="h4" sx={{ textAlign: { xs: 'center', sm: 'left' } }}>Productos</Typography>
            <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Button startIcon={<RefreshIcon />} variant="outlined" onClick={load}>Actualizar</Button>
            </Box>
          </Box>
          <TextField fullWidth placeholder="Buscar (Nombre o SKU)..." value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 2 }} />
          <Grid container spacing={2}>
            <Grid item xs={4}>
              <Card><CardContent><Typography variant="h6" align="center">{productos.length}</Typography><Typography variant="caption" align="center" display="block">Total</Typography></CardContent></Card>
            </Grid>
            <Grid item xs={4}>
              <Card><CardContent><Typography variant="h6" align="center">{filtered.length}</Typography><Typography variant="caption" align="center" display="block">Filtrados</Typography></CardContent></Card>
            </Grid>
            <Grid item xs={4}>
              <Card><CardContent><Typography variant="h6" align="center">{productos.filter(p => p.Activo !== false).length}</Typography><Typography variant="caption" align="center" display="block">Activos*</Typography></CardContent></Card>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell><strong>SKU</strong></TableCell>
                  <TableCell><strong>Nombre</strong></TableCell>
                  <TableCell><strong>Tipo</strong></TableCell>
                  <TableCell><strong>Precio Base</strong></TableCell>
                  <TableCell><strong>Stock</strong></TableCell>
                  <TableCell align="center"><strong>Acciones</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.length ? paginated.map(p => (
                  <TableRow key={p.ProductoID} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <TableCell>{p.SKU || '—'}</TableCell>
                    <TableCell>{p.Nombre}</TableCell>
                    <TableCell>{p.TipoNombre || p.TipoID || '—'}</TableCell>
                    <TableCell>{formatCurrencyGTQ(p.PrecioBase)}</TableCell>
                    <TableCell>
                      {(() => {
                        const val = stockMap[p.ProductoID];
                        if (val == null) return <Chip size="small" label="..." />;
                        const color = val === 0 ? 'error' : 'success';
                        return (
                          <Tooltip title={`Stock total${val === 0 ? ' (sin existencias)' : ''}`}>
                            <Chip size="small" color={color} label={val} />
                          </Tooltip>
                        );
                      })()}
                    </TableCell>
                    <TableCell align="center">
                      <Button size="small" variant="contained" color="primary" onClick={() => openBuy(p)} disabled={stockMap[p.ProductoID] != null && stockMap[p.ProductoID] === 0}>
                        Agregar
                      </Button>
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}>No hay productos</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Box>

          <Box sx={{ display: { xs: 'block', md: 'none' }, p: 2 }}>
            <Grid container spacing={2}>
              {paginated.length ? paginated.map(p => (
                <Grid item xs={12} key={p.ProductoID}>
                  <Card sx={{ '&:hover': { boxShadow: 3 } }}>
                    <CardContent>
                      <Typography variant="h6">{p.Nombre}</Typography>
                      <Typography variant="body2" color="text.secondary">SKU: {p.SKU || '—'}</Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        {p.TipoNombre && <Chip size="small" label={p.TipoNombre} />}
                        {p.PrecioBase != null && <Chip size="small" label={formatCurrencyGTQ(p.PrecioBase)} />}
                        {(() => { const val = stockMap[p.ProductoID]; return <Chip size="small" color={val === 0 ? 'error' : 'success'} label={val == null ? '...' : `Stock:${val}`} />; })()}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                        <Button size="small" variant="contained" onClick={() => openBuy(p)} disabled={stockMap[p.ProductoID] != null && stockMap[p.ProductoID] === 0}>Agregar</Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )) : (
                <Grid item xs={12}><Typography align="center" sx={{ py: 4 }}>No hay productos</Typography></Grid>
              )}
            </Grid>
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
              sx={{ mt: 1 }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Dialogo de compra */}
      <Dialog open={buyOpen} onClose={closeBuy} maxWidth="sm" fullWidth>
        <DialogTitle>Agregar al carrito</DialogTitle>
        <DialogContent>
          {buyItem && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>{buyItem.Nombre}</Typography>
                <Typography variant="body2" color="text.secondary">SKU: {buyItem.SKU || '—'}</Typography>
                <Typography variant="body2" color="text.secondary">Precio unitario: {formatCurrencyGTQ(buyItem.PrecioBase)}</Typography>
                {stockMap[buyItem.ProductoID] != null && (
                  <Typography variant="caption" color="text.secondary">Stock disponible: {stockMap[buyItem.ProductoID]}</Typography>
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button variant="outlined" onClick={() => setBuyQty(q => Math.max(1, (Number(q) || 1) - 1))}>-</Button>
                <Typography>{buyQty}</Typography>
                <Button
                  variant="outlined"
                  onClick={() => setBuyQty(q => {
                    const next = (Number(q) || 1) + 1;
                    const available = stockMap[buyItem.ProductoID];
                    return available != null ? Math.min(next, available) : next;
                  })}
                  disabled={(() => { const a = stockMap[buyItem.ProductoID]; return a != null && buyQty >= a; })()}
                >
                  +
                </Button>
              </Box>
              {(() => { const a = stockMap[buyItem.ProductoID]; if (a != null) {
                return <Typography variant="caption" color={a>0? 'text.secondary' : 'error'}>Disponible: {a} {a===0?'(sin existencias)':''}</Typography>;
              } return null; })()}
              <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography color="text.secondary">Subtotal</Typography>
                  <Typography>{formatCurrencyGTQ(subtotal)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography color="text.secondary">IVA (12%)</Typography>
                  <Typography>{formatCurrencyGTQ(iva)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography fontWeight={600}>Total</Typography>
                  <Typography fontWeight={700}>{formatCurrencyGTQ(total)}</Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={closeBuy}>Cancelar</Button>
          <Button
            variant="outlined"
            color="primary"
            onClick={addToCart}
            disabled={!buyItem || buyQty < 1 || (stockMap[buyItem.ProductoID] != null && stockMap[buyItem.ProductoID] === 0)}
          >
            Agregar al carrito
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => { addToCart(); window.location.href = '/carrito'; }}
            disabled={!buyItem || buyQty < 1 || (stockMap[buyItem.ProductoID] != null && stockMap[buyItem.ProductoID] === 0)}
          >
            Ir al carrito
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Productos;
