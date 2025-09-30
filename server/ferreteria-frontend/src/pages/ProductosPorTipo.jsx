import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Card, CardContent, Box, Typography, Button, Alert, Skeleton,
  Table, TableHead, TableRow, TableCell, TableBody, Chip, TextField, Grid, TablePagination
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import { productosService } from '../services/productosService';
import { tiposService } from '../services/tiposService';
import { inventarioService } from '../services/inventarioService';
import { formatCurrencyGTQ } from '../utils/currency';

const ProductosPorTipo = () => {
  const { tipoId } = useParams();
  const navigate = useNavigate();
  const [tipo, setTipo] = useState(null);
  const [productos, setProductos] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [stockMap, setStockMap] = useState({});
  const [openCreate, setOpenCreate] = useState(false); // futuro: modal crear directo
  // paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(()=>{ load(); },[tipoId]);
  useEffect(()=>{
    let data = [...productos];
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(p => p.Nombre?.toLowerCase().includes(s) || p.SKU?.toLowerCase().includes(s));
    }
    setFiltered(data);
    setPage(0);
  },[search, productos]);

  const load = async () => {
    try {
      setLoading(true); setError('');
      const [tipoData, prods] = await Promise.all([
        tiposService.getById ? tiposService.getById(tipoId) : tiposService.getAll().then(list => list.find(t=> String(t.TipoID)===String(tipoId))),
        productosService.getByTipo(tipoId)
      ]);
      setTipo(tipoData || null);
      setProductos(Array.isArray(prods)?prods:[]);
      setStockMap({});
    } catch(e){
      setError(e.message || 'Error al cargar');
      setProductos([]); setTipo(null);
    } finally { setLoading(false); }
  };

  // cargar stock para página visible
  useEffect(()=>{
    const current = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    current.forEach(async p => {
      if (stockMap[p.ProductoID] == null) {
        try { const r = await inventarioService.getResumenProducto(p.ProductoID); setStockMap(prev=>({...prev,[p.ProductoID]:r.stockTotal})); }
        catch { setStockMap(prev=>({...prev,[p.ProductoID]:0})); }
      }
    });
  },[filtered, page, rowsPerPage]);

  const handleChangePage = (e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => { setRowsPerPage(parseInt(e.target.value,10)); setPage(0); };

  const currency = v => formatCurrencyGTQ(v);

  const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const LoadingSkeleton = () => (
    <Container maxWidth="lg" sx={{ mt:4 }}>
      <Card sx={{ mb:3 }}><CardContent><Skeleton variant="text" width={300} height={48} /><Skeleton variant="rectangular" height={44} sx={{ mt:2 }} /></CardContent></Card>
      <Card><CardContent><Skeleton variant="rectangular" height={420} /></CardContent></Card>
    </Container>
  );

  if (loading) return <LoadingSkeleton />;

  return (
    <Container maxWidth="lg" sx={{ mt:4, mb:4 }}>
      <Card sx={{ mb:3 }}>
        <CardContent>
          <Box sx={{ display:'flex', flexDirection:{ xs:'column', md:'row'}, justifyContent:'space-between', gap:2 }}>
            <Box>
              <Typography variant="h4" sx={{ mb:0 }}>{tipo?.Nombre || 'Tipo'}</Typography>
              <Typography variant="body2" color="text.secondary">Productos asociados a este tipo</Typography>
            </Box>
            <Box sx={{ display:'flex', gap:1, flexDirection:{ xs:'column', sm:'row'} }}>
              <Button startIcon={<ArrowBackIcon />} variant="outlined" onClick={()=>navigate('/tipos')}>Volver</Button>
              <Button startIcon={<RefreshIcon />} variant="outlined" onClick={load}>Refrescar</Button>
              <Button startIcon={<AddIcon />} variant="contained" disabled>Nuevo (desde aquí pronto)</Button>
            </Box>
          </Box>
          <TextField fullWidth placeholder="Buscar (Nombre o SKU)" value={search} onChange={e=>setSearch(e.target.value)} sx={{ mt:2 }} />
          <Grid container spacing={2} sx={{ mt:1 }}>
            <Grid item xs={4}><Card><CardContent><Typography align="center" variant="h6">{productos.length}</Typography><Typography align="center" variant="caption" display="block">Total</Typography></CardContent></Card></Grid>
            <Grid item xs={4}><Card><CardContent><Typography align="center" variant="h6">{filtered.length}</Typography><Typography align="center" variant="caption" display="block">Filtrados</Typography></CardContent></Card></Grid>
            <Grid item xs={4}><Card><CardContent><Typography align="center" variant="h6">{productos.filter(p=>p.Activo!==false).length}</Typography><Typography align="center" variant="caption" display="block">Activos*</Typography></CardContent></Card></Grid>
          </Grid>
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb:2 }} onClose={()=>setError('')}>{error}</Alert>}

      <Card>
        <CardContent sx={{ p:0 }}>
          <Box sx={{ display:{ xs:'none', md:'block'} }}>
            <Table size="small">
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
                {paginated.length ? paginated.map(p=> (
                  <TableRow key={p.ProductoID}>
                    <TableCell>{p.SKU || '—'}</TableCell>
                    <TableCell>{p.Nombre}</TableCell>
                    <TableCell>{currency(p.PrecioBase)}</TableCell>
                    <TableCell>{(() => { const v=stockMap[p.ProductoID]; return <Chip size="small" color={v===0?'error':'success'} label={v==null?'...':v} />; })()}</TableCell>
                    <TableCell><Chip size="small" label={p.Activo===false?'Inactivo':'Activo'} color={p.Activo===false?'default':'success'} /></TableCell>
                  </TableRow>
                )): (
                  <TableRow><TableCell colSpan={5} align="center" sx={{ py:6 }}>Sin productos</TableCell></TableRow>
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
              rowsPerPageOptions={[5,10,25]}
            />
          </Box>
          <Box sx={{ display:{ xs:'block', md:'none'}, p:2 }}>
            <Grid container spacing={2}>
              {paginated.length ? paginated.map(p=> (
                <Grid item xs={12} key={p.ProductoID}>
                  <Card>
                    <CardContent>
                      <Typography variant="subtitle1" fontWeight={600}>{p.Nombre}</Typography>
                      <Typography variant="caption" color="text.secondary">SKU: {p.SKU || '—'}</Typography>
                      <Box sx={{ display:'flex', gap:1, mt:1, flexWrap:'wrap' }}>
                        {p.PrecioBase != null && <Chip size="small" label={currency(p.PrecioBase)} />}
                        {(() => { const v=stockMap[p.ProductoID]; return <Chip size="small" color={v===0?'error':'success'} label={v==null?'...':`Stock:${v}`} />; })()}
                        <Chip size="small" label={p.Activo===false?'Inactivo':'Activo'} color={p.Activo===false?'default':'success'} />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              )): (
                <Grid item xs={12}><Typography align="center" sx={{ py:4 }}>Sin productos</Typography></Grid>
              )}
            </Grid>
            <TablePagination
              component="div"
              count={filtered.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5,10,25]}
              sx={{ mt:1 }}
            />
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ProductosPorTipo;
