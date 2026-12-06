import { thermalRows, WATTS_FACTOR } from '../data/thermalFactors.js';
export const nonNegative = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
export const rowTotal = (row, entry = {}) => nonNegative(entry.quantity) * row.options[entry.option ?? row.default].factor * (row.solar ? Number(entry.glass ?? 1) : 1);
export const calculateThermal = (entries, region) => {
  const base = thermalRows.reduce((sum, row) => sum + rowTotal(row, entries[row.id]), 0);
  const corrected = base * nonNegative(region);
  return { base, corrected, watts: corrected * WATTS_FACTOR };
};
