import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, Alert, Grid, Card, CardContent, Chip, Typography, FormControlLabel, Switch, CircularProgress } from '@mui/material';

const TipoFormDialog = ({ open, mode, error, formData, submitting, selectedTipo, onClose, onChange, onSubmit, formatDate, setFormData }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        {mode === 'create' && 'Nueva Categoría de Herramienta'}
        {mode === 'edit' && 'Editar Categoría de Herramienta'}
        {mode === 'view' && 'Detalles de la Categoría'}
      </DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent sx={{ mt: 2 }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField
            fullWidth
            label="Nombre de la Categoría *"
            name="Nombre"
            value={formData.Nombre}
            onChange={onChange}
            margin="normal"
            required
            disabled={mode === 'view'}
            helperText={mode !== 'view' ? 'Ej: Herramientas Eléctricas, Herramientas Manuales, etc.' : ''}
            error={!formData.Nombre?.trim() && mode !== 'view'}
            placeholder="Ingrese el nombre de la categoría"
          />
          <TextField
            fullWidth
            label="Descripción"
            name="Descripcion"
            value={formData.Descripcion}
            onChange={onChange}
            margin="normal"
            multiline
            rows={4}
            disabled={mode === 'view'}
            helperText={mode !== 'view' ? 'Describe qué tipo de productos incluye esta categoría' : ''}
            placeholder="Ej: Incluye taladros, sierras eléctricas, lijadoras..."
          />
          {mode !== 'create' && (
            <FormControlLabel
              control={
                <Switch
                  checked={formData.Activo}
                  onChange={(e) => setFormData(prev => ({ ...prev, Activo: e.target.checked }))}
                  disabled={mode === 'view'}
                />
              }
              label="Tipo activo"
              sx={{ mt: 2 }}
            />
          )}
          {selectedTipo && mode === 'view' && (
            <Card sx={{ mt: 3, bgcolor: 'grey.50' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>Información adicional</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">ID del Tipo</Typography>
                    <Typography variant="body1">{selectedTipo.TipoID}</Typography>
                  </Grid>
                  {/* Fecha de creación eliminada del UI */}
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Estado Actual</Typography>
                    <Chip label={selectedTipo.Activo ? 'Activo' : 'Inactivo'} color={selectedTipo.Activo ? 'success' : 'default'} size="small" />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={onClose} disabled={submitting}>{mode === 'view' ? 'Cerrar' : 'Cancelar'}</Button>
          {mode !== 'view' && (
            <Button type="submit" variant="contained" disabled={submitting || !formData.Nombre?.trim()} startIcon={submitting ? <CircularProgress size={16} /> : null}>
              {submitting ? 'Procesando...' : (mode === 'create' ? 'Crear' : 'Actualizar')}
            </Button>
          )}
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TipoFormDialog;
