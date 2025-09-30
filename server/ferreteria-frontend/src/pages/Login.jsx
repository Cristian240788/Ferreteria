import React, { useState } from 'react';
import { Box, Grid, Typography, TextField, Button, Checkbox, FormControlLabel, Link, Alert, Paper } from '@mui/material';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();
  const [form, setForm] = useState({ user: '', pass: '', remember: false });
  const [error, setError] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    // Placeholder de autenticación: valida no vacíos, inicia sesión y navega al inicio
    if (!form.user || !form.pass) {
      setError('Ingresa usuario y contraseña');
      return;
    }
    login({ username: form.user }, form.remember);
    navigate('/');
  };

  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <Grid container sx={{ minHeight: '100vh' }}>
      {/* Panel izquierdo con branding */}
      <Grid item xs={12} md={7}
        sx={{
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #2E7D32 0%, #43A047 40%, #FF6F00 100%)',
          color: 'white',
          p: 6
        }}
      >
        <Box sx={{ maxWidth: 560 }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>Bienvenido a Ferretería POS</Typography>
          <Typography variant="h6" sx={{ opacity: 0.95, lineHeight: 1.5 }}>
            Gestiona tus productos, inventario y ventas de forma rápida y sencilla.
          </Typography>
        </Box>
      </Grid>

      {/* Panel derecho con formulario */}
      <Grid item xs={12} md={5} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: { xs: 2, md: 6 } }}>
        <Paper elevation={6} sx={{ width: '100%', maxWidth: 420, p: { xs: 3, md: 4 }, borderRadius: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, textAlign: 'center' }}>Iniciar sesión</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3, textAlign: 'center' }}>
            Ingresa tus credenciales para continuar
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
          <Box component="form" onSubmit={onSubmit}>
            <TextField fullWidth label="Usuario o correo" margin="normal" value={form.user} onChange={(e)=>setForm({...form, user: e.target.value})} autoFocus />
            <TextField fullWidth label="Contraseña" type="password" margin="normal" value={form.pass} onChange={(e)=>setForm({...form, pass: e.target.value})} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1, mb: 2 }}>
              <FormControlLabel control={<Checkbox checked={form.remember} onChange={(e)=>setForm({...form, remember: e.target.checked})} />} label="Recordarme" />
              <Link component="button" type="button" onClick={()=>alert('Función próximamente')} underline="hover">
                ¿Olvidaste tu contraseña?
              </Link>
            </Box>
            <Button fullWidth variant="contained" size="large" type="submit">Entrar</Button>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
            © {new Date().getFullYear()} Ferretería POS
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  );
};

export default Login;
