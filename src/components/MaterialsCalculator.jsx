import { useEffect, useRef } from 'react';
import { amount, lineTotal, money, units } from '../utils/budgetMath';

export const createEmptyMaterial = () => ({ id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, name: '', unit: 'u', quantity: '1', price: '' });
const inputClass = 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-sky-700';
const MaterialsCalculator = ({ materials, setMaterials, subtotal }) => {
  const refs = useRef({});
  const focusId = useRef(null);
  useEffect(() => {
    if (focusId.current) {
      refs.current[`${focusId.current}-name`]?.focus();
      focusId.current = null;
    }
  }, [materials]);
  const update = (id, field, value) => setMaterials((old) => old.map((m) => m.id === id ? { ...m, [field]: value } : m));
  const add = () => {
    const item = createEmptyMaterial();
    focusId.current = item.id;
    setMaterials((old) => [...old, item]);
  };
  const remove = (id) => setMaterials((old) => old.length === 1 ? old : old.filter((m) => m.id !== id));
  const enter = (event, id, next) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (next === 'add') add();
    else refs.current[`${id}-${next}`]?.focus();
  };
  const bindRef = (id, field) => (element) => { if (element) refs.current[`${id}-${field}`] = element; else delete refs.current[`${id}-${field}`]; };
  return (
    <section className="mt-6 rounded-xl border border-slate-200 p-4">
      <h3 className="text-xl font-bold text-sky-700">Materiales</h3>
      <p className="mt-1 text-sm text-slate-500">Cargá el precio por unidad de medida. Enter avanza por los campos y agrega una fila desde el precio.</p>
      {materials.map((m, index) => <div key={m.id} className="mt-4 rounded-lg bg-slate-100 p-3">
        <div className="flex items-center justify-between gap-2"><strong>Material {index+1}</strong><button type="button" disabled={materials.length === 1} onClick={() => remove(m.id)} className="rounded-md bg-red-100 px-3 py-1 text-red-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">Quitar</button></div>
        <label className="mt-2 block text-sm font-semibold">Nombre<input ref={bindRef(m.id,'name')} className={inputClass} value={m.name} placeholder="Ej: Caño de cobre 1/4”" onChange={(e) => update(m.id,'name',e.target.value)} onKeyDown={(e) => enter(e,m.id,'unit')} /></label>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">Unidad<select ref={bindRef(m.id,'unit')} className={inputClass} value={m.unit} onChange={(e) => update(m.id,'unit',e.target.value)} onKeyDown={(e) => enter(e,m.id,'quantity')}>{units.map((u) => <option key={u} value={u}>{u}</option>)}</select></label>
          <label className="text-sm font-semibold">Cantidad<div className="flex items-center gap-1">
            <button type="button" aria-label="Reducir cantidad" onClick={() => update(m.id,'quantity',String(Math.max(0, amount(m.quantity)-1)))} className="mt-1 rounded-md border border-slate-300 px-2 py-2">−</button>
            <input ref={bindRef(m.id,'quantity')} className={inputClass} type="number" min="0.001" step="0.001" value={m.quantity} onChange={(e) => update(m.id,'quantity',e.target.value)} onKeyDown={(e) => enter(e,m.id,'price')} />
            <button type="button" aria-label="Aumentar cantidad" onClick={() => update(m.id,'quantity',String(amount(m.quantity)+1))} className="mt-1 rounded-md border border-slate-300 px-2 py-2">+</button>
          </div></label>
          <label className="text-sm font-semibold">Precio por {m.unit}<input ref={bindRef(m.id,'price')} className={inputClass} type="number" min="0" step="0.01" value={m.price} placeholder="Ej: 25000" onChange={(e) => update(m.id,'price',e.target.value)} onKeyDown={(e) => enter(e,m.id,'add')} /></label>
        </div>
        <p className="mt-2 text-right text-sm">Subtotal: <strong>{money(lineTotal(m))}</strong></p>
      </div>)}
      <button type="button" onClick={add} className="mt-4 rounded-md bg-sky-700 px-4 py-2 font-semibold text-white">Agregar material</button>
      <p className="mt-4 text-right font-bold text-slate-900">Subtotal materiales: {money(subtotal)}</p>
    </section>
  );
};
export default MaterialsCalculator;
