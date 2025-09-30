import React from 'react';
import { Table, TableHead, TableRow, TableCell, TableBody, Chip, Typography, IconButton, Box, TableSortLabel } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const headCells = [
  { id: 'Nombre', label: 'Nombre', sortable: true },
  { id: 'Descripcion', label: 'Descripción', sortable: false },
  { id: 'Activo', label: 'Estado', sortable: true },
  { id: 'acciones', label: 'Acciones', sortable: false, align: 'center' }
];

const TiposTable = ({ tipos, onView, onEdit, onDelete, onViewProducts, formatDate, orderBy, order, onRequestSort }) => {
  const createSortHandler = (property) => () => {
    if (onRequestSort) onRequestSort(property);
  };
  return (
    <Table size="small">
      <TableHead>
        <TableRow>
          {headCells.map(cell => (
            <TableCell key={cell.id} align={cell.align || 'left'}>
              {cell.sortable ? (
                <TableSortLabel
                  active={orderBy === cell.id}
                  direction={orderBy === cell.id ? order : 'asc'}
                  onClick={createSortHandler(cell.id)}
                >
                  <strong>{cell.label}</strong>
                </TableSortLabel>
              ) : (
                <strong>{cell.label}</strong>
              )}
            </TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {tipos.map(tipo => (
          <TableRow key={tipo.TipoID} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
            <TableCell>
              <Typography
                variant="body2"
                fontWeight="medium"
                sx={{ cursor:'pointer', textDecoration:'underline', textUnderlineOffset:2 }}
                title="Ver productos de este tipo"
                onClick={(e)=>{ e.preventDefault(); /* navegar dentro de la app */ onViewProducts?.(tipo); }}
              >
                {tipo.Nombre}
              </Typography>
            </TableCell>
            <TableCell>
              <Typography variant="body2" color="text.secondary">{tipo.Descripcion || 'Sin descripción'}</Typography>
            </TableCell>
            <TableCell>
              <Chip label={tipo.Activo ? 'Activo' : 'Inactivo'} color={tipo.Activo ? 'success' : 'default'} size="small" />
            </TableCell>
            {/* Fecha de alta eliminada del UI */}
            <TableCell align="center">
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                <IconButton size="small" onClick={() => onViewProducts(tipo)} color="secondary" title="Ver productos">
                  <ShoppingCartIcon />
                </IconButton>
                <IconButton size="small" onClick={() => onView(tipo)} color="info" title="Ver detalles">
                  <VisibilityIcon />
                </IconButton>
                <IconButton size="small" onClick={() => onEdit(tipo)} color="primary" title="Editar">
                  <EditIcon />
                </IconButton>
                <IconButton size="small" onClick={() => onDelete(tipo)} color="error" title="Eliminar">
                  <DeleteIcon />
                </IconButton>
              </Box>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default TiposTable;
