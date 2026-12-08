import { validPrice } from '../../utils/priceMath';
export const emptyTask = () => ({ name: '', category: 'Climatización', description: '', price: '', active: true });
const field = 'mt-1 w-full rounded-md border border-slate-300 p-2 text-base';
const PriceForm = ({ form, setForm, onSave, onCancel, busy, categories }) => {
  const change = (key, value) => setForm(old => ({ ...old, [key]: value }));
  return <form onSubmit={e => { e.preventDefault(); if (form.name.trim() && form.category.trim() && validPrice(form.price)) onSave(); }} className="mt-4 rounded-lg border border-slate-200 p-4">
    <h3 className="font-bold">{form.id ? 'Editar tarea' : 'Nueva tarea'}</h3>
    <fieldset disabled={busy} className="mt-3 grid gap-3 sm:grid-cols-2">
      <label>Nombre<input required maxLength={150} className={field} value={form.name} onChange={e => change('name', e.target.value)} /></label>
      <label>Categoría<input required maxLength={80} list="gam-price-categories" className={field} value={form.category} onChange={e => change('category', e.target.value)} /><datalist id="gam-price-categories">{categories.map(c => <option key={c} value={c} />)}</datalist><small className="text-slate-500">Elegí o escribí una nueva categoría.</small></label>
      <label>Precio (ARS)<input required type="number" min="0" max="9999999999.99" step="0.01" className={field} value={form.price} onChange={e => change('price', e.target.value)} /><small className="text-slate-500">0 = sin precio preestablecido.</small></label>
      <label>Descripción (opcional)<input maxLength={500} className={field} value={form.description || ''} onChange={e => change('description', e.target.value)} /></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={e => change('active', e.target.checked)} /> Disponible para presupuestar</label>
      <div className="flex flex-wrap gap-2"><button disabled={!form.name.trim() || !form.category.trim() || !validPrice(form.price)} className="rounded-md bg-sky-700 px-4 py-2 text-white disabled:opacity-50">Guardar tarea</button><button type="button" onClick={onCancel} className="rounded-md bg-slate-200 px-4 py-2">Cancelar</button></div>
    </fieldset>
  </form>;
};
export default PriceForm;
