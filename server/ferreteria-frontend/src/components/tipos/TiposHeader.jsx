import React from 'react';
import { Box, Typography, Button, TextField, Grid } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';

const TiposHeader = ({ loading, searchTerm, onSearch, onRefresh, onCreate, total, activos, inactivos }) => {
  return (
    <Box>
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'center' },
        gap: 2,
        mb: 2
      }}>
        <Typography
          variant="h4"
          component="h1"
          color="primary"
          sx={{ textAlign: { xs: 'center', sm: 'left' }, fontSize: { xs: '1.65rem', sm: '2.125rem' } }}
        >
          Tipos de Herramienta
        </Typography>
        <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={onRefresh}
            disabled={loading}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onCreate}
            disabled={loading}
          >
            Nuevo Tipo
          </Button>
        </Box>
      </Box>

      <TextField
        fullWidth
        variant="outlined"
        placeholder="Buscar por nombre o descripción..."
        value={searchTerm}
        onChange={(e) => onSearch(e.target.value)}
        sx={{ mb: 2 }}
      />

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={4}>
          <Box sx={{ textAlign: 'center', p: { xs: 1, sm: 2 }, bgcolor: 'primary.light', borderRadius: 1, minHeight: { xs: 60, sm: 80 } }}>
            <Typography variant="h5" color="primary.contrastText" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>{total}</Typography>
            <Typography variant="body2" color="primary.contrastText" sx={{ fontSize: { xs: '0.65rem', sm: '0.875rem' } }}>Total de Tipos</Typography>
          </Box>
        </Grid>
        <Grid item xs={4}>
          <Box sx={{ textAlign: 'center', p: { xs: 1, sm: 2 }, bgcolor: 'success.light', borderRadius: 1, minHeight: { xs: 60, sm: 80 } }}>
            <Typography variant="h5" color="success.contrastText" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>{activos}</Typography>
            <Typography variant="body2" color="success.contrastText" sx={{ fontSize: { xs: '0.65rem', sm: '0.875rem' } }}>Activos</Typography>
          </Box>
        </Grid>
        <Grid item xs={4}>
          <Box sx={{ textAlign: 'center', p: { xs: 1, sm: 2 }, bgcolor: 'grey.300', borderRadius: 1, minHeight: { xs: 60, sm: 80 } }}>
            <Typography variant="h5" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>{inactivos}</Typography>
            <Typography variant="body2" sx={{ fontSize: { xs: '0.65rem', sm: '0.875rem' } }}>Inactivos</Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TiposHeader;
