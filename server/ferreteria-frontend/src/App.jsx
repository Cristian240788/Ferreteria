import React from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import TiposHerramienta from './pages/TiposHerramienta';
import ErrorBoundary from './components/ErrorBoundary';
import Productos from './pages/Productos';
import ProductosPorTipo from './pages/ProductosPorTipo';
import Inventario from './pages/Inventario';
import { CartProvider } from './context/CartContext';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import { AuthProvider, useAuth } from './context/AuthContext';

// Tema personalizado para la aplicación
const theme = createTheme({
  palette: {
    primary: {
      main: '#2E7D32', // Verde para ferretería
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#FF6F00', // Naranja para acentos
    },
    success: {
      main: '#4CAF50',
    },
    error: {
      main: '#F44336',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
      marginBottom: '16px',
    },
    h6: {
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Ruta de login sin layout */}
              <Route path="/login" element={<Login />} />
              {/* Rutas internas protegidas con layout */}
              <Route path="/*" element={<ProtectedLayout />}></Route>
            </Routes>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

function ProtectedLayout() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tipos" element={<ErrorBoundary><TiposHerramienta /></ErrorBoundary>} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/tipos/:tipoId/productos" element={<ProductosPorTipo />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Layout>
  );
}

export default App;