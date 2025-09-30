// DEPRECATED: This Navbar was used before switching to a unified Drawer in Layout.jsx.
// Keep it for reference temporarily. Do not import this component anymore.
import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box
} from '@mui/material';
import {
  Build as BuildIcon,
  Store as StoreIcon,
  Inventory as InventoryIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';

const Navbar = ({ currentPage, onNavigate }) => {
  const menuItems = [
    { key: 'tipos', label: 'Tipos de Herramienta', icon: <BuildIcon /> },
    { key: 'productos', label: 'Productos', icon: <InventoryIcon /> },
    { key: 'tiendas', label: 'Tiendas', icon: <StoreIcon /> },
    { key: 'empleados', label: 'Empleados', icon: <PeopleIcon /> },
    { key: 'inventario', label: 'Inventario', icon: <AssignmentIcon /> }
  ];

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          🏪 Ferretería POS
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1 }}>
          {menuItems.map((item) => (
            <Button
              key={item.key}
              color="inherit"
              startIcon={item.icon}
              onClick={() => onNavigate(item.key)}
              variant={currentPage === item.key ? 'outlined' : 'text'}
              sx={{
                color: 'white',
                borderColor: currentPage === item.key ? 'white' : 'transparent'
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;