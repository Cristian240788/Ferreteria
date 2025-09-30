// Centralized currency formatter for Guatemala Quetzal (GTQ)
export const formatCurrencyGTQ = (value) => {
  if (value == null || value === '') return '—';
  try {
    return new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ', minimumFractionDigits: 2 }).format(Number(value));
  } catch {
    // fallback safe formatting
    const num = Number(value) || 0;
    return `Q ${num.toFixed(2)}`;
  }
};
