export const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export const parseDate = (key) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};
export const monthStart = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
export const moveMonth = (date, offset) => new Date(date.getFullYear(), date.getMonth() + offset, 1);
export const calendarDays = (month) => {
  const offset = (month.getDay() + 6) % 7;
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return Array.from({ length: offset + length }, (_, i) => i < offset ? null : dateKey(new Date(month.getFullYear(), month.getMonth(), i - offset + 1)));
};
