import api from './api';

export const tiposService = {
  // Obtener todos los tipos de herramienta
  getAll: async () => {
    try {
      const response = await api.get('/api/tipos');
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener tipos de herramienta: ' + error.message);
    }
  },

  // Obtener tipo por ID
  getById: async (id) => {
    try {
      const response = await api.get(`/api/tipos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al obtener tipo de herramienta: ' + error.message);
    }
  },

  // Crear nuevo tipo
  create: async (tipo) => {
    try {
      const response = await api.post('/api/tipos', tipo);
      return response.data;
    } catch (error) {
      throw new Error('Error al crear tipo de herramienta: ' + error.message);
    }
  },

  // Actualizar tipo
  update: async (id, tipo) => {
    try {
      const response = await api.put(`/api/tipos/${id}`, tipo);
      return response.data;
    } catch (error) {
      throw new Error('Error al actualizar tipo de herramienta: ' + error.message);
    }
  },

  // Eliminar tipo (soft delete)
  delete: async (id) => {
    try {
      const response = await api.delete(`/api/tipos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error('Error al eliminar tipo de herramienta: ' + error.message);
    }
  }
};