import React, { useMemo, useState } from 'react';
import { Box, Container, Card, CardContent, Typography, IconButton, Button, Table, TableHead, TableRow, TableCell, TableBody, Alert } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import { useCart } from '../context/CartContext';
import { formatCurrencyGTQ } from '../utils/currency';
import { pedidosService } from '../services/pedidosService';
import { inventarioService } from '../services/inventarioService';

const ivaRate = 0.12;

const Carrito = () => {
  const { state, dispatch } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const totals = useMemo(() => {
    const subtotal = state.items.reduce((acc, it) => acc + it.precioUnitario * it.qty, 0);
    const iva = subtotal * ivaRate;
    const total = subtotal + iva;
    return { subtotal, iva, total };
  }, [state.items]);

  const setQty = async (productoId, qty) => {
    const safeQty = Math.max(1, qty);
    try {
      const r = await inventarioService.getResumenProducto(productoId);
      const limit = r?.stockTotal;
      dispatch({ type: 'setQty', payload: { productoId, qty: limit != null ? Math.min(safeQty, limit) : safeQty } });
    } catch {
      dispatch({ type: 'setQty', payload: { productoId, qty: safeQty } });
    }
  };

  const remove = (productoId) => dispatch({ type: 'remove', payload: { productoId } });

  const checkout = async () => {
    try {
      setLoading(true); setError(''); setSuccess('');
      const items = state.items.map(i => ({ productoId: i.productoId, qty: i.qty, precioUnitario: i.precioUnitario }));
      const res = await pedidosService.create({ items, metodoPago: 'Efectivo' });
      setSuccess(`Pedido creado: ${res.numeroPedido || res.pedidoId}. Total: ${formatCurrencyGTQ(totals.total)}`);
      dispatch({ type: 'clear' });
    } catch (e) {
      setError(e.message || 'No se pudo crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h4">Carrito</Typography>
            <Button variant="outlined" color="error" onClick={() => dispatch({ type: 'clear' })} disabled={!state.items.length}>Vaciar</Button>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="center">Cantidad</TableCell>
                <TableCell align="right">Subtotal</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {state.items.length ? state.items.map(it => (
                <TableRow key={it.productoId}>
                  <TableCell>{it.nombre}</TableCell>
                  <TableCell>{it.sku || '—'}</TableCell>
                  <TableCell align="right">{formatCurrencyGTQ(it.precioUnitario)}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => setQty(it.productoId, it.qty - 1)}><RemoveIcon /></IconButton>
                    <Typography component="span" sx={{ mx: 1 }}>{it.qty}</Typography>
                    <IconButton size="small" onClick={() => setQty(it.productoId, it.qty + 1)}><AddIcon /></IconButton>
                  </TableCell>
                  <TableCell align="right">{formatCurrencyGTQ(it.precioUnitario * it.qty)}</TableCell>
                  <TableCell align="center">
                    <IconButton color="error" onClick={() => remove(it.productoId)}><DeleteIcon /></IconButton>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={6} align="center" sx={{ py: 6 }}>El carrito está vacío</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Box sx={{ width: 360, maxWidth: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">Subtotal</Typography>
                <Typography>{formatCurrencyGTQ(totals.subtotal)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography color="text.secondary">IVA (12%)</Typography>
                <Typography>{formatCurrencyGTQ(totals.iva)}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                <Typography fontWeight={700}>Total</Typography>
                <Typography fontWeight={700}>{formatCurrencyGTQ(totals.total)}</Typography>
              </Box>
              <Button variant="contained" color="success" startIcon={<ShoppingBagIcon />} fullWidth sx={{ mt: 2 }} onClick={checkout} disabled={!state.items.length || loading}>
                {loading ? 'Procesando...' : 'Realizar pedido'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Carrito;
