import React, { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext(null);

const initialState = { items: [] }; // items: [{ productoId, nombre, sku, precioUnitario, qty }]

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { productoId, nombre, sku, precioUnitario, qty = 1 } = action.payload;
      const items = [...state.items];
      const idx = items.findIndex(i => i.productoId === productoId);
      if (idx >= 0) {
        items[idx] = { ...items[idx], qty: items[idx].qty + qty };
      } else {
        items.push({ productoId, nombre, sku, precioUnitario, qty });
      }
      return { ...state, items };
    }
    case 'remove': {
      return { ...state, items: state.items.filter(i => i.productoId !== action.payload.productoId) };
    }
    case 'setQty': {
      const { productoId, qty } = action.payload;
      return {
        ...state,
        items: state.items.map(i => i.productoId === productoId ? { ...i, qty } : i)
      };
    }
    case 'clear': return initialState;
    default: return state;
  }
}

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
