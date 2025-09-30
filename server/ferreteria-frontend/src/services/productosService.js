import api from './api';

export const productosService = {
  // Obtener todos los productos
  getAll: async () => {
    try {
      const response = await api.get('/api/productos');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener productos: ' + error.message);
    }
  },

  // Obtener productos por tipo de herramienta
  getByTipo: async (tipoId) => {
    try {
      const response = await api.get(`/api/productos?tipoId=${tipoId}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener productos por tipo: ' + error.message);
    }
  },

  // Obtener producto por ID
  getById: async (id) => {
    try {
      const response = await api.get(`/api/productos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener producto: ' + error.message);
    }
  },

  // Crear nuevo producto
  create: async (producto) => {
    try {
      const response = await api.post('/api/productos', producto);
      return response.data;
    } catch (error) {
      const backendMsg = error?.response?.data?.error || error?.response?.data?.message;
      throw new Error('Error al crear producto: ' + (backendMsg || error.message));
    }
  },

  // Actualizar producto
  update: async (id, producto) => {
    try {
      const response = await api.put(`/api/productos/${id}`, producto);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar producto: ' + error.message);
    }
  },

  // Eliminar producto
  delete: async (id) => {
    try {
      const response = await api.delete(`/api/productos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar producto: ' + error.message);
    }
  }
};