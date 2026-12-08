import { money } from '../../utils/budgetMath';
const PriceList = ({ tasks, onEdit, onToggle, onDelete, busy }) => <div className="mt-4 space-y-2">
  {!tasks.length && <p className="text-slate-500">No hay tareas para mostrar.</p>}
  {tasks.map(t => <article key={t.id} className="flex flex-col gap-2 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><strong className="wrap-break-word">{t.name}</strong><p className="text-xs text-slate-500">{t.category} · {t.active ? 'Activa' : 'Inactiva'} · Actualizada: {new Date(t.updated_at).toLocaleDateString('es-AR')}</p>{t.description && <p className="text-sm text-slate-600 wrap-break-word">{t.description}</p>}</div>
    <div className="flex flex-wrap items-center gap-2"><strong className="mr-2 text-sky-800">{Number(t.price) ? money(t.price) : 'Sin precio'}</strong><button disabled={busy} type="button" onClick={() => onEdit(t)} className="rounded bg-sky-100 px-3 py-2 text-sky-800 disabled:opacity-50">Editar</button><button disabled={busy} type="button" onClick={() => onToggle(t)} className="rounded bg-slate-100 px-3 py-2 disabled:opacity-50">{t.active ? 'Desactivar' : 'Activar'}</button><button disabled={busy} type="button" onClick={() => onDelete(t)} className="rounded bg-red-100 px-3 py-2 text-red-700 disabled:opacity-50">Eliminar</button></div>
  </article>)}
</div>;
export default PriceList;
