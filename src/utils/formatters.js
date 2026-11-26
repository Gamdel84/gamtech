export const formatCurrency = (value) => value.toLocaleString("es-AR", {
  style: "currency", currency: "ARS", maximumFractionDigits: 0,
});
export const formatDate = (value) => new Date(value).toLocaleDateString("es-AR");
