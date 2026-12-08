export const validPrice = (value) => String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 9999999999.99;
export const previewPrices = (tasks, category, percent, rounding) => {
  const rate = Number(percent), step = Number(rounding);
  if (String(percent).trim() === '' || !Number.isFinite(rate) || rate < -100 || rate > 10000 || ![0.01, 1, 100, 500, 1000].includes(step)) return [];
  return tasks.filter(t => t.active && Number(t.price) > 0 && (!category || t.category === category)).map(t => ({ ...t, newPrice: Number((Math.round(Number(t.price) * (1 + rate / 100) / step) * step).toFixed(2)) })).filter(t => t.newPrice !== Number(t.price));
};
