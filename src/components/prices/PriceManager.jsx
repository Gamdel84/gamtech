import { useEffect, useState } from 'react';
import { fetchTasks, createTask, updateTask, deleteTask, updatePrices } from '../../lib/tasksApi';
import PriceForm, { emptyTask } from './PriceForm';
import PriceList from './PriceList';
import BulkPriceUpdate from './BulkPriceUpdate';
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const PriceManager = ({ active }) => {
  const [tasks,setTasks] = useState([]);
  const [form,setForm] = useState(null);
  const [category,setCategory] = useState('');
  const [search,setSearch] = useState('');
  const [busy,setBusy] = useState(false);
  const [ready,setReady] = useState(false);
  const [message,setMessage] = useState('');
  const [pendingDelete,setPendingDelete] = useState(null);
  const [revision,setRevision] = useState(0);
  const categories = [...new Set(['Climatización','Electricidad','Seguridad electrónica', ...tasks.map(t=>t.category)])].sort((a,b)=>a.localeCompare(b,'es'));
  const visible = tasks.filter(t => (!category || category===t.category) && normalize(`${t.name} ${t.description || ''}`).includes(normalize(search.trim())));
  const refresh = async () => {
    const {data,error} = await fetchTasks();
    if (error) throw error;
    setTasks(data); setReady(true); setRevision(v=>v+1);
  };
  useEffect(() => {
    if (!active) return;
    let cancelled=false;
    setReady(false); setBusy(true); setMessage('Cargando precios…');
    fetchTasks().then(({data,error}) => {
      if(cancelled) return;
      if(error) throw error;
      setTasks(data); setReady(true); setRevision(v=>v+1); setMessage('');
    }).catch(error => { if(!cancelled) setMessage(`No se pudo cargar el catálogo: ${error.message}`); }).finally(()=>{ if(!cancelled) setBusy(false); });
    return ()=>{ cancelled=true; };
  },[active]);
  const perform = async (action, success, after) => {
    setBusy(true); setMessage('Guardando…');
    try {
      const {error} = await action(); if(error) throw error;
      after?.();
      try { await refresh(); setMessage(success); } catch(error) { setReady(false); setMessage(`Cambio guardado, pero no se pudo recargar: ${error.message}. Volvé a abrir Precios.`); }
      return true;
    } catch(error) { setMessage(`No se guardó: ${error.message}. Si el catálogo cambió, volvé a abrir Precios.`); return false; }
    finally { setBusy(false); }
  };
  const save = () => {
    const values = {name:form.name.trim(), category:form.category.trim(), description:form.description.trim(), price:Number(form.price), active:form.active};
    return perform(()=>form.id ? updateTask(form.id,values,form.updated_at) : createTask(values),'Tarea guardada.',()=>setForm(null));
  };
  return <section className="mt-8 rounded-xl bg-white p-4 text-slate-900 shadow-md sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-2xl font-bold">Administración de precios</h2><p className="text-sm text-slate-600">Catálogo de mano de obra para presupuestos.</p></div><button type="button" disabled={busy || !ready} onClick={()=>setForm(emptyTask())} className="rounded bg-sky-700 px-4 py-2 text-white disabled:opacity-50">+ Nueva tarea</button></div>
    {message && <p role="status" className="mt-3 rounded bg-slate-100 p-3 text-sm">{message}</p>}
    {ready && <>
      {form && <PriceForm form={form} setForm={setForm} onSave={save} onCancel={()=>setForm(null)} busy={busy} categories={categories}/>}
      {pendingDelete && <div className="mt-4 rounded border border-red-200 bg-red-50 p-3"><p>¿Eliminar definitivamente «{pendingDelete.name}»?</p><div className="mt-2 flex gap-2"><button disabled={busy} type="button" onClick={()=>perform(()=>deleteTask(pendingDelete.id,pendingDelete.updated_at),'Tarea eliminada.',()=>{setPendingDelete(null);setForm(null);})} className="rounded bg-red-700 px-3 py-2 text-white">Eliminar</button><button disabled={busy} type="button" onClick={()=>setPendingDelete(null)} className="rounded bg-white px-3 py-2">Cancelar</button></div></div>}
      <BulkPriceUpdate key={revision} tasks={tasks} categories={categories} busy={busy} onApply={preview=>perform(()=>updatePrices(preview.map(t=>({id:t.id, price:t.newPrice, updated_at:t.updated_at}))), 'Precios actualizados.')}/>
      <div className="mt-5 grid gap-3 sm:grid-cols-2"><label>Buscar tarea<input className="mt-1 w-full rounded border border-slate-300 p-2" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ej: diagnóstico"/></label><label>Categoría<select className="mt-1 w-full rounded border border-slate-300 p-2" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
      <p className="mt-3 text-sm text-slate-500">{visible.length} tareas</p>
      <PriceList tasks={visible} busy={busy} onEdit={t=>setForm({...t,price:String(t.price),description:t.description || ''})} onToggle={t=>perform(()=>updateTask(t.id,{active:!t.active},t.updated_at),'Estado actualizado.')} onDelete={setPendingDelete}/>
    </>}
  </section>;
};
export default PriceManager;
