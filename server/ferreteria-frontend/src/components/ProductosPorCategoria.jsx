import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Close as CloseIcon,
  Search as SearchIcon,
  Inventory as InventoryIcon,
  AttachMoney as PriceIcon
} from '@mui/icons-material';
import { productosService } from '../services/productosService';

const ProductosPorCategoria = ({ open, onClose, categoria }) => {
  const [productos, setProductos] = useState([]);
  const [filteredProductos, setFilteredProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar productos cuando se abre el modal o cambia la categoría
  useEffect(() => {
    if (open && categoria) {
      loadProductos();
    }
  }, [open, categoria]);

  // Filtrar productos cuando cambie el término de búsqueda
  useEffect(() => {
    if (!searchTerm) {
      setFilteredProductos(productos);
    } else {
      const filtered = productos.filter(producto =>
        producto.Nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        producto.Descripcion?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        producto.Marca?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredProductos(filtered);
    }
  }, [productos, searchTerm]);

  const loadProductos = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Temporalmente usar datos de ejemplo mientras se configura el backend
      const datosEjemplo = [
        {
          ProductoID: 1,
          Nombre: 'Taladro Eléctrico Bosch',
          Descripcion: 'Taladro eléctrico de alta potencia para uso profesional',
          Marca: 'Bosch',
          Precio: 150.00,
          Activo: true
        },
        {
          ProductoID: 2,
          Nombre: 'Sierra Circular Makita',
          Descripcion: 'Sierra circular para cortes precisos en madera',
          Marca: 'Makita',
          Precio: 200.00,
          Activo: true
        },
        {
          ProductoID: 3,
          Nombre: 'Lijadora Orbital DeWalt',
          Descripcion: 'Lijadora orbital para acabados finos',
          Marca: 'DeWalt',
          Precio: 120.00,
          Activo: false
        }
      ];
      
      // Simular delay de carga
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setProductos(datosEjemplo);
    } catch (err) {
      console.error('Error loading productos:', err);
      setError(err.message || 'Error al cargar los productos');
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSearchTerm('');
    setProductos([]);
    setFilteredProductos([]);
    setError('');
    onClose();
  };

  const formatPrice = (precio) => {
    if (!precio) return 'Sin precio';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(precio);
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: { height: '90vh' }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: 'primary.main', 
        color: 'primary.contrastText',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <Box>
          <Typography variant="h6">
            Productos en "{categoria?.Nombre}"
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            {categoria?.Descripcion || 'Categoría de herramientas'}
          </Typography>
        </Box>
        <IconButton
          edge="end"
          color="inherit"
          onClick={handleClose}
          aria-label="cerrar"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {/* Barra de búsqueda */}
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Buscar productos por nombre, descripción o marca..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            )
          }}
          sx={{ mb: 3 }}
        />

        {/* Estadísticas */}
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Chip 
            label={`${productos.length} productos totales`} 
            color="primary" 
            variant="outlined" 
          />
          {searchTerm && (
            <Chip 
              label={`${filteredProductos.length} encontrados`} 
              color="secondary" 
            />
          )}
        </Box>

        {/* Error */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Loading */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          /* Lista de productos */
          <Grid container spacing={3}>
            {filteredProductos.length > 0 ? (
              filteredProductos.map((producto) => (
                <Grid item xs={12} sm={6} md={4} key={producto.ProductoID}>
                  <Card sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    '&:hover': { 
                      boxShadow: 3,
                      transform: 'translateY(-2px)',
                      transition: 'all 0.2s ease-in-out'
                    }
                  }}>
                    <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <Typography variant="h6" component="div" gutterBottom>
                        {producto.Nombre}
                      </Typography>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, flex: 1 }}>
                        {producto.Descripcion || 'Sin descripción'}
                      </Typography>

                      <Box sx={{ mt: 'auto' }}>
                        {producto.Marca && (
                          <Chip 
                            label={producto.Marca} 
                            size="small" 
                            sx={{ mb: 1 }} 
                          />
                        )}
                        
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <PriceIcon fontSize="small" color="primary" />
                            <Typography variant="body2" fontWeight="bold" color="primary">
                              {formatPrice(producto.Precio)}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <InventoryIcon fontSize="small" color="text.secondary" />
                            <Typography variant="caption" color="text.secondary">
                              ID: {producto.ProductoID}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <Box sx={{ mt: 1 }}>
                          <Chip
                            label={producto.Activo ? 'Disponible' : 'No disponible'}
                            color={producto.Activo ? 'success' : 'default'}
                            size="small"
                          />
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <InventoryIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    {searchTerm ? 'No se encontraron productos' : 'No hay productos en esta categoría'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {searchTerm 
                      ? 'Intenta con otros términos de búsqueda' 
                      : 'Esta categoría aún no tiene productos asignados'
                    }
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} variant="contained">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProductosPorCategoria;