import React, { useState, useEffect } from 'react';
import { Container, Box, Card, CardContent, Alert, Skeleton, TablePagination } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { tiposService } from '../services/tiposService';
// Legacy dialog reemplazado por TipoProductosDialog
// import ProductosPorCategoria from '../components/ProductosPorCategoria';
import TipoProductosDialog from '../components/tipos/TipoProductosDialog';
import TiposHeader from '../components/tipos/TiposHeader';
import TiposTable from '../components/tipos/TiposTable';
import TiposMobileCards from '../components/tipos/TiposMobileCards';
import TipoFormDialog from '../components/tipos/TipoFormDialog';
import AppSnackbar from '../components/tipos/AppSnackbar';

const TiposHerramienta = () => {
  const navigate = useNavigate();
  const [tipos, setTipos] = useState([]);
  const [filteredTipos, setFilteredTipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // success eliminado (no se usaba)
  const [searchTerm, setSearchTerm] = useState('');
  // paginación y ordenamiento
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('Nombre');
  const [order, setOrder] = useState('asc');
  
  // Estados para el modal
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedTipo, setSelectedTipo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Estados para el formulario
  const [formData, setFormData] = useState({
    Nombre: '',
    Descripcion: '',
    Activo: true
  });

  // Estados para notificaciones
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Estados para productos por categoría
  const [productosModalOpen, setProductosModalOpen] = useState(false);
  const [selectedCategoria, setSelectedCategoria] = useState(null);

  // Cargar tipos al montar el componente
  useEffect(() => {
    loadTipos();
  }, []);

  // Filtrar, ordenar y paginar cuando cambien dependencias
  useEffect(() => {
    let data = [...tipos];
    if (searchTerm) {
      data = data.filter(tipo =>
        tipo.Nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tipo.Descripcion?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // ordenar
    data.sort((a,b) => {
      const aVal = (a[orderBy] ?? '').toString().toLowerCase();
      const bVal = (b[orderBy] ?? '').toString().toLowerCase();
      if (aVal < bVal) return order === 'asc' ? -1 : 1;
      if (aVal > bVal) return order === 'asc' ? 1 : -1;
      return 0;
    });
    setFilteredTipos(data);
  }, [tipos, searchTerm, orderBy, order]);

  const loadTipos = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await tiposService.getAll();
      setTipos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading tipos:', err);
      setError(err.message || 'Error al cargar los tipos de herramienta');
      setTipos([]);
      showSnackbar('Error al cargar los datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity
    });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleOpenModal = (mode, tipo = null) => {
    setModalMode(mode);
    setSelectedTipo(tipo);
    
    if (tipo) {
      setFormData({
        Nombre: tipo.Nombre || '',
        Descripcion: tipo.Descripcion || '',
        Activo: tipo.Activo !== undefined ? tipo.Activo : true
      });
    } else {
      setFormData({
        Nombre: '',
        Descripcion: '',
        Activo: true
      });
    }
    
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedTipo(null);
    setFormData({ Nombre: '', Descripcion: '', Activo: true });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.Nombre?.trim()) {
      setError('El nombre es requerido');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      
      if (modalMode === 'create') {
        await tiposService.create({
          ...formData,
          Nombre: formData.Nombre.trim(),
          Descripcion: formData.Descripcion?.trim() || ''
        });
        showSnackbar('Tipo de herramienta creado exitosamente');
      } else if (modalMode === 'edit') {
        await tiposService.update(selectedTipo.TipoID, {
          ...formData,
          Nombre: formData.Nombre.trim(),
          Descripcion: formData.Descripcion?.trim() || ''
        });
        showSnackbar('Tipo de herramienta actualizado exitosamente');
      }
      
      handleCloseModal();
      await loadTipos();
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Error desconocido';
      setError(errorMessage);
      showSnackbar(errorMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (tipo) => {
    if (window.confirm(`¿Está seguro de eliminar el tipo "${tipo.Nombre}"?\n\nEsta acción marcará el tipo como inactivo.`)) {
      try {
        await tiposService.delete(tipo.TipoID);
        showSnackbar('Tipo de herramienta eliminado exitosamente');
        await loadTipos();
      } catch (err) {
        console.error('Error in handleDelete:', err);
        const errorMessage = err.response?.data?.error || err.message || 'Error al eliminar';
        setError(errorMessage);
        showSnackbar(errorMessage, 'error');
      }
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const handleRefresh = () => {
    setSearchTerm('');
    setPage(0);
    loadTipos();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value,10));
    setPage(0);
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleViewProducts = (categoria) => {
    // Navegar a la nueva página de productos por tipo
    if (categoria?.TipoID) {
      navigate(`/tipos/${categoria.TipoID}/productos`);
    }
  };

  const handleCloseProductsModal = () => {
    setProductosModalOpen(false);
    setSelectedCategoria(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-ES');
  };

  const LoadingSkeleton = () => (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Skeleton variant="text" width={280} height={50} />
          <Skeleton variant="rectangular" width="100%" height={36} sx={{ mt:2 }} />
          <Box sx={{ display: 'flex', gap: 2, mt:2 }}>
            <Skeleton variant="rectangular" width={110} height={60} />
            <Skeleton variant="rectangular" width={110} height={60} />
            <Skeleton variant="rectangular" width={110} height={60} />
          </Box>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Skeleton variant="rectangular" width="100%" height={400} />
        </CardContent>
      </Card>
    </Container>
  );

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Card sx={{ mb:3 }}>
        <CardContent>
          <TiposHeader
            loading={loading}
            searchTerm={searchTerm}
            onSearch={setSearchTerm}
            onRefresh={handleRefresh}
            onCreate={() => handleOpenModal('create')}
            total={tipos.length}
            activos={tipos.filter(t => t.Activo).length}
            inactivos={tipos.filter(t => !t.Activo).length}
          />
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p:0 }}>
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            {filteredTipos.length > 0 ? (
              <TiposTable
                tipos={filteredTipos.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
                onView={(t) => handleOpenModal('view', t)}
                onEdit={(t) => handleOpenModal('edit', t)}
                onDelete={handleDelete}
                onViewProducts={handleViewProducts}
                formatDate={formatDate}
                orderBy={orderBy}
                order={order}
                onRequestSort={handleRequestSort}
              />
            ) : (
              <Box sx={{ textAlign:'center', py:6 }}>
                {searchTerm ? 'No se encontraron resultados' : 'No hay categorías registradas'}
              </Box>
            )}
            <TablePagination
              component="div"
              count={filteredTipos.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5,10,25,50]}
            />
          </Box>
          <Box sx={{ display: { xs: 'block', md: 'none' }, p:2 }}>
            {filteredTipos.length > 0 ? (
              <TiposMobileCards
                tipos={filteredTipos.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)}
                onView={(t) => handleOpenModal('view', t)}
                onEdit={(t) => handleOpenModal('edit', t)}
                onDelete={handleDelete}
                onViewProducts={handleViewProducts}
                formatDate={formatDate}
              />
            ) : (
              <Box sx={{ textAlign:'center', py:4 }}>
                {searchTerm ? 'No se encontraron resultados' : 'No hay categorías registradas'}
              </Box>
            )}
            <TablePagination
              component="div"
              count={filteredTipos.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5,10,25]}
              sx={{ mt:1 }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Modal de productos por categoría */}
      {/* Dialog ya no se abre porque ahora navegamos a una página. Se deja código comentado temporalmente.
      <TipoProductosDialog
        open={productosModalOpen}
        onClose={handleCloseProductsModal}
        tipo={selectedCategoria}
      /> */}

      {/* Modal para crear/editar/ver */}
      <TipoFormDialog
        open={openModal}
        mode={modalMode}
        error={error}
        formData={formData}
        submitting={submitting}
        selectedTipo={selectedTipo}
        onClose={handleCloseModal}
        onChange={handleInputChange}
        onSubmit={handleSubmit}
        formatDate={formatDate}
        setFormData={setFormData}
      />

      {/* Snackbar para notificaciones */}
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleCloseSnackbar}
      />
    </Container>
  );
};

export default TiposHerramienta;