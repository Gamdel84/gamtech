import { useEffect, useState } from 'react';
import { fetchTasks } from '../lib/tasksApi';
import { money, amount, lineTotal } from '../utils/budgetMath';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-sky-700';
const LaborCalculator = ({ tasks, setTasks, labor, setLabor, subtotal, catalogActive }) => {
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState([]);
  const [status, setStatus] = useState('');
  useEffect(() => {
    if (!catalogActive) return;
    let cancelled = false;
    setStatus('Cargando catálogo…');
    setCatalog([]);
    fetchTasks().then(({ data, error }) => {
      if (cancelled) return;
      setCatalog(error ? [] : data.filter((task) => task.active));
      setStatus(error ? 'No se pudo cargar el catálogo. Revisá Supabase y volvé a abrir Presupuestos.' : '');
    }).catch(() => { if (!cancelled) setStatus('No se pudo cargar el catálogo.'); });
    return () => { cancelled = true; };
  }, [catalogActive]);
  const toggle = (task) => setTasks((old) => old.some((t) => t.id === task.id) ? old.filter((t) => t.id !== task.id) : [...old, { ...task, quantity: '1', price: task.price > 0 ? String(task.price) : '' }]);
  const update = (id, field, value) => setTasks((old) => old.map((t) => t.id === id ? { ...t, [field]: value } : t));
  return (
    <section className="mt-6 rounded-xl border border-slate-200 p-4">
      <h3 className="text-xl font-bold text-sky-700">Mano de obra</h3>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-4 w-full rounded-md border border-slate-300 p-3 text-left font-semibold text-slate-700">
        {tasks.length ? `${tasks.length} tareas seleccionadas` : 'Seleccionar tareas preestablecidas'} {open ? '▴' : '▾'}
      </button>
      {open && <div className="mt-2 rounded-md border border-slate-200 p-3">
        {status && <p role="status" className="text-sm text-slate-600">{status}</p>}
        {!status && !catalog.length && <p className="text-sm text-slate-600">No hay tareas activas.</p>}
        {catalog.map((task) => <label key={task.id} className="flex items-center gap-3 border-b border-slate-100 py-2 text-sm text-slate-700">
          <input type="checkbox" checked={tasks.some((t) => t.id === task.id)} onChange={() => toggle(task)} />
          <span className="flex-1">{task.name} <small className="block text-slate-500">{task.category}</small></span><span>{task.price > 0 ? money(task.price) : 'Sin precio'}</span>
        </label>)}
        <button type="button" onClick={() => setOpen(false)} className="mt-3 rounded-md bg-sky-700 px-4 py-2 text-white">Aceptar selección</button>
      </div>}
      {tasks.map((task) => <div key={task.id} className="mt-3 rounded-lg bg-slate-100 p-3">
        <div className="flex items-center justify-between gap-2"><strong>{task.name}</strong><button type="button" onClick={() => toggle(task)} className="rounded-md bg-red-100 px-3 py-1 text-red-700">Quitar</button></div>
        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Cantidad<div className="flex items-center gap-1">
            <button type="button" aria-label={`Reducir ${task.name}`} onClick={() => update(task.id, 'quantity', String(Math.max(1, amount(task.quantity)-1)))} className="mt-1 rounded-md border border-slate-300 px-3 py-2">−</button>
            <input className={inputClass} type="number" min="1" step="1" value={task.quantity} onChange={(e) => update(task.id, 'quantity', e.target.value)} />
            <button type="button" aria-label={`Aumentar ${task.name}`} onClick={() => update(task.id, 'quantity', String(Math.max(1, amount(task.quantity)+1)))} className="mt-1 rounded-md border border-slate-300 px-3 py-2">+</button>
          </div></label>
          <label className="text-sm font-semibold">Precio unitario<input className={inputClass} type="number" min="0" step="0.01" value={task.price} placeholder="Ingresar precio" onChange={(e) => update(task.id, 'price', e.target.value)} /></label>
        </div>
        <p className="mt-2 text-right text-sm">Subtotal: <strong>{money(lineTotal(task))}</strong></p>
      </div>)}
      <label className="mt-4 block text-sm font-semibold text-slate-700">Mano de obra adicional<input className={inputClass} type="number" min="0" step="0.01" value={labor} onChange={(e) => setLabor(e.target.value)} placeholder="Ej: 80000" /></label>
      <p className="mt-4 text-right font-bold text-slate-900">Subtotal mano de obra: {money(subtotal)}</p>
    </section>
  );
};
export default LaborCalculator;
