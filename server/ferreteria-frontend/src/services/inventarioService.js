import api from './api';

// Fallback local store when backend endpoints are not available.
// This persists in-memory during the app session to reflect movements across pages.
const __localStock = {}; // { [productoId]: number }

// Servicio inventario - resumen de stock por producto
// Mientras el backend no expone el endpoint real, se puede simular.
export const inventarioService = {
  async getResumenProducto(productoId) {
    // Intentar endpoint real por tienda (tienda 1 por defecto)
    try {
      const resp = await api.get(`/api/inventario/tienda/1/producto/${productoId}`);
      const row = resp.data; // { Stock, ... }
      const stockTotal = row?.Stock != null ? Number(row.Stock) : 0;
      return { productoId, stockTotal, porTienda: [{ tiendaId: 1, stock: stockTotal }] };
    } catch (e) {
      // Fallback con estado in-memory
      const stockTotal = Math.max(0, Number(__localStock[productoId] || 0));
      return { productoId, stockTotal, porTienda: [] };
    }
  }
  ,
  async addMovimiento({ productoId, tipo, cantidad, nota, tiendaId = 1 }) {
    // Intentar usar las rutas reales del backend
    const qty = Math.max(0, Number(cantidad || 0));
    try {
      if (tipo === 'ajuste') {
        const resp = await api.put('/api/inventario/establecer', {
          TiendaID: tiendaId,
          ProductoID: productoId,
          Stock: qty
        });
        return resp.data;
      } else {
        const delta = tipo === 'salida' ? -qty : qty;
        const resp = await api.post('/api/inventario/ajuste', {
          TiendaID: tiendaId,
          ProductoID: productoId,
          Delta: delta
        });
        return resp.data;
      }
    } catch (e) {
      // Fallback: actualizar el store local para reflejar en UI
      const cur = Math.max(0, Number(__localStock[productoId] || 0));
      let next = cur;
      if (tipo === 'entrada') next = cur + qty;
      else if (tipo === 'salida') next = Math.max(0, cur - qty);
      else if (tipo === 'ajuste') next = qty; // ajuste a cantidad exacta
      __localStock[productoId] = next;
      return { ok: true, productoId, stockTotal: next, fallback: true };
    }
  }
  ,
  async deleteRegistro({ tiendaId = 1, productoId }) {
    if (!productoId) throw new Error('productoId requerido');
    await api.delete(`/api/inventario/tienda/${tiendaId}/producto/${productoId}`);
    return { ok: true };
  }
};

export default inventarioService;
