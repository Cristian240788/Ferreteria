import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box
} from '@mui/material';

const ProductosPorCategoria = ({ open, onClose, categoria }) => {
  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose} 
      maxWidth="lg" 
      fullWidth
    >
      <DialogTitle>
        Productos en "{categoria?.Nombre || 'Categoría'}"
      </DialogTitle>

      <DialogContent>
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography>
            Componente simplificado para debugging
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Categoría: {categoria?.Nombre}
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} variant="contained">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProductosPorCategoria;