import React, { useMemo, useState } from 'react';
import {
  Box, Typography, Button, Grid, Card, CardContent, IconButton, Table, TableHead, TableRow, TableCell, TableBody, Chip
} from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import UpdateIcon from '@mui/icons-material/Update';
import { formatCurrencyGTQ } from '../utils/currency';
import MenuIcon from '@mui/icons-material/MoreHoriz';
import EditIcon from '@mui/icons-material/Edit';

const Home = () => {
  const [refreshCount, setRefreshCount] = useState(30);

  // Métricas de ejemplo (placeholder)
  const metrics = useMemo(() => ({
    totalPedidos: 500,
    pedidosPendientes: 231,
    ganancias: 800.0,
    clientes: 120
  }), []);

  // Pedidos pendientes (placeholder)
  const [orders, setOrders] = useState([
    { id: 1, clienteId: '002', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Tarjeta', monto: 120, estado: 'Pendiente' },
    { id: 1, clienteId: '002', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Tarjeta', monto: 120, estado: 'Pendiente' },
    { id: 1, clienteId: '002', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Tarjeta', monto: 120, estado: 'Pendiente' },
    { id: 1, clienteId: '002', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Tarjeta', monto: 120, estado: 'Pendiente' },
    { id: 25, clienteId: '010', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Paypal', monto: 30, estado: 'Pendiente' },
    { id: 65, clienteId: '010', fechaPedido: '10/12/2022', fechaEntrega: '--/--/----', metodoPago: 'Tarjeta', monto: 29, estado: 'Pendiente' }
  ]);

  const onRefresh = () => {
    // refresco simulado: cambiar contador
    setRefreshCount((c) => c + 1);
    // aquí luego conectaremos a la API para traer métricas y pedidos reales
  };

  const MetricCard = ({ icon, label, value }) => (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'grey.100', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {icon}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Typography variant="h6">{value}</Typography>
        </Box>
        <IconButton size="small"><MenuIcon /></IconButton>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ width: '100%', mx: 'auto' }}>
      <Grid container spacing={2}>
        {/* Contenido principal */}
        <Grid item xs={12}>
          {/* Tarjetas métricas */}
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} sm={6} lg={3}>
              <MetricCard icon={<ShoppingCartIcon color="primary" />} label="Total de pedidos" value={metrics.totalPedidos} />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <MetricCard icon={<ShoppingCartIcon color="primary" />} label="Pedidos Pendientes" value={metrics.pedidosPendientes} />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <MetricCard icon={<MonetizationOnIcon color="primary" />} label="Total de ganancias" value={formatCurrencyGTQ(metrics.ganancias)} />
            </Grid>
            <Grid item xs={12} sm={6} lg={3}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'grey.100', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <UpdateIcon color="primary" />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary">Actualizar</Typography>
                    <Typography variant="h6">{refreshCount}</Typography>
                  </Box>
                  <IconButton size="small" onClick={onRefresh}><MenuIcon /></IconButton>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Pedidos pendientes */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="subtitle1" fontWeight={600}>PEDIDOS PENDIENTES</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ShoppingCartIcon fontSize="small" />
                  <Typography variant="caption" color="text.secondary">{metrics.pedidosPendientes}</Typography>
                </Box>
              </Box>
              <Box sx={{ borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.100' }}>
                      <TableCell><strong>Pedidos ID</strong></TableCell>
                      <TableCell><strong>Cliente ID</strong></TableCell>
                      <TableCell><strong>Fecha de pedido</strong></TableCell>
                      <TableCell><strong>Fecha de entrega</strong></TableCell>
                      <TableCell><strong>Método de pago</strong></TableCell>
                      <TableCell><strong>Monto</strong></TableCell>
                      <TableCell><strong>Estado</strong></TableCell>
                      <TableCell align="right"><strong>Acción</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((o, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{o.id}</TableCell>
                        <TableCell>{o.clienteId}</TableCell>
                        <TableCell>{o.fechaPedido}</TableCell>
                        <TableCell>{o.fechaEntrega}</TableCell>
                        <TableCell>{o.metodoPago}</TableCell>
                        <TableCell>{o.monto}</TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={o.estado}
                            color="warning"
                            variant="outlined"
                            icon={<Box component="span" sx={{ width: 8, height: 8, bgcolor: 'warning.main', borderRadius: '50%' }} />}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button size="small" variant="outlined" startIcon={<EditIcon />} sx={{ borderRadius: 3 }}>Editar</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Home;
