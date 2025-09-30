import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Box, Tabs, Tab, IconButton, Button, Typography,
  Table, TableHead, TableRow, TableCell, TableBody, Chip, Tooltip,
  Grid, Card, CardContent, TextField, Alert, CircularProgress, MenuItem
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { productosService } from '../../services/productosService';
import { inventarioService } from '../../services/inventarioService';
import { formatCurrencyGTQ } from '../../utils/currency';

// Dialog ancho para gestionar productos asociados a un Tipo (categoria)
// Tabs: Lista | Nuevo | Auditoría (placeholder)
const TipoProductosDialog = ({ open, onClose, tipo }) => {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [productos, setProductos] = useState([]);
  const [stockMap, setStockMap] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const [formData, setFormData] = useState({ SKU: '', Nombre: '', PrecioBase: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (open && tipo) {
      setTab(0);
      load();
    }
  }, [open, tipo]);

  // Cargar productos del tipo
  const load = async () => {
    if (!tipo) return;
    try {
      setLoading(true); setError(''); setSuccess('');
      const data = await productosService.getByTipo(tipo.TipoID);
      setProductos(Array.isArray(data) ? data : []);
      setStockMap({});
    } catch (e) {
      setError(e.message || 'Error al cargar productos');
      setProductos([]);
    } finally { setLoading(false); }
  };

  // Cargar stock placeholder para productos visibles (simple: todos una sola vez)
  useEffect(() => {
    productos.forEach(async p => {
      if (stockMap[p.ProductoID] == null) {
        try {
          const r = await inventarioService.getResumenProducto(p.ProductoID);
          setStockMap(prev => ({ ...prev, [p.ProductoID]: r.stockTotal }));
        } catch {
          setStockMap(prev => ({ ...prev, [p.ProductoID]: 0 }));
        }
      }
    });
  }, [productos]);

  const filtered = productos.filter(p => {
    if (!search) return true;
    const s = search.toLowerCase();
    return p.Nombre?.toLowerCase().includes(s) || p.SKU?.toLowerCase().includes(s);
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!tipo) return;
    try {
      setCreating(true); setError(''); setSuccess('');
      const payload = {
        SKU: formData.SKU.trim(),
        Nombre: formData.Nombre.trim(),
        TipoID: tipo.TipoID,
        PrecioBase: formData.PrecioBase ? Number(formData.PrecioBase) : 0,
        Activo: 1
      };
      await productosService.create(payload);
      setSuccess('Producto creado');
      setFormData({ SKU: '', Nombre: '', PrecioBase: '' });
      await load();
      setTab(0); // volver a lista
    } catch (e) {
      setError(e.message || 'Error al crear producto');
    } finally { setCreating(false); }
  };

  const closeAndReset = () => {
    setProductos([]); setStockMap({}); setSearch(''); setError(''); setSuccess('');
    onClose();
  };

  const currency = (v) => formatCurrencyGTQ(v);

  return (
    <Dialog open={open} onClose={closeAndReset} maxWidth="xl" fullWidth PaperProps={{ sx: { height: '90vh' } }}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6">Productos de: {tipo?.Nombre || '—'}</Typography>
          <Typography variant="body2" color="text.secondary">Gestiona los productos asociados a este tipo</Typography>
        </Box>
        <IconButton onClick={closeAndReset}><CloseIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ display: 'flex', flexDirection: 'column', p: 0 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
          <Tab label={`Lista (${filtered.length})`} />
            <Tab label="Nuevo" iconPosition="start" icon={<AddCircleOutlineIcon fontSize="small" />} />
          <Tab label="Auditoría" />
        </Tabs>
        <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
          {tab === 0 && (
            <Box>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <TextField size="small" placeholder="Buscar (Nombre o SKU)" value={search} onChange={e => { setSearch(e.target.value); }} sx={{ minWidth: 260 }} />
                <Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>Refrescar</Button>
                <Chip label={`Total: ${productos.length}`} />
                {search && <Chip color="primary" label={`Filtrados: ${filtered.length}`} onDelete={() => setSearch('')} />}
              </Box>
              {error && <Alert severity="error" sx={{ mb:2 }} onClose={()=>setError('')}>{error}</Alert>}
              {success && <Alert severity="success" sx={{ mb:2 }} onClose={()=>setSuccess('')}>{success}</Alert>}
              {loading ? (
                <Box sx={{ display:'flex', justifyContent:'center', py:6 }}><CircularProgress /></Box>
              ) : (
                <>
                  <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                    <Table size="small" stickyHeader>
                      <TableHead>
                        <TableRow>
                          <TableCell>SKU</TableCell>
                          <TableCell>Nombre</TableCell>
                          <TableCell>Precio Base</TableCell>
                          <TableCell>Stock</TableCell>
                          <TableCell>Estado</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filtered.length ? filtered.map(p => (
                          <TableRow key={p.ProductoID}>
                            <TableCell>{p.SKU || '—'}</TableCell>
                            <TableCell>{p.Nombre}</TableCell>
                            <TableCell>{currency(p.PrecioBase)}</TableCell>
                            <TableCell>
                              {(() => {
                                const val = stockMap[p.ProductoID];
                                if (val == null) return <Chip size="small" label="..." />;
                                const color = val === 0 ? 'error' : 'success';
                                return <Tooltip title={val===0? 'Sin existencias' : 'Stock total'}><Chip size="small" color={color} label={val} /></Tooltip>;
                              })()}
                            </TableCell>
                            <TableCell>
                              <Chip size="small" label={p.Activo === false ? 'Inactivo' : 'Activo'} color={p.Activo === false ? 'default' : 'success'} />
                            </TableCell>
                          </TableRow>
                        )) : (
                          <TableRow><TableCell colSpan={5} align="center" sx={{ py:5 }}>Sin productos</TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Box>
                  <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                    <Grid container spacing={2}>
                      {filtered.length ? filtered.map(p => (
                        <Grid item xs={12} key={p.ProductoID}>
                          <Card>
                            <CardContent>
                              <Typography variant="subtitle1" fontWeight={600}>{p.Nombre}</Typography>
                              <Typography variant="caption" color="text.secondary">SKU: {p.SKU || '—'}</Typography>
                              <Box sx={{ display:'flex', gap:1, mt:1, flexWrap:'wrap' }}>
                                {p.PrecioBase != null && <Chip size="small" label={currency(p.PrecioBase)} />}
                                {(() => { const val = stockMap[p.ProductoID]; return <Chip size="small" color={val===0?'error':'success'} label={val==null?'...':`Stock:${val}`} />; })()}
                                <Chip size="small" label={p.Activo === false ? 'Inactivo' : 'Activo'} color={p.Activo === false ? 'default' : 'success'} />
                              </Box>
                            </CardContent>
                          </Card>
                        </Grid>
                      )) : (
                        <Grid item xs={12}><Typography align="center" sx={{ py:4 }}>Sin productos</Typography></Grid>
                      )}
                    </Grid>
                  </Box>
                </>
              )}
            </Box>
          )}
          {tab === 1 && (
            <Box component="form" onSubmit={handleCreate} sx={{ maxWidth: 520 }}>
              {error && <Alert severity="error" sx={{ mb:2 }} onClose={()=>setError('')}>{error}</Alert>}
              {success && <Alert severity="success" sx={{ mb:2 }} onClose={()=>setSuccess('')}>{success}</Alert>}
              <Typography variant="subtitle1" sx={{ mb:2 }}>Nuevo producto para Tipo: <strong>{tipo?.Nombre}</strong></Typography>
              <TextField fullWidth label="SKU" margin="normal" value={formData.SKU} onChange={e=>setFormData({...formData, SKU:e.target.value})} required />
              <TextField fullWidth label="Nombre" margin="normal" value={formData.Nombre} onChange={e=>setFormData({...formData, Nombre:e.target.value})} required />
              <TextField fullWidth label="Precio Base" margin="normal" type="number" value={formData.PrecioBase} onChange={e=>setFormData({...formData, PrecioBase:e.target.value})} />
              <TextField fullWidth label="Tipo" margin="normal" value={tipo?.Nombre || ''} disabled />
              <Box sx={{ mt:2, display:'flex', gap:2 }}>
                <Button type="submit" variant="contained" disabled={creating}>{creating?'Guardando...':'Crear'}</Button>
                <Button onClick={()=>setFormData({ SKU:'', Nombre:'', PrecioBase:'' })} disabled={creating}>Limpiar</Button>
              </Box>
            </Box>
          )}
          {tab === 2 && (
            <Box>
              <Typography variant="h6" gutterBottom>Auditoría de Inventario (Próximamente)</Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Aquí se mostrarán los movimientos de inventario (entradas, salidas, ajustes) asociados a los productos de este tipo.
                Se incluirán: fecha, usuario, acción, cantidades y notas.
              </Typography>
              <Alert severity="info">Funcionalidad pendiente de implementación backend.</Alert>
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={closeAndReset}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default TipoProductosDialog;