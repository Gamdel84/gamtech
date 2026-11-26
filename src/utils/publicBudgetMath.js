export const estimateRange = (total) => ({
  minTotal: Math.round(total * 0.9),
  maxTotal: Math.round(total * 1.15),
});
export const getTaskPrice = (task, referenceValue) =>
  task.type === "percentage" ? Number(referenceValue) * task.percentage : task.price;
export const createItemId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
