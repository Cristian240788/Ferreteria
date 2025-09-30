import api from './api';

// Servicio de pedidos (ordenes)
// create(payload) espera por lo menos: { items: [{ productoId, qty, precioUnitario }], metodoPago?, descuentos?, recargos? }
export const pedidosService = {
  create: async (payload) => {
    const body = {
      items: payload.items || [],
      metodoPago: payload.metodoPago || 'Efectivo',
      descuentos: payload.descuentos || 0,
      recargos: payload.recargos || 0,
      notas: payload.notas || ''
    };
    const res = await api.post('/api/pedidos', body);
    return res.data; // se espera { pedidoId, numeroPedido, total }
  }
};
