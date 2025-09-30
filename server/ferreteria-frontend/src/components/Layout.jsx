import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Box,
  IconButton,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery
} from '@mui/material';
import Badge from '@mui/material/Badge';
import {
  Menu as MenuIcon,
  Settings as SettingsIcon,
  Home as HomeIcon,
  Category as CategoryIcon,
  ShoppingCart as ProductsIcon,
  Inventory2 as InventoryIcon,
  Store as StoreIcon,
  People as PeopleIcon,
  ExitToApp as ExitIcon,
  ShoppingCart as ShoppingCartIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const drawerWidth = 240;

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const mdUp = useMediaQuery('(min-width:900px)');
  const { state: cartState } = useCart();

  const toggleDrawer = () => setMobileOpen((o) => !o);

  const go = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ px: 2 }}>
        <Typography variant="h6" noWrap component="div">
          Sistema Ferretería POS
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ flex: 1 }}>
        <ListItemButton selected={location.pathname === '/'} onClick={() => go('/')}> 
          <ListItemIcon><HomeIcon /></ListItemIcon>
          <ListItemText primary="Inicio" />
        </ListItemButton>
        <Divider sx={{ my: 1 }} />
        <ListItemButton selected={location.pathname.startsWith('/tipos') && location.pathname === '/tipos'} onClick={() => go('/tipos')}>
          <ListItemIcon><CategoryIcon /></ListItemIcon>
          <ListItemText primary="Tipos de Herramienta" />
        </ListItemButton>
        <ListItemButton selected={location.pathname === '/productos'} onClick={() => go('/productos')}>
          <ListItemIcon><ProductsIcon /></ListItemIcon>
          <ListItemText primary="Productos" />
        </ListItemButton>
        <ListItemButton selected={location.pathname === '/inventario'} onClick={() => go('/inventario')}>
          <ListItemIcon><InventoryIcon /></ListItemIcon>
          <ListItemText primary="Inventario" />
        </ListItemButton>
        <ListItemButton onClick={() => { /* futuro: proveedores */ }}>
          <ListItemIcon><StoreIcon /></ListItemIcon>
          <ListItemText primary="Proveedores" />
        </ListItemButton>
        <Divider sx={{ my: 1 }} />
        <ListItemButton onClick={() => { /* futuro: empleados */ }}>
          <ListItemIcon><PeopleIcon /></ListItemIcon>
          <ListItemText primary="Empleados" />
        </ListItemButton>
        <ListItemButton onClick={() => { /* futuro: usuarios */ }}>
          <ListItemIcon><PeopleIcon /></ListItemIcon>
          <ListItemText primary="Usuarios" />
        </ListItemButton>
      </List>
      <Divider />
      <Box>
        <ListItemButton onClick={() => { /* futuro: configuraciones */ }}>
          <ListItemIcon><SettingsIcon /></ListItemIcon>
          <ListItemText primary="Configuraciones" />
        </ListItemButton>
        <ListItemButton onClick={() => { /* futuro: logout */ }}>
          <ListItemIcon><ExitIcon /></ListItemIcon>
          <ListItemText primary="Salir" />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.50' }}>
      <AppBar position="fixed" elevation={2} sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={toggleDrawer}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Sistema Ferretería POS
          </Typography>
          <IconButton color="inherit" onClick={() => navigate('/carrito')} title="Carrito">
            {cartState.items.length > 0 ? (
              <Badge color="secondary" badgeContent={cartState.items.length}>
                <ShoppingCartIcon />
              </Badge>
            ) : (
              <ShoppingCartIcon />
            )}
          </IconButton>
        </Toolbar>
      </AppBar>

      {/* Drawer lateral: temporal en móvil, permanente en escritorio */}
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }} aria-label="navigation">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={toggleDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth } }}
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Contenido principal */}
      <Box sx={{ flexGrow: 1, width: '100%', ml: { md: `${drawerWidth}px` } }}>
        <Toolbar />
        <Box sx={{ width: '100%', minHeight: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column' }}>
          <Container maxWidth={false} disableGutters sx={{ flex: 1, width: '100%', p: { xs: 1.5, md: 3 } }}>
            {children}
          </Container>
        </Box>
        <Box
          component="footer"
          sx={{
            mt: 'auto',
            py: 2,
            px: 2,
            bgcolor: 'background.paper',
            borderTop: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Typography variant="body2" color="text.secondary" align="center">
            © 2025 Sistema Ferretería POS. Todos los derechos reservados.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;