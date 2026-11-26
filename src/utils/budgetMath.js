export const MATERIAL_MARKUP = 0.15;
export const amount = (value) => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
export const money = (value) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
export const quantityText = (value) => amount(value).toLocaleString('es-AR', { maximumFractionDigits: 3 });
export const lineTotal = (item) => amount(item.quantity) * amount(item.price);
export const units = ['u', 'm', 'm²', 'kg', 'g', 'l', 'par', 'rollo', 'juego'];
export const taskLabel = (task) => `${task.name} (${quantityText(task.quantity)} ${amount(task.quantity) === 1 ? 'tarea' : 'tareas'})`;
export const materialLabel = (material) => `${material.name.trim()} — ${quantityText(material.quantity)} ${material.unit}`;
export const budgetNote = 'Presupuesto estimativo sujeto a revisión técnica, disponibilidad y precio actualizado de materiales.';
