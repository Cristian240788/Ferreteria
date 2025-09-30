import React from 'react';
import { Grid, Card, CardContent, Typography, Chip, Box, IconButton, Button } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const TiposMobileCards = ({ tipos, onViewProducts, onView, onEdit, onDelete, formatDate }) => {
  return (
    <Grid container spacing={2}>
      {tipos.map((tipo) => (
        <Grid item xs={12} key={tipo.TipoID}>
          <Card
            sx={{
              cursor: 'pointer',
              '&:hover': { bgcolor: 'action.hover', transform: 'translateY(-2px)', boxShadow: 3 },
              border: '1px solid',
              borderColor: 'divider',
              transition: 'all 0.2s ease-in-out'
            }}
            onClick={() => onViewProducts(tipo)}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <CategoryIcon color="primary" />
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{ textDecoration:'underline', cursor:'pointer' }}
                      onClick={(e)=>{ e.stopPropagation(); onViewProducts?.(tipo); }}
                      title="Ver productos de este tipo"
                    >
                      {tipo.Nombre}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>{tipo.Descripcion || 'Sin descripción'}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <Chip label={tipo.Activo ? 'Activo' : 'Inactivo'} color={tipo.Activo ? 'success' : 'default'} size="small" />
                  </Box>
                  {/* Fecha de alta eliminada del UI */}
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ShoppingCartIcon />}
                    onClick={(e) => { e.stopPropagation(); onViewProducts(tipo); }}
                    sx={{ mt: 2 }}
                  >
                    Ver Productos
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); onView(tipo); }} color="info" title="Ver detalles">
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); onEdit(tipo); }} color="primary" title="Editar">
                    <EditIcon />
                  </IconButton>
                  <IconButton size="small" onClick={(e) => { e.stopPropagation(); onDelete(tipo); }} color="error" title="Eliminar">
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default TiposMobileCards;
